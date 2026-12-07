// Motor do jogo — Caçados Pelo Fim · Ponto Cego
const $ = (id) => document.getElementById(id);
// Dados gerais do roteiro (o editor pode alterá-los ao vivo)
const STORY = { title: STORY_TITLE, subtitle: STORY_SUBTITLE, start: START };
// Imagens enviadas pelo editor que ainda não chegaram ao GitHub Pages
const IMG_OVERRIDES = {};
const SAVE_KEY = "ponto-cego-save-v3";
const imgs = [$("imgA"), $("imgB")];
// Marcas de decisão (FLAGS no story.js): valem nas condições, mas não aparecem como pistas
const FLAG_INFO = typeof FLAGS !== "undefined" ? FLAGS : {};
// Pista: aceita { name, text } ou só um texto
function clueInfo(k) {
  const c = CLUES[k];
  return typeof c === "string" ? { name: k, text: c } : { name: c?.name || k, text: c?.text || "" };
}
// Estado: cena atual, índice da fala (entre as visíveis) e pistas/marcas obtidas
let front = 0, state = null, trail = [];

const src = (name) => IMG_OVERRIDES[name] || `img/${name}.webp`;
const store = {
  get() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { return null; } },
  set(v) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(v)); } catch {} },
  clear() { try { localStorage.removeItem(SAVE_KEY); } catch {} },
};

// Condição de uma fala: "pista", "!pista", "a|b" (qualquer uma), "a&b" (as duas)
function cond(expr, flags) {
  if (!expr) return true;
  if (expr.includes("|")) return expr.split("|").some(x => cond(x, flags));
  if (expr.includes("&")) return expr.split("&").every(x => cond(x, flags));
  return expr[0] === "!" ? !flags.includes(expr.slice(1)) : flags.includes(expr);
}
// Falas da cena que aparecem com as pistas atuais (aceita o formato antigo com "text")
function visibleLines(scene, flags) {
  const s = SCENES[scene];
  if (!s) return [];
  const lines = s.lines || [{ speaker: s.speaker || "", text: s.text || "" }];
  return lines.filter(l => cond(l.if, flags));
}
const targetsOf = (s) => !s ? [] : s.choices ? s.choices.map(c => c.to) : s.end ? [] : [s.next];

// Distância de cada cena até o início, para a barra de progresso
let depth = {}, maxDepth = 0;
function computeDepth() {
  depth = { [STORY.start]: 0 };
  for (const queue = [STORY.start]; queue.length;) {
    const id = queue.shift();
    for (const t of targetsOf(SCENES[id])) {
      if (t && SCENES[t] && !(t in depth)) { depth[t] = depth[id] + 1; queue.push(t); }
    }
  }
  maxDepth = Math.max(...Object.values(depth));
}
computeDepth();

function preload(id) {
  targetsOf(SCENES[id]).filter(t => SCENES[t]).forEach(t => { const i = new Image(); i.src = src(SCENES[t].img); });
}

// Mostra a fala `line` da cena `scene`; a imagem só troca quando a cena muda de imagem
function render(scene, line, flags, push = true, music) {
  // Cena sem nenhuma fala visível (só falas condicionais) é pulada
  for (let guard = 0; guard < 50 && SCENES[scene]; guard++) {
    const sc = SCENES[scene];
    if (visibleLines(scene, flags).length || sc.choices || sc.end || !SCENES[sc.next]) break;
    scene = sc.next; line = 0;
  }
  const s = SCENES[scene];
  if (!s) { console.error("Cena não encontrada:", scene); return; }
  if (push && state) trail.push({ ...state, flags: [...state.flags] });
  // Música: a da cena, ou a que já estava tocando (o histórico guarda qual era)
  const inherited = music !== undefined ? music : state?.music;
  state = { scene, line, flags: [...flags], music: s.music || inherited || null };
  Sound.music(state.music);

  if (!imgs[front].src.endsWith(src(s.img))) {
    const back = imgs[1 - front];
    back.src = src(s.img);
    back.onload = () => {
      // Proporção da imagem: no celular em pé, a área da imagem acompanha o formato dela
      document.documentElement.style.setProperty("--img-ar", (back.naturalWidth / back.naturalHeight).toFixed(4));
      back.classList.add("on"); imgs[front].classList.remove("on");
      front = 1 - front;
    };
    $("bg").src = src(s.img); $("bg").classList.add("on");
  }

  const lines = visibleLines(scene, state.flags);
  const L = lines[line] || { speaker: "", text: "" };
  // Fala que revela uma pista: guarda e avisa (voltar desfaz, pois o histórico guarda as pistas)
  if (L.clue && !state.flags.includes(L.clue)) {
    state.flags.push(L.clue);
    if (CLUES[L.clue]) showClueToast(L.clue);
  } else $("toast").classList.remove("on"); // avançar esconde o aviso da pista anterior
  // Efeitos sonoros da fala (só ao avançar, não ao voltar)
  if (push && L.sfx) String(L.sfx).split(",").forEach((n, k) => setTimeout(() => Sound.sfx(n.trim()), k * 250));
  updateClueCount();
  const who = CHARACTERS[L.speaker];
  const box = $("box");
  box.classList.toggle("top", (L.pos || s.pos) === "top");
  box.classList.toggle("narration", !who);
  box.classList.toggle("chat", who?.style === "chat");
  box.classList.remove("glitch");
  if (who?.style === "glitch") { void box.offsetWidth; box.classList.add("glitch"); }
  box.style.borderLeftColor = who ? who.color : "";
  // "name" na fala troca o nome da etiqueta só naquela fala
  $("speaker").textContent = who ? (L.name || who.name) : "";
  $("speaker").style.background = who ? who.color : "";
  $("speaker").style.setProperty("--who", who ? who.color : "");

  // As escolhas só aparecem depois da última fala visível
  const ch = $("choices"); ch.innerHTML = ""; ch.hidden = true;
  if (line >= lines.length - 1) {
    (s.choices || []).forEach((c, i) => {
      const b = document.createElement("button");
      b.className = "choice"; b.textContent = `${i + 1}. ${c.label}`;
      b.onclick = (e) => { e.stopPropagation(); choose(c); };
      ch.appendChild(b);
    });
  }
  box.classList.toggle("hidden", !L.text && !ch.children.length);
  $("hint").hidden = true;
  typeText(L.text || "");

  const frac = lines.length ? line / lines.length : 0;
  $("progress").style.width = ((depth[scene] ?? maxDepth) + frac + 1) / (maxDepth + 1) * 100 + "%";

  store.set({ ...state, trail });
  preload(scene);
  window.onStoryRender?.(state);
}

// Efeito de texto sendo digitado; ao terminar mostra as escolhas ou a dica
let typing = null;
function typeText(full) {
  clearInterval(typing);
  typeText.full = full;
  const el = $("text"); let i = 0;
  el.textContent = "";
  if (!full) return finishTyping();
  typing = setInterval(() => {
    i += 1; el.textContent = full.slice(0, i);
    if (i % 3 === 0 && full[i - 1] !== " ") Sound.sfx("type");
    if (i >= full.length) finishTyping();
  }, 22);
}
function finishTyping() {
  clearInterval(typing); typing = null;
  if (typeText.full) $("text").textContent = typeText.full;
  typeText.full = "";
  const hasChoices = $("choices").children.length > 0;
  $("choices").hidden = !hasChoices;
  $("hint").hidden = hasChoices;
}

const choicesOpen = () => !$("choices").hidden && $("choices").children.length > 0;
// Escolher liga as pistas da opção e vai para a primeira fala da cena de destino
function choose(c) {
  Sound.sfx("choose");
  const flags = [...new Set([...state.flags, ...(c.set || [])])];
  render(c.to, 0, flags);
}

// ---------- Pistas ----------
const foundClues = () => Object.keys(CLUES).filter(k => state?.flags.includes(k));
function clueItems() {
  return Object.keys(CLUES).map(k => {
    const li = document.createElement("li");
    if (state?.flags.includes(k)) {
      const { name, text } = clueInfo(k);
      const b = document.createElement("strong"); b.textContent = name;
      li.append(b, text);
    } else { li.className = "missing"; li.textContent = "??? — pista ainda não encontrada"; }
    return li;
  });
}
function updateClueCount() { $("clueCount").textContent = foundClues().length || ""; }
let toastTimer = null;
function showClueToast(k) {
  Sound.sfx("clue");
  $("toastName").textContent = clueInfo(k).name;
  $("toast").classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("on"), 1800);
  const btn = $("notebookBtn"); btn.classList.remove("pulse"); void btn.offsetWidth; btn.classList.add("pulse");
}
const notebookOpen = () => !$("notebook").hidden;
function openNotebook() {
  const n = Object.keys(CLUES).length;
  $("notebookSub").textContent = `${foundClues().length} de ${n} pistas descobertas nesta partida.`;
  $("notebookList").replaceChildren(...clueItems());
  $("toast").classList.remove("on");
  $("notebook").hidden = false;
}
const closeNotebook = () => { $("notebook").hidden = true; };

// Tipos de tela de fim (endStyle na cena final): textos padrão de cada um
const END_STYLES = {
  fim:      { heading: "Fim", kicker: "", hint: "Jogue de novo e experimente outras escolhas." },
  gameover: { heading: "Game Over", kicker: "Transmissão encerrada", hint: "Volte à última escolha e tente outro caminho." },
  continua: { heading: "Continua…", kicker: "", hint: "Jogue de novo para descobrir as pistas que faltam." },
};
// Última escolha feita, para o "Voltar à última escolha" do game over
function lastChoiceIndex() {
  for (let i = trail.length - 1; i >= 0; i--) {
    const t = trail[i], sc = SCENES[t.scene];
    if (sc?.choices && t.line >= visibleLines(t.scene, t.flags).length - 1) return i;
  }
  return -1;
}
function retryLastChoice() {
  const i = lastChoiceIndex(); if (i < 0) return;
  const t = trail[i];
  trail = trail.slice(0, i);
  $("end").classList.add("hidden");
  render(t.scene, t.line, t.flags, false, t.music);
  finishTyping();
}

function showEnd() {
  const s = SCENES[state.scene];
  const style = END_STYLES[s.endStyle] ? s.endStyle : "fim";
  const d = END_STYLES[style];
  $("end").className = "screen " + style;
  $("end").scrollTop = 0;
  $("toast").classList.remove("on");
  $("eKicker").textContent = s.endKicker ?? d.kicker;
  $("eHeading").textContent = s.endHeading || d.heading;
  $("eSub").textContent = s.endTitle || STORY.subtitle;
  $("eNote").textContent = s.endNote || "";
  $("eHint").textContent = d.hint;
  $("retryBtn").hidden = style !== "gameover" || lastChoiceIndex() < 0;
  const h = document.createElement("h3");
  h.textContent = `Pistas descobertas: ${foundClues().length} de ${Object.keys(CLUES).length}`;
  const ul = document.createElement("ul"); ul.className = "clue-list";
  ul.append(...clueItems());
  $("clues").replaceChildren(h, ul);
  $("end").classList.remove("hidden");
  // Música da tela de fim: a da cena final (endMusic) ou a do tipo de tela
  const endMusic = s.endMusic || { gameover: "gameover", continua: "continua" }[style];
  if (endMusic) Sound.music(endMusic);
  if (style === "gameover") Sound.sfx("powerdown");
  store.clear();
}

function advance() {
  if (!$("title").classList.contains("hidden") || !$("end").classList.contains("hidden")) return;
  if (typing) return finishTyping();
  const s = SCENES[state.scene];
  const lines = visibleLines(state.scene, state.flags);
  if (state.line < lines.length - 1) return render(state.scene, state.line + 1, state.flags);
  if (s.choices) return;
  if (s.end) return showEnd();
  render(s.next, 0, state.flags);
}
// Voltar restaura a fala anterior, inclusive as pistas daquele momento
function goBack() {
  if (!$("end").classList.contains("hidden")) { $("end").classList.add("hidden"); store.set({ ...state, trail }); return; }
  if (!trail.length) return;
  const prev = trail.pop();
  render(prev.scene, prev.line, prev.flags, false, prev.music);
}
// Um save só vale se a cena existe e a fala está entre as visíveis
function validSave(v) {
  return !!v && !!SCENES[v.scene] && Array.isArray(v.flags) && Number.isInteger(v.line)
    && v.line >= 0 && v.line < Math.max(1, visibleLines(v.scene, v.flags).length);
}
function start(fresh) {
  Sound.ensure();
  const saved = store.get();
  $("title").classList.add("hidden"); $("end").classList.add("hidden");
  state = null;
  if (!fresh && validSave(saved)) {
    trail = (saved.trail || []).filter(validSave);
    render(saved.scene, saved.line, saved.flags, false, saved.music);
  } else { trail = []; render(STORY.start, 0, []); }
}

const inGame = () => $("title").classList.contains("hidden");
function openMenu() {
  $("continueBtn").hidden = !validSave(store.get());
  $("end").classList.add("hidden"); $("title").classList.remove("hidden");
  $("menuBtn").hidden = true; closeNotebook(); closeSettings();
  Sound.music("menu");
}
const startGame = (fresh) => { start(fresh); $("menuBtn").hidden = false; };

if (validSave(store.get())) $("continueBtn").hidden = false;
$("menuBtn").hidden = true;

$("startBtn").onclick = () => { enterFullscreen(); startGame(true); };
$("continueBtn").onclick = () => { enterFullscreen(); startGame(false); };
$("restartBtn").onclick = () => { enterFullscreen(); startGame(true); };
$("retryBtn").onclick = retryLastChoice;
$("menuBtn").onclick = () => openSettings();
$("endMenuBtn").onclick = openMenu;
$("backBtn").onclick = goBack;
$("notebookBtn").onclick = () => notebookOpen() ? closeNotebook() : openNotebook();
$("notebookClose").onclick = closeNotebook;
$("notebook").addEventListener("pointerdown", (e) => { if (e.target === $("notebook")) closeNotebook(); });
// ---------- Som ----------
let soundPanelJustClosed = false;
function updateSoundUI() {
  const m = Sound.settings.muted;
  $("soundBtn").textContent = m ? "🔇" : "🔊";
  $("titleSound").textContent = m ? "🔇 Som desligado" : "🔊 Som ligado";
  $("musicVol").value = $("setMusic").value = Sound.settings.music;
  $("sfxVol").value = $("setSfx").value = Sound.settings.sfx;
  $("muteChk").checked = m;
}
function toggleMute() { Sound.ensure(); Sound.set("muted", !Sound.settings.muted); updateSoundUI(); }

// ---------- Menu de configurações ----------
const PREFS_KEY = "ponto-cego-preferencias-v2"; // v2: padrão passou a ser letra Média e caixa Semi-transparente
const FONT_SCALE = { p: 0.85, m: 1, g: 1.2 };
const BOX_ALPHA = { transparente: 0, semi: 0.6, visivel: 0.9 };
const PREFS_DEFAULT = { font: "m", box: "semi", fullscreen: "on" };
const prefs = (() => { try { return { ...PREFS_DEFAULT, ...JSON.parse(localStorage.getItem(PREFS_KEY)) }; } catch { return { ...PREFS_DEFAULT }; } })();
function applyPrefs() {
  const root = document.documentElement.style;
  root.setProperty("--text-scale", FONT_SCALE[prefs.font] ?? 1);
  root.setProperty("--box-alpha", BOX_ALPHA[prefs.box] ?? 0.6);
  document.body.classList.toggle("box-transparente", prefs.box === "transparente");
  for (const [seg, key] of [["fontSeg", "font"], ["boxSeg", "box"], ["fsSeg", "fullscreen"]]) {
    $(seg).querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.v === prefs[key]));
  }
}
function setPref(key, value) {
  prefs[key] = value;
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {}
  applyPrefs();
}
$("fontSeg").onclick = (e) => { const v = e.target.dataset?.v; if (v) setPref("font", v); };
$("boxSeg").onclick = (e) => { const v = e.target.dataset?.v; if (v) setPref("box", v); };
$("fsSeg").onclick = (e) => {
  const v = e.target.dataset?.v; if (!v) return;
  setPref("fullscreen", v);
  if (v === "on") enterFullscreen(); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
};
const settingsOpen = () => !$("settings").hidden;
function openSettings() {
  Sound.ensure();
  closeNotebook(); $("soundPanel").hidden = true;
  if (typing) finishTyping();
  updateSoundUI(); applyPrefs();
  $("settings").classList.toggle("from-title", !inGame());
  $("settings").hidden = false;
}
// Ao fechar, tira o foco do botão que abriu o menu (senão ele fica destacado)
const closeSettings = () => { $("settings").hidden = true; document.activeElement?.blur?.(); };
$("settingsClose").onclick = closeSettings;
$("resumeBtn").onclick = closeSettings;
$("settingsDone").onclick = closeSettings;
$("titleSettings").onclick = () => openSettings();
$("homeBtn").onclick = () => { closeSettings(); openMenu(); };
$("settings").addEventListener("pointerdown", (e) => { if (e.target === $("settings")) closeSettings(); });
$("setMusic").oninput = (e) => { Sound.set("music", +e.target.value); updateSoundUI(); };
$("setSfx").oninput = (e) => { Sound.set("sfx", +e.target.value); Sound.sfx("click"); updateSoundUI(); };
applyPrefs();
$("soundBtn").onclick = (e) => { e.stopPropagation(); Sound.ensure(); $("soundPanel").hidden = !$("soundPanel").hidden; };
$("titleSound").onclick = toggleMute;
$("musicVol").oninput = (e) => { Sound.set("music", +e.target.value); updateSoundUI(); };
$("sfxVol").oninput = (e) => { Sound.set("sfx", +e.target.value); Sound.sfx("click"); updateSoundUI(); };
$("muteChk").onchange = (e) => { Sound.set("muted", e.target.checked); updateSoundUI(); };
document.addEventListener("pointerdown", (e) => {
  Sound.ensure(); // o navegador só libera o som depois de uma interação
  // Clicar fora do painel de som só fecha o painel (não avança a história)
  if (!$("soundPanel").hidden && !e.target.closest("#soundPanel, #soundBtn")) { $("soundPanel").hidden = true; soundPanelJustClosed = true; setTimeout(() => { soundPanelJustClosed = false; }, 0); }
}, true);
Sound.music("menu");
updateSoundUI();

// ---------- Tela cheia no celular ----------
// Navegadores só permitem entrar em tela cheia a partir de um toque/clique do jogador.
const isTouch = () => matchMedia("(pointer: coarse)").matches;
const isStandalone = () => matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || navigator.standalone === true;
const canFullscreen = () => !!document.fullscreenEnabled && !!document.documentElement.requestFullscreen;
function enterFullscreen() {
  if (!isTouch() || isStandalone() || !canFullscreen() || document.fullscreenElement || prefs.fullscreen === "off") return;
  document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
}
// Opção no menu e dicas de instalação (iPhone não tem tela cheia para sites)
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
$("fsOpt").classList.toggle("available", canFullscreen() && !isStandalone());
$("iosTip").classList.toggle("show", isIOS && !canFullscreen() && !isStandalone());
$("installTip").classList.toggle("show", !isIOS && canFullscreen() && !isStandalone());

// Botão ⛶; no celular também tenta girar para a horizontal (Android)
$("fsBtn").onclick = async () => {
  if (document.fullscreenElement) return document.exitFullscreen();
  try {
    await document.documentElement.requestFullscreen();
    if (matchMedia("(pointer: coarse)").matches) await screen.orientation?.lock?.("landscape");
  } catch {}
};
if (!document.fullscreenEnabled) $("fsBtn").hidden = true; // iPhone não permite tela cheia em páginas

// Dica de girar o celular: em pé, uma vez por visita
let rotateDismissed = false;
const portraitTouch = () => matchMedia("(pointer: coarse) and (max-aspect-ratio: 4/5)").matches;
function updateRotateHint() {
  $("rotateHint").hidden = rotateDismissed || !portraitTouch() || !inGame();
}
$("rotateClose").onclick = (e) => { e.stopPropagation(); rotateDismissed = true; updateRotateHint(); };
addEventListener("resize", updateRotateHint);
setInterval(updateRotateHint, 1500);

// Mouse: qualquer botão avança (o botão lateral "voltar" do mouse volta)
// Toque: tocar avança, deslizar para a direita volta, para a esquerda avança
let touchStart = null;
$("stage").addEventListener("pointerdown", (e) => {
  if (e.target.closest(".choice")) return;
  if (soundPanelJustClosed) { soundPanelJustClosed = false; return; }
  if (e.pointerType === "touch" || e.pointerType === "pen") { touchStart = { x: e.clientX, y: e.clientY }; return; }
  if (e.button === 3) goBack(); else advance();
});
$("stage").addEventListener("pointerup", (e) => {
  if (!touchStart || e.target.closest?.(".choice")) { touchStart = null; return; }
  const dx = e.clientX - touchStart.x, dy = e.clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) return dx > 0 ? goBack() : advance();
  // Toque parado avança; arrastar na vertical (ex.: rolar o texto da caixa) não faz nada
  if (Math.abs(dx) < 12 && Math.abs(dy) < 12) { enterFullscreen(); advance(); }
});
$("stage").addEventListener("pointercancel", () => { touchStart = null; });
$("stage").addEventListener("contextmenu", (e) => e.preventDefault());
// impede que os botões laterais do mouse saiam da página
window.addEventListener("mouseup", (e) => { if (e.button === 3 || e.button === 4) e.preventDefault(); });

// Roda do mouse: para baixo avança, para cima volta
let wheelLock = 0;
window.addEventListener("wheel", (e) => {
  if (e.target.closest?.("#editor, #notebook, #soundPanel, #settings") || settingsOpen() || !inGame() || Math.abs(e.deltaY) < 4) return;
  e.preventDefault();
  const now = Date.now();
  if (now < wheelLock) return;
  wheelLock = now + 450;
  e.deltaY > 0 ? advance() : goBack();
}, { passive: false });

// Teclado: ← / Backspace voltam, Esc abre o menu, 1–9 escolhem, qualquer outra tecla avança
const IGNORED = new Set(["Shift", "Control", "Alt", "Meta", "AltGraph", "CapsLock", "Tab", "ContextMenu"]);
document.addEventListener("keydown", (e) => {
  // Menu aberto: Esc fecha; as outras teclas não mexem na história
  if (settingsOpen()) { if (e.key === "Escape") { e.preventDefault(); closeSettings(); } return; }
  if (e.target.closest?.("#editor, input, textarea, select") || !inGame() || e.repeat) return;
  if (e.ctrlKey || e.metaKey || e.altKey || IGNORED.has(e.key) || /^F\d+$/.test(e.key)) return;
  e.preventDefault();
  // Com o caderno aberto, qualquer tecla só o fecha; P abre/fecha
  if (notebookOpen()) return closeNotebook();
  if (e.key.toLowerCase() === "p") return openNotebook();
  if (e.key.toLowerCase() === "m") return toggleMute();
  if (e.key === "ArrowLeft" || e.key === "Backspace") return goBack();
  if (e.key === "Escape") return openSettings();
  if (choicesOpen() && /^[1-9]$/.test(e.key)) { const c = SCENES[state.scene].choices[+e.key - 1]; if (c) choose(c); return; }
  advance();
});

// Modo de edição: abra o site com ?editar no endereço
if (new URLSearchParams(location.search).has("editar")) {
  const v = Date.now();
  const css = document.createElement("link");
  css.rel = "stylesheet"; css.href = `editor.css?v=${v}`;
  const js = document.createElement("script");
  js.src = `editor.js?v=${v}`;
  document.head.append(css); document.body.append(js);
}
