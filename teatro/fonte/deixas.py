#!/usr/bin/env python3
# Monta as "deixas" da peça: cada arquivo junta narração + trilha + efeitos, já mixados,
# para tocar com um botão só (tocador/tocador.html).
import subprocess, os, json, shutil
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
NAR = f'{R}/narracao-gravada'; TR = f'{R}/trilha-sonora'; EF = f'{TR}/efeitos'
OUT = f'{R}/tocador/audio'
TMP = '/tmp/claude-0/s/578699443586/scratchpad/deixas'
os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))

def norm(src, name, lufs):
    out = f'{TMP}/{name}.wav'
    if not os.path.exists(out):
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-af', f'loudnorm=I={lufs}:TP=-2,aresample=44100',
                        '-ac', '2', out], check=True)
    return out

N = {i: norm(f'{NAR}/{i:02d}-narracao.mp3', f'n{i:02d}', -16) for i in range(1, 13)}
ND = {i: dur(N[i]) for i in N}
T = {k: norm(f'{TR}/{f}', f't{k}', -20) for k, f in {
    1: '1-abertura-e-criacao.mp3', 2: '2-queda-e-promessa.mp3', 3: '3-anuncio-e-sonho.mp3',
    4: '4-viagem-a-belem.mp3', 5: '5-nascimento-e-pastores.mp3', 6: '6-da-manjedoura-a-cruz.mp3'}.items()}
E = {k: norm(f'{EF}/{f}', f'e{k}', -16) for k, f in {
    'luz': '01-haja-luz.mp3', 'serpente': '02-serpente-e-queda.mp3', 'gabriel': '03-aparicao-de-gabriel.mp3',
    'sonho': '04-sonho-de-jose-anjo-aparece.mp3', 'sai': '05-sonho-de-jose-anjo-sai.mp3',
    'porta': '06-batidas-na-porta.mp3', 'fogo': '07-fogueira-dos-pastores-ambiente.mp3',
    'luztotal': '08-anjo-aos-pastores-luz-total.mp3', 'nasc': '09-nascimento-luz-na-manjedoura.mp3',
    'ress': '10-ressurreicao.mp3'}.items()}

def build(name, total, voices=(), bed=None, effects=(), fogo=False):
    """voices: [(n, at)]; bed: (trilha, offset); effects: [(key, at, vol)]"""
    # trilha: baixa sob a voz gravada, um pouco mais alta sob as falas ao vivo
    vend = max([at + ND[n] for n, at in voices], default=0)
    v0, v1 = 0.35, 0.55
    expr = (f"if(lt(t,{vend + 0.8:.2f}),{v0},min({v1},{v0}+({v1}-{v0})*(t-{vend + 0.8:.2f})/2))" if voices else str(v1))
    ins, chains = [], []
    def add(path, chain, loop=False, ss=None):
        if loop: ins.extend(['-stream_loop', '-1'])
        if ss: ins.extend(['-ss', str(ss)])
        ins.extend(['-i', path]); i = len(chains); chains.append(f'[{i}]{chain}[s{i}]')
    if bed:
        k, off = bed[0], bed[1]; dl = int(1000 * (bed[2] if len(bed) > 2 else 0))
        add(T[k], f"asetpts=N/SR/TB,atrim={off}:{off + total},asetpts=N/SR/TB,volume='{expr}':eval=frame,afade=t=in:d=1.5"
                  + (f",adelay={dl}|{dl}" if dl else ''), loop=True)
    if fogo:
        add(E['fogo'], f"asetpts=N/SR/TB,atrim=0:{total},asetpts=N/SR/TB,volume=0.45,afade=t=in:d=2", loop=True)
    for n, at in voices:
        ms = int(at * 1000); add(N[n], f'adelay={ms}|{ms},volume=1.0')
    for key, at, vol in effects:
        ms = int(at * 1000); add(E[key], f'adelay={ms}|{ms},volume={vol}')
    k = len(chains)
    fc = ';'.join(chains) + ';' + ''.join(f'[s{i}]' for i in range(k)) + \
         f'amix=inputs={k}:normalize=0:duration=longest,apad,atrim=0:{total},afade=t=out:st={max(0, total - min(4, total / 3)):.2f}:d={min(4, total / 3):.2f},alimiter=limit=0.9,asetpts=N/SR/TB[o]'
    subprocess.run(['ffmpeg', '-y', '-v', 'error'] + ins + ['-filter_complex', fc, '-map', '[o]', '-ar', '44100',
                    '-b:a', '192k', f'{OUT}/{name}.mp3'], check=True)
    return f'audio/{name}.mp3'

C = []
def cue(deixa, oque, file, stop=True, fade=2.0):
    C.append({'deixa': deixa, 'oque': oque, 'file': file, 'stop': stop, 'fade': fade})

# ---------- ABERTURA + BLOCO 1 ----------
a1 = 2.0; luz = a1 + ND[1] + 1.5; a2 = luz + 7.0
cue('Igreja em silêncio, palco escuro. Para começar a peça.',
    'Trilha 1 + Narração 01 → efeito "Haja luz" (a luz sobe; Adão e Eva entram) → Narração 02. A trilha continua baixa nas falas de Adão e Eva.',
    build('01-abertura-e-criacao', a2 + ND[2] + 70, voices=[(1, a1), (2, a2)], bed=(1, 0), effects=[('luz', luz, 0.8)]))
cue('Eva: "E Ele fez tudo isso… para nós."',
    'Trilha 2 + Narração 03 → efeito "Serpente" (Eva pega a maçã, a luz cai). A trilha continua na fala de Adão.',
    build('02-serpente', 1.5 + ND[3] + 45, voices=[(3, 1.5)], bed=(2, 0), effects=[('serpente', 1.5 + ND[3] + 0.3, 0.9)]))
cue('Adão: "O que foi que nós fizemos?"',
    'Narração 04, com a trilha virando para a esperança. Depois vêm a fala de Eva e o blackout.',
    build('03-promessa', 1.0 + ND[4] + 35, voices=[(4, 1.0)], bed=(2, 32)))
cue('Eva: "Um Redentor… Ele vai vir." → BLACKOUT (troca de roupa)',
    'Trilha 3 + Narração 05 (cobre a troca). A trilha continua no anúncio a Maria.',
    build('04-anuncio', 3.0 + ND[5] + 120, voices=[(5, 3.0)], bed=(3, 0)))
cue('Gabriel (Douglas) entra por trás de Maria',
    'EFEITO por cima: aparição de Gabriel. A trilha não para.',
    build('05-efeito-gabriel', 8, effects=[('gabriel', 0, 0.9)]), stop=False)
cue('Maria: "…conforme a tua palavra." (José entra e se deita)',
    'Narração 06 → efeito do sonho (o anjo volta). A trilha 3 continua.',
    build('06-sonho-de-jose', 1.0 + ND[6] + 60, voices=[(6, 1.0)], bed=(3, 20), effects=[('sonho', 1.0 + ND[6] + 0.3, 0.9)]))
cue('Anjo termina: "…vem do Espírito Santo." (o anjo sai)',
    'EFEITO por cima: o anjo sai e José acorda.',
    build('07-efeito-anjo-sai', 4, effects=[('sai', 0, 0.9)]), stop=False)
cue('José e Maria saem juntos pela lateral',
    'Trilha 4 + Narração 07. A trilha continua na cena dos viajantes e do hospedeiro.',
    build('08-viagem-a-belem', 2.0 + ND[7] + 150, voices=[(7, 2.0)], bed=(4, 0)))
cue('"Os viajantes saem. José bate na porta"',
    'EFEITO por cima: batidas na porta.',
    build('09-efeito-porta', 2.5, effects=[('porta', 0, 1.0)]), stop=False)
cue('José: "Muito obrigado. Deus te abençoe." (vão para a manjedoura)',
    'A trilha para. Narração 08 sem música.',
    build('10-nao-ha-lugar', 0.8 + ND[8] + 4, voices=[(8, 0.8)]))
cue('BLACKOUT para a troca das Marias. Toque assim que apagar: o áudio já começa com os 3 s de silêncio.',
    '3 s de silêncio → efeito do nascimento (acende o foco) → Trilha 5 + Narração 09. A trilha continua em "Jesus… / Emanuel".',
    build('11-nascimento', 3.0 + 3.0 + ND[9] + 60, voices=[(9, 6.0)], bed=(5, 0), effects=[('nasc', 3.0, 0.8)]))
cue('Maria deita o bebê e a luz abre sobre as crianças',
    'PARAR: a trilha some aos poucos. Equipe de louvor: NOITE DE PAZ / JESUS, TE AMAMOS.',
    None, fade=3.0)
# ---------- BLOCO 2 ----------
cue('Fim de "Jesus, Te Amamos" (pastores em volta da fogueira)',
    'Fogueira + Trilha 5 + Narração 10. A fogueira e a trilha continuam na conversa dos pastores.',
    build('12-pastores', 2.0 + ND[10] + 150, voices=[(10, 2.0)], bed=(5, 10), fogo=True))
cue('Pastor 1: "…Ninguém nem olha pra gente…"',
    'CORTE SECO + efeito LUZ TOTAL (o anjo aparece). Depois: "Não tenham medo!" e a equipe canta GÊNESIS.',
    build('13-luz-total', 9, effects=[('luztotal', 0, 1.0)]), fade=0.3)
# ---------- BLOCO 3 ----------
cue('Maria: "Ele é. A promessa se cumpriu."',
    'Narração 11, sem música. Depois a equipe canta o MEDLEY NATAL.',
    build('14-pastores-em-belem', 0.5 + ND[11] + 3, voices=[(11, 0.5)]))
# ---------- BLOCO 4 ----------
cue('Fim do Medley: elenco em semicírculo, luz baixa',
    'Trilha 6 + Narração 12, com o efeito da ressurreição em "ao terceiro dia ressuscitou". Depois: NASCEU O REDENTOR (toda a igreja).',
    build('15-da-manjedoura-a-cruz', 2.0 + ND[12] + 6, voices=[(12, 2.0)], bed=(6, 0), effects=[('ress', 2.0 + 17.7, 0.55)]))
cue('Fim da peça', 'Nada mais a tocar. Bom culto!', None, fade=2.0)

for i, c in enumerate(C, 1):
    c['n'] = i
json.dump(C, open(f'{R}/tocador/deixas.json', 'w'), ensure_ascii=False, indent=1)
print(len(C), 'deixas')

# página do tocador (versão para abrir no computador, sem internet, e versão para publicar)
tpl = open(os.path.join(os.path.dirname(__file__), 'tocador-modelo.html')).read().replace('__DEIXAS__', json.dumps(C, ensure_ascii=False))
open(f'{R}/tocador/ABRIR-TOCADOR.html', 'w').write(
    '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>\n'
    + tpl + '\n</body></html>\n')
os.makedirs('/tmp/claude-0/s/578699443586/scratchpad/tocador-pub', exist_ok=True)
open('/tmp/claude-0/s/578699443586/scratchpad/tocador-pub/tocador.html', 'w').write(tpl)
