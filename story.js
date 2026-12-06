// =====================================================================
//  ROTEIRO — Caçados Pelo Fim · Ponto Cego · Capítulo 1
//
//  Cada cena (uma imagem) tem:
//    img:     nome do arquivo em /img (sem .webp)
//    lines:   lista de falas exibidas uma por vez sobre a mesma imagem
//             { speaker, text, if?, pos? }
//               speaker: chave de CHARACTERS ("" = narração)
//               if:      "pista" (só aparece se a pista foi obtida)
//                        "!pista" (só aparece se NÃO foi obtida)
//                        "a|b" (aparece se tiver qualquer uma)
//                        "a&b" (aparece só se tiver as duas)
//               pos:     "top" para a caixa no alto da tela
//    next:    próxima cena (depois da última fala)
//    choices: [{ label, to, set? }] — aparece depois da última fala
//             set: lista de pistas que a escolha liga
//    end:     true → tela de fim; endTitle: texto da tela de fim
// =====================================================================

const STORY_TITLE = "Caçados Pelo Fim";
const STORY_SUBTITLE = "Ponto Cego";
const START = "cena_1";

// Nome exibido na etiqueta e cor da etiqueta de cada personagem
const CHARACTERS = {
  roberto:   { name: "Roberto",     color: "#f0a12b" },
  juan:      { name: "Juan",        color: "#3aa0ff" },
  chat:      { name: "Chat ao vivo", color: "#b06cff", style: "chat" },
  elias:     { name: "Seu Elias",   color: "#c9c4b8" },
  marta:     { name: "Dona Marta",  color: "#ff6b5a" },
  homem:     { name: "Homem ao lado", color: "#8d8a83" },
  bruno:     { name: "Bruno",       color: "#5fd0b0" },
  vendedor:  { name: "Vendedor",    color: "#8d8a83" },
  estudante: { name: "Estudante",   color: "#9fc3ff" },
  redeneo:   { name: "Rede Neo",    color: "#e2412b" },
  eco:       { name: "Eco",         color: "#e2412b", style: "glitch" },
};

// Pistas que as escolhas podem ligar (usadas em "if" e em "set")
const CLUES = {
  muralha:        "Seu Elias: a muralha foi feita para impedir a saída",
  ponto_cego:     "Um trecho da praça que nenhuma câmera enxerga",
  desaparecidos:  "Dona Marta: pessoas somem toda semana",
  eco:            "Bruno: o hacker se chama Eco",
  espaco:         "O estudante e o professor que não voltou",
  transmissao:    "Alguém infiltrado na transmissão oficial",
  continuou:      "A live não foi encerrada",
};

const SCENES = {
  // ======================== ABERTURA ========================
  cena_1: {
    img: "cena_1",
    lines: [
      { speaker: "", text: "Neo-América. A cidade erguida sobre o que sobrou das guerras." },
      { speaker: "", text: "Ao fundo, a muralha corta o horizonte até onde a vista alcança. Em volta, anúncios holográficos pintam as avenidas de vermelho e azul." },
    ],
    next: "cena_0",
  },
  cena_0: {
    img: "cena",
    lines: [
      { speaker: "roberto", text: "Já estamos ao vivo?" },
      { speaker: "", text: "Roberto ajusta o casaco. À frente dele, uma esfera de gravação flutua, esperando o sinal." },
      { speaker: "juan", text: "Em três… dois…" },
    ],
    next: "cena_2",
  },
  cena_2: {
    img: "cena_2",
    lines: [
      { speaker: "", text: "Luzes percorrem a superfície da esfera. Um sinal sonoro confirma a transmissão." },
      { speaker: "roberto", text: "Boa tarde, Neo-América! Aqui é o Roberto, e vocês estão no Ponto Cego!" },
      { speaker: "roberto", text: "Hoje a pauta é a que vocês pediram a semana inteira: os vazamentos, a muralha e o tal hacker que ninguém consegue rastrear." },
      { speaker: "chat", text: "@lia_neon: FINALMENTE\n@zero.b: cuidado com o que vcs falam aí kkkk\n@marcos77: cadê o Juan??" },
    ],
    next: "cena_3",
  },
  cena_3: {
    img: "cena_3",
    lines: [
      { speaker: "roberto", text: "Calma, gente, ele tá aqui. Diz oi, Juan." },
      { speaker: "juan", text: "Oi." },
      { speaker: "", text: "O visor de Juan pulsa em azul. Ele não enxerga como os outros: vê a cidade através de cada câmera, drone e sensor conectado a ela." },
      { speaker: "roberto", text: "Esse é o máximo de palavras que vocês vão tirar dele hoje. Aproveitem." },
    ],
    next: "cena_4",
  },
  cena_4: {
    img: "cena_4",
    lines: [
      { speaker: "", text: "Os comentários sobem tão rápido que viram um borrão de luz na pulseira de Roberto." },
      { speaker: "roberto", text: "Doze mil pessoas assistindo… é recorde!" },
      { speaker: "juan", text: "Doze mil e quatrocentas. E três contas sem identificação." },
      { speaker: "roberto", text: "Sem identificação?" },
      { speaker: "juan", text: "Entraram juntas. Não comentam. Só assistem." },
      { speaker: "roberto", text: "…Fãs tímidos. Bora andar." },
    ],
    next: "cena_5",
  },

  // ======================== ESCOLHA A — A PRAÇA ========================
  cena_5: {
    img: "cena_5",
    lines: [
      { speaker: "", text: "A dupla atravessa a avenida principal rumo à praça, um dos poucos lugares da cidade onde ainda crescem árvores." },
      { speaker: "juan", text: "Roberto. Tem duas coisas aqui que as câmeras não explicam." },
      { speaker: "roberto", text: "Fala." },
      { speaker: "juan", text: "Um senhor num banco, olhando para a muralha há quarenta minutos. E um cachorro sem chip de registro, andando em linha reta como se soubesse para onde vai." },
      { speaker: "roberto", text: "Chat, vocês decidem. Quem a gente segue?" },
    ],
    choices: [
      { label: "Falar com o senhor do tabuleiro", to: "escolha_a1_1", set: ["muralha"] },
      { label: "Seguir o cachorro sem registro", to: "escolha_a2_1", set: ["ponto_cego"] },
    ],
  },

  // ---- A1: o velho e a muralha ----
  escolha_a1_1: {
    img: "escolha_a1_1",
    lines: [
      { speaker: "", text: "O homem move peças de um tabuleiro holográfico. Parte do rosto dele é marcada por queimaduras e cicatrizes antigas." },
      { speaker: "", text: "Juan move os dedos no ar, e a esfera passa a focar nele." },
      { speaker: "roberto", text: "Senhor, posso fazer uma pergunta?" },
      { speaker: "elias", text: "Já fez." },
      { speaker: "roberto", text: "Justo." },
      { speaker: "", text: "Roberto ri e se senta ao lado do idoso." },
      { speaker: "roberto", text: "O que o senhor acha da muralha?" },
    ],
    next: "escolha_a1_2",
  },
  escolha_a1_2: {
    img: "escolha_a1_2",
    lines: [
      { speaker: "", text: "O homem ergue os olhos para a estrutura ao fundo." },
      { speaker: "elias", text: "Ela não foi feita para nos proteger." },
      { speaker: "roberto", text: "Não?" },
      { speaker: "elias", text: "Foi feita para nos impedir de sair." },
      { speaker: "", text: "O silêncio se instala na transmissão. Até os comentários diminuem por alguns instantes." },
      { speaker: "elias", text: "Eu ajudei a levantar aquela parede, garoto. Quarenta anos atrás. A gente achava que estava construindo um abrigo." },
      { speaker: "elias", text: "E você, menino dos olhos de vidro… já tentou olhar para o outro lado dela?" },
      { speaker: "juan", text: "Não tem nenhuma câmera do outro lado." },
      { speaker: "elias", text: "Pois é. Pense nisso." },
      { speaker: "", text: "Uma sirene ressoa entre os prédios. Os dois agradecem e seguem em frente." },
    ],
    next: "cena_6",
  },

  // ---- A2: o cachorro e o ponto cego ----
  escolha_a2_1: {
    img: "escolha_a2_1",
    lines: [
      { speaker: "", text: "O cachorro para no meio do gramado e encara a esfera, como se soubesse que está sendo filmado." },
      { speaker: "roberto", text: "Oi, amigão. Cadê o seu dono?" },
      { speaker: "juan", text: "Ele não tem dono. Nenhum registro, nenhuma coleira, nenhum rastro nas câmeras antes de hoje." },
      { speaker: "roberto", text: "Como assim nenhum rastro? Ele não brotou do chão." },
      { speaker: "juan", text: "Para o sistema, brotou." },
      { speaker: "", text: "O cachorro late uma única vez e dispara pela trilha entre as árvores." },
    ],
    next: "escolha_a2_2",
  },
  escolha_a2_2: {
    img: "escolha_a2_2",
    lines: [
      { speaker: "", text: "Eles correm atrás dele até uma curva da trilha. O cachorro some." },
      { speaker: "roberto", text: "Cadê ele? Juan, você viu pra onde ele foi?" },
      { speaker: "juan", text: "Não. Esse trecho da praça… não aparece em nenhuma câmera. Nem nas de satélite." },
      { speaker: "roberto", text: "Um ponto cego. Literalmente." },
      { speaker: "juan", text: "Um ponto cego de verdade. Alguém apagou este lugar do mapa." },
      { speaker: "chat", text: "@zero.b: pera… isso é sério?\n@lia_neon: arrepiei" },
    ],
    next: "cena_6",
  },

  cena_6: {
    img: "cena_6",
    lines: [
      { speaker: "roberto", text: "Bom, chat, ninguém pode dizer que essa live tá parada!" },
      { speaker: "roberto", if: "muralha", text: "A gente mal começou e já ganhou uma frase pra camiseta: “feita pra impedir a gente de sair”." },
      { speaker: "roberto", if: "ponto_cego", text: "A gente veio atrás de um cachorro e achou um buraco no mapa da cidade. Isso vai pro corte final, com certeza." },
    ],
    next: "cena_7",
  },
  cena_7: {
    img: "cena_7",
    lines: [
      { speaker: "roberto", text: "Juan… aquelas três contas ainda estão aí?" },
      { speaker: "juan", text: "Estão. Agora são cinco." },
      { speaker: "roberto", text: "Tá. A gente segue pro mercado da Avenida Sul. Lá todo mundo fala, ninguém fica quieto." },
      { speaker: "juan", text: "É por isso que lá todo mundo é ouvido." },
    ],
    next: "cena_8",
  },

  // ======================== ESCOLHA B — O MERCADO ========================
  cena_8: {
    img: "cena_8",
    lines: [
      { speaker: "", text: "A cidade fica mais cheia à medida que a noite avança. Barracas iluminadas por néon se espalham pelas ruas." },
      { speaker: "vendedor", text: "Bateria de pulseira, três por dez! Três por dez!" },
      { speaker: "", text: "Pulseiras holográficas brilham nos pulsos das pessoas. Ninguém olha para cima." },
    ],
    next: "cena_9",
  },
  cena_9: {
    img: "cena_9",
    lines: [
      { speaker: "roberto", text: "Chat, hora da enquete de rua. Vamos perguntar o que o povo acha dos vazamentos." },
      { speaker: "juan", text: "Duas barracas. A mulher das frutas está rindo de alguma coisa. O homem dos legumes desligou a câmera da própria barraca quando a gente entrou." },
      { speaker: "roberto", text: "Ele desligou a câmera? Isso é quase um convite." },
    ],
    choices: [
      { label: "Entrevistar a mulher das frutas", to: "escolha_b1", set: ["desaparecidos"] },
      { label: "Abordar o homem que desligou a câmera", to: "escolha_b2", set: ["eco"] },
    ],
  },

  // ---- B1: Dona Marta ----
  escolha_b1: {
    img: "escolha_b1",
    lines: [
      { speaker: "roberto", text: "Pergunta rápida! Você acredita nos vazamentos?" },
      { speaker: "", text: "Ela solta uma risada." },
      { speaker: "marta", text: "Claro que acredito." },
      { speaker: "roberto", text: "Mesmo?" },
      { speaker: "marta", text: "Toda semana alguém desaparece." },
      { speaker: "homem", text: "Fale baixo." },
      { speaker: "", text: "A mulher revira os olhos." },
      { speaker: "marta", text: "Pra quê? Eles já escutam tudo mesmo." },
      { speaker: "marta", text: "Minha vizinha sumiu na terça. No mesmo dia esvaziaram a casa dela. Nem a pulseira ficou." },
      { speaker: "marta", text: "Põe isso na sua câmera, menino. Alguém precisa ver." },
    ],
    next: "cena_10",
  },

  // ---- B2: Bruno e o nome do hacker ----
  escolha_b2: {
    img: "escolha_b2",
    lines: [
      { speaker: "", text: "O homem atrás da barraca não sorri. A única luz forte vem do painel às suas costas." },
      { speaker: "bruno", text: "Sem câmera aqui." },
      { speaker: "roberto", text: "A gente só quer uma opinião sobre os vazamentos. Rapidinho." },
      { speaker: "bruno", text: "Opinião dá problema. Vocês são aqueles do Ponto Cego, né?" },
      { speaker: "roberto", text: "Ah, um fã?" },
      { speaker: "bruno", text: "Meu filho assiste." },
      { speaker: "", text: "Ele se inclina sobre as caixas e baixa a voz, falando direto para Juan." },
      { speaker: "bruno", text: "Os vazamentos não vêm de fora. Quem solta tudo aquilo é gente de dentro. Chamam de Eco." },
      { speaker: "juan", text: "Eco." },
      { speaker: "bruno", text: "E o Eco anda de olho em vocês dois. Agora levem uma maçã e saiam da minha barraca." },
    ],
    next: "cena_10",
  },

  cena_10: {
    img: "cena_10",
    lines: [
      { speaker: "roberto", if: "desaparecidos", text: "Uma vizinha que some e uma casa esvaziada no mesmo dia. Chat, guardem essa informação." },
      { speaker: "roberto", if: "eco", text: "Ganhei uma maçã e um nome: Eco. Ainda não sei qual dos dois é mais perigoso." },
      { speaker: "roberto", text: "Próxima parada: o metrô. Hora do rush, gente de tudo quanto é canto." },
    ],
    next: "cena_11",
  },
  cena_11: {
    img: "cena_11",
    lines: [
      { speaker: "juan", text: "Roberto." },
      { speaker: "roberto", text: "Hm?" },
      { speaker: "juan", text: "As cinco contas saíram da live. Todas no mesmo segundo." },
      { speaker: "roberto", text: "Isso é bom ou ruim?" },
      { speaker: "juan", text: "Não sei. Ainda." },
    ],
    next: "cena_12",
  },

  // ======================== ESCOLHA C — O METRÔ ========================
  cena_12: {
    img: "cena_12",
    lines: [
      { speaker: "", text: "A estação central engole a multidão. O símbolo azul do metrô brilha acima das escadas." },
    ],
    next: "cena_13",
  },
  cena_13: {
    img: "cena_13",
    lines: [
      { speaker: "", text: "Dentro do vagão abarrotado, as luzes brancas deixam os rostos em volta ainda mais pálidos." },
      { speaker: "roberto", text: "Vagão lotado, chat. Perfeito pra pesquisa de opinião." },
      { speaker: "juan", text: "Tem um estudante perto da porta que não tira o olho da esfera. E a tela do teto vai entrar com um boletim oficial em dez segundos." },
    ],
    choices: [
      { label: "Fazer uma pergunta ao estudante", to: "escolha_c1", set: ["espaco"] },
      { label: "Gravar o boletim oficial na tela", to: "escolha_c2", set: ["transmissao"] },
    ],
  },

  // ---- C1: o estudante ----
  escolha_c1: {
    img: "escolha_c1",
    lines: [
      { speaker: "", text: "Roberto aproxima a esfera de um garoto de uniforme escolar." },
      { speaker: "roberto", text: "E aí. Como você imagina o futuro?" },
      { speaker: "", text: "O garoto hesita. Olha em volta antes de responder." },
      { speaker: "estudante", text: "Eu penso… que seria melhor se todos vivessem no espaço." },
      { speaker: "roberto", text: "Por quê?" },
      { speaker: "estudante", text: "Porque ninguém mais parece feliz com o que restou." },
      { speaker: "", text: "O vagão mergulha em silêncio." },
      { speaker: "estudante", text: "Foi o meu professor que falou isso. Na semana seguinte, ele não voltou pra escola." },
    ],
    next: "cena_14",
  },

  // ---- C2: o boletim oficial ----
  escolha_c2: {
    img: "escolha_c2",
    lines: [
      { speaker: "redeneo", text: "Boa noite, cidadãos de Neo-América. O Conselho reafirma: os chamados “vazamentos” são falsificações produzidas por grupos criminosos." },
      { speaker: "redeneo", text: "A muralha segue como símbolo da nossa segurança. Lembre-se: quem não tem nada a esconder não tem nada a temer." },
      { speaker: "juan", text: "A imagem dela está atrasada." },
      { speaker: "roberto", text: "Atrasada?" },
      { speaker: "juan", text: "Meio segundo. Tem alguma coisa entrando por baixo da transmissão. Como se alguém estivesse esperando a hora certa." },
      { speaker: "", text: "Por um instante, a apresentadora congela. A tela pisca em vermelho e volta ao normal." },
    ],
    next: "cena_14",
  },

  cena_14: {
    img: "cena_14",
    lines: [
      { speaker: "roberto", text: "Chat, se vocês estão curtindo, já sabem: compartilha, porque…" },
      { speaker: "chat", text: "@lia_neon: A VERDADE NÃO SE ESCONDE PRA SEMPRE\n@marcos77: a verdade não se esconde pra sempre!!" },
      { speaker: "roberto", text: "Isso aí! Decoraram, hein?" },
    ],
    next: "cena_15",
  },
  cena_15: {
    img: "cena_15",
    lines: [
      { speaker: "roberto", if: "espaco", text: "Aquele garoto não estava brincando, Juan. O professor dele sumiu." },
      { speaker: "juan", if: "espaco&desaparecidos", text: "Igual à vizinha da Dona Marta." },
      { speaker: "roberto", if: "transmissao", text: "Você acha que alguém vai invadir a rede oficial?" },
      { speaker: "juan", if: "transmissao", text: "Acho que alguém já está dentro." },
      { speaker: "roberto", text: "Última parada: vamos fechar a live na avenida central, com a muralha de fundo." },
    ],
    next: "cena_16",
  },
  cena_16: {
    img: "cena_16",
    lines: [
      { speaker: "", text: "O metrô freia de repente. As luzes do vagão piscam três vezes." },
      { speaker: "roberto", text: "O que foi isso?" },
      { speaker: "juan", text: "Todas as câmeras da linha piscaram juntas. Ao mesmo tempo." },
    ],
    next: "cena_17",
  },

  // ======================== O AVISO ========================
  cena_17: {
    img: "cena_17",
    lines: [
      { speaker: "", text: "Quando saem do metrô, os barulhos em volta diminuem. Juan desacelera até parar no meio da avenida." },
      { speaker: "roberto", text: "Juan?" },
      { speaker: "", text: "Ele ergue o rosto." },
      { speaker: "juan", text: "Escuta." },
    ],
    next: "cena_18",
  },
  cena_18: {
    img: "cena_18",
    lines: [
      { speaker: "", text: "Roberto abre a boca para perguntar o quê, mas então percebe. Por um instante, a cidade está calada." },
      { speaker: "", text: "As luzes dos prédios piscam. Telas desligam e voltam a brilhar." },
      { speaker: "juan", text: "Não é uma falha. Alguém tomou todas as telas da cidade ao mesmo tempo." },
      { speaker: "roberto", if: "eco", text: "O Eco…" },
    ],
    next: "cena_19",
  },
  cena_19: {
    img: "cena_19",
    lines: [
      { speaker: "", text: "Pulseiras holográficas vibram em sincronia no pulso de cada pessoa na rua." },
      { speaker: "", text: "A transmissão do Ponto Cego falha por alguns segundos antes de a imagem estabilizar." },
      { speaker: "chat", text: "@marcos77: minha pulseira tá vibrando sozinha\n@zero.b: a minha tbm\n@lia_neon: o que tá acontecendo???" },
    ],
    next: "cena_20",
  },
  cena_20: {
    img: "cena_20",
    lines: [
      { speaker: "", text: "Uma mensagem toma conta da cidade inteira. Em volta, as pessoas param no meio da rua." },
    ],
    next: "cena_21",
  },
  cena_21: {
    img: "cena_21",
    lines: [
      { speaker: "", text: "Roberto sente o estômago gelar. Em volta deles, ninguém se move, respira ou cochicha." },
      { speaker: "", text: "Então, a mensagem muda." },
    ],
    next: "cena_22",
  },
  cena_22: {
    img: "cena_22",
    lines: [
      { speaker: "", text: "Uma mulher deixa as compras caírem no chão. Um homem começa a rir. Outro cai de joelhos." },
      { speaker: "", text: "Alguém começa a chorar. E as esferas continuam gravando." },
    ],
    next: "cena_23",
  },

  // ======================== ESCOLHA D — O FIM DA LIVE ========================
  cena_23: {
    img: "cena_23",
    lines: [
      { speaker: "", text: "As duas esferas giram para os jovens, boquiabertos no meio da avenida." },
      { speaker: "juan", text: "Roberto… a gente ainda está ao vivo." },
      { speaker: "chat", text: "@lia_neon: isso é real???\n@zero.b: NÃO DESLIGA\n@marcos77: desliga e vai pra casa, sério" },
      { speaker: "roberto", if: "muralha", text: "“Foi feita para nos impedir de sair”… O Seu Elias sabia de alguma coisa." },
      { speaker: "juan", if: "ponto_cego", text: "O ponto cego da praça. Alguém está apagando lugares do mapa. Talvez seja por isso." },
      { speaker: "roberto", if: "espaco|desaparecidos", text: "As pessoas que sumiram… será que elas sabiam?" },
      { speaker: "juan", if: "transmissao", text: "O sinal que eu vi no boletim era este. Estava esperando a hora certa." },
      { speaker: "roberto", text: "Juan, o que a gente faz?" },
    ],
    choices: [
      { label: "Continuar transmitindo e ir atrás da origem do sinal", to: "final_a", set: ["continuou"] },
      { label: "Encerrar a live e tirar o Juan dali", to: "final_b" },
    ],
  },

  final_a: {
    img: "cena_23",
    lines: [
      { speaker: "roberto", text: "Chat… a gente não vai desligar. Se alguém quer que a cidade inteira veja isso, a gente vai mostrar quem está por trás." },
      { speaker: "juan", text: "Já estou rastreando a origem do sinal." },
      { speaker: "", text: "Doze mil espectadores viram cem mil em menos de um minuto." },
      { speaker: "eco", if: "eco|transmissao", text: "Vocês enxergam o que ninguém enxerga. Amanhã, procurem o ponto cego." },
      { speaker: "", text: "E, em algum lugar da cidade, alguém também estava assistindo." },
    ],
    end: true,
    endTitle: "Fim do Capítulo 1 — A verdade não se esconde",
  },
  final_b: {
    img: "cena_23",
    lines: [
      { speaker: "roberto", text: "Gente… a gente vai encerrar por aqui. Fiquem em casa. Fiquem juntos." },
      { speaker: "", text: "A luz da esfera se apaga." },
      { speaker: "juan", text: "Você nunca encerrou uma live antes." },
      { speaker: "roberto", text: "Eu nunca tive tanto medo de perder alguém antes." },
      { speaker: "eco", if: "eco|transmissao", text: "Desligar não apaga o que vocês viram. Amanhã, procurem o ponto cego." },
      { speaker: "", text: "Mas a esfera, mesmo apagada, continuava gravando." },
    ],
    end: true,
    endTitle: "Fim do Capítulo 1 — Fora do ar",
  },
};
