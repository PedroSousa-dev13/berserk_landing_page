# Berserk: página de fã

Página de fã, sem fins lucrativos, sobre *Berserk*, o manga de Kentaro Miura. Em português europeu.

**Site publicado:** https://pedrosousa-dev13.gitlab.io/pessoal/berserk-landing-page/

![Capa da página](docs/screenshots/home.jpg)

## O que reage ao leitor

- **Capa:** as linhas de concentração seguem o rato ou o toque e fecham com a velocidade do scroll. Um clique dá o golpe.
- **"Não cabe":** o bloco atravessa a moldura e o ecrã com o scroll.
- **Era de Ouro:** três traços de espessuras diferentes, um por personagem, desenham-se, juntam-se e separam-se.
- **A Marca:** aparece na margem e sangra à medida que o Eclipse se aproxima.
- **Eclipse:** a lua tapa o sol com o scroll, o fundo inverte e a tinta vermelha escorre.
- **Arcos:** os painéis trocam entre a ordem de leitura e a ordem cronológica.

Com `prefers-reduced-motion` ou sem JavaScript, a página fica estática e lê-se por inteiro.

## Stack

HTML, CSS e JavaScript, sem build nem dependências. Abre `index.html` ou serve a pasta.

- `index.html`: texto e estrutura
- `styles.css`: composição e estados
- `script.js`: canvas, scroll e troca de ordem
- `assets/fonts/`: Dela Gothic One e Shippori Antique, licença OFL. Trazem o alfabeto latino completo; do japonês só os caracteres usados na página, por isso texto novo em japonês exige gerar o subconjunto outra vez.
- `assets/amostra/`: as quatro imagens de Kentaro Miura (ver Créditos). Para trocar uma, basta substituir o ficheiro.

## Créditos

*Berserk* © Kentaro Miura (Studio Gaga) / Hakusensha. Página não oficial, sem ligação às editoras.

Os desenhos em código (linhas, tramas, eclipse, a Marca em SVG) são originais. As imagens em `assets/amostra/` são de Kentaro Miura e vêm do material de divulgação que a Dark Horse publica da edição inglesa:

| Ficheiro | O que é | Origem |
| --- | --- | --- |
| `berserk-v1-p2.jpg`, `berserk-v1-p5.jpg` | Duas das cinco páginas de amostra do volume 1, sem alterações | https://www.darkhorse.com/books/12-705/berserk-volume-1-tpb/ |
| `capa-volume-1.webp` | Capa do volume 1, reduzida | https://www.darkhorse.com/books/12-705/berserk-volume-1-tpb/ |
| `capa-deluxe-1.webp` | Capa do Deluxe 1, reduzida | https://www.darkhorse.com/books/3002-722/berserk-deluxe-volume-1-hc/ |

Não há licença para estas imagens: pertencem aos titulares dos direitos e saem da página se eles o pedirem (apagar `assets/amostra/` e as quatro referências em `index.html`). As traduções para português são nossas.
