#!/usr/bin/env python3
# Vinheta 16:9 com transições, legendas animadas, partículas, trilha e efeitos sonoros
import subprocess, os
S = '/tmp/claude-0/s/578699443586/scratchpad'
D = f'{S}/vin'; X = f'{S}/sfx'
W, H, FPS, OFF, T = 1920, 1080, 30, 1.0, 0.6
SEG = [(-OFF, 3.0, 'anuncio.png'), (3.0, 5.5, 'belem.png'), (5.5, 10.05, 'lugar.png'),
       (10.05, 13.8, 'belem.png'), (13.8, 16.45, 'anuncio.png'), (16.45, 19.7, 'belem.png'),
       (19.7, 26.4, 'belem.png')]
TRANS = ['dissolve', 'smoothleft', 'fadewhite', 'circleopen', 'radial', 'dissolve']
starts = [a + OFF for a, _, _ in SEG]
TOTAL = SEG[-1][1] + OFF
os.makedirs(f'{D}/cx', exist_ok=True)

def run(c):
    subprocess.run(c, shell=True, check=True)

# zoom alternado (aproxima / afasta) e deslocamento lateral para dar movimento
for i, (a, z, img) in enumerate(SEG):
    dur = z - a + (T if i < len(SEG) - 1 else 0)
    n = round(dur * FPS)
    CW, CH = round(W * 1.15), round(H * 1.15)
    if i % 2 == 0:
        zexp = f"1+0.10*on/{n}"
    else:
        zexp = f"1.10-0.10*on/{n}"
    xexp = f"(iw-iw/zoom)/2+{'' if i % 2 else '-'}40*on/{n}"
    bg = (f"[0]scale=-2:{CH},crop={CW}:{CH}:(iw-{CW})/2:0,"
          f"zoompan=z='{zexp}':x='{xexp}':y='(ih-ih/zoom)/2':d={n}:s={W}x{H}:fps={FPS},"
          f"eq=saturation=1.12:contrast=1.04,vignette=PI/5[bg]")
    # legenda sobe 50 px e aparece com fade
    t0 = 0.45 if i else 0.6
    cap = (f"[1]format=rgba,fade=t=in:st={t0}:d=0.6:alpha=1[t];"
           f"[bg][t]overlay=0:'if(lt(t,{t0}),50,max(0,50-50*(t-{t0})/0.6))'")
    fin = ''
    if i == 0:
        fin = ',fade=t=in:st=0:d=0.8'
    if i == len(SEG) - 1:
        fin = f',fade=t=out:st={dur-1.0:.2f}:d=1.0'
    fc = f"{bg};{cap},format=yuv420p{fin}[v]"
    run(f"ffmpeg -y -v error -loop 1 -i {D}/{img} -loop 1 -i {D}/ov/h{i}.png -filter_complex \"{fc}\" "
        f"-map \"[v]\" -frames:v {n} -r {FPS} -c:v libx264 -preset veryfast -crf 17 {D}/cx/c{i}.mp4")

# cadeia de transições + camada de partículas (screen) + clarão no título
ins = ' '.join(f'-i {D}/cx/c{i}.mp4' for i in range(len(SEG)))
parts, prev = [], '[0:v]'
for i in range(1, len(SEG)):
    out = f'[x{i}]'
    parts.append(f"{prev}[{i}:v]xfade=transition={TRANS[i-1]}:duration={T}:offset={starts[i]:.3f}{out}")
    prev = out
k = len(SEG)
fl = 11.05  # entrada do título
parts.append(f"{prev}format=gbrp,setpts=PTS-STARTPTS[base]")
parts.append(f"[{k}:v]trim=0:{TOTAL},setpts=PTS-STARTPTS,format=gbrp[fx]")
parts.append("[base][fx]blend=all_mode=screen:all_opacity=0.85[bl]")
# brilho extra (flash) no título e no cartão final
parts.append(f"[bl]format=yuv420p,eq=brightness='0.35*exp(-6*abs(t-{fl+0.3}))+0.10*exp(-7*abs(t-{starts[6]+0.5}))':eval=frame,format=yuv420p[v]")
fc = ';'.join(parts)
run(f"ffmpeg -y -v error {ins} -i {S}/fx/fx.mp4 -filter_complex \"{fc}\" -map \"[v]\" -t {TOTAL} "
    f"-r {FPS} -c:v libx264 -preset medium -crf 18 {D}/cx/video.mp4")

# áudio
ms = lambda t: int(round(t * 1000))
a = []
a.append(f"[0]volume='if(lt(t,0.9),0.55,if(lt(t,1.4),0.55-0.43*(t-0.9)/0.5,if(lt(t,24.2),0.12,min(0.6,0.12+0.48*(t-24.2)/0.8))))':eval=frame,"
         f"afade=t=out:st={TOTAL-1.6:.2f}:d=1.6[mus]")
a.append(f"[1]adelay={ms(OFF)}|{ms(OFF)},volume=1.7[voz]")
a.append("[2]volume=3.0[bell]")
mix = ['[mus]', '[voz]', '[bell]']
idx = 3
cues = []
for i in (1, 2, 4, 5, 6):
    cues.append(('whoosh.mp3', starts[i] - 0.15, 0.35))
cues += [('whoosh.mp3', fl - 0.2, 0.45), ('boom.mp3', fl + 0.05, 0.8), ('shimmer.mp3', fl + 0.1, 1.2),
         ('shimmer.mp3', starts[5] + 0.3, 1.0), ('boom.mp3', starts[6] + 0.05, 0.45),
         ('shimmer.mp3', starts[6] + 0.2, 1.0), ('shimmer.mp3', 0.2, 0.8)]
sfx_in = ''
for f, t, v in cues:
    sfx_in += f' -i {X}/{f}'
    a.append(f"[{idx}]adelay={ms(t)}|{ms(t)},volume={v}[s{idx}]")
    mix.append(f'[s{idx}]'); idx += 1
a.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{TOTAL},"
         f"loudnorm=I=-15:TP=-1.5:LRA=11,alimiter=limit=0.89,aresample=48000[a]")
fc = ';'.join(a)
run(f"ffmpeg -y -v error -i {X}/music.mp3 -i {D}/voz16.wav -i {D}/bell.wav{sfx_in} "
    f"-filter_complex \"{fc}\" -map \"[a]\" -c:a pcm_s16le {D}/cx/audio.wav")
run(f"ffmpeg -y -v error -i {D}/cx/video.mp4 -i {D}/cx/audio.wav -map 0:v -map 1:a -c:v copy "
    f"-c:a aac -b:a 192k -shortest -movflags +faststart {D}/cx/vinheta-16x9-fx.mp4")
print('ok', TOTAL)
