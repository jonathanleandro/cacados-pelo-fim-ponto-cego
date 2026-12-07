// =====================================================================
//  SOM — Caçados Pelo Fim · Ponto Cego
//
//  Músicas e efeitos gerados no próprio navegador (Web Audio), sem
//  arquivos e sem direitos autorais. Para usar um arquivo de áudio no
//  lugar de uma música sintetizada, coloque-o em audio/ e registre em
//  AUDIO_FILES (ex.: rua: "audio/electric_city_1.mp3").
// =====================================================================

const AUDIO_FILES = {};

const Sound = (() => {
  const KEY = "ponto-cego-som";
  const settings = (() => {
    try { return { music: 0.6, sfx: 0.8, muted: false, ...JSON.parse(localStorage.getItem(KEY)) }; }
    catch { return { music: 0.6, sfx: 0.8, muted: false }; }
  })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch {} };

  let ctx = null, master, musicGain, sfxGain, delayIn, noiseBuf;
  let current = null, currentKey = null, wanted = null;

  // ---------- Montagem (só depois de um clique: os navegadores bloqueiam som automático) ----------
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.connect(ctx.destination);
      // Compressor da música: deixa o volume mais constante e mais alto
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -24; comp.knee.value = 12; comp.ratio.value = 4;
      comp.attack.value = 0.01; comp.release.value = 0.3;
      const makeup = ctx.createGain(); makeup.gain.value = 2.2;
      comp.connect(makeup); makeup.connect(master);
      musicGain = ctx.createGain(); musicGain.connect(comp);
      sfxGain = ctx.createGain(); sfxGain.connect(master);
      // Eco suave para a música
      delayIn = ctx.createGain(); delayIn.gain.value = 0.28;
      const delay = ctx.createDelay(1); delay.delayTime.value = 0.36;
      const fb = ctx.createGain(); fb.gain.value = 0.38;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2200;
      delayIn.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(musicGain);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      applyVolumes();
    }
    if (ctx.state === "suspended") ctx.resume();
    if (wanted !== currentKey) music(wanted);
    return true;
  }
  function applyVolumes() {
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.setTargetAtTime(settings.muted ? 0 : 1, t, 0.05);
    musicGain.gain.setTargetAtTime(settings.music, t, 0.05);
    sfxGain.gain.setTargetAtTime(settings.sfx, t, 0.05);
  }

  // ---------- Instrumentos ----------
  const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
  function tone(dest, { freq, t, dur, type = "sine", vol = 0.2, attack = 0.01, release = 0.15, cutoff, q = 0.7, slide, detune = 0, send = 0 }) {
    const o = ctx.createOscillator(); o.type = type; o.detune.value = detune;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(attack, dur));
    g.gain.setValueAtTime(vol, t + Math.max(attack, dur));
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack, dur) + release);
    let node = o;
    if (cutoff) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = cutoff; f.Q.value = q; o.connect(f); node = f; }
    node.connect(g); g.connect(dest);
    if (send) { const s = ctx.createGain(); s.gain.value = send; g.connect(s); s.connect(delayIn); }
    o.start(t); o.stop(t + Math.max(attack, dur) + release + 0.05);
  }
  function noise(dest, { t, dur, vol = 0.1, type = "highpass", freq = 6000, q = 0.8, attack = 0.002, sweep }) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  // Bumbo com "clique" de ataque, que aparece mesmo em caixas pequenas
  const kick = (d, t, vol = 0.5) => { tone(d, { freq: 150, slide: 50, t, dur: 0.14, vol, release: 0.12 }); noise(d, { t, dur: 0.02, vol: vol * 0.25, type: "bandpass", freq: 2500, q: 1 }); };
  const hat = (d, t, vol = 0.05) => noise(d, { t, dur: 0.05, vol, freq: 7000 });
  const snare = (d, t, vol = 0.12) => noise(d, { t, dur: 0.16, vol, type: "bandpass", freq: 1800, q: 0.6 });
  function pad(d, notes, t, dur, { vol = 0.05, cutoff = 2000, attack = 1.5 } = {}) {
    for (const n of notes) for (const det of [-7, 7]) tone(d, { freq: mtof(n), t, dur, type: "sawtooth", vol, attack, release: 1.6, cutoff, detune: det });
  }
  const pluck = (d, n, t, { vol = 0.07, type = "square", cutoff = 2600, send = 0.5, dur = 0.12 } = {}) =>
    tone(d, { freq: mtof(n), t, dur, type, vol, release: 0.18, cutoff, send });

  const bass = (d, n, t, dur, vol = 0.14) => { tone(d, { freq: mtof(n), t, dur, type: "triangle", vol, release: 0.3 }); tone(d, { freq: mtof(n + 12), t, dur, type: "sawtooth", vol: vol * 0.25, cutoff: 900, release: 0.3 }); };
  // ---------- Trilhas (16 passos por compasso) ----------
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const TRACKS = {
    menu: {
      label: "Menu · cidade à noite", bpm: 64,
      step(d, i, t, sp) {
        const ch = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]][Math.floor(i / 32) % 4];
        if (i % 32 === 0) { pad(d, ch, t, sp * 30, { cutoff: 1800, vol: 0.06 }); pad(d, [ch[1] + 12, ch[2] + 12], t, sp * 30, { cutoff: 3000, vol: 0.025, attack: 2.5 }); bass(d, ch[0] - 12, t, sp * 30, 0.12); }
        if (i % 4 === 2 && Math.random() < 0.5) pluck(d, pick(ch) + 12, t, { type: "triangle", vol: 0.09, cutoff: 4000, dur: 0.3, send: 0.7 });
      },
    },
    rua: {
      label: "Live na rua · leve", bpm: 92,
      step(d, i, t, sp) {
        const ch = [[57, 60, 64, 67], [50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59]][Math.floor(i / 16) % 4];
        const s = i % 16;
        if (s === 0 || s === 10) kick(d, t, 0.42);
        if (s === 4 || s === 12) snare(d, t, 0.12);
        if (s % 2 === 0) hat(d, t, s % 4 === 2 ? 0.07 : 0.035);
        if (s % 2 === 0) pluck(d, ch[(i / 2) % ch.length] + 12, t, { vol: 0.06, cutoff: 2800, send: 0.35 });
        if (s === 0 || s === 6 || s === 8) bass(d, ch[0] - 12, t, sp * 2.5, 0.16);
        if (s === 0) pad(d, ch, t, sp * 15, { vol: 0.03, cutoff: 2200, attack: 0.4 });
      },
    },
    misterio: {
      label: "Mistério · entrevistas e metrô", bpm: 84,
      step(d, i, t, sp) {
        const bar = Math.floor(i / 16) % 8, s = i % 16;
        const ch = bar < 4 ? [50, 53, 57, 60, 64] : [43, 46, 50, 53, 57];
        if (s % 4 === 0) kick(d, t, 0.3);
        if (s % 4 === 2) hat(d, t, 0.05);
        if (s === 2 || s === 10) for (const n of ch) tone(d, { freq: mtof(n + 12), t, dur: 0.16, type: "sawtooth", vol: 0.06, cutoff: 2600, release: 0.35, send: 0.9 });
        if (s === 0) bass(d, ch[0], t, sp * 15, 0.12);
      },
    },
    tensao: {
      label: "Tensão · telas tomadas", bpm: 60,
      start(d) {
        const nodes = [];
        for (const [f, det] of [[110, 0], [116.54, 4], [220, -6]]) {
          const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = det;
          const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
          const g = ctx.createGain(); g.gain.value = 0.045;
          o.connect(lp); lp.connect(g); g.connect(d); o.start(); nodes.push(o);
        }
        const n = ctx.createBufferSource(); n.buffer = noiseBuf; n.loop = true;
        const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 400; bp.Q.value = 3;
        const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
        const lg = ctx.createGain(); lg.gain.value = 300; lfo.connect(lg); lg.connect(bp.frequency);
        const ng = ctx.createGain(); ng.gain.value = 0.07;
        n.connect(bp); bp.connect(ng); ng.connect(d); n.start(); lfo.start(); nodes.push(n, lfo);
        return () => nodes.forEach(x => { try { x.stop(); } catch {} });
      },
      step(d, i, t) {
        if (i % 16 === 0) { kick(d, t, 0.35); kick(d, t + 0.28, 0.25); }
        if (i % 32 === 24 && Math.random() < 0.8) tone(d, { freq: pick([1760, 2093, 1661]), t, dur: 0.05, vol: 0.05, release: 0.8, send: 1 });
      },
    },
    continua: {
      label: "Continua · energia", bpm: 118,
      step(d, i, t, sp) {
        const ch = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]][Math.floor(i / 16) % 4];
        const s = i % 16;
        if (s % 4 === 0) kick(d, t, 0.5);
        if (s % 4 === 2) hat(d, t, 0.08);
        if (s === 4 || s === 12) snare(d, t, 0.14);
        if (s % 2 === 0) bass(d, ch[0] - 12, t, sp * 0.9, 0.13);
        const arp = [...ch, ch[1] + 12, ch[0] + 12];
        pluck(d, arp[i % arp.length] + 12, t, { vol: 0.05, cutoff: 3200, send: 0.3, dur: 0.06 });
        if (s === 0) pad(d, ch, t, sp * 15, { vol: 0.035, cutoff: 2400, attack: 0.3 });
      },
    },
    gameover: {
      label: "Game over · descida", bpm: 50,
      step(d, i, t, sp) {
        const ch = [[57, 60, 64], [56, 59, 63], [55, 58, 62], [52, 55, 59]][Math.floor(i / 32) % 4];
        if (i % 32 === 0) { pad(d, ch, t, sp * 30, { cutoff: 1400, vol: 0.06, attack: 2 }); bass(d, ch[0] - 12, t, sp * 30, 0.12); }
        if (i % 16 === 8) tone(d, { freq: mtof(ch[2] + 12), t, dur: 0.4, vol: 0.07, release: 1.5, send: 1 });
      },
    },
  };

  // ---------- Tocar / trocar música (com transição suave) ----------
  function startTrack(key) {
    const bus = ctx.createGain(); bus.gain.value = 0.0001; bus.connect(musicGain);
    bus.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 1.6);
    if (AUDIO_FILES[key]) {
      const el = new Audio(AUDIO_FILES[key]); el.loop = true; el.crossOrigin = "anonymous";
      const srcNode = ctx.createMediaElementSource(el); srcNode.connect(bus); el.play().catch(() => {});
      return { bus, stop: () => { el.pause(); el.src = ""; } };
    }
    const tr = TRACKS[key]; if (!tr) return null;
    const sp = 60 / tr.bpm / 4;
    let i = 0, next = ctx.currentTime + 0.08;
    const cleanup = tr.start?.(bus);
    const timer = setInterval(() => {
      while (next < ctx.currentTime + 0.25) { tr.step(bus, i, next, sp); i++; next += sp; }
    }, 60);
    return { bus, stop: () => { clearInterval(timer); cleanup?.(); } };
  }
  function music(key) {
    wanted = key || null;
    if (!ctx || key === currentKey) return;
    if (current) {
      const old = current, t = ctx.currentTime;
      old.bus.gain.cancelScheduledValues(t);
      old.bus.gain.setValueAtTime(Math.max(old.bus.gain.value, 0.0001), t);
      old.bus.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      setTimeout(() => { old.stop(); old.bus.disconnect(); }, 1600);
    }
    currentKey = key || null;
    current = key && key !== "none" ? startTrack(key) : null;
  }

  // ---------- Efeitos ----------
  const SFX = {
    click:   { label: "Clique",            play: (t) => tone(sfxGain, { freq: 1300, t, dur: 0.02, vol: 0.06, release: 0.03 }) },
    choose:  { label: "Escolha",           play: (t) => { tone(sfxGain, { freq: 660, t, dur: 0.06, vol: 0.1 }); tone(sfxGain, { freq: 990, t: t + 0.07, dur: 0.1, vol: 0.1, release: 0.3 }); } },
    clue:    { label: "Pista descoberta",  play: (t) => [69, 76, 81, 88].forEach((n, k) => tone(sfxGain, { freq: mtof(n), t: t + k * 0.09, dur: 0.05, vol: 0.09, release: 1.2 })) },
    type:    { label: "Digitação",         play: (t) => noise(sfxGain, { t, dur: 0.012, vol: 0.03, freq: 4000 }) },
    live:    { label: "Live começando",    play: (t) => { tone(sfxGain, { freq: 880, t, dur: 0.12, vol: 0.12 }); tone(sfxGain, { freq: 1760, t: t + 0.16, dur: 0.25, vol: 0.12, release: 0.4 }); } },
    siren:   { label: "Sirene",            play: (t) => { for (let k = 0; k < 4; k++) tone(sfxGain, { freq: 620, slide: 1150, t: t + k * 0.9, dur: 0.85, type: "sawtooth", vol: 0.05, cutoff: 1800, attack: 0.1, release: 0.2 }); } },
    bark:    { label: "Latido",            play: (t) => [0, 0.22].forEach(o => { tone(sfxGain, { freq: 520, slide: 260, t: t + o, dur: 0.11, type: "sawtooth", vol: 0.16, cutoff: 1400, q: 4, release: 0.05 }); noise(sfxGain, { t: t + o, dur: 0.1, vol: 0.08, type: "bandpass", freq: 900, q: 2 }); }) },
    static:  { label: "Chiado / interferência", play: (t) => { noise(sfxGain, { t, dur: 1.4, vol: 0.12, type: "bandpass", freq: 2500, q: 0.5, attack: 0.05 }); } },
    glitch:  { label: "Glitch",            play: (t) => { for (let k = 0; k < 7; k++) tone(sfxGain, { freq: 200 + Math.random() * 1800, t: t + k * 0.045, dur: 0.03, type: "square", vol: 0.05, release: 0.02 }); noise(sfxGain, { t, dur: 0.35, vol: 0.08, freq: 3000 }); } },
    vibrate: { label: "Pulseira vibrando", play: (t) => { for (let k = 0; k < 3; k++) tone(sfxGain, { freq: 140, t: t + k * 0.32, dur: 0.18, type: "square", vol: 0.07, cutoff: 500, release: 0.03 }); } },
    heart:   { label: "Batimento",         play: (t) => { for (let k = 0; k < 4; k++) { tone(sfxGain, { freq: 55, t: t + k * 0.9, dur: 0.08, vol: 0.4, release: 0.2 }); tone(sfxGain, { freq: 50, t: t + k * 0.9 + 0.22, dur: 0.07, vol: 0.3, release: 0.2 }); } } },
    brake:   { label: "Metrô freando",     play: (t) => { noise(sfxGain, { t, dur: 2.2, vol: 0.14, type: "lowpass", freq: 300, sweep: 60, attack: 0.1 }); tone(sfxGain, { freq: 2600, slide: 2200, t: t + 0.2, dur: 1.4, type: "sawtooth", vol: 0.015, cutoff: 3200, attack: 0.3, release: 0.4 }); } },
    flicker: { label: "Luzes falhando",    play: (t) => { for (let k = 0; k < 3; k++) { tone(sfxGain, { freq: 120, t: t + k * 0.25, dur: 0.08, type: "sawtooth", vol: 0.06, cutoff: 900 }); noise(sfxGain, { t: t + k * 0.25, dur: 0.06, vol: 0.05, freq: 5000 }); } } },
    crowd:   { label: "Multidão",          play: (t) => { for (let k = 0; k < 10; k++) noise(sfxGain, { t: t + k * 0.22, dur: 0.5, vol: 0.05, type: "bandpass", freq: 350 + Math.random() * 700, q: 6, attack: 0.1 }); } },
    news:    { label: "Vinheta de jornal", play: (t) => [72, 76, 79, 84].forEach((n, k) => tone(sfxGain, { freq: mtof(n), t: t + k * 0.12, dur: 0.1, type: "triangle", vol: 0.08, release: 0.5 })) },
    powerdown: { label: "Desligando",      play: (t) => tone(sfxGain, { freq: 900, slide: 40, t, dur: 0.9, type: "sawtooth", vol: 0.07, cutoff: 1500 }) },
  };
  function sfx(name) {
    if (!ctx || settings.muted || !SFX[name]) return;
    SFX[name].play(ctx.currentTime + 0.01);
  }

  // ---------- Configurações ----------
  function set(key, value) { settings[key] = value; save(); applyVolumes(); }

  return {
    ensure, music, sfx, set, settings, TRACKS, SFX,
    get current() { return currentKey; },
  };
})();
