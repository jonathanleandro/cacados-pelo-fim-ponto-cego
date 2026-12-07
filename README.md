# Caçados Pelo Fim – Ponto Cego

História interativa em imagens. Jogue em:
**https://jonathanleandro.github.io/cacados-pelo-fim-ponto-cego/**

## Editor

Abra **https://jonathanleandro.github.io/cacados-pelo-fim-ponto-cego/?editar** para editar tudo
dentro do próprio jogo: falas, quem fala, condições, cenas (criar, duplicar, excluir, renomear,
trocar imagem ou enviar imagem nova), escolhas, personagens, pistas, marcas de decisão
e a cena inicial. As mudanças aparecem no jogo na hora e ficam salvas como rascunho no navegador.

- **Publicar:** na aba Publicar, conecte um token do GitHub (fine-grained, só este repositório,
  permissão *Contents: Read and write*) e clique em **Publicar no GitHub**. O site atualiza em ~1 minuto.
- **Sem token:** use **Baixar story.js** e substitua o arquivo no repositório.
- **Verificar roteiro** (aba Geral) aponta links quebrados, imagens faltando, pistas inexistentes
  e conta todos os caminhos possíveis.

O editor regrava o `story.js` inteiro; os comentários de seção do arquivo não são preservados.

## Arquivos

- **Roteiro (cenas, falas, escolhas, personagens e pistas):** `story.js`
- **Imagens:** pasta `img/` (formato `.webp`)
- **Página:** `index.html` · **Visual:** `style.css` · **Motor do jogo:** `engine.js` (carregados com versão por minuto, para atualizações aparecerem rápido)
- **Editor (carregado só com `?editar`):** `editor.js` e `editor.css`

## Formato do roteiro (`story.js`)

Cada cena é **uma imagem** com uma **lista de falas** que aparecem uma de cada vez sobre ela:

```js
cena_x: {
  img: "cena_x",                       // arquivo em img/ (sem .webp)
  lines: [
    { speaker: "roberto", text: "Fala do Roberto" },
    { speaker: "",        text: "Narração (sem etiqueta de nome)" },
    { speaker: "juan", clue: "muralha", text: "Fala que revela a pista 'muralha'" },
    { speaker: "juan", if: "muralha", text: "Só aparece com a pista 'muralha'" },
  ],
  next: "cena_y",                                            // OU
  choices: [{ label: "Opção", to: "cena_z", set: ["marca"] }], // OU
  end: true, endTitle: "Fim do Capítulo 1 — ...",
}
```

- **`speaker`** — chave do objeto `CHARACTERS`. `""` é narração (itálico, sem etiqueta).
- **`name`** — (opcional) outro nome na etiqueta só nesta fala, mantendo a cor do personagem.
  No editor: campo **Nome** de cada fala; marque **só nesta fala** para não mudar o personagem inteiro.
- **`text`** — a fala. Use `\n` para quebrar linha (no Chat ao vivo, cada linha é um comentário).
- **`clue`** — pista revelada quando esta fala aparece (aviso na tela + caderno de pistas).
- **`if`** — condição para a fala aparecer, com pistas ou marcas: `"x"`, `"!x"` (não tem), `"a|b"` (qualquer uma), `"a&b"` (as duas).
  Uma cena em que nenhuma fala aparece (só falas condicionais) é pulada.
- **`pos: "top"`** — mostra a caixa no alto da tela (na fala ou na cena inteira).
- **`sfx`** — efeito sonoro ao mostrar a fala (`"siren"`, ou vários: `"brake,flicker"`).
- **`music`** (na cena) — música a partir desta cena; continua nas seguintes até outra cena trocar.
  `"none"` = silêncio.
- **`next`** — próxima cena depois da última fala.
- **`choices`** — botões que aparecem depois da última fala. **`set`** liga marcas de decisão (`FLAGS`).
- **`end: true`** — tela de fim, que mostra as pistas descobertas. Opções:
  - **`endStyle`** — `"fim"` (padrão), `"gameover"` (vermelho, com **Voltar à última escolha**) ou
    `"continua"` (dourado, para anunciar a continuação);
  - **`endHeading`** (título grande), **`endTitle`** (subtítulo), **`endNote`** (linha menor) e
    **`endKicker`** (texto pequeno acima do título).

### `CHARACTERS`

```js
roberto: { name: "Roberto", color: "#f0a12b" },
chat:    { name: "Chat ao vivo", color: "#b06cff", style: "chat" },   // fonte monoespaçada
eco:     { name: "Eco", color: "#e2412b", style: "glitch" },          // efeito de interferência
```

`name` aparece na etiqueta, `color` pinta a etiqueta e a borda da caixa.

### Pistas (`CLUES`) e marcas de decisão (`FLAGS`)

```js
const CLUES = {
  muralha: { name: "A muralha é uma gaiola", text: "O velho do tabuleiro ajudou a erguer a muralha…" },
};
const FLAGS = {
  continuou: "O jogador decidiu continuar a live no final",
};
```

- **Pistas** são descobertas nas falas (`clue`). O jogador vê o aviso "Pista descoberta", pode abrir o
  **caderno de pistas** (botão 🔎 ou tecla `P`) e, no fim, a lista com quantas encontrou.
- **Marcas** são ligadas pelas escolhas (`set`) e só servem para condições; o jogador não as vê.
- Voltar (←) desfaz pistas e marcas obtidas depois daquele ponto.

## Som

Músicas e efeitos são gerados no próprio navegador (`audio.js`, Web Audio): não há arquivos de áudio
nem direitos autorais. Músicas: `menu`, `rua`, `misterio`, `tensao`, `continua`, `gameover`.
Efeitos: `click`, `choose`, `clue`, `type`, `live`, `siren`, `bark`, `static`, `glitch`, `vibrate`,
`heart`, `brake`, `flicker`, `crowd`, `news`, `powerdown`.

Para trocar uma música sintetizada por um arquivo, coloque-o em `audio/` e registre em `AUDIO_FILES`
no início de `audio.js` (ex.: `rua: "audio/minha_musica.mp3"`). O jogador controla o volume no botão 🔊.

## Controles

**Celular/tablet:** o jogo entra em tela cheia ao tocar em Começar/Continuar (esconde as barras do
navegador e do Android; dá para desligar no Menu). No iPhone, use Compartilhar → Adicionar à Tela de
Início e abra pelo ícone, que abre sem as barras (`manifest.webmanifest`). Toque para avançar, deslize para a direita para voltar (para a esquerda avança).
Em pé, a imagem fica em cima e o texto embaixo; deitado, a imagem ocupa a tela inteira.

**Computador:** 
Clique (qualquer botão do mouse), roda do mouse para baixo ou qualquer tecla avançam; roda para cima,
`←` ou `Backspace` voltam (inclusive desfazendo as pistas de uma escolha); `1`–`9` escolhem;
O botão **☰ MENU** (ou `Esc`) abre as configurações: tamanho das letras, opacidade da caixa de texto, volume da música e dos efeitos e **Voltar ao início**. `P` ou o botão 🔎 abrem o caderno de pistas; `M` liga/desliga o som; 

## Validar o roteiro

Fora desta pasta, no projeto, há `tools/validate-story.js`:

```
node tools/validate-story.js site/story.js site/img
```

Mostra os caminhos possíveis, quantas pistas cada partida encontra, avisos e termina com `OK`
se não houver erros. A mesma verificação existe no editor (aba Geral → Verificar roteiro).
