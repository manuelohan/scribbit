"""Cut out Vertex art rendered on a solid green (#00FF00) background. No green fringe.
Usage:
  python3 key_green.py in.png out.png                      # single object
  python3 key_green.py grid.png out_dir/ ROWS COLS n1 n2 ... # split a grid into named PNGs
Check every result on dark and yellow backgrounds before use."""
import sys, os, numpy as np
from PIL import Image, ImageFilter
def cut(path):
    im=np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    r,g,b=im[...,0],im[...,1],im[...,2]
    bg=np.median(np.concatenate([im[:20,:20].reshape(-1,3),im[-20:,-20:].reshape(-1,3)]),0)
    s=g-np.maximum(r,b); sb=bg[1]-max(bg[0],bg[2])
    a=np.clip(((1-np.clip(s/sb,0,1))-0.12)/0.78,0,1)
    A=Image.fromarray((a*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    a2=np.minimum(np.asarray(A).astype(np.float32)/255,a)
    ae=np.maximum(a,0.05)[...,None]; F=np.clip((im-(1-ae)*bg)/ae,0,255)
    F[...,1]=np.minimum(F[...,1],np.maximum(F[...,0],F[...,2])*1.02)
    return np.dstack([F,a2*255]).clip(0,255).astype(np.uint8)
def save(cell,out,maxs=640):
    ys,xs=np.where(cell[...,3]>20); h,w=cell.shape[:2]
    cell=cell[max(ys.min()-6,0):min(ys.max()+6,h),max(xs.min()-6,0):min(xs.max()+6,w)]
    img=Image.fromarray(cell,'RGBA'); img.thumbnail((maxs,maxs),Image.LANCZOS); img.save(out,optimize=True); print(out,img.size)
if __name__=='__main__':
    src,dst=sys.argv[1],sys.argv[2]; rgba=cut(src)
    if len(sys.argv)==3: save(rgba,dst)
    else:
        rows,cols=int(sys.argv[3]),int(sys.argv[4]); names=sys.argv[5:]; os.makedirs(dst,exist_ok=True)
        h,w=rgba.shape[:2]; ch,cw=h//rows,w//cols; i=0
        for rr in range(rows):
            for cc in range(cols):
                save(rgba[rr*ch:(rr+1)*ch,cc*cw:(cc+1)*cw],os.path.join(dst,names[i]+'.png')); i+=1
