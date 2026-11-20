"""Cut out a coloured-pencil lesson sticker on a flat grey background (keeps the white sticker border).
Usage: python3 key_grey.py in.png out.png [max_px=420]"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src,out=sys.argv[1],sys.argv[2]; m=int(sys.argv[3]) if len(sys.argv)>3 else 420
im=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
bg=np.median(np.concatenate([im[:10].reshape(-1,3),im[-10:].reshape(-1,3)]),0)
lab,_=ndimage.label(np.linalg.norm(im-bg,axis=2)<30)
edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
a=ndimage.gaussian_filter(np.where(np.isin(lab,list(edge)),0,255).astype(np.float32),0.8)
rgba=np.dstack([im,a]).clip(0,255).astype(np.uint8)
ys,xs=np.where(a>20); img=Image.fromarray(rgba[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA')
img.thumbnail((m,m),Image.LANCZOS); img.save(out,optimize=True); print(out,img.size)
