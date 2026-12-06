// =====================================================================
//  ROTEIRO DA HISTÓRIA — edite este arquivo para mudar ordem e textos.
//
//  Cada cena tem:
//    img:    nome do arquivo em /img (sem a extensão .webp)
//    text:   legenda/diálogo exibido embaixo (pode deixar "")
//    next:   id da próxima cena (avança ao clicar)
//    choices: em vez de "next", uma lista de botões { label, to }
//    end:    true para mostrar a tela de "Fim"
//
//  ATENÇÃO: a ordem e as escolhas abaixo são PROVISÓRIAS.
// =====================================================================

const STORY_TITLE = "Caçados Pelo Fim";
const STORY_SUBTITLE = "Ponto Cego";
const START = "cena";

const SCENES = {
  cena:    { img: "cena",    text: "", next: "cena_1" },
  cena_1:  { img: "cena_1",  text: "", next: "cena_2" },
  cena_2:  { img: "cena_2",  text: "", next: "cena_3" },
  cena_3:  { img: "cena_3",  text: "", next: "cena_4" },
  cena_4:  { img: "cena_4",  text: "", next: "cena_5" },
  cena_5:  { img: "cena_5",  text: "", next: "cena_6" },
  cena_6:  { img: "cena_6",  text: "", next: "cena_7" },
  cena_7:  { img: "cena_7",  text: "", next: "cena_8" },
  cena_8:  { img: "cena_8",  text: "", next: "cena_9" },
  cena_9:  { img: "cena_9",  text: "", next: "cena_10" },
  cena_10: { img: "cena_10", text: "", next: "cena_11" },
  cena_11: { img: "cena_11", text: "", next: "cena_12" },
  cena_12: { img: "cena_12", text: "", next: "cena_13" },
  cena_13: { img: "cena_13", text: "", next: "cena_14" },
  cena_14: { img: "cena_14", text: "", next: "cena_15" },
  cena_15: { img: "cena_15", text: "", next: "cena_16" },
  cena_16: { img: "cena_16", text: "", next: "cena_17" },
  cena_17: { img: "cena_17", text: "", next: "cena_18" },
  cena_18: { img: "cena_18", text: "", next: "cena_19" },
  cena_19: { img: "cena_19", text: "", next: "cena_20" },
  cena_20: { img: "cena_20", text: "", next: "cena_21" },
  cena_21: { img: "cena_21", text: "", next: "cena_22" },
  cena_22: { img: "cena_22", text: "", next: "cena_23" },
  cena_23: {
    img: "cena_23",
    text: "O que você faz?",
    choices: [
      { label: "Escolha A", to: "escolha_a" },
      { label: "Escolha B", to: "escolha_b1" },
      { label: "Escolha C", to: "escolha_c1" },
    ],
  },

  // --- Caminho A (com uma segunda escolha: A1 ou A2) ---
  escolha_a: {
    img: "cena_23",
    text: "E agora?",
    choices: [
      { label: "Opção A1", to: "escolha_a1_1" },
      { label: "Opção A2", to: "escolha_a2_1" },
    ],
  },
  escolha_a1_1: { img: "escolha_a1_1", text: "", next: "escolha_a1_2" },
  escolha_a1_2: { img: "escolha_a1_2", text: "", end: true },
  escolha_a2_1: { img: "escolha_a2_1", text: "", next: "escolha_a2_2" },
  escolha_a2_2: { img: "escolha_a2_2", text: "", end: true },

  // --- Caminho B ---
  escolha_b1: { img: "escolha_b1", text: "", next: "escolha_b2" },
  escolha_b2: { img: "escolha_b2", text: "", end: true },

  // --- Caminho C ---
  escolha_c1: { img: "escolha_c1", text: "", next: "escolha_c2" },
  escolha_c2: { img: "escolha_c2", text: "", end: true },
};
