// =====================================================================
//  ROTEIRO — Caçados Pelo Fim · Ponto Cego
//  Gerado pelo editor do site (abra o site com ?editar para alterar).
//
//  Cada cena (uma imagem) tem:
//    img:     nome do arquivo em /img (sem .webp)
//    lines:   lista de falas { speaker, text, name?, clue?, if?, pos? }
//               speaker: chave de CHARACTERS ("" = narração)
//               name:    nome na etiqueta só nesta fala (opcional)
//               clue:    pista revelada quando esta fala aparece (chave de CLUES)
//               if:      só aparece com a pista/marca: "x", "!x" (sem), "a|b" (qualquer), "a&b" (as duas)
//               pos:     "top" para a caixa no alto da tela
//               sfx:     efeito sonoro ao mostrar a fala (ex.: "siren" ou "static,glitch")
//    music:   música a partir desta cena (continua nas seguintes até outra cena trocar; "none" = silêncio)
//    next:    próxima cena (depois da última fala)
//    choices: [{ label, to, set? }] — set: marcas de decisão que a escolha liga
//    end:     true → tela de fim
//             endStyle:   "fim" (padrão), "gameover" ou "continua"
//             endHeading: título grande (padrão: Fim / Game Over / Continua…)
//             endTitle:   subtítulo · endNote: linha menor · endKicker: texto acima do título
// =====================================================================

const STORY_TITLE = "Caçados Pelo Fim";
const STORY_SUBTITLE = "Ponto Cego";
const START = "cena_1";

// Nome exibido na etiqueta e cor da etiqueta de cada personagem
const CHARACTERS = {
  roberto: { name: "Roberto", color: "#f0a12b" },
  juan: { name: "Juan", color: "#3aa0ff" },
  chat: { name: "Chat ao vivo", color: "#b06cff", style: "chat" },
  elias: { name: "Seu Elias", color: "#c9c4b8" },
  marta: { name: "Dona Marta", color: "#ff6b5a" },
  homem: { name: "Homem ao lado", color: "#8d8a83" },
  bruno: { name: "Bruno", color: "#5fd0b0" },
  vendedor: { name: "Vendedor", color: "#8d8a83" },
  estudante: { name: "Estudante", color: "#9fc3ff" },
  redeneo: { name: "Rede Neo", color: "#e2412b" },
  eco: { name: "Eco", color: "#e2412b", style: "glitch" },
  personagem: { name: "???", color: "#9fc3ff" },
  velho: { name: "Velho", color: "#9fc3ff" },
  vendedora: { name: "Vendedora", color: "#9fc3ff" },
  homem_a_frente: { name: "Homem a frente", color: "#9fc3ff" },
  vendedor_a_frente: { name: "Vendedor a frente", color: "#9fc3ff" },
  vendedor_2: { name: "Vendedor", color: "#9fc3ff" },
  passageiro: { name: "Passageiro", color: "#9fc3ff" },
  passageira: { name: "Passageira", color: "#9fc3ff" },
};

// Pistas: descobertas nas falas (clue) e listadas no caderno e na tela de fim
const CLUES = {
  muralha: { name: "A muralha é uma gaiola", text: "O velho do tabuleiro ajudou a erguer a muralha: ela não foi feita para proteger, e sim para impedir a saída." },
  desaparecidos: { name: "Gente que some", text: "A vendedora de frutas: todo dia alguém desaparece do trabalho. A vizinha dela sumiu e a casa foi esvaziada no mesmo dia." },
  base_militar: { name: "Escoltas para a base militar", text: "O vendedor de legumes: um amigo policial escolta pessoas para a base militar, sem explicação dos superiores." },
  professor: { name: "O professor que sumiu", text: "O estudante: o professor dizia que antes da muralha dava pra ver o mar. Na semana seguinte, não voltou para a escola." },
  alexia: { name: "Alexia Dias Ferreira", text: "A filha do conselheiro preso por vazar documentos está desaparecida." },
  realocacao: { name: "Realocação para lugar nenhum", text: "Dez mil pessoas foram \"realocadas\" para novas áreas, mas não existe bairro novo no mapa há três anos." },
  transmissao: { name: "Sinal infiltrado", text: "A imagem do boletim oficial estava meio segundo atrasada: alguém entrou por baixo da transmissão." },
};

// Marcas de decisão: ligadas pelas escolhas (set), valem nas condições (if), não são pistas
const FLAGS = {
  continuou: "O jogador decidiu continuar a live no final",
};

const SCENES = {
  cena_1: {
    img: "cena_1",
    music: "menu",
    lines: [
      { speaker: "", text: "Neo-América. Uma das últimas 3 cidades restantes erguida sobre o que sobrou da última guerra." },
      { speaker: "", text: "Ao fundo, a muralha corta o horizonte até onde a vista alcança. Em volta, anúncios holográficos pintam as avenidas com cores vibrantes." },
    ],
    next: "cena_0",
  },

  cena_0: {
    img: "cena",
    lines: [
      { speaker: "personagem", text: "Juan, já estamos ao vivo?" },
      { speaker: "", text: "O rapaz ajusta o casaco enquanto encara o amigo." },
      { speaker: "juan", text: "Em três… dois…" },
    ],
    next: "cena_2",
  },

  cena_2: {
    img: "cena_2",
    music: "rua",
    lines: [
      { speaker: "", sfx: "live", text: "Após um sinal sonoro uma luz azul pulsa em sua frente. Em seguida, uma transmissão se inicia." },
      { speaker: "roberto", text: "Boa tarde, Neo-América! Aqui é o Roberto, e vocês estão no Ponto Cego!" },
      { speaker: "roberto", text: "Hoje a pauta é a que vocês pediram a semana inteira: a muralha, os vazamentos do hacker e o que se espera do futuro." },
      { speaker: "chat", text: "@lia_neon: FINALMENTE\n@zero.b: cuidado com o que vcs falam aí kkkk\n@marcos77: cadê o Juan??" },
    ],
    next: "cena_3",
  },

  cena_3: {
    img: "cena_3",
    lines: [
      { speaker: "roberto", text: "Calma, gente, ele tá aqui. Diz oi, Juan." },
      { speaker: "juan", text: "Oi." },
      { speaker: "", text: "O visor de Juan grava Roberto. " },
      { speaker: "roberto", text: "Para aqueles que não sabem, Juan é cego, mas não nasceu assim. Mas graças a tecnologia pós guerra ele é capaz ver o mundo de uma forma que ninguém mas consegue." },
    ],
    next: "cena_4",
  },

  cena_4: {
    img: "cena_4",
    lines: [
      { speaker: "", text: "Os comentários sobem tão rápido que viram um borrão de luz na pulseira de Roberto." },
      { speaker: "roberto", text: "Doze mil pessoas assistindo… é recorde!" },
      { speaker: "roberto", text: "Não posso entrar em detalhes sobre Juan @Nuubmaster, é complicado." },
      { speaker: "roberto", text: "Sim @Nicklink já vamos sair para as entrevistas." },
      { speaker: "roberto", text: "Não @Tomastur.... Boa tentativa." },
    ],
    next: "cena_5",
  },

  cena_5: {
    img: "cena_5",
    lines: [
      { speaker: "", text: "A dupla atravessa a avenida principal rumo à praça, um dos poucos lugares da cidade onde ainda crescem árvores." },
      { speaker: "roberto", text: "Parece que encontramos dois candidatos para entrevista." },
      { speaker: "roberto", text: "Chat, vocês decidem. Quem a gente segue?" },
    ],
    choices: [
      { label: "Entrevistar o senhor com o tabuleiro", to: "escolha_a1_1" },
      { label: "Entrevistar o cachorro caramelo", to: "escolha_a2_1" },
    ],
  },

  escolha_a1_1: {
    img: "escolha_a1_1",
    music: "misterio",
    lines: [
      { speaker: "", text: "O senhor move as peças de um tabuleiro holográfico.  Segundos se passas até que elas se movem em resposta a sua jogada. " },
    ],
    next: "escolha_a1_1_b",
  },

  escolha_a1_1_b: {
    img: "escolha_a1_1",
    lines: [
      { speaker: "", text: "Ao se aproximarem, percebem que parte do rosto dele é marcada por queimaduras e cicatrizes." },
    ],
    next: "escolha_a1_1_b_b",
  },

  escolha_a1_1_b_b: {
    img: "cena_6",
    lines: [
      { speaker: "roberto", text: "Com licença senhor, posso fazer uma pergunta?" },
    ],
    next: "escolha_a1_1_b_b_b",
  },

  escolha_a1_1_b_b_b: {
    img: "escolha_a1_1x",
    lines: [
      { speaker: "velho", text: "Já fez." },
    ],
    next: "escolha_a1_1_b_b_b_b",
  },

  escolha_a1_1_b_b_b_b: {
    img: "cena_7",
    lines: [
      { speaker: "juan", text: "..." },
    ],
    next: "escolha_a1_1_b_b_b_b_b",
  },

  escolha_a1_1_b_b_b_b_b: {
    img: "cena_6",
    lines: [
      { speaker: "", text: "Roberto ri e se aproxima do idoso" },
      { speaker: "roberto", text: "O que o senhor acha da muralha?" },
    ],
    next: "escolha_a1_2",
  },

  escolha_a1_2: {
    img: "escolha_a1_2x",
    lines: [
      { speaker: "", text: "O homem ergue os olhos e passa a encarar a dupla" },
      { speaker: "velho", text: "Ela não foi feita para nos proteger." },
      { speaker: "roberto", text: "Não?" },
      { speaker: "velho", clue: "muralha", text: "Foi feita para nos impedir de sair." },
      { speaker: "", text: "O silêncio se instala na transmissão. Até os comentários diminuem por alguns instantes." },
      { speaker: "velho", text: "Eu ajudei a levantar aquela parede, garoto. A gente achava que que estava construindo um escudo. Mas na verdade é uma gaiola elegante." },
      { speaker: "elias", text: "E você, menino dos olhos de vidro… já tentou olhar para o outro lado dela?" },
      { speaker: "juan", text: "Já. Fora os acampamentos dos não cadastrados, não sobrou mais nada." },
      { speaker: "velho", text: "Pois é. Pense nisso. Se não há mais nada, do que a muralha ainda nos protege." },
    ],
    next: "escolha_a1_2_b",
  },

  escolha_a1_2_b: {
    img: "cena_7",
    lines: [
      { speaker: "roberto", text: "Dos aliens. Eles ainda podem voltar e nos atacar de novo." },
    ],
    next: "escolha_a1_2_b_b",
  },

  escolha_a1_2_b_b: {
    img: "escolha_a1_2x",
    lines: [
      { speaker: "velho", text: "Mas se o derrotamos como o governo disso, por qual motivo eles iriam retornar?" },
      { speaker: "", sfx: "siren", text: "Uma sirene ressoa entre os prédios. Policias e bombeiros cortam as ruas em um zumbido." },
      { speaker: "", text: "A dupla agradece ao velho e seguem em frente." },
    ],
    next: "cena_6",
  },

  escolha_a2_1: {
    img: "escolha_a2_1x",
    lines: [
      { speaker: "", text: "O cachorro caramelo que brinca com a própria cauda no meio do gramado para assim que a dupla se aproxima." },
    ],
    next: "escolha_a2_1_b",
  },

  escolha_a2_1_b: {
    img: "cena_6",
    lines: [
      { speaker: "roberto", text: "Oi, amigão. Cadê o seu dono?" },
    ],
    next: "escolha_a2_1_b_b",
  },

  escolha_a2_1_b_b: {
    img: "escolha_a2_1x",
    lines: [
      { speaker: "", text: "O cachorro inclina a cabeça." },
      { speaker: "", text: "Roberto se agacha devagar e tira do bolso meia barra de proteína." },
      { speaker: "", text: "O cachorro dá dois passos cautelosos e cheira o ar." },
      { speaker: "roberto", text: "Isso. Vem. Chat, ele tá vindo." },
      { speaker: "chat", text: "@lia_neon: QUE COISA MAIS LINDA\n@marcos77: adota ele roberto\n@zero.b: por que ele tá olhando pra câmera assim?" },
      { speaker: "", text: "As orelhas do cachorro se erguem de uma vez. Ele vira a cabeça para as árvores." },
    ],
    next: "escolha_a2_1_b_b_b",
  },

  escolha_a2_1_b_b_b: {
    img: "escolha_a2_2",
    lines: [
      { speaker: "", sfx: "bark", text: "O cachorro solta um latido curto e dispara pela trilha, sem olhar para trás." },
      { speaker: "roberto", text: "Bom chat, não foi dessa vez que conseguimos entrevistar um cachorro." },
      { speaker: "roberto", text: "Ainda está na lista de seres a entrevistar, com os aliens ocupando o topo" },
    ],
    next: "escolha_a2_2",
  },

  escolha_a2_2: {
    img: "escolha_a2_2",
    lines: [
      { speaker: "chat", text: "@zero.b: Não vejo a hora!\n@lia_neon: Se conseguirem, mando 1.000 créditos ao vivo." },
    ],
    next: "cena_6",
  },

  cena_6: {
    img: "cena_5",
    music: "rua",
    lines: [
      { speaker: "roberto", text: "É isso ai, chat, ninguém pode dizer que essa live tá parada!" },
    ],
    next: "cena_6_b",
  },

  cena_6_b: {
    img: "cena_5",
    lines: [
      { speaker: "roberto", if: "muralha", text: "A gente mal começou e já ganhou uma frase pra camiseta: “Topa a entrevista?\"." },
    ],
    next: "cena_8",
  },

  cena_8: {
    img: "cena_8",
    music: "misterio",
    lines: [
      { speaker: "", text: "A cidade fica mais cheia à medida que a noite avança. Barracas iluminadas por néon se espalham pelas ruas." },
      { speaker: "vendedor", text: "Bateria de pulseira, três por dez! Três por dez!" },
      { speaker: "", text: "Vendedores anunciam seus produtos ao longo da rua." },
      { speaker: "", text: "Gente de todo tipo atravessa os corredores: operários saindo do turno, estudantes com mochilas, refugiados que ainda carregam tudo o que têm nas costas." },
    ],
    next: "cena_9",
  },

  cena_9: {
    img: "cena_9",
    lines: [
      { speaker: "roberto", text: "Chat, já sabem o procedimento. Vamos perguntar o que o povo acha dos vazamentos." },
      { speaker: "roberto", text: "Duas barracas a frente. A mulher das frutas ou o homem dos legumes." },
      { speaker: "roberto", text: "E então, quem vai ser?" },
    ],
    choices: [
      { label: "Entrevistar a mulher das frutas", to: "escolha_b1" },
      { label: "Abordar o homem dos legumes", to: "escolha_b2" },
    ],
  },

  escolha_b1: {
    img: "escolha_b1x",
    lines: [
      { speaker: "vendedora", text: "Atrás da bancada está uma mulher de uns quarenta anos. Ela para de organizar as frutas assim que vê a dupla." },
    ],
    next: "escolha_b1_b",
  },

  escolha_b1_b: {
    img: "cena_10",
    lines: [
      { speaker: "roberto", text: "Com licença dona, uma pergunta rápida! Você acredita nos vazamentos?" },
    ],
    next: "escolha_b1_b_b",
  },

  escolha_b1_b_b: {
    img: "escolha_b1x",
    lines: [
      { speaker: "", text: "Ela solta uma risada." },
      { speaker: "vendedora", text: "Claro que acredito." },
      { speaker: "roberto", text: "Mesmo?" },
      { speaker: "vendedora", text: "Todo dia o pessoal que passa por aqui diz que alguém do trabalho desapareceu." },
      { speaker: "vendedora", text: "Quando não é isso, falam que existe uma conspiração em andamento pela cidade e que o prefeito está por trás disso." },
    ],
    next: "escolha_b1_b_b_b",
  },

  escolha_b1_b_b_b: {
    img: "escolha_b2",
    lines: [
      { speaker: "vendedor_a_frente", text: "Fale baixo." },
    ],
    next: "escolha_b1_b_b_b_b",
  },

  escolha_b1_b_b_b_b: {
    img: "escolha_b1x",
    lines: [
      { speaker: "", text: "A mulher revira os olhos." },
      { speaker: "vendedora", text: "Pra quê? Eles já escutam tudo mesmo." },
      { speaker: "vendedora", clue: "desaparecidos", text: "Minha vizinha sumiu na terça. No mesmo dia esvaziaram a casa dela. Nem o peixinho dourado ficou para trás." },
      { speaker: "vendedora", text: "Guardem minhas palavras meninos. Antes que eu também desapareça." },
    ],
    next: "cena_10",
  },

  escolha_b2: {
    img: "escolha_b2x",
    lines: [
      { speaker: "", text: "O homem atrás da barraca não sorri. A única luz forte vem do painel às suas costas." },
      { speaker: "vendedor_2", text: "Vazem daqui." },
    ],
    next: "escolha_b2_b",
  },

  escolha_b2_b: {
    img: "cena_11",
    lines: [
      { speaker: "roberto", text: "A gente só quer uma opinião sobre os vazamentos. Rapidinho." },
    ],
    next: "escolha_b2_b_b",
  },

  escolha_b2_b_b: {
    img: "escolha_b2x",
    lines: [
      { speaker: "vendedor_2", text: "Opinião dá problema. Vocês são o que, jornalistas?" },
      { speaker: "roberto", text: "Quase isso..." },
      { speaker: "", text: "Ele se inclina sobre as caixas e baixa a voz, falando direto para Juan." },
      { speaker: "vendedor_2", clue: "base_militar", text: "Tenho um amigo na polícia. Ele tem escoltado pessoas para a base militar. Sempre que questiona ao superior, o mandam apenas seguir as ordens." },
      { speaker: "roberto", text: "Quem são essas pessoas? Poderia nos dar mais detalhes?" },
      { speaker: "vendedor_2", text: "Já falei demais. Agora levem uma maçã e saiam da minha barraca." },
    ],
    next: "cena_10",
  },

  cena_10: {
    img: "cena_11",
    lines: [
      { speaker: "roberto", if: "desaparecidos", text: "Uma vizinha que some e uma casa esvaziada no mesmo dia. Chat, guardem essa informação." },
      { speaker: "roberto", if: "base_militar", text: "Uma maça por informação. Chat, essa noite promete. Próxima parada, estação central!" },
    ],
    next: "cena_12",
  },

  cena_12: {
    img: "cena_12",
    lines: [
      { speaker: "", text: "A dupla segue para a estação." },
      { speaker: "", text: "A forma mais rápida e eficiente de chegar a qualquer setor da cidade." },
    ],
    next: "cena_13",
  },

  cena_13: {
    img: "cena_13",
    lines: [
      { speaker: "", text: "Dentro do vagão abarrotado, as luzes brancas deixam os rostos em volta pálidos." },
      { speaker: "roberto", text: "Vagão cheio, chat. Perfeito pra pesquisa de opinião." },
      { speaker: "roberto", text: "Tem um estudante perto da porta que não para de encarar. Mas a tela do teto vai entrar com um boletim oficial em dez segundos. O que acham?" },
    ],
    choices: [
      { label: "Fazer uma pergunta ao estudante", to: "escolha_c1" },
      { label: "Gravar o boletim oficial na tela", to: "escolha_c2" },
    ],
  },

  escolha_c1: {
    img: "cena_13",
    lines: [
      { speaker: "", text: "Roberto aproxima de um garoto de uniforme escolar. Ele dá um passo para trás." },
      { speaker: "estudante", text: "Não mostra o meu rosto. Por favor." },
      { speaker: "juan", text: "Pode deixar." },
    ],
    next: "escolha_c1_b_2",
  },

  escolha_c1_b_2: {
    img: "escolha_c1x",
    lines: [
      { speaker: "", text: "Juan move os dedos no ar. Na transmissão, o rosto do garoto vira uma sombra escura, sem traços." },
    ],
    next: "escolha_c1_b",
  },

  escolha_c1_b: {
    img: "cena_14",
    lines: [
      { speaker: "roberto", text: "Pronto, ninguém sabe quem você é. Então me diz… como você imagina o futuro?" },
    ],
    next: "escolha_c1_b_b",
  },

  escolha_c1_b_b: {
    img: "escolha_c1x",
    lines: [
      { speaker: "", text: "O garoto hesita. Olha em volta antes de responder." },
      { speaker: "estudante", text: "Eu penso… que seria melhor se todos vivessem no espaço." },
      { speaker: "roberto", text: "Por quê?" },
      { speaker: "estudante", text: "Porque ninguém mais parece feliz em morar aqui na cidade." },
      { speaker: "", text: "O vagão mergulha em silêncio." },
      { speaker: "estudante", text: "Foi o meu professor que falou isso. Ele dizia que antes da muralha dava pra ver o mar daqui." },
      { speaker: "estudante", clue: "professor", text: "Na semana seguinte, ele não voltou pra escola." },
    ],
    next: "escolha_c1_b_b_b",
  },

  escolha_c1_b_b_b: {
    img: "cena_13",
    lines: [
      { speaker: "", text: "O metrô diminui a velocidade. O garoto puxa a alça da mochila e vai para a porta. Uma vez que se abrem, ele some na multidão da plataforma." },
    ],
    next: "cena_14",
  },

  escolha_c2: {
    img: "escolha_c2x",
    lines: [
      { speaker: "redeneo", sfx: "news", text: "Boa noite, cidadãos de Neo-América. Aqui é Vanessa Vasques com as notícias." },
      { speaker: "", text: "Primeira notícia: o Prefeito reafirma que os chamados “vazamentos” são falsificações produzidas por um hacker criminoso interessado em espalhar o pânico." },
      { speaker: "", text: "Compartilhar esse material é crime contra a ordem pública. Denúncias anônimas pelo canal oficial podem gerar recompensa caso leve a captura do suspeito.\n" },
      { speaker: "passageiro", text: "É mais fácil capturar um alien." },
      { speaker: "redeneo", text: "O julgamento do conselheiro da cidade Yan Dias Ferreira por conspiração governamental foi adiado para a próxima semana." },
      { speaker: "redeneo", text: "Segundo as informações, Ferreira repassava documentos sigilosos a grupos criminosos e é apontado como uma das fontes dos falsos vazamentos.\n" },
      { speaker: "", clue: "alexia", text: "A filha do conselheiro, Alexia Dias Ferreira, de vinte e quatro anos, continua desaparecida." },
      { speaker: "redeneo", text: "Qualquer informação sobre o paradeiro dela deve ser enviada aos canais oficiais." },
      { speaker: "passageira", text: "Primeiro pessoas desaparecem, agora um dos fundadores da cidade é preso. O que está acontecendo nesta cidade?" },
      { speaker: "passageiro", text: "Tão dizendo nas redes que vai haver um pronunciamento sobre os eventos." },
      { speaker: "redeneo", text: "Próxima notícia: o Programa de Realocação Voluntária ultrapassou dez mil participantes este ano. Famílias inteiras já foram transferidas para novas áreas habitacionais." },
      { speaker: "passageiro", clue: "realocacao", text: "Novas áreas onde? Não tem nenhum bairro novo no mapa da cidade há três anos." },
      { speaker: "redeneo", text: "Na sequência, a muralha recebeu mais dois quilômetros de reforço na face norte. A administração lembra que o contato com os não cadastrado deve ser evitado para sua segurança." },
    ],
    next: "escolha_c2_b",
  },

  escolha_c2_b: {
    img: "cena_15",
    lines: [
      { speaker: "juan", text: "A imagem dela está atrasada." },
      { speaker: "roberto", text: "Atrasada?" },
      { speaker: "juan", clue: "transmissao", text: "Meio segundo. Tem alguma coisa entrando por baixo da transmissão. Como se alguém estivesse esperando a hora certa." },
      { speaker: "", sfx: "glitch", text: "Por um instante, a apresentadora congela. A tela pisca em vermelho e volta ao normal." },
    ],
    next: "cena_14",
  },

  cena_14: {
    img: "cena_14",
    lines: [
      { speaker: "roberto", text: "Chat, se vocês estão curtindo, já sabem: compartilha, porque…" },
    ],
    next: "cena_15",
  },

  cena_15: {
    img: "cena_15",
    lines: [
      { speaker: "roberto", if: "professor", text: "Aquele garoto não estava brincando, Juan. O professor dele sumiu." },
      { speaker: "juan", if: "professor&desaparecidos", text: "Igual à vizinha da vendedora de frutas." },
      { speaker: "juan", text: "A situação só fica mais estranha." },
      { speaker: "roberto", if: "transmissao", text: "Grande pronunciamento, revelação sobre os desaparecimentos, tem como essa noite ficar melhor?" },
      { speaker: "juan", if: "transmissao", text: "Espero que melhor seja que tudo seja um mal entendido." },
    ],
    next: "cena_15_b",
  },

  cena_15_b: {
    img: "cena_15",
    lines: [
      { speaker: "roberto", text: "Última parada: vamos fechar a live na avenida central, e aguardar o pronunciamento." },
    ],
    next: "cena_16",
  },

  cena_16: {
    img: "cena_13",
    music: "tensao",
    lines: [
      { speaker: "", sfx: "brake,flicker", text: "O metrô freia de repente. As luzes do vagão piscam três vezes." },
      { speaker: "roberto", text: "O que foi isso?" },
      { speaker: "juan", text: "Todas as câmeras da linha piscaram juntas. Ao mesmo tempo." },
    ],
    next: "cena_17",
  },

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
      { speaker: "", sfx: "flicker,static", text: "As luzes dos prédios piscam. Telas desligam e voltam a brilhar." },
      { speaker: "juan", text: "Não é uma falha. Alguém tomou todas as telas da cidade ao mesmo tempo." },
      { speaker: "roberto", if: "base_militar", text: "..." },
    ],
    next: "cena_19",
  },

  cena_19: {
    img: "cena_19",
    lines: [
      { speaker: "", sfx: "vibrate", text: "Pulseiras holográficas vibram em sincronia no pulso de cada pessoa na rua." },
      { speaker: "", sfx: "glitch", text: "A transmissão do Ponto Cego falha por alguns segundos antes de a imagem estabilizar." },
      { speaker: "chat", text: "@marcos77: minha pulseira tá vibrando sozinha\n@zero.b: a minha tbm\n@lia_neon: o que tá acontecendo???" },
    ],
    next: "cena_20",
  },

  cena_20: {
    img: "cena_20",
    lines: [
      { speaker: "", sfx: "static", text: "Uma mensagem toma conta da cidade inteira. Em volta, as pessoas param no meio da rua." },
    ],
    next: "cena_21",
  },

  cena_21: {
    img: "cena_21",
    lines: [
      { speaker: "", sfx: "heart", text: "Roberto sente o estômago gelar. Em volta deles, ninguém se move, respira ou cochicha." },
      { speaker: "", text: "Então, a mensagem muda." },
    ],
    next: "cena_22",
  },

  cena_22: {
    img: "cena_22",
    lines: [
      { speaker: "", sfx: "crowd", text: "Uma mulher deixa as compras caírem no chão. Um homem começa a rir. Outro cai de joelhos." },
      { speaker: "", text: "Alguém começa a chorar." },
    ],
    next: "cena_23",
  },

  cena_23: {
    img: "cena_23",
    lines: [
      { speaker: "roberto", text: "Juan… a gente tá gravando isso?" },
      { speaker: "chat", text: "@lia_neon: isso é real???\n@zero.b: NÃO DESLIGA\n@marcos77: desliga e vai pra casa, sério" },
      { speaker: "roberto", if: "muralha", text: "“Foi feita para nos impedir de sair”… O velho da praça sabia de alguma coisa." },
      { speaker: "juan", if: "transmissao", text: "O sinal que eu vi no boletim era este. Estava esperando a hora certa." },
      { speaker: "juan", text: "Roberto, o que a gente faz?" },
    ],
    choices: [
      { label: "Continuar transmitindo e ir atrás da origem do sinal", to: "final_a", set: ["continuou"] },
      { label: "Encerrar a live e tirar o Roberto dali", to: "final_b" },
    ],
  },

  final_a: {
    img: "cena_23",
    lines: [
      { speaker: "roberto", text: "Chat… a gente não vai desligar. Se alguém quer que a cidade inteira veja isso, a gente vai mostrar quem está por trás." },
    ],
    end: true,
    endStyle: "continua",
    endHeading: "Continua…",
    endTitle: "em Caçados pelo Fim — Neo América",
    endNote: "Fim do Capítulo 1 — A verdade não se esconde",
  },

  final_b: {
    img: "cena_23",
    lines: [
      { speaker: "roberto", text: "Gente… a gente vai encerrar por aqui. Fiquem em casa. Fiquem juntos." },
    ],
    end: true,
    endStyle: "gameover",
    endHeading: "Game Over",
    endTitle: "Fora do ar",
    endNote: "A live foi encerrada antes de descobrirem a verdade",
  },
};
