"""Cuts the continuous simulator take into the App Store app preview (15-25 s):
lesson steps drawing themselves → "draw it on real paper" → snap → it's alive → colour + dance.
Output: store/preview/<locale>-ipad13.mp4 (1200x1600, 30 fps, H.264, AAC stereo).
Run: python3 tools/preview/edit.py en"""
import os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
lang = sys.argv[1] if len(sys.argv) > 1 else 'en'
loc = {'en': 'en-US', 'de': 'de-DE', 'ja': 'ja-JP'}[lang]
src = os.path.join(ROOT, 'build/preview', lang)
take = os.path.join(src, 'take.mp4')
# cuts.txt: one "start duration" per segment (seconds in take.mp4), or "still <duration>" for the
# real-paper illustration. Chosen by eye from a frame timeline of the take.
cuts = [l.split() for l in open(os.path.join(src, 'cuts.txt')) if l.strip()]
still = os.path.join(ROOT, f'store/screenshots/{loc}/ipad13/02-paper.png')
music = os.path.join(ROOT, 'assets/content/audio/music/dance.m4a')
out = os.path.join(ROOT, f'store/preview/{loc}-ipad13.mp4')
os.makedirs(os.path.dirname(out), exist_ok=True)

segs = [('still', float(b)) if a == 'still' else (float(a), float(b)) for a, b in cuts]
V = 'scale=1200:1600:force_original_aspect_ratio=increase,crop=1200:1600,fps=30,format=yuv420p,setsar=1'
inputs, filters, labels = [], [], []
for i, s in enumerate(segs):
    if s[0] == 'still':
        frames = int(s[1] * 30)
        inputs += ['-loop', '1', '-t', f'{s[1]:.2f}', '-i', still]
        filters.append(f"[{i}:v]{V},zoompan=z='1+0.04*on/{frames}':d=1:s=1200x1600:fps=30,trim=duration={s[1]:.2f}[v{i}]")
    else:
        inputs += ['-ss', f'{max(0, s[0]):.2f}', '-t', f'{s[1]:.2f}', '-i', take]
        filters.append(f'[{i}:v]{V}[v{i}]')
    labels.append(f'[v{i}]')
n = len(segs)
total = sum(s[1] for s in segs)
filters.append(f"{''.join(labels)}concat=n={n}:v=1:a=0,fade=t=in:st=0:d=0.3,fade=t=out:st={total - 0.4:.2f}:d=0.4[v]")
if os.path.exists(music):
    inputs += ['-stream_loop', '-1', '-i', music]
    filters.append(f'[{n}:a]atrim=0:{total:.2f},volume=0.8,afade=t=in:d=0.5,afade=t=out:st={total - 0.8:.2f}:d=0.8,aformat=channel_layouts=stereo:sample_rates=44100[a]')
else:
    inputs += ['-f', 'lavfi', '-t', f'{total:.2f}', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100']
    filters.append(f'[{n}:a]anull[a]')
cmd = ['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filters), '-map', '[v]', '-map', '[a]',
       '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '18', '-r', '30', '-c:a', 'aac', '-b:a', '256k',
       '-t', f'{total:.2f}', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True)
print(out, f'{total:.1f} s')
