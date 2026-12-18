# Trilha sonora de fundo · Do Princípio à Manjedoura

São 6 músicas instrumentais, de cerca de 1 minuto cada, para tocar **baixinho** por baixo da narração e das cenas.
**Elas não tocam durante os louvores**: Noite de Paz, Gênesis, Medley e Nasceu o Redentor ficam com a equipe de louvor.

## Como usar (operadora de som: Luana)

- Coloque o player em **repetir a faixa** (loop). Se a cena for mais longa que a música, ela recomeça sozinha.
- O volume fica bem abaixo da narração: a voz tem que estar sempre clara. Como regra, **a trilha fica uns 15 a 20% abaixo da voz**.
- Para trocar de faixa, abaixe aos poucos em uns 3 segundos (*fade*) e só então inicie a próxima.
- Nos **blackouts** e no "silêncio total" antes do nascimento, a trilha para por completo.

## Quando tocar cada faixa

| Faixa | Começa | Termina | Clima |
|---|---|---|---|
| **1 · Abertura e Criação** | Junto com a Narração 01 (abertura) | No fim da Narração 02 (Adão e Eva em cena) | Mistério que vai virando encanto, luz nascendo |
| **2 · Queda e Promessa** | Na Narração 03 (a serpente) | No fim da Narração 04 ("Viria um Redentor") e no blackout | Começa triste e escura e termina com esperança |
| **3 · Anúncio e Sonho** | Na Narração 05 (profetas e Gabriel) | No fim da cena do sonho de José (1c) | Delicada, celestial, com harpa |
| **4 · Viagem a Belém** | Na Narração 07 (recenseamento) | Quando José e Maria chegam à manjedoura, antes da Narração 08. A Narração 08 entra sem trilha, para pesar | Caminhada cansada, som do Oriente |
| **5 · Nascimento e Pastores** | (a) Depois dos 3 s de silêncio, junto com a Narração 09. (b) De novo, no Bloco 2, na Narração 10 (pastores no campo) | (a) Quando a equipe começa "Noite de Paz". (b) No susto "DE REPENTE, luz total!" (corte seco) | Noite calma e estrelada, flauta de pastor |
| **6 · Da Manjedoura à Cruz** | Na Narração 12 (Bloco 4) | No fim da Narração 12, antes de "Nasceu o Redentor" | Piano reflexivo, cresce na ressurreição e termina em tom de convite |

A **Narração 11** (pastores contam o que viram) entra **sem trilha**, porque logo em seguida vem o Medley.

## Efeitos especiais (pasta `efeitos/`)

São sons curtos, de **1 vez só, sem repetir**. Tocam **por cima** da trilha, que pode baixar um pouco nesse momento. A exceção é a fogueira, que fica em loop.

| Efeito | Quando disparar (deixa) | Duração |
|---|---|---|
| **01 · Haja luz** | 1a: quando a luz começa a subir sobre o palco vazio (ou quando a narração diz "Haja luz") | 8 s |
| **02 · Serpente e queda** | 1a: quando Eva pega a maçã e a luz cai | 6 s |
| **03 · Aparição de Gabriel** | 1b: quando Gabriel (Douglas) entra por trás de Maria, um pouco antes de "Alegra-te, Maria!" | 7 s |
| **04 · Sonho de José: o anjo aparece** | 1c: quando José já está deitado e o anjo (Douglas) volta. O som cresce e o coral entra quando o anjo para ao lado de José | 11 s |
| **05 · Sonho de José: o anjo sai** | 1c: quando o anjo sai e José acorda | 3 s |
| **06 · Batidas na porta** | 1d: quando José bate na "porta" do hospedeiro (Haroldo) | 2 s |
| **09 · Nascimento** | 1e: depois dos 3 s de silêncio, quando acende o foco quente na manjedoura | 8 s |
| **07 · Fogueira (ambiente)** | Bloco 2: em loop, bem baixinho, desde a luz sobre os pastores até o "Não tenham medo!" | 60 s, em loop |
| **08 · Anjo aos pastores: luz total** | Bloco 2: no "DE REPENTE, luz total!", junto com a luz. Corte seco na fogueira e na trilha 5 | 8 s |
| **10 · Ressurreição** | Bloco 4, na Narração 12, logo depois de "E, ao terceiro dia, ressuscitou." | 8 s |

Dica: deixe cada efeito numa tecla ou botão separado do programa de som (por exemplo, numa lista de reprodução com "parar depois de cada faixa"), para a Luana só precisar apertar na deixa.

## Origem das faixas

- As faixas **1 e 5** foram geradas com IA de música (ElevenLabs) e são orquestrais.
- As faixas **2, 3, 4 e 6** foram sintetizadas no computador, porque acabaram os créditos de IA. São mais simples: pads de cordas, harpa, piano e tambor.
- Quando os créditos renovarem, dá para gerar de novo as faixas 2, 3, 4 e 6 com IA, para ficarem no mesmo nível das outras.
- O sintetizador está em `teatro/fonte/trilha-synth.py`.
