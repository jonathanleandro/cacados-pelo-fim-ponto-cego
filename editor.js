// =====================================================================
//  EDITOR — Caçados Pelo Fim · Ponto Cego
//
//  Abra o site com ?editar no endereço. Tudo o que é alterado aqui
//  aparece no jogo na hora e fica salvo como rascunho neste navegador.
//  "Publicar" grava o story.js (e imagens novas) direto no GitHub.
// =====================================================================

(() => {
  const DRAFT_KEY = "ponto-cego-editor-draft"; // um rascunho por jogo
  const TOKEN_KEY = "ponto-cego-github-token";
  const BRANCH = "main";
  const REPO = (() => {
    const owner = location.hostname.match(/^([^.]+)\.github\.io$/)?.[1];
    const repo = location.pathname.split("/")[1];
    return owner && repo ? `${owner}/${repo}` : "jonathanleandro/cacados-pelo-fim-ponto-cego";
  })();
  const GAME = REPO.split("/")[1]; // identifica o jogo no rascunho

  // ---------------------------------------------------------------
  //  Utilidades
  // ---------------------------------------------------------------
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    let value;
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "class") el.className = v;
      else if (k === "value") value = v;
      else if (k in el && k !== "list") el[k] = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid);
    if (value !== undefined) el.value = value; // depois das <option>
    return el;
  }
  const opt = (value, text, selected) => h("option", { value, selected: value === selected }, text);
  const natural = (a, b) => a.localeCompare(b, "pt", { numeric: true });
  const slug = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").replace(/^(\d)/, "_$1");
  const excerpt = (t, n = 42) => (t || "").replace(/\s+/g, " ").slice(0, n) + ((t || "").length > n ? "…" : "");
  const linesOf = (s) => {
    if (!s.lines) { s.lines = [{ speaker: s.speaker || "", text: s.text || "" }]; delete s.text; delete s.speaker; }
    return s.lines;
  };
  // Recria um objeto mantendo a mesma referência (o jogo usa SCENES/CHARACTERS/CLUES diretamente)
  function replaceObj(target, entries) {
    for (const k of Object.keys(target)) delete target[k];
    for (const [k, v] of entries) target[k] = v;
  }
  function renameKey(obj, oldK, newK) {
    replaceObj(obj, Object.entries(obj).map(([k, v]) => [k === oldK ? newK : k, v]));
  }
  function insertAfter(obj, afterK, newK, value) {
    const out = [];
    for (const e of Object.entries(obj)) { out.push(e); if (e[0] === afterK) out.push([newK, value]); }
    if (!out.some(([k]) => k === newK)) out.push([newK, value]);
    replaceObj(obj, out);
  }
  const uniqueKey = (obj, base) => { let k = base, n = 2; while (obj[k]) k = `${base}_${n++}`; return k; };
  const condTokens = (expr) => expr ? expr.split(/[|&]/).map(t => t.replace(/^!/, "")).filter(Boolean) : [];
  // Pistas (CLUES) são descobertas nas falas; marcas (FLAG_INFO) são ligadas pelas escolhas
  const isKnown = (k) => !!CLUES[k] || !!FLAG_INFO[k];
  const clueName = (k) => CLUES[k] ? clueInfo(k).name : FLAG_INFO[k] || k;
  function normalizeClues() {
    for (const [k, v] of Object.entries(CLUES)) if (typeof v === "string") CLUES[k] = { name: k, text: v };
  }
  // Assinatura do conteúdo, para saber se o roteiro publicado mudou desde o rascunho
  function signature(d) {
    const t = JSON.stringify([d.meta, d.characters, d.clues, d.flags || {}, d.scenes]);
    let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36) + ":" + t.length;
  }

  // ---------------------------------------------------------------
  //  Rascunho
  // ---------------------------------------------------------------
  const snapshot = () => ({ meta: { ...STORY }, characters: CHARACTERS, clues: CLUES, flags: FLAG_INFO, scenes: SCENES });
  function applyData(d) {
    Object.assign(STORY, d.meta || {});
    replaceObj(CHARACTERS, Object.entries(d.characters || {}));
    replaceObj(CLUES, Object.entries(d.clues || {}));
    replaceObj(FLAG_INFO, Object.entries(d.flags || {}));
    replaceObj(SCENES, Object.entries(d.scenes || {}));
    normalizeClues();
    computeDepth();
  }
  // baseSig: assinatura do roteiro publicado em que o rascunho se baseia
  // dirty: há alterações ainda não publicadas
  let saveTimer = null, baseSig = null, dirty = false, publishedAt = 0, baseData = null;
  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...snapshot(), game: GAME, savedAt: Date.now(), base: baseSig, baseData, dirty, publishedAt }));
    } catch (e) { setStatus("Não foi possível salvar o rascunho: " + e.message, "err"); }
  }
  // Chame depois de qualquer alteração. rebuild = redesenhar o painel.
  function changed(rebuild = false) {
    dirty = true;
    computeDepth();
    refreshGame();
    if (rebuild) renderPanel();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveDraft, 250);
    setStatus("Alterações salvas como rascunho neste navegador · ainda não publicadas");
  }

  // ---------------------------------------------------------------
  //  Ligação com o jogo
  // ---------------------------------------------------------------
  let sel = null;                 // cena aberta no editor (sempre a mesma do jogo)
  let tab = "cena";

  function refreshGame() {
    if (!state || !SCENES[state.scene] || !$("title").classList.contains("hidden")) return;
    const n = visibleLines(state.scene, state.flags).length;
    render(state.scene, Math.max(0, Math.min(state.line, n - 1)), state.flags, false);
    finishTyping();
  }
  // Pistas mínimas para uma fala com "if" aparecer
  function flagsFor(line, base) {
    let flags = [...base];
    if (!line?.if) return flags;
    const first = line.if.split("|")[0];
    for (const t of first.split("&")) {
      if (t[0] === "!") flags = flags.filter(f => f !== t.slice(1));
      else if (t && !flags.includes(t)) flags.push(t);
    }
    return flags;
  }
  // Leva o jogo até a cena `id`, na fala `raw` (índice na lista completa de falas)
  function goTo(id, raw = 0) {
    const s = SCENES[id]; if (!s) return;
    const lines = linesOf(s);
    const flags = flagsFor(lines[raw], state?.flags || []);
    const idx = Math.max(0, visibleLines(id, flags).indexOf(lines[raw]));
    $("title").classList.add("hidden"); $("end").classList.add("hidden"); $("menuBtn").hidden = false;
    render(id, idx, flags);
    finishTyping();
  }
  window.onStoryRender = (st) => {
    if (st.scene !== sel) { sel = st.scene; if (tab === "cena") renderPanel(); }
    else markCurrentLine();
  };
  function currentRawIndex() {
    if (!state || state.scene !== sel) return -1;
    const vis = visibleLines(state.scene, state.flags)[state.line];
    return linesOf(SCENES[sel]).indexOf(vis);
  }
  function markCurrentLine() {
    const cur = currentRawIndex();
    document.querySelectorAll("#editor .line-card").forEach(card => {
      const i = +card.dataset.i;
      card.classList.toggle("current", i === cur);
      const line = linesOf(SCENES[sel])[i];
      card.classList.toggle("off", !!state && !cond(line?.if, state.flags));
    });
    document.querySelectorAll("#editor .chip[data-flag]").forEach(c => c.classList.toggle("on", !!state?.flags.includes(c.dataset.flag)));
  }

  // ---------------------------------------------------------------
  //  Imagens disponíveis
  // ---------------------------------------------------------------
  let images = [];
  async function loadImages() {
    const set = new Set(Object.values(SCENES).map(s => s.img));
    const add = (n) => { if (n && !n.startsWith("logo")) set.add(n); };
    try {
      const r = await fetch(`https://api.github.com/repos/${REPO}/contents/img?ref=${BRANCH}`);
      if (r.ok) (await r.json()).forEach(f => f.name.endsWith(".webp") && add(f.name.slice(0, -5)));
    } catch {}
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) try { // servidor local (python -m http.server) lista a pasta
      const html = await (await fetch("img/")).text();
      [...html.matchAll(/href="([^"]+)\.webp"/g)].forEach(m => add(decodeURIComponent(m[1])));
    } catch {}
    Object.keys(IMG_OVERRIDES).forEach(add);
    images = [...set].sort(natural);
    if (tab === "cena") renderPanel();
  }
  function toWebp(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1920 / Math.max(img.width, img.height));
        const c = h("canvas", { width: Math.round(img.width * k), height: Math.round(img.height * k) });
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        c.toBlob(b => b ? resolve(b) : reject(new Error("não foi possível converter a imagem")), "image/webp", 0.82);
      };
      img.onerror = () => reject(new Error("arquivo de imagem inválido"));
      img.src = URL.createObjectURL(file);
    });
  }
  async function uploadImage(file) {
    if (!getToken()) { tab = "publicar"; renderPanel(); setStatus("Para enviar imagens, conecte o GitHub nesta aba primeiro.", "err"); return; }
    const name = slug(file.name.replace(/\.[^.]+$/, "")) || "imagem";
    if (images.includes(name) && !confirm(`Já existe uma imagem "${name}". Substituir?`)) return;
    try {
      setStatus(`Convertendo ${file.name}…`);
      const blob = await toWebp(file);
      setStatus(`Enviando ${name}.webp para o GitHub (${Math.round(blob.size / 1024)} KB)…`);
      await ghPut(`img/${name}.webp`, await blobToB64(blob), `Adiciona imagem ${name} pelo editor`);
      IMG_OVERRIDES[name] = URL.createObjectURL(blob);
      if (!images.includes(name)) images = [...images, name].sort(natural);
      SCENES[sel].img = name;
      changed(true);
      setStatus(`Imagem ${name} enviada ao GitHub e aplicada nesta cena. Publique o roteiro para salvar a troca.`, "ok");
    } catch (e) { setStatus("Falha ao enviar a imagem: " + e.message, "err"); }
  }

  // ---------------------------------------------------------------
  //  GitHub
  // ---------------------------------------------------------------
  const getToken = () => { try { return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; } };
  function setToken(t, remember) {
    try {
      sessionStorage.removeItem(TOKEN_KEY); localStorage.removeItem(TOKEN_KEY);
      if (t) (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, t);
    } catch {}
  }
  async function gh(path, opts = {}) {
    return fetch(`https://api.github.com/repos/${REPO}${path}`, {
      ...opts,
      headers: { Authorization: `Bearer ${getToken()}`, Accept: "application/vnd.github+json", ...(opts.headers || {}) },
    });
  }
  async function ghError(r) {
    let m = ""; try { m = (await r.json()).message || ""; } catch {}
    if (r.status === 401) return "token inválido ou expirado";
    if (/not accessible by personal access token/i.test(m) || r.status === 403 || r.status === 404) {
      return `o token não pode gravar em ${REPO}. Em github.com/settings/personal-access-tokens, abra o token, ` +
        `confira se "${REPO.split("/")[1]}" está em Repository access e mude Permissions → Contents para ` +
        `"Read and write"; depois clique em Update e tente de novo (${m})`;
    }
    if (r.status === 409) return "o arquivo mudou no GitHub enquanto você editava; tente publicar de novo";
    return `erro ${r.status}: ${m}`;
  }
  async function ghPut(path, b64, message) {
    let sha;
    const g = await gh(`/contents/${path}?ref=${BRANCH}`);
    if (g.ok) sha = (await g.json()).sha;
    else if (g.status !== 404) throw new Error(await ghError(g));
    const r = await gh(`/contents/${path}`, {
      method: "PUT",
      body: JSON.stringify({ message, content: b64, branch: BRANCH, ...(sha ? { sha } : {}) }),
    });
    if (!r.ok) throw new Error(await ghError(r));
  }
  function textToB64(text) {
    const bytes = new TextEncoder().encode(text);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  const blobToB64 = (blob) => new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(String(fr.result).split(",")[1]);
    fr.onerror = () => rej(fr.error);
    fr.readAsDataURL(blob);
  });

  // ---------------------------------------------------------------
  //  Gerar o story.js
  // ---------------------------------------------------------------
  const q = (v) => JSON.stringify(v);
  const key = (k) => /^[A-Za-z_$][\w$]*$/.test(k) ? k : q(k);
  function storyJs() {
    const out = [
      "// =====================================================================",
      "//  ROTEIRO — Caçados Pelo Fim · Ponto Cego",
      "//  Gerado pelo editor do site (abra o site com ?editar para alterar).",
      "//",
      "//  Cada cena (uma imagem) tem:",
      "//    img:     nome do arquivo em /img (sem .webp)",
      "//    lines:   lista de falas { speaker, text, name?, clue?, if?, pos? }",
      "//               speaker: chave de CHARACTERS (\"\" = narração)",
      "//               name:    nome na etiqueta só nesta fala (opcional)",
      "//               clue:    pista revelada quando esta fala aparece (chave de CLUES)",
      "//               if:      só aparece com a pista/marca: \"x\", \"!x\" (sem), \"a|b\" (qualquer), \"a&b\" (as duas)",
      "//               pos:     \"top\" para a caixa no alto da tela",
      "//               sfx:     efeito sonoro ao mostrar a fala (ex.: \"siren\" ou \"static,glitch\")",
      "//    music:   música a partir desta cena (continua nas seguintes; \"none\" = silêncio)",
      "//    next:    próxima cena (depois da última fala)",
      "//    choices: [{ label, to, set? }] — set: marcas de decisão que a escolha liga",
      "//    end:     true → tela de fim",
      "//             endStyle:   \"fim\" (padrão), \"gameover\" ou \"continua\"",
      "//             endHeading: título grande (padrão: Fim / Game Over / Continua…)",
      "//             endTitle:   subtítulo · endNote: linha menor · endKicker: texto acima do título",
      "// =====================================================================",
      "",
      `const STORY_TITLE = ${q(STORY.title)};`,
      `const STORY_SUBTITLE = ${q(STORY.subtitle)};`,
      `const START = ${q(STORY.start)};`,
      "",
      "// Nome exibido na etiqueta e cor da etiqueta de cada personagem",
      "const CHARACTERS = {",
      ...Object.entries(CHARACTERS).map(([k, c]) =>
        `  ${key(k)}: { name: ${q(c.name || "")}, color: ${q(c.color || "#cccccc")}${c.style ? `, style: ${q(c.style)}` : ""} },`),
      "};",
      "",
      "// Pistas: descobertas nas falas (clue) e listadas no caderno e na tela de fim",
      "const CLUES = {",
      ...Object.keys(CLUES).map(k => { const c = clueInfo(k); return `  ${key(k)}: { name: ${q(c.name)}, text: ${q(c.text)} },`; }),
      "};",
      "",
      "// Marcas de decisão: ligadas pelas escolhas (set), valem nas condições (if), não são pistas",
      "const FLAGS = {",
      ...Object.entries(FLAG_INFO).map(([k, d]) => `  ${key(k)}: ${q(d)},`),
      "};",
      "",
      "const SCENES = {",
    ];
    Object.entries(SCENES).forEach(([id, s], i) => {
      if (i) out.push("");
      out.push(`  ${key(id)}: {`, `    img: ${q(s.img || "")},`);
      if (s.music) out.push(`    music: ${q(s.music)},`);
      if (s.pos) out.push(`    pos: ${q(s.pos)},`);
      out.push("    lines: [");
      for (const l of linesOf(s)) {
        const parts = [`speaker: ${q(l.speaker || "")}`];
        if (l.name) parts.push(`name: ${q(l.name)}`);
        if (l.clue) parts.push(`clue: ${q(l.clue)}`);
        if (l.sfx) parts.push(`sfx: ${q(l.sfx)}`);
        if (l.if) parts.push(`if: ${q(l.if)}`);
        if (l.pos) parts.push(`pos: ${q(l.pos)}`);
        parts.push(`text: ${q(l.text || "")}`);
        out.push(`      { ${parts.join(", ")} },`);
      }
      out.push("    ],");
      if (s.choices) {
        out.push("    choices: [");
        for (const c of s.choices) {
          out.push(`      { label: ${q(c.label || "")}, to: ${q(c.to || "")}${c.set?.length ? `, set: ${q(c.set)}` : ""} },`);
        }
        out.push("    ],");
      } else if (s.end) {
        out.push("    end: true,");
        for (const k of ["endStyle", "endKicker", "endHeading", "endTitle", "endNote", "endMusic"]) {
          if (s[k] != null && s[k] !== "") out.push(`    ${k}: ${q(s[k])},`);
        }
      } else out.push(`    next: ${q(s.next || "")},`);
      out.push("  },");
    });
    out.push("};", "");
    return out.join("\n");
  }
  function parseStoryJs(text) {
    // eslint-disable-next-line no-new-func
    return new Function(`${text}\n;return { meta: { title: STORY_TITLE, subtitle: STORY_SUBTITLE, start: START }, characters: CHARACTERS, clues: CLUES, flags: typeof FLAGS !== "undefined" ? FLAGS : {}, scenes: SCENES };`)();
  }

  // ---------------------------------------------------------------
  //  Verificação do roteiro
  // ---------------------------------------------------------------
  function validate() {
    const issues = []; // { level: "err"|"warn", scene?, msg }
    const err = (scene, msg) => issues.push({ level: "err", scene, msg });
    const warn = (scene, msg) => issues.push({ level: "warn", scene, msg });
    if (!SCENES[STORY.start]) err(null, `A cena inicial "${STORY.start}" não existe`);
    for (const [id, s] of Object.entries(SCENES)) {
      if (!s.img) err(id, "sem imagem");
      if (s.music && s.music !== "none" && !Sound.TRACKS[s.music] && !AUDIO_FILES[s.music]) warn(id, `música "${s.music}" não existe`);
      else if (images.length && !images.includes(s.img)) err(id, `imagem "${s.img}" não existe`);
      const lines = linesOf(s);
      if (!lines.length) err(id, "não tem falas");
      lines.forEach((l, i) => {
        if (l.speaker && !CHARACTERS[l.speaker]) err(id, `fala ${i + 1}: personagem "${l.speaker}" não existe`);
        condTokens(l.if).forEach(f => { if (!isKnown(f)) err(id, `fala ${i + 1}: a condição usa "${f}", que não é pista nem marca`); });
        if (l.clue && !CLUES[l.clue]) err(id, `fala ${i + 1}: revela a pista "${l.clue}", que não existe`);
        if (l.sfx) String(l.sfx).split(",").map(x => x.trim()).forEach(n => { if (!Sound.SFX[n]) warn(id, `fala ${i + 1}: efeito sonoro "${n}" não existe`); });
        if (!l.text?.trim()) warn(id, `fala ${i + 1} está vazia`);
        else if (l.text.length > 230) warn(id, `fala ${i + 1} é longa (${l.text.length} caracteres)`);
      });
      if (s.choices) {
        if (!s.choices.length) err(id, "escolhas sem nenhuma opção");
        s.choices.forEach((c, i) => {
          if (!c.label?.trim()) warn(id, `opção ${i + 1} sem texto`);
          if (!SCENES[c.to]) err(id, `opção ${i + 1} leva a uma cena que não existe ("${c.to || ""}")`);
          (c.set || []).forEach(f => { if (!isKnown(f)) err(id, `opção ${i + 1} liga "${f}", que não é pista nem marca`); });
        });
      } else if (!s.end && !SCENES[s.next]) err(id, `próxima cena não existe ("${s.next || ""}")`);
    }
    // Percorre todos os caminhos possíveis
    let paths = 0; const endings = {}; const seen = new Set(); let cut = false;
    const gotClues = new Set(); let minClues = Infinity, maxClues = 0;
    const walk = (id, flags, path) => {
      if (paths > 5000) { cut = true; return; }
      const s = SCENES[id]; if (!s) return;
      seen.add(id);
      if (path.includes(id)) { warn(id, "faz parte de um ciclo (a história pode voltar a esta cena)"); return; }
      // Percorre as falas na ordem: as visíveis podem revelar pistas
      flags = new Set(flags); let shown = 0;
      for (const l of linesOf(s)) {
        if (!cond(l.if, [...flags])) continue;
        shown++;
        if (l.clue) { flags.add(l.clue); gotClues.add(l.clue); }
      }
      if (!shown && (s.choices || s.end)) warn(id, `nenhuma fala aparece com: ${[...flags].join(", ") || "nenhuma pista"} (as opções/fim aparecem direto)`);
      if (s.end) {
        paths++; endings[id] = (endings[id] || 0) + 1;
        const n = [...flags].filter(f => CLUES[f]).length;
        minClues = Math.min(minClues, n); maxClues = Math.max(maxClues, n);
        return;
      }
      const next = [...path, id];
      if (s.choices) s.choices.forEach(c => walk(c.to, new Set([...flags, ...(c.set || [])]), next));
      else walk(s.next, flags, next);
    };
    if (SCENES[STORY.start]) walk(STORY.start, new Set(), []);
    Object.keys(CLUES).forEach(k => { if (!gotClues.has(k)) warn(null, `a pista "${clueInfo(k).name}" (${k}) não é revelada em nenhum caminho`); });
    const lost = Object.keys(SCENES).filter(k => !seen.has(k));
    if (lost.length > 3) warn(lost[0], `${lost.length} cenas não são alcançadas por nenhum caminho (a partir de ${lost[0]}): ${lost.join(", ")}`);
    else lost.forEach(k => warn(k, "nenhum caminho chega a esta cena"));
    // Remove mensagens repetidas
    const uniq = []; const keys = new Set();
    for (const i of issues) { const k = i.level + i.scene + i.msg; if (!keys.has(k)) { keys.add(k); uniq.push(i); } }
    return { issues: uniq, paths: cut ? "mais de 5000" : paths, endings, minClues: paths ? minClues : 0, maxClues };
  }

  // ---------------------------------------------------------------
  //  Operações em cenas, personagens e pistas
  // ---------------------------------------------------------------
  const incoming = (id) => Object.entries(SCENES).filter(([, s]) =>
    s.next === id || (s.choices || []).some(c => c.to === id)).map(([k]) => k);

  function renameScene(oldId, raw) {
    const newId = slug(raw);
    if (!newId || newId === oldId) return renderPanel();
    if (SCENES[newId]) { alert(`Já existe uma cena chamada "${newId}".`); return renderPanel(); }
    renameKey(SCENES, oldId, newId);
    for (const s of Object.values(SCENES)) {
      if (s.next === oldId) s.next = newId;
      (s.choices || []).forEach(c => { if (c.to === oldId) c.to = newId; });
    }
    if (STORY.start === oldId) STORY.start = newId;
    if (state?.scene === oldId) state.scene = newId;
    trail.forEach(t => { if (t.scene === oldId) t.scene = newId; });
    sel = newId;
    changed(true);
  }
  function newSceneAfter(id) {
    const cur = SCENES[id];
    const nid = uniqueKey(SCENES, "cena_nova");
    const scene = { img: cur?.img || images[0] || "", lines: [{ speaker: "", text: "Nova fala" }], next: "" };
    if (cur && !cur.choices && !cur.end) { scene.next = cur.next || ""; cur.next = nid; }
    insertAfter(SCENES, id, nid, scene);
    changed(); goTo(nid, 0);
  }
  // Divide a cena na fala `i`: dela em diante as falas vão para uma cena nova (outra imagem),
  // que herda o final da cena original (próxima cena, escolhas ou fim)
  function splitScene(id, i) {
    const s = SCENES[id], lines = linesOf(s);
    if (i <= 0 || i >= lines.length) return;
    const nid = uniqueKey(SCENES, `${id}_b`);
    const scene = { img: s.img, lines: lines.splice(i) };
    for (const k of ["next", "choices", "end", "endTitle"]) if (k in s) { scene[k] = s[k]; delete s[k]; }
    s.next = nid;
    insertAfter(SCENES, id, nid, scene);
    changed();
    goTo(nid, 0);
    setStatus(`Cena dividida: as falas a partir daqui estão em "${nid}". Escolha a imagem dela.`, "ok");
  }
  function duplicateScene(id) {
    const nid = uniqueKey(SCENES, `${id}_copia`);
    insertAfter(SCENES, id, nid, structuredClone(SCENES[id]));
    changed(); goTo(nid, 0);
  }
  function deleteScene(id) {
    if (id === STORY.start) { alert("Esta é a cena inicial. Escolha outra cena inicial na aba Geral antes de excluí-la."); return; }
    const refs = incoming(id);
    // Se a cena só segue para outra, quem apontava para ela passa a apontar para a seguinte
    const cur = SCENES[id];
    const bridge = !cur.choices && !cur.end && SCENES[cur.next] && cur.next !== id ? cur.next : "";
    const msg = `Excluir a cena "${id}"?` + (refs.length
      ? bridge ? `\n\n${refs.join(", ")} passará(ão) a seguir direto para "${bridge}".`
               : `\n\nElas apontam para ela e ficarão sem destino: ${refs.join(", ")}`
      : "");
    if (!confirm(msg)) return;
    const back = refs[0] || STORY.start;
    delete SCENES[id];
    for (const s of Object.values(SCENES)) {
      if (s.next === id) s.next = bridge;
      (s.choices || []).forEach(c => { if (c.to === id) c.to = bridge; });
    }
    trail = trail.filter(t => SCENES[t.scene]);
    changed(); goTo(back, 0);
  }

  function renameCharacter(oldK, raw) {
    const k = slug(raw);
    if (!k || k === oldK) return renderPanel();
    if (CHARACTERS[k]) { alert(`Já existe um personagem com a chave "${k}".`); return renderPanel(); }
    renameKey(CHARACTERS, oldK, k);
    for (const s of Object.values(SCENES)) linesOf(s).forEach(l => { if (l.speaker === oldK) l.speaker = k; });
    changed(true);
  }
  const characterUses = (k) => Object.values(SCENES).reduce((n, s) => n + linesOf(s).filter(l => l.speaker === k).length, 0);

  const replaceClueInExpr = (expr, oldK, newK) =>
    expr.split(/([|&])/).map(t => t === oldK ? newK : t === "!" + oldK ? "!" + newK : t).join("");
  // Renomeia uma pista (obj = CLUES) ou marca (obj = FLAG_INFO) e atualiza falas e escolhas
  function renameClue(oldK, raw, obj = CLUES) {
    const k = slug(raw);
    if (!k || k === oldK) return renderPanel();
    if (isKnown(k)) { alert(`Já existe uma pista ou marca com a chave "${k}".`); return renderPanel(); }
    renameKey(obj, oldK, k);
    for (const s of Object.values(SCENES)) {
      linesOf(s).forEach(l => {
        if (l.if) l.if = replaceClueInExpr(l.if, oldK, k);
        if (l.clue === oldK) l.clue = k;
      });
      (s.choices || []).forEach(c => { if (c.set) c.set = c.set.map(f => f === oldK ? k : f); });
    }
    if (state) state.flags = state.flags.map(f => f === oldK ? k : f);
    changed(true);
  }
  const clueUses = (k) => Object.values(SCENES).reduce((n, s) =>
    n + linesOf(s).filter(l => condTokens(l.if).includes(k) || l.clue === k).length
      + (s.choices || []).filter(c => (c.set || []).includes(k)).length, 0);


  // ---------------------------------------------------------------
  //  Combinar rascunho com o roteiro publicado
  //  Mantém as suas edições e o que mudou no site desde então
  //  (ex.: músicas e efeitos acrescentados depois do rascunho).
  // ---------------------------------------------------------------
  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const clone = (v) => v === undefined ? v : JSON.parse(JSON.stringify(v));
  function merge3(base, mine, theirs) {
    if (same(mine, theirs)) return clone(mine);
    if (base !== undefined && same(mine, base)) return clone(theirs);   // só o site mudou
    if (base !== undefined && same(theirs, base)) return clone(mine);   // só você mudou
    if (isObj(mine) && isObj(theirs)) {
      const b = isObj(base) ? base : undefined, out = {};
      const keys = [...Object.keys(mine), ...Object.keys(theirs).filter(k => !(k in mine))];
      for (const k of keys) {
        const inM = k in mine, inT = k in theirs, inB = !!b && k in b;
        if (inM && inT) out[k] = merge3(b?.[k], mine[k], theirs[k]);
        else if (inM) { if (!(inB && same(mine[k], b[k]))) out[k] = clone(mine[k]); }   // removido no site → some
        else if (!(inB && same(theirs[k], b[k]))) out[k] = clone(theirs[k]);              // removido por você → some
      }
      return out;
    }
    if (Array.isArray(mine) && Array.isArray(theirs)) {
      // Falas: combina cada uma com a do site que tem o mesmo texto (ou a da mesma posição)
      const key = (x) => isObj(x) && "text" in x ? "t:" + x.text : isObj(x) && "label" in x ? "l:" + x.label : null;
      const used = new Set();
      return mine.map((m, i) => {
        const k = key(m);
        let j = k ? theirs.findIndex((t, n) => !used.has(n) && key(t) === k) : -1;
        if (j < 0 && mine.length === theirs.length && !used.has(i)) j = i;
        if (j < 0) return clone(m);
        used.add(j);
        const bArr = Array.isArray(base) ? base : [];
        const bi = k ? bArr.find(x => key(x) === k) : bArr[i];
        return merge3(bi, m, theirs[j]);
      });
    }
    return clone(mine); // conflito real: vale a sua versão
  }

  // ---------------------------------------------------------------
  //  Painel
  // ---------------------------------------------------------------
  const panel = h("aside", { id: "editor" });
  const statusEl = h("div", { class: "ed-status" });
  const body = h("div", { class: "ed-body" });
  const tabsEl = h("nav", { class: "ed-tabs" });
  function setStatus(msg, kind = "") { statusEl.textContent = msg; statusEl.className = "ed-status " + kind; }

  const TABS = [["cena", "Cena"], ["personagens", "Personagens"], ["pistas", "Pistas"], ["geral", "Geral"], ["publicar", "Publicar"]];
  function renderTabs() {
    tabsEl.replaceChildren(...TABS.map(([id, label]) =>
      h("button", { class: tab === id ? "on" : "", onclick: () => { tab = id; renderPanel(); } }, label)));
  }
  // Se o mouse está pressionado no painel (ex.: sair de um campo clicando num botão),
  // redesenha só depois do clique, senão o botão some antes de receber o clique.
  let pointerDown = false, pendingDraw = false;
  panel.addEventListener("pointerdown", () => { pointerDown = true; }, true);
  window.addEventListener("pointerup", () => {
    pointerDown = false;
    if (pendingDraw) setTimeout(() => { if (pendingDraw) renderPanel(); }, 0);
  }, true);
  function renderPanel() {
    if (pointerDown) { pendingDraw = true; return; }
    pendingDraw = false;
    const scroll = body.scrollTop;
    renderTabs();
    const view = { cena: sceneView, personagens: charactersView, pistas: cluesView, geral: generalView, publicar: publishView }[tab];
    body.replaceChildren(...[view()].flat(Infinity).filter(x => x != null && x !== false));
    body.scrollTop = scroll;
    markCurrentLine();
  }

  // ----- Aba Cena -----
  function sceneSelect(value, onchange, { allowEmpty = false } = {}) {
    return h("select", { value: value || "", onchange: (e) => onchange(e.target.value) },
      allowEmpty || !SCENES[value] ? opt("", "— escolha uma cena —", value || "") : null,
      Object.entries(SCENES).map(([id, s]) => opt(id, `${id} · ${excerpt(linesOf(s)[0]?.text, 30)}`, value)));
  }
  function speakerSelect(line) {
    return h("select", { class: "grow", value: line.speaker || "", onchange: (e) => {
      let k = e.target.value;
      if (k === "__novo__") {
        const name = prompt("Nome do novo personagem:");
        if (!name?.trim()) return renderPanel();
        k = uniqueKey(CHARACTERS, slug(name) || "personagem");
        CHARACTERS[k] = { name: name.trim(), color: "#9fc3ff" };
      }
      line.speaker = k;
      if (!k) delete line.name;
      changed(true);
    } },
      opt("", "Narração", line.speaker || ""),
      Object.entries(CHARACTERS).map(([k, c]) => opt(k, c.name || k, line.speaker)),
      line.speaker && !CHARACTERS[line.speaker] ? opt(line.speaker, `⚠ ${line.speaker} (não existe)`, line.speaker) : null,
      opt("__novo__", "+ Novo personagem…", line.speaker));
  }
  // Nome na etiqueta: muda o personagem em todas as falas, ou só nesta fala (line.name)
  function speakerNameRow(line) {
    const c = CHARACTERS[line.speaker];
    if (!c) return null;
    const own = line.name != null;
    const uses = characterUses(line.speaker);
    const input = h("input", { class: "grow", value: own ? line.name : (c.name || ""), placeholder: "Nome na etiqueta",
      oninput: (e) => {
        if (own) line.name = e.target.value;
        else c.name = e.target.value;
        changed();
      },
      onchange: () => { if (own && !line.name.trim()) delete line.name; renderPanel(); } });
    return h("div", { class: "cond" },
      h("div", { class: "row" },
        h("span", { class: "muted", style: "white-space:nowrap" }, "Nome:"), input,
        h("label", { class: "inline-check", title: "Marque para trocar o nome só nesta fala" },
          h("input", { type: "checkbox", checked: own, onchange: (e) => {
            if (e.target.checked) line.name = c.name || ""; else delete line.name;
            changed(true);
          } }), "só nesta fala")),
      h("div", { class: "note" }, own
        ? `Nesta fala aparece "${line.name || c.name}"; nas outras continua "${c.name}".`
        : `Muda o nome de ${c.name || line.speaker} em todas as ${uses} falas dele.`));
  }
  function move(arr, i, d) { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; }

  function sceneView() {
    if (!SCENES[sel]) sel = SCENES[state?.scene] ? state.scene : STORY.start;
    const id = sel, s = SCENES[id];
    if (!s) return [h("p", {}, "Nenhuma cena. "), h("button", { class: "primary", onclick: () => newSceneAfter(null) }, "+ Criar cena")];
    const lines = linesOf(s);
    const mode = s.choices ? "choices" : s.end ? "end" : "next";
    const refs = incoming(id);
    const fileInput = h("input", { type: "file", accept: "image/*", hidden: true, onchange: (e) => e.target.files[0] && uploadImage(e.target.files[0]) });

    const lineCards = lines.map((l, i) => h("div", { class: "card line-card", "data-i": i, style: `border-left-color:${CHARACTERS[l.speaker]?.color || "var(--ed-line)"}` },
      h("div", { class: "row" },
        h("span", { class: "num" }, String(i + 1)),
        speakerSelect(l),
        h("select", { style: "width:92px", value: l.pos || "", title: "Posição da caixa", onchange: (e) => { if (e.target.value) l.pos = e.target.value; else delete l.pos; changed(); } },
          opt("", "Embaixo", l.pos || ""), opt("top", "No alto", l.pos || ""))),
      h("div", { class: "row line-tools" },
        h("button", { class: "icon", title: "Ver esta fala no jogo", onclick: () => goTo(id, i) }, "▶"),
        h("button", { class: "icon", title: "Subir", disabled: i === 0, onclick: () => { move(lines, i, -1); changed(true); } }, "↑"),
        h("button", { class: "icon", title: "Descer", disabled: i === lines.length - 1, onclick: () => { move(lines, i, 1); changed(true); } }, "↓"),
        h("button", { class: "icon", title: "Duplicar fala", onclick: () => { lines.splice(i + 1, 0, structuredClone(l)); changed(true); } }, "⧉"),
        h("button", { title: "Nova cena a partir desta fala: as falas daqui em diante vão para outra imagem", disabled: i === 0, onclick: () => splitScene(id, i) }, "✂ Nova imagem daqui"),
        h("span", { class: "grow" }),
        h("button", { class: "icon danger", title: "Excluir fala", disabled: lines.length === 1, onclick: () => { lines.splice(i, 1); changed(true); } }, "✕")),
      h("textarea", { value: l.text || "", rows: Math.max(2, Math.ceil((l.text || "").length / 52)), placeholder: "Texto da fala (Enter quebra a linha)",
        onfocus: () => { if (currentRawIndex() !== i) goTo(id, i); },
        oninput: (e) => { l.text = e.target.value; changed(); } }),
      speakerNameRow(l),
      h("div", { class: "row cond" },
        h("span", { class: "muted", style: "white-space:nowrap" }, "🔈 Som:"),
        h("select", { class: "grow", value: l.sfx || "", onchange: (e) => { if (e.target.value) l.sfx = e.target.value; else delete l.sfx; changed(); if (e.target.value) { Sound.ensure(); Sound.sfx(e.target.value.split(",")[0]); } } },
          opt("", "nenhum", l.sfx || ""),
          Object.entries(Sound.SFX).map(([k, v]) => opt(k, v.label, l.sfx)),
          l.sfx && !Sound.SFX[l.sfx] ? opt(l.sfx, l.sfx.includes(",") ? `vários: ${l.sfx}` : `⚠ ${l.sfx}`, l.sfx) : null),
        l.sfx ? h("button", { class: "icon", title: "Ouvir", onclick: () => { Sound.ensure(); l.sfx.split(",").forEach((n, k) => setTimeout(() => Sound.sfx(n.trim()), k * 250)); } }, "▶") : null),
      h("div", { class: "row cond" },
        h("span", { class: "muted", style: "white-space:nowrap" }, "🔎 Revela:"),
        h("select", { class: "grow", value: l.clue || "", onchange: (e) => { if (e.target.value) l.clue = e.target.value; else delete l.clue; changed(true); } },
          opt("", "nenhuma pista", l.clue || ""),
          Object.keys(CLUES).map(k => opt(k, clueInfo(k).name, l.clue)),
          l.clue && !CLUES[l.clue] ? opt(l.clue, `⚠ ${l.clue} (não existe)`, l.clue) : null)),
      h("div", { class: "row cond" },
        h("input", { class: "grow", value: l.if || "", list: "ed-clue-list", placeholder: "Só aparece se… (opcional): pista, !pista, a|b, a&b",
          onchange: (e) => { const v = e.target.value.trim(); if (v) l.if = v; else delete l.if; changed(true); } })),
      l.if ? h("div", { class: "note" }, "Só aparece " + describeCond(l.if)) : null));

    let ending;
    if (mode === "next") {
      ending = [h("label", {}, "Próxima cena"),
        h("div", { class: "row" }, h("div", { class: "grow" }, sceneSelect(s.next, (v) => { s.next = v; changed(); })),
          h("button", { disabled: !SCENES[s.next], onclick: () => goTo(s.next, 0) }, "Ir →"))];
    } else if (mode === "choices") {
      ending = [h("label", {}, "Opções (aparecem depois da última fala)"),
        s.choices.map((c, i) => h("div", { class: "card" },
          h("div", { class: "row" },
            h("span", { class: "num" }, String(i + 1)),
            h("input", { class: "grow", value: c.label || "", placeholder: "Texto do botão", oninput: (e) => { c.label = e.target.value; changed(); } }),
            h("button", { class: "icon", disabled: i === 0, onclick: () => { move(s.choices, i, -1); changed(true); } }, "↑"),
            h("button", { class: "icon", disabled: i === s.choices.length - 1, onclick: () => { move(s.choices, i, 1); changed(true); } }, "↓"),
            h("button", { class: "icon danger", onclick: () => { s.choices.splice(i, 1); changed(true); } }, "✕")),
          h("label", {}, "Leva para"),
          h("div", { class: "row" }, h("div", { class: "grow" }, sceneSelect(c.to, (v) => { c.to = v; changed(); })),
            h("button", { disabled: !SCENES[c.to], onclick: () => { state.flags = [...new Set([...state.flags, ...(c.set || [])])]; goTo(c.to, 0); } }, "Ir →")),
          h("label", {}, "Marcas que esta opção liga (para usar em condições depois)"),
          h("div", { class: "chips" }, [...Object.keys(FLAG_INFO), ...(c.set || []).filter(k => !FLAG_INFO[k])].map(k => h("button", {
            class: "chip" + ((c.set || []).includes(k) ? " on" : ""), title: clueName(k),
            onclick: () => {
              const set = new Set(c.set || []); set.has(k) ? set.delete(k) : set.add(k);
              if (set.size) c.set = [...set]; else delete c.set;
              changed(true);
            } }, k))))),
        h("div", { class: "note" }, "Crie marcas na aba Pistas. Pistas são reveladas nas falas, não nas escolhas."),
        h("button", { class: "add", onclick: () => { s.choices.push({ label: "Nova opção", to: "" }); changed(true); } }, "+ Adicionar opção")];
    } else {
      const field = (k, label, placeholder) => [h("label", {}, label),
        h("input", { value: s[k] ?? "", placeholder, oninput: (e) => { if (e.target.value) s[k] = e.target.value; else delete s[k]; changed(); } })];
      const style = END_STYLES[s.endStyle] ? s.endStyle : "fim";
      ending = [
        h("label", {}, "Tipo de tela de fim"),
        h("div", { class: "seg" }, [["fim", "Fim"], ["gameover", "Game over"], ["continua", "Continua"]].map(([k, t]) =>
          h("button", { class: style === k ? "on" : "", onclick: () => { if (k === "fim") delete s.endStyle; else s.endStyle = k; changed(true); } }, t))),
        h("button", { style: "margin-top:8px", onclick: () => { goTo(id, linesOf(s).length - 1); showEnd(); } }, "Ver a tela de fim"),
        field("endKicker", "Texto pequeno acima do título", END_STYLES[style].kicker || "(nenhum)"),
        field("endHeading", "Título grande", END_STYLES[style].heading),
        field("endTitle", "Subtítulo", STORY.subtitle),
        field("endNote", "Linha menor abaixo", "(opcional)"),
      ];
    }
    const setMode = (m) => {
      if (m === mode) return;
      if (m !== "choices" && s.choices?.length && !confirm("As opções desta cena serão apagadas. Continuar?")) return;
      delete s.choices; delete s.end; delete s.next;
      if (m === "next") s.next = "";
      if (m === "choices") s.choices = [{ label: "Opção 1", to: "" }, { label: "Opção 2", to: "" }];
      if (m === "end") s.end = true;
      changed(true);
    };

    return [
      h("datalist", { id: "ed-clue-list" }, [...Object.keys(CLUES), ...Object.keys(FLAG_INFO)].flatMap(k => [opt(k, clueName(k)), opt("!" + k, "sem: " + clueName(k))])),
      h("label", {}, "Cena"),
      h("div", { class: "row" }, h("div", { class: "grow" }, sceneSelect(id, (v) => goTo(v, 0)))),
      h("div", { class: "row wrap", style: "margin-top:6px" },
        h("button", { onclick: () => newSceneAfter(id), title: "Cria uma cena logo depois desta e liga as duas" }, "+ Nova cena depois desta"),
        h("button", { onclick: () => duplicateScene(id) }, "Duplicar"),
        h("button", { class: "danger", onclick: () => deleteScene(id) }, "Excluir")),
      refs.length ? h("div", { class: "refs muted", style: "margin-top:8px" }, "Chega aqui a partir de: ",
        refs.map(r => h("a", { onclick: () => goTo(r, 0) }, r))) : h("div", { class: "muted", style: "margin-top:8px" }, id === STORY.start ? "Cena inicial do jogo." : "⚠ Nenhuma cena leva até aqui."),

      h("label", {}, "ID da cena (usado nos links entre cenas)"),
      h("input", { value: id, onchange: (e) => renameScene(id, e.target.value) }),

      h("label", {}, "Imagem"),
      h("div", { class: "row" },
        h("select", { class: "grow", value: s.img, onchange: (e) => { s.img = e.target.value; changed(true); } },
          (images.includes(s.img) ? [] : [opt(s.img, `⚠ ${s.img || "(nenhuma)"}`, s.img)]), images.map(n => opt(n, n, s.img))),
        h("button", { onclick: () => fileInput.click(), title: "Envia uma imagem do seu computador para o GitHub" }, "Enviar nova…"), fileInput),
      h("img", { class: "ed-thumb", src: src(s.img), alt: "" }),

      h("label", {}, "Música a partir desta cena"),
      h("select", { value: s.music || "", onchange: (e) => { if (e.target.value) s.music = e.target.value; else delete s.music; changed(); } },
        opt("", "— continua a música anterior —", s.music || ""),
        opt("none", "Silêncio", s.music || ""),
        Object.entries(Sound.TRACKS).map(([k, v]) => opt(k, v.label, s.music)),
        Object.keys(AUDIO_FILES).filter(k => !Sound.TRACKS[k]).map(k => opt(k, `${k} (arquivo)`, s.music))),

      h("h3", {}, "Pistas e marcas no teste", h("small", {}, "clique para ligar/desligar")),
      h("div", { class: "chips" }, [...Object.keys(CLUES), ...Object.keys(FLAG_INFO)].map(k => h("button", { class: "chip", "data-flag": k, title: clueName(k),
        onclick: () => {
          if (!state) return;
          state.flags = state.flags.includes(k) ? state.flags.filter(f => f !== k) : [...state.flags, k];
          refreshGame(); markCurrentLine();
        } }, k))),

      h("h3", {}, `Falas (${lines.length})`, h("small", {}, "a destacada está no jogo")),
      lineCards,
      h("button", { class: "add", onclick: () => { lines.push({ speaker: lines[lines.length - 1]?.speaker || "", text: "" }); changed(true); goTo(id, lines.length - 1); } }, "+ Adicionar fala"),

      h("h3", {}, "Depois da última fala"),
      h("div", { class: "seg" },
        h("button", { class: mode === "next" ? "on" : "", onclick: () => setMode("next") }, "Próxima cena"),
        h("button", { class: mode === "choices" ? "on" : "", onclick: () => setMode("choices") }, "Escolhas"),
        h("button", { class: mode === "end" ? "on" : "", onclick: () => setMode("end") }, "Fim do jogo")),
      ending,
    ];
  }
  function describeCond(expr) {
    const t = (x) => x[0] === "!" ? `sem "${clueName(x.slice(1))}"` : `com "${clueName(x)}"`;
    if (expr.includes("|")) return expr.split("|").map(t).join(" ou ");
    if (expr.includes("&")) return expr.split("&").map(t).join(" e ");
    return t(expr);
  }

  // ----- Aba Personagens -----
  function charactersView() {
    return [
      h("p", { class: "muted" }, "O nome aparece na etiqueta da fala; a cor pinta a etiqueta e a borda da caixa."),
      Object.entries(CHARACTERS).map(([k, c]) => {
        const uses = characterUses(k);
        return h("div", { class: "card", style: `border-left-color:${c.color}` },
          h("div", { class: "row" },
            h("input", { type: "color", value: c.color || "#cccccc", oninput: (e) => { c.color = e.target.value; changed(); } }),
            h("input", { class: "grow", value: c.name || "", placeholder: "Nome exibido", oninput: (e) => { c.name = e.target.value; changed(); } }),
            h("button", { class: "icon danger", title: "Excluir personagem", onclick: () => {
              if (!confirm(`Excluir "${c.name || k}"?` + (uses ? `\n\nEle tem ${uses} fala(s), que virarão narração.` : ""))) return;
              for (const s of Object.values(SCENES)) linesOf(s).forEach(l => { if (l.speaker === k) l.speaker = ""; });
              delete CHARACTERS[k]; changed(true);
            } }, "✕")),
          h("div", { class: "row", style: "margin-top:6px" },
            h("div", { class: "grow" }, h("label", {}, "Chave (usada no roteiro)"), h("input", { value: k, onchange: (e) => renameCharacter(k, e.target.value) })),
            h("div", { class: "grow" }, h("label", {}, "Estilo do texto"),
              h("select", { value: c.style || "", onchange: (e) => { if (e.target.value) c.style = e.target.value; else delete c.style; changed(); } },
                opt("", "Normal", c.style || ""), opt("chat", "Chat (monoespaçado)", c.style || ""), opt("glitch", "Glitch (interferência)", c.style || "")))),
          h("div", { class: "note" }, `${uses} fala(s)`));
      }),
      h("button", { class: "add", onclick: () => { CHARACTERS[uniqueKey(CHARACTERS, "personagem")] = { name: "Novo personagem", color: "#9fc3ff" }; changed(true); } }, "+ Adicionar personagem"),
    ];
  }

  // ----- Aba Pistas -----
  function cluesView() {
    const delMarker = (k, obj, what) => {
      const uses = clueUses(k);
      if (!confirm(`Excluir ${what} "${k}"?` + (uses ? `\n\nEla é usada ${uses} vez(es); falas que a revelam deixam de revelar, escolhas deixam de ligá-la e as condições com ela ficarão marcadas como erro.` : ""))) return;
      for (const s of Object.values(SCENES)) {
        linesOf(s).forEach(l => { if (l.clue === k) delete l.clue; });
        (s.choices || []).forEach(c => { if (c.set) { c.set = c.set.filter(f => f !== k); if (!c.set.length) delete c.set; } });
      }
      delete obj[k]; if (state) state.flags = state.flags.filter(f => f !== k); changed(true);
    };
    const revealedAt = (k) => Object.entries(SCENES).filter(([, s]) => linesOf(s).some(l => l.clue === k)).map(([id]) => id);
    return [
      h("p", { class: "muted" }, "Pistas são descobertas quando uma fala que as revela aparece (campo 🔎 Revela de cada fala). O jogador vê o aviso, o caderno de pistas e a lista na tela de fim."),
      Object.keys(CLUES).map(k => {
        const c = CLUES[k], uses = clueUses(k), at = revealedAt(k);
        return h("div", { class: "card", style: "border-left-color:var(--ed-gold)" },
          h("div", { class: "row" },
            h("input", { class: "grow", value: c.name || "", placeholder: "Nome da pista", oninput: (e) => { c.name = e.target.value; changed(); } }),
            h("button", { class: "icon danger", title: "Excluir pista", onclick: () => delMarker(k, CLUES, "a pista") }, "✕")),
          h("textarea", { value: c.text || "", rows: 2, placeholder: "O que o jogador descobriu (aparece no caderno e na tela de fim)", oninput: (e) => { c.text = e.target.value; changed(); } }),
          h("div", { class: "row", style: "margin-top:6px" },
            h("span", { class: "muted" }, "Chave:"),
            h("input", { class: "grow", value: k, title: "Usada nas condições", onchange: (e) => renameClue(k, e.target.value, CLUES) })),
          h("div", { class: "note refs" }, at.length
            ? ["Revelada em: ", at.map(id => h("a", { onclick: () => { tab = "cena"; goTo(id, Math.max(0, linesOf(SCENES[id]).findIndex(l => l.clue === k))); renderPanel(); } }, id)), ` · usada ${uses} vez(es)`]
            : "⚠ Nenhuma fala revela esta pista ainda. Escolha-a no campo 🔎 Revela de uma fala."));
      }),
      h("button", { class: "add", onclick: () => { CLUES[uniqueKey(CLUES, "pista_nova")] = { name: "Nova pista", text: "" }; changed(true); } }, "+ Adicionar pista"),

      h("h3", {}, "Marcas de decisão"),
      h("p", { class: "muted" }, "Marcas são ligadas pelas escolhas e servem só para condições (ex.: o final muda se o jogador continuou a live). Não aparecem para o jogador."),
      Object.entries(FLAG_INFO).map(([k, d]) => h("div", { class: "card" },
        h("div", { class: "row" },
          h("input", { class: "grow", value: k, title: "Chave", onchange: (e) => renameClue(k, e.target.value, FLAG_INFO) }),
          h("button", { class: "icon danger", title: "Excluir marca", onclick: () => delMarker(k, FLAG_INFO, "a marca") }, "✕")),
        h("input", { value: d, placeholder: "Descrição (só para você)", style: "margin-top:6px", oninput: (e) => { FLAG_INFO[k] = e.target.value; changed(); } }),
        h("div", { class: "note" }, `Usada ${clueUses(k)} vez(es)`))),
      h("button", { class: "add", onclick: () => { FLAG_INFO[uniqueKey(FLAG_INFO, "marca_nova")] = "Descrição da marca"; changed(true); } }, "+ Adicionar marca"),
    ];
  }

  // ----- Aba Geral -----
  function generalView() {
    return [
      h("label", {}, "Título da história"),
      h("input", { value: STORY.title, oninput: (e) => { STORY.title = e.target.value; changed(); } }),
      h("label", {}, "Subtítulo (usado na tela de fim quando a cena final não tem título)"),
      h("input", { value: STORY.subtitle, oninput: (e) => { STORY.subtitle = e.target.value; changed(); } }),
      h("label", {}, "Cena inicial (onde o jogo começa ao clicar em Começar)"),
      sceneSelect(STORY.start, (v) => { STORY.start = v; changed(true); }),
      h("h3", {}, "Verificação"),
      h("p", { class: "muted" }, "Confere imagens, personagens, pistas, links entre cenas e todos os caminhos possíveis."),
      h("button", { class: "primary", onclick: () => { tab = "geral"; renderPanel(); body.append(...validationView().flat(Infinity)); body.scrollTop = body.scrollHeight; } }, "Verificar roteiro"),
    ];
  }
  function validationView() {
    const { issues, paths, endings, minClues, maxClues } = validate();
    const errs = issues.filter(i => i.level === "err").length;
    return [
      h("p", {}, `Caminhos possíveis: ${paths} · ` + Object.entries(endings).map(([k, n]) => `${k}: ${n}`).join(" · ")),
      h("p", {}, `Pistas por partida: de ${minClues} a ${maxClues}, de ${Object.keys(CLUES).length} no total`),
      h("p", { style: `color:${errs ? "var(--ed-red)" : "var(--ed-green)"}` },
        errs ? `${errs} erro(s)` : "Nenhum erro encontrado.", issues.length - errs ? ` · ${issues.length - errs} aviso(s)` : ""),
      h("ul", { class: "issues" }, issues.map(i => h("li", { class: i.level === "warn" ? "warn" : "", onclick: () => { if (i.scene) { tab = "cena"; goTo(i.scene, 0); renderPanel(); } } },
        (i.scene ? `${i.scene}: ` : "") + i.msg))),
    ];
  }

  // ----- Aba Publicar -----
  function publishView() {
    const token = getToken();
    const tokenInput = h("input", { type: "password", placeholder: token ? "•••••••• (token salvo)" : "Cole aqui o token do GitHub", autocomplete: "off" });
    const remember = h("input", { type: "checkbox", checked: (() => { try { return !!localStorage.getItem(TOKEN_KEY); } catch { return false; } })() });
    const msg = h("input", { value: "Atualiza roteiro pelo editor" });
    const importInput = h("input", { type: "file", accept: ".js,text/javascript", hidden: true, onchange: async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const data = parseStoryJs(await f.text());
        if (!confirm(`Substituir o roteiro atual pelo de "${f.name}" (${Object.keys(data.scenes).length} cenas)?`)) return;
        applyData(data); changed(true); goTo(STORY.start, 0);
        setStatus(`Roteiro importado de ${f.name}.`, "ok");
      } catch (err) { setStatus("Não foi possível ler o arquivo: " + err.message, "err"); }
    } });

    return [
      h("h3", {}, "Publicar no GitHub"),
      h("p", { class: "muted" }, `Grava o roteiro em ${REPO} (arquivo story.js). O site atualiza sozinho em cerca de 1 minuto.`),
      h("label", {}, "Mensagem da alteração"),
      msg,
      h("div", { class: "row", style: "margin-top:10px" },
        h("button", { class: "primary grow", disabled: !token, onclick: async (e) => {
          const { issues } = validate();
          const errs = issues.filter(i => i.level === "err");
          if (errs.length && !confirm(`O roteiro tem ${errs.length} erro(s), por exemplo:\n• ${errs.slice(0, 3).map(i => (i.scene ? i.scene + ": " : "") + i.msg).join("\n• ")}\n\nPublicar mesmo assim?`)) return;
          e.target.disabled = true;
          try {
            setStatus("Publicando no GitHub…");
            await ghPut("story.js", textToB64(storyJs()), msg.value.trim() || "Atualiza roteiro pelo editor");
            baseSig = signature(snapshot()); baseData = JSON.parse(JSON.stringify(snapshot())); dirty = false; publishedAt = Date.now(); saveDraft();
            setStatus(`Publicado em ${new Date().toLocaleTimeString("pt-BR")}. O site atualiza em cerca de 1 minuto.`, "ok");
          } catch (err) { setStatus("Falha ao publicar: " + err.message, "err"); }
          e.target.disabled = false;
        } }, token ? "Publicar no GitHub" : "Conecte o GitHub abaixo para publicar")),

      h("h3", {}, "Conexão com o GitHub"),
      h("p", { class: "muted" }, "Crie um token em ",
        h("a", { href: "https://github.com/settings/personal-access-tokens/new", target: "_blank", rel: "noopener" }, "github.com/settings/personal-access-tokens/new"),
        `: em "Repository access" escolha "Only select repositories" → ${REPO.split("/")[1]}; em "Permissions → Contents" escolha "Read and write". Copie o token e cole abaixo.`),
      tokenInput,
      h("label", { style: "display:flex;gap:8px;align-items:center;color:var(--ed-fg)" }, remember, "Lembrar neste navegador (senão, só até fechar a aba)"),
      h("div", { class: "row wrap", style: "margin-top:8px" },
        h("button", { onclick: async () => {
          const t = tokenInput.value.trim() || token;
          if (!t) { setStatus("Cole o token primeiro.", "err"); return; }
          setToken(t, remember.checked);
          setStatus("Testando conexão…");
          try {
            const r = await gh("");
            if (!r.ok) throw new Error(await ghError(r));
            const repo = await r.json();
            // Testa a gravação de verdade: cria um blob solto (não altera nenhum arquivo do site)
            const w = await gh("/git/blobs", { method: "POST", body: JSON.stringify({ content: "teste do editor", encoding: "utf-8" }) });
            if (!w.ok) throw new Error(await ghError(w));
            setStatus(`Conectado: o token pode publicar em ${repo.full_name}.`, "ok");
          } catch (err) { setStatus("Conexão falhou: " + err.message, "err"); }
          renderPanel();
        } }, "Salvar e testar"),
        token ? h("button", { class: "danger", onclick: () => { setToken(""); renderPanel(); setStatus("Token removido deste navegador."); } }, "Esquecer token") : null),

      h("h3", {}, "Arquivo"),
      h("div", { class: "row wrap" },
        h("button", { onclick: () => {
          const a = h("a", { href: URL.createObjectURL(new Blob([storyJs()], { type: "text/javascript" })), download: "story.js" });
          a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        } }, "Baixar story.js"),
        h("button", { onclick: () => importInput.click() }, "Importar story.js…"), importInput,
        h("button", { class: "danger", onclick: () => {
          if (!confirm("Descartar o rascunho e voltar ao roteiro publicado? As alterações não publicadas serão perdidas.")) return;
          try { localStorage.removeItem(DRAFT_KEY); } catch {}
          location.reload();
        } }, "Descartar rascunho")),
    ];
  }

  // ---------------------------------------------------------------
  //  Montagem
  // ---------------------------------------------------------------
  // Rascunho: se o roteiro publicado mudou desde que o rascunho começou, os dois são combinados
  normalizeClues();
  const published = JSON.parse(JSON.stringify(snapshot()));
  const publishedSig = signature(published);
  baseSig = publishedSig; baseData = published;
  let draft = (() => { try { return JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch { return null; } })();
  let draftNote = "";
  if (draft?.scenes) {
    // Rascunho de outro jogo (os dois sites dividem o mesmo armazenamento do navegador)?
    const foreignChars = Object.keys(draft.characters || {}).filter(k => !CHARACTERS[k]).length;
    const foreignScenes = Object.keys(draft.scenes || {}).filter(k => !SCENES[k]).length;
    const otherGame = draft.game ? draft.game !== GAME : (draft.meta?.subtitle && draft.meta.subtitle !== STORY.subtitle) || (foreignChars >= 3 && foreignScenes >= 5);
    if (otherGame) { draft = null; }
  }
  if (draft?.scenes) {
    const mine = { meta: draft.meta, characters: draft.characters, clues: draft.clues, flags: draft.flags || {}, scenes: draft.scenes };
    const recentPublish = !draft.dirty && draft.publishedAt && Date.now() - draft.publishedAt < 10 * 60 * 1000;
    if (signature(mine) === publishedSig) {
      dirty = false;                                                   // igual ao publicado
    } else if (draft.base === publishedSig || recentPublish) {
      applyData(mine); dirty = !!draft.dirty;                          // site não mudou (ou ainda está atualizando)
      baseSig = draft.base || publishedSig; baseData = draft.baseData || published; publishedAt = draft.publishedAt || 0;
      if (recentPublish && draft.base !== publishedSig) { baseSig = draft.base; }
    } else if (draft.dirty === false && draft.base) {
      draft = null;                                                    // rascunho antigo sem edições pendentes: usa o publicado
      try { localStorage.removeItem(DRAFT_KEY); } catch {}
    } else {
      // Site mudou e há edições suas: combina (sem base salva, só acrescenta o que falta no rascunho)
      const merged = merge3(draft.baseData, mine, published);
      applyData(merged);
      dirty = signature(merged) !== publishedSig;
      draftNote = "O roteiro do site mudou desde o seu rascunho: os dois foram combinados (suas edições foram mantidas). Confira e publique.";
    }
  }
  panel.append(
    h("button", { class: "ed-reopen", onclick: () => document.body.classList.remove("ed-collapsed") }, "EDITOR"),
    h("div", { class: "ed-head" },
      h("strong", {}, "✎ Editor"),
      h("span", { class: "grow" }),
      h("button", { title: "Esconder o painel para ver o jogo inteiro", onclick: () => document.body.classList.add("ed-collapsed") }, "Esconder"),
      h("button", { title: "Sair do modo de edição", onclick: () => {
        const u = new URL(location.href); u.searchParams.delete("editar"); location.href = u.toString();
      } }, "Sair")),
    statusEl, tabsEl, body);
  document.body.append(panel);
  document.body.classList.add("editing");

  setStatus(draftNote || (draft?.savedAt && dirty
    ? `Rascunho de ${new Date(draft.savedAt).toLocaleString("pt-BR")} carregado · tem alterações ainda não publicadas`
    : "Edite à vontade: tudo é salvo como rascunho neste navegador até você publicar."), draftNote ? "ok" : "");
  if (draftNote) saveDraft();
  // Acesso pelo console do navegador (útil para conferir o arquivo gerado)
  window.storyEditor = { storyJs, validate, merge3 };

  sel = STORY.start;
  if (!$("title").classList.contains("hidden")) goTo(STORY.start, 0);
  renderPanel();
  loadImages();
})();
