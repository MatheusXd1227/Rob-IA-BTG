#!/usr/bin/env python3
# Gera um tocador em UM arquivo .html só, com todos os áudios embutidos (abre com dois cliques, sem pasta).
import base64, os, re, subprocess, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = f'{R}/tocador-ao-vivo'
OUT = f'{R}/Tocador-ao-vivo-ARQUIVO-UNICO.html'
TMP = '/tmp/claude-0/s/578699443586/scratchpad/unico'
os.makedirs(TMP, exist_ok=True)

html = open(f'{SRC}/ABRIR-TOCADOR.html').read()
# sem fonte da internet (funciona offline; usa fontes do sistema)
html = re.sub(r'<link[^>]*fonts\.g[^>]*>\s*', '', html)
files = sorted(set(re.findall(r'audio/[0-9a-z\-]+\.mp3', html)))
parts = []
for f in files:
    small = f'{TMP}/{os.path.basename(f)}'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{SRC}/{f}', '-b:a', '96k', small], check=True)
    b64 = base64.b64encode(open(small, 'rb').read()).decode()
    parts.append(f'<script>AUD["{f}"]="{b64}";</script>')
loader = ('<script>var AUD={};</script>\n' + '\n'.join(parts) + '\n<script>'
          # converte cada áudio em um endereço local (blob) e troca os caminhos das deixas
          'for(var k in AUD){var s=atob(AUD[k]),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);'
          'AUD[k]=URL.createObjectURL(new Blob([u],{type:"audio/mpeg"}));}</script>\n')
# o script do tocador usa d.file; troca por AUD[d.file]
html = html.replace("const DEIXAS = ", "const DEIXAS0 = ", 1)
html = html.replace("const $ = id =>", "const DEIXAS = DEIXAS0.map(d => Object.assign({}, d, { file: d.file ? AUD[d.file] : null }));\nconst $ = id =>", 1)
html = html.replace('Deixe a pasta "audio" junto com esta página.', 'Gere o arquivo de novo.')
html = html.replace('<body>\n', '<body>\n' + loader, 1)
open(OUT, 'w').write(html)
print(OUT, round(os.path.getsize(OUT) / 1e6, 1), 'MB', len(files), 'áudios')
