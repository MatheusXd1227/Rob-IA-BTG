#!/usr/bin/env python3
# Versão para NARRAÇÃO AO VIVO: só trilha + efeitos; o narrador lê por cima e aperta o botão nas deixas.
# Gera teatro/tocador-ao-vivo/ (tocador + áudios) e o roteiro do narrador com os pontos de apertar.
import os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f'{HERE}/deixas.py').read().split('\nC = []')[0]
exec(src)  # reaproveita norm(), build(), T, E, R
OUT = f'{R}/tocador-ao-vivo/audio'; os.makedirs(OUT, exist_ok=True)
NAR = json.loads(subprocess.check_output(['node', '-e', "process.stdout.write(JSON.stringify(require('./data.js').NAR))"], cwd=HERE))

C = []
def cue(deixa, oque, file, stop=True, fade=2.5, ler=None, antes=False):
    C.append({'deixa': deixa, 'oque': oque, 'file': file, 'stop': stop, 'fade': fade, 'antes': antes,
              'ler': [(n, NAR[str(n)]) for n in ler] if ler else None})
BED = 300  # trilhas longas (5 min); o próximo toque abaixa a anterior

cue('Igreja em silêncio, palco escuro. Começar a peça.',
    'Trilha 1 começa. Espere 3 s e leia a Narração 01.',
    build('01-trilha-criacao', BED, bed=(1, 0)), ler=[1])
cue('Você terminou a Narração 01 ("…no princípio.")',
    'EFEITO "Haja luz": a luz sobe e Adão e Eva entram. Depois, leia a Narração 02.',
    build('02-efeito-haja-luz', 8, effects=[('luz', 0, 0.9)]), stop=False, ler=[2])
cue('Eva: "E Ele fez tudo isso… para nós."',
    'Trilha 2 (triste). Leia a Narração 03.',
    build('03-trilha-queda', BED, bed=(2, 0)), ler=[3])
cue('Você terminou a Narração 03 ("…separação de Deus.")',
    'EFEITO "Serpente": Eva pega a maçã e a luz cai.',
    build('04-efeito-serpente', 6, effects=[('serpente', 0, 0.9)]), stop=False)
cue('Adão: "O que foi que nós fizemos?"',
    'A trilha vira para a esperança. Leia a Narração 04.',
    build('05-trilha-promessa', BED, bed=(2, 32)), ler=[4])
cue('Eva: "Um Redentor… Ele vai vir." → BLACKOUT (troca)',
    'Trilha 3. Leia a Narração 05 durante a troca. A trilha segue no anúncio e no sonho de José.',
    build('06-trilha-anuncio-e-sonho', BED, bed=(3, 0)), ler=[5])
cue('Gabriel (Douglas) entra por trás de Maria',
    'EFEITO: aparição de Gabriel.',
    build('07-efeito-gabriel', 8, effects=[('gabriel', 0, 0.9)]), stop=False)
cue('Maria: "…conforme a tua palavra." José se deita. LEIA a Narração 06 e aperte ao terminar.',
    'Ao apertar: EFEITO do sonho, e o anjo volta.',
    build('08-efeito-sonho', 11, effects=[('sonho', 0, 0.9)]), stop=False, ler=[6], antes=True)
cue('Anjo: "…vem do Espírito Santo." (o anjo sai)',
    'EFEITO: o anjo sai e José acorda.',
    build('09-efeito-anjo-sai', 4, effects=[('sai', 0, 0.9)]), stop=False)
cue('José e Maria saem juntos pela lateral',
    'Trilha 4 (viagem). Leia a Narração 07. A trilha segue na cena da hospedaria.',
    build('10-trilha-viagem', BED, bed=(4, 0)), ler=[7])
cue('Os viajantes saem e José vai bater na porta',
    'EFEITO: batidas na porta.',
    build('11-efeito-porta', 2.5, effects=[('porta', 0, 1.0)]), stop=False)
cue('José: "Muito obrigado. Deus te abençoe."',
    'A trilha some. Leia a Narração 08 no silêncio.',
    None, fade=3.0, ler=[8])
cue('BLACKOUT (troca das Marias). Aperte assim que apagar.',
    'O áudio começa com 3 s de silêncio, depois o efeito do nascimento (acende o foco) e a Trilha 5. Leia a Narração 09 quando a música entrar.',
    build('12-nascimento', BED, bed=(5, 0, 3.5), effects=[('nasc', 3.0, 0.8)]), ler=[9])
cue('Maria deita o bebê e a luz abre sobre as crianças',
    'PARAR: a trilha some. Equipe de louvor: NOITE DE PAZ / JESUS, TE AMAMOS.',
    None, fade=3.0)
cue('Fim de "Jesus, Te Amamos" (pastores em volta da fogueira)',
    'Fogueira + Trilha 5. Leia a Narração 10. Fogueira e trilha seguem na conversa dos pastores.',
    build('13-pastores', BED, bed=(5, 10), fogo=True), ler=[10])
cue('Pastor 1: "…Ninguém nem olha pra gente…"',
    'CORTE SECO + EFEITO LUZ TOTAL. Depois: "Não tenham medo!" e a equipe canta GÊNESIS.',
    build('14-luz-total', 9, effects=[('luztotal', 0, 1.0)]), fade=0.3)
cue('Maria: "Ele é. A promessa se cumpriu."',
    'Sem som: este toque só mostra a Narração 11 para você ler. Depois a equipe canta o MEDLEY NATAL.',
    None, stop=False, ler=[11])
cue('Fim do Medley Natal: elenco em semicírculo, luz baixa',
    'Trilha 6. Leia a Narração 12.',
    build('15-trilha-cruz', BED, bed=(6, 0)), ler=[12])
cue('Você leu "E, ao terceiro dia, ressuscitou."',
    'EFEITO da ressurreição. Continue lendo a Narração 12 por cima.',
    build('16-efeito-ressurreicao', 8, effects=[('ress', 0, 0.8)]), stop=False)
cue('Você terminou: "Alerta, ó terra! Nasceu o Redentor!"',
    'PARAR: a trilha some. Toda a igreja canta NASCEU O REDENTOR.',
    None, fade=3.0)

for i, c in enumerate(C, 1):
    c['n'] = i
json.dump(C, open(f'{R}/tocador-ao-vivo/deixas.json', 'w'), ensure_ascii=False, indent=1)
tpl = open(f'{HERE}/tocador-modelo.html').read().replace('__DEIXAS__', json.dumps(C, ensure_ascii=False))
tpl = tpl.replace('Narração, trilha e efeitos já estão mixados.', 'Você narra ao vivo; o botão toca a trilha e os efeitos.')
open(f'{R}/tocador-ao-vivo/ABRIR-TOCADOR.html', 'w').write(
    '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>\n'
    + tpl + '\n</body></html>\n')
P = '/tmp/claude-0/s/578699443586/scratchpad/tocador-vivo-pub'; os.makedirs(P, exist_ok=True)
open(f'{P}/tocador.html', 'w').write(tpl)
print(len(C), 'deixas')
