#!/usr/bin/env python3
# Efeitos especiais da peça: aparições, sonho, luz, serpente, porta, fogueira
import numpy as np, wave, subprocess, os, sys
SR = 44100
X = '/tmp/claude-0/s/578699443586/scratchpad/sfx'
OUT = sys.argv[1]
TMP = '/tmp/claude-0/s/578699443586/scratchpad/trilha/tmp'
os.makedirs(TMP, exist_ok=True); os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(3)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)

def wav(path, x):
    x = np.nan_to_num(x); x = x / (np.max(np.abs(x)) + 1e-9) * 0.8
    with wave.open(path, 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def ff(args):
    subprocess.run(['ffmpeg', '-y', '-v', 'error'] + args, check=True)

def env(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na) ** 2; e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e

def choir(notes, dur):
    """coral 'aah': várias vozes em dente-de-serra com vibrato; formantes aplicados no ffmpeg"""
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for nt in notes:
        for v in range(4):
            f = hz(nt) * 2 ** (rng.normal(0, 0.08) / 12)
            vib = 1 + 0.006 * np.sin(2 * np.pi * (5 + rng.random()) * t + rng.random() * 6)
            ph = np.cumsum(f * vib) / SR + rng.random()
            s += 2 * (ph % 1) - 1
    return s * env(n, dur * 0.4, dur * 0.35)

REV = 'aecho=0.8:0.88:70|113|167|241|331|457|601:0.5|0.42|0.36|0.3|0.24|0.18|0.12'
VOX = 'equalizer=f=800:t=q:w=2:g=12,equalizer=f=1150:t=q:w=2:g=9,equalizer=f=2900:t=q:w=3:g=5,lowpass=f=3500,highpass=f=120'

def render_choir(name, notes, dur):
    p = f'{TMP}/{name}.wav'; wav(p, choir(notes, dur)); return p

# --- bases ---
c_maior = render_choir('c1', [60, 64, 67, 72, 76], 7)      # Dó maior luminoso
c_sonho = render_choir('c2', [57, 64, 69, 72, 76], 9)      # Lá menor com 9ª, etéreo
c_gloria = render_choir('c3', [50, 57, 62, 66, 69, 74], 8)  # Ré maior cheio

# rumor grave (serpente/pecado) + chiado
n = int(6 * SR); t = np.arange(n) / SR
rum = np.sin(2 * np.pi * 41 * t) * 0.7 + np.sin(2 * np.pi * 43.6 * t) * 0.5 + np.sin(2 * np.pi * 58.3 * t) * 0.4
rum *= env(n, 1.5, 2.5)
hiss = rng.uniform(-1, 1, n) * np.exp(-((t - 1.2) / 0.7) ** 2) * 0.35
wav(f'{TMP}/rum.wav', rum); wav(f'{TMP}/hiss.wav', hiss)

# batidas na porta (madeira): 3 batidas
n = int(1.6 * SR); door = np.zeros(n)
for at in (0.05, 0.38, 0.71):
    i = int(at * SR); m = int(0.18 * SR); tt = np.arange(m) / SR
    k = (np.sin(2 * np.pi * 180 * tt) + 0.6 * np.sin(2 * np.pi * 410 * tt) + 0.3 * rng.uniform(-1, 1, m)) * np.exp(-tt * 38)
    door[i:i + m] += k
wav(f'{TMP}/door.wav', door)

# fogueira crepitando (60 s): ruído grave + estalos aleatórios
n = int(60 * SR); fire = rng.uniform(-1, 1, n) * 0.08
for _ in range(900):
    i = rng.integers(0, n - 4000); m = rng.integers(200, 3000); a = rng.uniform(0.1, 1.0)
    fire[i:i + m] += rng.uniform(-1, 1, m) * np.exp(-np.arange(m) / (m / 6)) * a
wav(f'{TMP}/fire.wav', fire)

# --- montagem ---
def mix(out, inputs, chain, dur):
    args = []
    for p in inputs: args += ['-i', p]
    ff(args + ['-filter_complex', chain + f',atrim=0:{dur},afade=t=out:st={dur-1.2}:d=1.2,loudnorm=I=-16:TP=-1.5,aresample=44100,pan=stereo|c0=c0|c1=c0[o]'
               if 'pan=' not in chain else chain + '[o]', '-map', '[o]', '-b:a', '192k', f'{OUT}/{out}.mp3'])

# 1. "Haja luz": coral sobe + brilho
mix('01-haja-luz', [c_maior, f'{X}/shimmer.mp3'],
    f"[0]{VOX},{REV},volume=1[a];[1]adelay=2500|2500,volume=1.6[b];[a][b]amix=2:normalize=0", 8)
# 2. Serpente e queda: rumor grave + sibilo
mix('02-serpente-e-queda', [f'{TMP}/rum.wav', f'{TMP}/hiss.wav'],
    f"[0]lowpass=f=200,volume=1[a];[1]highpass=f=4000,{REV},volume=0.5[b];[a][b]amix=2:normalize=0", 6)
# 3. Aparição de Gabriel: brilho + coral suave
mix('03-aparicao-de-gabriel', [f'{X}/shimmer.mp3', c_maior, f'{X}/whoosh.mp3'],
    f"[2]volume=0.5[w];[0]volume=1.4[s];[1]{VOX},{REV},adelay=300|300,volume=0.9[c];[w][s][c]amix=3:normalize=0", 7)
# 4. Sonho de José: entrada do sonho (som invertido que cresce) + coral etéreo
ff(['-i', c_sonho, '-af', f'{VOX},{REV},areverse,atrim=0:4,afade=t=in:d=3', f'{TMP}/rev.wav'])
mix('04-sonho-de-jose-anjo-aparece', [f'{TMP}/rev.wav', c_sonho, f'{X}/shimmer.mp3'],
    f"[0]volume=0.8[r];[1]{VOX},{REV},adelay=3800|3800,volume=0.9[c];[2]adelay=3600|3600,volume=1.2[s];[r][c][s]amix=3:normalize=0", 11)
# 5. José acorda: brilho que desce e some
mix('05-sonho-de-jose-anjo-sai', [f'{X}/shimmer.mp3', f'{X}/whoosh.mp3'],
    f"[0]areverse,volume=1.2[s];[1]adelay=1200|1200,volume=0.6[w];[s][w]amix=2:normalize=0,{REV}", 4)
# 6. Batidas na porta (José na hospedaria)
mix('06-batidas-na-porta', [f'{TMP}/door.wav'], "[0]aecho=0.8:0.4:25|40:0.3|0.2", 1.6)
# 7. Fogueira dos pastores (ambiente, 60 s, pode repetir)
mix('07-fogueira-dos-pastores-ambiente', [f'{TMP}/fire.wav'], "[0]lowpass=f=5000,highpass=f=80", 60)
# 8. Anjo aos pastores, "luz total!": impacto + brilho + coral forte
mix('08-anjo-aos-pastores-luz-total', [f'{X}/boom.mp3', f'{X}/shimmer.mp3', c_gloria],
    f"[0]volume=1.3[b];[1]volume=1.4[s];[2]{VOX},{REV},volume=1.1[c];[b][s][c]amix=3:normalize=0", 8)
# 9. Nascimento: sino suave + coral muito baixo
mix('09-nascimento-luz-na-manjedoura', ['/tmp/claude-0/s/578699443586/scratchpad/vin/bell.wav', c_sonho],
    f"[0]volume=6[b];[1]{VOX},{REV},adelay=600|600,volume=0.5[c];[b][c]amix=2:normalize=0", 8)
# 10. Ressurreição (Narração 12, "ao terceiro dia"): impacto + coral maior
mix('10-ressurreicao', [f'{X}/boom.mp3', c_maior, f'{X}/shimmer.mp3'],
    f"[0]volume=0.9[b];[1]{VOX},{REV},volume=1.1[c];[2]adelay=500|500,volume=1.2[s];[b][c][s]amix=3:normalize=0", 8)
print('ok')
