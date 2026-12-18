#!/usr/bin/env python3
# Faixas de fundo sintetizadas (sem créditos): pads, harpa (Karplus-Strong), piano suave, tambor e "oud"
import numpy as np, wave, sys, subprocess, os
SR = 44100
DUR = 62.0
rng = np.random.default_rng(7)

def hz(n):  # nota MIDI -> Hz
    return 440.0 * 2 ** ((n - 69) / 12)

def env_adsr(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e

def lowpass(x, cut):
    # filtro de um polo, aplicado 2x
    a = np.exp(-2 * np.pi * cut / SR)
    for _ in range(2):
        y = np.empty_like(x); acc = 0.0
        # vetorizado por blocos seria melhor; usa lfilter simples
        y = _lfilter1(x, a)
        x = y
    return x

def _lfilter1(x, a):
    # y[n] = (1-a) x[n] + a y[n-1] via cumulative trick em blocos
    out = np.empty_like(x); prev = 0.0; B = 128
    k = np.arange(B)
    for s in range(0, len(x), B):
        seg = x[s:s + B]; m = len(seg)
        pw = a ** k[:m]
        # y = (1-a) * sum_{j<=n} a^{n-j} x[j] + a^{n+1} prev
        c = np.cumsum(seg / pw) * pw * (1 - a)
        c += prev * a * pw
        out[s:s + m] = c; prev = c[-1]
    return out

def pad(notes, dur, vol=0.12, bright=900):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for nt in notes:
        f = hz(nt)
        for det in (-0.12, 0.0, 0.12):  # cordas desafinadas levemente
            ff = f * 2 ** (det / 12)
            ph = rng.random() * 6.28
            saw = 2 * ((ff * t + ph / 6.28) % 1.0) - 1
            s += saw * (1 + 0.15 * np.sin(2 * np.pi * 0.2 * t + ph))
    s = lowpass(s, bright) / (len(notes) * 3)
    return s * vol * env_adsr(n, min(2.5, dur / 3), min(2.5, dur / 3))

def pluck(note, dur, vol=0.3, damp=0.996, bright=0.5):
    f = hz(note); n = int(dur * SR); N = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, N) * bright + (1 - bright) * np.sin(np.linspace(0, 2 * np.pi, N))
    out = np.empty(n)
    for i in range(n):
        v = buf[i % N]; out[i] = v
        buf[i % N] = damp * 0.5 * (v + buf[(i + 1) % N])
    return out * vol * env_adsr(n, 0.002, 0.3)

def piano(note, dur, vol=0.18):
    f = hz(note); n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * t) * (0.6 ** (k - 1)) for k in range(1, 6))
    return s * vol * np.exp(-t * 1.6) * env_adsr(n, 0.004, 0.4)

def drum(dur, low=True, vol=0.35):
    n = int(dur * SR); t = np.arange(n) / SR
    if low:
        f = 70 * np.exp(-t * 6) + 55
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    else:
        s = lowpass(rng.uniform(-1, 1, n), 2500) * np.exp(-t * 30) * 2
    return s * vol

def put(mix, x, at):
    i = int(at * SR); j = min(len(mix), i + len(x))
    if j > i: mix[i:j] += x[:j - i]

def save(name, mix):
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.8
    raw = f'{name}.raw.wav'
    with wave.open(raw, 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    # reverb (ecos múltiplos), estéreo, fade e volume padrão
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af',
        'aecho=0.8:0.85:60|97|151|233|317|421:0.45|0.38|0.32|0.26|0.2|0.15,'
        'aecho=0.8:0.6:1100|1700:0.25|0.18,'
        'pan=stereo|c0=c0|c1=c0,extrastereo=1.5,'
        f'afade=t=in:d=2,afade=t=out:st={DUR-4}:d=4,atrim=0:{DUR},loudnorm=I=-20:TP=-2',
        '-ar', '44100', '-b:a', '192k', f'{name}.mp3'], check=True)
    os.remove(raw)

def queda():
    # Ré menor sombrio -> vira para Ré maior (promessa)
    mix = np.zeros(int(DUR * SR))
    put(mix, pad([26, 38], DUR, vol=0.10, bright=300), 0)  # drone grave
    chords = [([50, 53, 57], 8), ([46, 50, 53], 8), ([43, 46, 50, 55], 8), ([45, 49, 52], 8),
              ([46, 50, 53, 58], 7), ([41, 45, 48, 53], 7), ([45, 49, 52, 57], 7), ([50, 54, 57, 62], 9)]
    t = 0
    for notes, d in chords:
        put(mix, pad(notes, d + 2.5, vol=0.16, bright=700 if t < 32 else 1400), t); t += d
    mel = [(34, 69), (36, 67), (38, 65), (40, 64), (42, 65), (44, 69), (46, 72), (48, 70),
           (50, 69), (52, 74), (54, 73), (56, 74), (57.5, 78)]
    for at, nt in mel:
        put(mix, piano(nt, 3.5), at)
    save('2-queda-e-promessa', mix)

def anuncio():
    # harpa em arpejos + pad aéreo: Sol – Mi m – Dó – Ré
    mix = np.zeros(int(DUR * SR))
    prog = [[55, 59, 62, 67, 71], [52, 55, 59, 64, 67], [48, 52, 55, 60, 64], [50, 54, 57, 62, 66]]
    t = 0.0; k = 0
    while t < DUR - 4:
        ch = prog[k % 4]
        put(mix, pad([c + 12 for c in ch[:3]], 6.5, vol=0.11, bright=1800), t)
        put(mix, pad([ch[0] - 12], 6.5, vol=0.08, bright=400), t)
        for i, nt in enumerate(ch + ch[-2:0:-1]):
            put(mix, pluck(nt + 12, 2.5, vol=0.16), t + i * 0.36)
        t += 6.0; k += 1
    for at, nt in [(12, 79), (14, 81), (16, 83), (18, 79), (36, 86), (38, 84), (40, 83), (42, 81)]:
        put(mix, piano(nt, 3.0, vol=0.08), at)
    save('3-anuncio-e-sonho', mix)

def viagem():
    # drone + tambor de moldura em passo de caminhada + "oud" na escala hijaz (Ré)
    mix = np.zeros(int(DUR * SR))
    put(mix, pad([38, 45, 50], DUR, vol=0.10, bright=500), 0)
    beat = 60 / 84
    pat = [(0, True), (1, False), (1.5, False), (2, True), (3, False)]
    t = 2.0
    while t < DUR - 3:
        for off, low in pat:
            put(mix, drum(0.6, low, vol=0.30 if low else 0.10), t + off * beat)
        t += 4 * beat
    scale = [62, 63, 66, 67, 69, 70, 72, 74]  # Ré hijaz
    phrase = [0, 1, 2, 1, 0, None, 2, 3, 4, 3, 2, 1, 0, None, None, None,
              4, 5, 4, 3, 2, 3, 2, 1, 0, None, None, None]
    t = 6.0
    while t < DUR - 6:
        for i, p in enumerate(phrase):
            if p is not None:
                put(mix, pluck(scale[p] - 12, 1.2, vol=0.22, damp=0.993, bright=0.8), t + i * beat / 2)
        t += len(phrase) * beat / 2 + 4 * beat
    save('4-viagem-a-belem', mix)

def cruz():
    # piano reflexivo -> cordas tristes -> clímax de esperança -> piano final convidativo (Dó)
    mix = np.zeros(int(DUR * SR))
    A = [([45, 52, 57, 60], 4), ([41, 48, 53, 57], 4), ([36, 43, 48, 52], 4), ([43, 50, 55, 59], 4)]
    B = [([48, 55, 60, 64], 3.5), ([43, 50, 55, 59], 3.5), ([45, 52, 57, 60], 3.5), ([41, 48, 53, 57], 3.5)]
    t = 0.0; sec = 0
    plan = [(A, 'p'), (A, 's'), (B, 'big'), (A, 'p')]
    for prog, kind in plan:
        for notes, d in prog:
            for i, nt in enumerate(notes):
                put(mix, piano(nt + 12 if i else nt, 3.0, vol=0.13 if kind == 'p' else 0.10), t + i * d / 4)
            if kind == 's':
                put(mix, pad([n + 12 for n in notes[1:]], d + 2, vol=0.15, bright=900), t)
            if kind == 'big':
                put(mix, pad([notes[0] - 12] + [n + 12 for n in notes[1:]] + [notes[-1] + 24], d + 2, vol=0.24, bright=2400), t)
                put(mix, drum(1.5, True, vol=0.25), t)
            t += d
    mel = [(17, 76), (21, 77), (25, 79), (29, 74), (32, 79), (35.5, 81), (39, 84), (42.5, 83), (47, 76), (51, 77), (55, 79)]
    for at, nt in mel:
        put(mix, piano(nt, 3.0, vol=0.14), at)
    save('6-da-manjedoura-a-cruz', mix)

{'cruz': cruz, 'queda': queda, 'anuncio': anuncio, 'viagem': viagem}[sys.argv[1]]()
print('ok', sys.argv[1])
