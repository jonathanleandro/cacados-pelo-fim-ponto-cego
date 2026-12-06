// =====================================================================
//  ROTEIRO DA HISTÓRIA — edite este arquivo para mudar ordem e textos.
//
//  Cada cena tem:
//    img:    nome do arquivo em /img (sem a extensão .webp)
//    speaker: nome de quem fala (aparece acima do texto; "" = narração)
//    text:   legenda/diálogo exibido na caixa (pode deixar "" para não mostrar a caixa)
//            use \n para quebrar linha
//    pos:    "top" para mostrar a caixa no alto da tela (padrão: embaixo)
//    next:   id da próxima cena (avança ao clicar)
//    choices: em vez de "next", uma lista de botões { label, to }
//    end:    true para mostrar a tela de "Fim"
// =====================================================================

const STORY_TITLE = "Caçados Pelo Fim";
const STORY_SUBTITLE = "Ponto Cego";
const START = "cena_1";

const SCENES = {
  cena_1: { img: "cena_1", speaker: "", text: "[Texto da Cena 1]", next: "cena_2" },
  cena_2: { img: "cena_2", speaker: "", text: "[Texto da Cena 2]", next: "cena_3" },
  cena_3: { img: "cena_3", speaker: "", text: "[Texto da Cena 3]", next: "cena_4" },
  cena_4: { img: "cena_4", speaker: "", text: "[Texto da Cena 4]", next: "cena_5" },

  // ---------- Escolha A ----------
  cena_5: {
    img: "cena_5",
    speaker: "",
    text: "[Texto da Cena 5 — pergunta antes da escolha]",
    choices: [
      { label: "[Opção A1]", to: "escolha_a1_1" },
      { label: "[Opção A2]", to: "escolha_a2_1" },
    ],
  },
  escolha_a1_1: { img: "escolha_a1_1", speaker: "", text: "[Texto da Escolha A1 – 1]", next: "escolha_a1_2" },
  escolha_a1_2: { img: "escolha_a1_2", speaker: "", text: "[Texto da Escolha A1 – 2]", next: "cena_6" },
  escolha_a2_1: { img: "escolha_a2_1", speaker: "", text: "[Texto da Escolha A2 – 1]", next: "escolha_a2_2" },
  escolha_a2_2: { img: "escolha_a2_2", speaker: "", text: "[Texto da Escolha A2 – 2]", next: "cena_6" },

  cena_6: { img: "cena_6", speaker: "", text: "[Texto da Cena 6]", next: "cena_7" },
  cena_7: { img: "cena_7", speaker: "", text: "[Texto da Cena 7]", next: "cena_8" },
  cena_8: { img: "cena_8", speaker: "", text: "[Texto da Cena 8]", next: "cena_9" },

  // ---------- Escolha B ----------
  cena_9: {
    img: "cena_9",
    speaker: "",
    text: "[Texto da Cena 9 — pergunta antes da escolha]",
    choices: [
      { label: "[Opção B1]", to: "escolha_b1" },
      { label: "[Opção B2]", to: "escolha_b2" },
    ],
  },
  escolha_b1: { img: "escolha_b1", speaker: "", text: "[Texto da Escolha B1]", next: "cena_10" },
  escolha_b2: { img: "escolha_b2", speaker: "", text: "[Texto da Escolha B2]", next: "cena_10" },

  cena_10: { img: "cena_10", speaker: "", text: "[Texto da Cena 10]", next: "cena_11" },
  cena_11: { img: "cena_11", speaker: "", text: "[Texto da Cena 11]", next: "cena_12" },
  cena_12: { img: "cena_12", speaker: "", text: "[Texto da Cena 12]", next: "cena_13" },

  // ---------- Escolha C ----------
  cena_13: {
    img: "cena_13",
    speaker: "",
    text: "[Texto da Cena 13 — pergunta antes da escolha]",
    choices: [
      { label: "[Opção C1]", to: "escolha_c1" },
      { label: "[Opção C2]", to: "escolha_c2" },
    ],
  },
  escolha_c1: { img: "escolha_c1", speaker: "", text: "[Texto da Escolha C1]", next: "cena_14" },
  escolha_c2: { img: "escolha_c2", speaker: "", text: "[Texto da Escolha C2]", next: "cena_14" },

  cena_14: { img: "cena_14", speaker: "", text: "[Texto da Cena 14]", next: "cena_15" },
  cena_15: { img: "cena_15", speaker: "", text: "[Texto da Cena 15]", next: "cena_16" },
  cena_16: { img: "cena_16", speaker: "", text: "[Texto da Cena 16]", next: "cena_17" },
  cena_17: { img: "cena_17", speaker: "", text: "[Texto da Cena 17]", next: "cena_18" },
  cena_18: { img: "cena_18", speaker: "", text: "[Texto da Cena 18]", next: "cena_19" },
  cena_19: { img: "cena_19", speaker: "", text: "[Texto da Cena 19]", next: "cena_20" },
  cena_20: { img: "cena_20", speaker: "", text: "[Texto da Cena 20]", next: "cena_21" },
  cena_21: { img: "cena_21", speaker: "", text: "[Texto da Cena 21]", next: "cena_22" },
  cena_22: { img: "cena_22", speaker: "", text: "[Texto da Cena 22]", next: "cena_23" },
  cena_23: { img: "cena_23", speaker: "", text: "[Texto da Cena 23]", end: true },
};
