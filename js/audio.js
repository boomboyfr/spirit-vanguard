/* Spirit Vanguard — procedural chiptune audio (no external assets) */
(function () {
  'use strict';
  const SV = window.SV;
  const A = {
    ctx: null, master: null, musicGain: null, sfxGain: null, noiseBuf: null,
    muted: false, musicOn: true, unlocked: false, intensity: 0,
    nextNote: 0, step: 0, timer: null, lastSfx: {},
    levels:[.8,.8], ducked:false
  };

  function ensure() {
    if (A.ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      A.ctx = new AC();
      A.master = A.ctx.createGain();
      A.master.gain.value = A.muted ? 0 : 0.8;
      A.master.connect(A.ctx.destination);
      A.musicGain = A.ctx.createGain();
      A.musicGain.gain.value = A.musicOn ? 0.34 : 0;
      A.musicBus=A.ctx.createGain();
      A.musicBus.gain.value=A.levels[0];
      A.musicGain.connect(A.musicBus); A.musicBus.connect(A.master);
      A.sfxGain = A.ctx.createGain();
      A.sfxGain.gain.value = 0.55;
      A.effectBus=A.ctx.createGain();
      A.effectBus.gain.value=A.levels[1];
      A.sfxGain.connect(A.effectBus); A.effectBus.connect(A.master);
      const len = Math.floor(A.ctx.sampleRate * 1.0);
      A.noiseBuf = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
      const d = A.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return true;
    } catch (e) { return false; }
  }

  A.unlock = function () {
    if (!ensure()) return;
    if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {});
    A.unlocked = true;
    if (A.musicOn) A.startMusic();
  };

  A.setMuted = function (m) {
    A.muted = !!m;
    if (A.master) A.master.gain.setTargetAtTime(A.muted ? 0 : 0.8, A.ctx.currentTime, 0.03);
  };
  A.setMusic = function (on) {
    A.musicOn = !!on;
    A.setIntensity(A.intensity);
    if (A.musicOn) A.startMusic();
  };
  A.setIntensity = function (n) {
    A.intensity = n;
    if (A.musicGain && A.ctx) {
      const target = !A.musicOn ? 0 : A.ducked ? 0.12 : n >= 2 ? 0.4 : n >= 1 ? 0.33 : 0.22;
      A.musicGain.gain.setTargetAtTime(target, A.ctx.currentTime, 0.3);
    }
  };

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function tone(o) {
    if (!A.ctx) return;
    const t = A.ctx.currentTime + (o.delay || 0);
    const osc = A.ctx.createOscillator();
    const g = A.ctx.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.freq, t);
    if (o.endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.endFreq), t + (o.dur || 0.15));
    const v = o.vol == null ? 0.12 : o.vol;
    const att = o.attack == null ? 0.004 : o.attack;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (o.dur || 0.15));
    if (o.lp) {
      const f = A.ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = o.q || 0.7;
      osc.connect(f); f.connect(g);
    } else osc.connect(g);
    g.connect(o.dest || A.sfxGain);
    osc.start(t); osc.stop(t + (o.dur || 0.15) + 0.03);
  }

  function noise(o) {
    if (!A.ctx || !A.noiseBuf) return;
    const t = A.ctx.currentTime + (o.delay || 0);
    const src = A.ctx.createBufferSource();
    src.buffer = A.noiseBuf;
    src.loop = true;
    const f = A.ctx.createBiquadFilter();
    f.type = o.type || 'lowpass';
    f.frequency.setValueAtTime(o.freq || 1200, t);
    if (o.endFreq) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.endFreq), t + (o.dur || 0.2));
    f.Q.value = o.q || 0.8;
    const g = A.ctx.createGain();
    const v = o.vol == null ? 0.15 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + (o.attack == null ? 0.004 : o.attack));
    g.gain.exponentialRampToValueAtTime(0.0001, t + (o.dur || 0.2));
    src.connect(f); f.connect(g); g.connect(o.dest || A.sfxGain);
    src.start(t, Math.random() * 0.5); src.stop(t + (o.dur || 0.2) + 0.03);
  }

  const SFX = {
    click() { tone({ freq: 760, endFreq: 620, dur: 0.06, type: 'square', vol: 0.08 }); },
    select() { tone({ freq: 520, endFreq: 820, dur: 0.08, type: 'triangle', vol: 0.12 }); },
    error() { tone({ freq: 150, endFreq: 105, dur: 0.12, type: 'square', vol: 0.1 }); tone({ freq: 120, endFreq: 90, dur: 0.14, type: 'square', vol: 0.08, delay: 0.09 }); },
    place() { noise({ freq: 500, endFreq: 150, dur: 0.14, vol: 0.2 }); tone({ freq: 330, endFreq: 620, dur: 0.14, type: 'triangle', vol: 0.14, delay: 0.03 }); },
    upgrade() { [523, 659, 784, 1047].forEach((f, i) => tone({ freq: f, dur: 0.13, type: 'square', vol: 0.09, delay: i * 0.06 })); noise({ freq: 2500, dur: 0.16, type: 'highpass', vol: 0.06, delay: 0.12 }); },
    sell() { tone({ freq: 880, endFreq: 660, dur: 0.08, type: 'triangle', vol: 0.1 }); tone({ freq: 660, endFreq: 440, dur: 0.12, type: 'triangle', vol: 0.1, delay: 0.07 }); },
    coin() { if (Math.random() < 0.5) return; tone({ freq: 1180, endFreq: 1560, dur: 0.07, type: 'triangle', vol: 0.055 }); },
    shoot() { noise({ freq: 2600, endFreq: 900, dur: 0.045, type: 'bandpass', q: 1.2, vol: 0.05 }); tone({ freq: 760, endFreq: 520, dur: 0.04, type: 'triangle', vol: 0.035 }); },
    slash() { noise({ freq: 1900, endFreq: 260, dur: 0.13, type: 'bandpass', q: 0.8, vol: 0.16 }); tone({ freq: 320, endFreq: 160, dur: 0.1, type: 'sawtooth', vol: 0.045 }); },
    fire() { noise({ freq: 700, endFreq: 2400, dur: 0.16, type: 'bandpass', q: 0.7, vol: 0.11 }); },
    hex() { tone({ freq: 520, endFreq: 190, dur: 0.24, type: 'sine', vol: 0.12 }); tone({ freq: 780, endFreq: 260, dur: 0.2, type: 'triangle', vol: 0.05, delay: 0.02 }); },
    ki() { tone({ freq: 300, endFreq: 1050, dur: 0.2, type: 'sawtooth', vol: 0.075, lp: 1800 }); tone({ freq: 150, endFreq: 520, dur: 0.2, type: 'square', vol: 0.035 }); },
    thunder() { noise({ freq: 3200, endFreq: 520, dur: 0.15, type: 'bandpass', q: 1.1, vol: 0.11 }); tone({ freq: 980, endFreq: 190, dur: 0.12, type: 'sawtooth', vol: 0.06, lp: 2400 }); tone({ freq: 1380, endFreq: 420, dur: 0.08, type: 'square', vol: 0.035, delay: 0.03 }); },
    boom() { noise({ freq: 900, endFreq: 90, dur: 0.34, vol: 0.25 }); tone({ freq: 150, endFreq: 42, dur: 0.3, type: 'sine', vol: 0.22 }); },
    hit() { if (Math.random() < 0.45) return; noise({ freq: 1700, endFreq: 700, dur: 0.04, type: 'bandpass', vol: 0.04 }); },
    leak() { tone({ freq: 190, endFreq: 75, dur: 0.32, type: 'sawtooth', vol: 0.17, lp: 800 }); noise({ freq: 400, endFreq: 120, dur: 0.25, vol: 0.13 }); },
    wave() { [392, 523, 659].forEach((f, i) => tone({ freq: f, dur: 0.16, type: 'square', vol: 0.085, delay: i * 0.09 })); noise({ freq: 900, endFreq: 200, dur: 0.3, vol: 0.1, delay: 0.2 }); },
    boss() { tone({ freq: 110, endFreq: 55, dur: 0.7, type: 'sawtooth', vol: 0.2, lp: 500 }); tone({ freq: 164, endFreq: 82, dur: 0.65, type: 'square', vol: 0.07, lp: 700, delay: 0.05 }); noise({ freq: 300, endFreq: 80, dur: 0.8, vol: 0.2 }); },
    roar() { tone({ freq: 140, endFreq: 62, dur: 0.5, type: 'sawtooth', vol: 0.17, lp: 600 }); noise({ freq: 500, endFreq: 140, dur: 0.55, vol: 0.16 }); },
    artGale() { noise({ freq: 500, endFreq: 2800, dur: 0.7, type: 'bandpass', q: 2, vol: 0.22 }); tone({ freq: 220, endFreq: 990, dur: 0.5, type: 'triangle', vol: 0.12 }); },
    artEmber() { noise({ freq: 2600, endFreq: 300, dur: 0.45, type: 'bandpass', vol: 0.24 }); tone({ freq: 180, endFreq: 50, dur: 0.4, type: 'sine', vol: 0.22 }); [440, 660, 880].forEach((f, i) => tone({ freq: f, dur: 0.18, type: 'sawtooth', vol: 0.055, delay: 0.05 + i * 0.05, lp: 1800 })); },
    artHex() { tone({ freq: 220, endFreq: 80, dur: 0.8, type: 'sawtooth', vol: 0.14, lp: 600 }); tone({ freq: 330, endFreq: 110, dur: 0.8, type: 'triangle', vol: 0.11, delay: 0.08 }); noise({ freq: 1600, endFreq: 400, dur: 0.6, type: 'bandpass', vol: 0.12 }); },
    artStar() { tone({ freq: 120, endFreq: 880, dur: 0.35, type: 'sawtooth', vol: 0.14, lp: 2200 }); noise({ freq: 2000, dur: 0.5, type: 'highpass', vol: 0.14, delay: 0.15 }); tone({ freq: 180, endFreq: 45, dur: 0.55, type: 'sine', vol: 0.26, delay: 0.2 }); noise({ freq: 900, endFreq: 100, dur: 0.5, vol: 0.22, delay: 0.2 }); },
    victory() { [523, 659, 784, 1047, 1319, 1047, 1319].forEach((f, i) => tone({ freq: f, dur: 0.24, type: 'square', vol: 0.09, delay: i * 0.13 })); [261, 329, 392].forEach((f) => tone({ freq: f, dur: 0.9, type: 'triangle', vol: 0.08, delay: 0.78 })); },
    defeat() { [392, 311, 261, 196].forEach((f, i) => tone({ freq: f, dur: 0.35, type: 'sawtooth', vol: 0.09, lp: 900, delay: i * 0.22 })); noise({ freq: 300, endFreq: 60, dur: 0.9, vol: 0.12, delay: 0.55 }); }
  };

  A.sfx = function (name) {
    if (!A.ctx || A.muted || !SFX[name]) return;
    const now = A.ctx.currentTime;
    const gap = name === 'shoot' || name === 'hit' || name === 'coin' ? 0.035 : name === 'slash' ? 0.07 : 0.02;
    if (A.lastSfx[name] && now - A.lastSfx[name] < gap) return;
    A.lastSfx[name] = now;
    try { SFX[name](); } catch (e) { /* ignore audio hiccups */ }
  };

  /* ---------------- Music sequencer ---------------- */
  const SCALE = [57, 59, 60, 64, 65, 69, 71, 72, 74, 76, 77, 81, 83, 84]; // A hirajoshi-ish
  const ROOTS = [45, 41, 43, 40, 45, 41, 43, 47];
  const MEL_A = [0, -1, 3, 2, -1, 4, 3, -1, 5, -1, 4, 3, 2, -1, 1, -1, 3, -1, 5, 4, -1, 6, 5, -1, 4, 3, 2, -1, 3, -1, 2, -1];
  const MEL_B = [5, -1, 6, 5, 4, -1, 3, 4, 5, -1, 7, -1, 6, 5, 4, -1, 3, 4, 5, -1, 6, 5, 4, 3, 2, -1, 3, 4, 3, -1, 2, -1];
  const MEL_C = [8, -1, 7, 6, -1, 5, 6, -1, 7, 6, 5, -1, 4, 5, 6, -1, 5, 4, 3, -1, 4, 3, 2, -1, 3, 2, 1, 2, 3, -1, 4, -1];

  function mnote(midi, dur, type, vol, when, lp) {
    if (!A.ctx) return;
    const t = when;
    const osc = A.ctx.createOscillator();
    const g = A.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(mtof(midi), t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (lp) {
      const f = A.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp;
      osc.connect(f); f.connect(g);
    } else osc.connect(g);
    g.connect(A.musicGain);
    osc.start(t); osc.stop(t + dur + 0.03);
  }
  function mnoise(dur, vol, freq, type, when) {
    if (!A.ctx || !A.noiseBuf) return;
    const src = A.ctx.createBufferSource(); src.buffer = A.noiseBuf; src.loop = true;
    const f = A.ctx.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.value = freq;
    const g = A.ctx.createGain();
    g.gain.setValueAtTime(vol, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(f); f.connect(g); g.connect(A.musicGain);
    src.start(when, Math.random() * 0.4); src.stop(when + dur + 0.02);
  }

  // Volume controls sit above the music and effects buses so pause ducking,
  // music toggles and boss dynamics never overwrite a player's chosen level.
  A.setLevels=function(music,effects){
    A.levels=[music,effects];
    if(!A.ctx)return;
    A.musicBus.gain.setTargetAtTime(music,A.ctx.currentTime,.04);
    A.effectBus.gain.setTargetAtTime(effects,A.ctx.currentTime,.04);
  };
  const themes={
    village:{tempo:104,key:0,voice:'triangle',notes:[0,-1,3,2,-1,4,3,-1,5,-1,4,3,2,-1,1,-1]},
    maple:{tempo:116,key:3,voice:'triangle',notes:[2,4,-1,5,7,-1,5,-1,4,5,-1,3,2,-1,0,-1]},
    frost:{tempo:86,key:5,voice:'sine',notes:[7,-1,-1,5,-1,-1,4,-1,7,-1,8,-1,4,-1,-1,-1]},
    tide:{tempo:96,key:-2,voice:'sine',notes:[0,-1,4,-1,5,7,-1,4,-1,3,4,-1,2,-1,0,-1]}
  };
  const battle=[0,0,-1,2,3,-1,0,4,3,2,-1,0,5,-1,4,2];
  const pitches={imp:330,wisp:988,mite:554,brute:123,shade:392,splitter:220,monk:740,fox:622,kappa:165,moth:880};
  A.enemyDown=function(id){
    if(!A.ctx||A.muted||A.ctx.currentTime-(A.lastSfx.down??-1)<.075)return;
    A.lastSfx.down=A.ctx.currentTime;
    const freq=pitches[id]||330;
    const armored=id==='brute'||id==='kappa';
    tone({freq,endFreq:freq*(armored?.42:1.5),dur:armored?.18:.12,type:armored?'triangle':'sine',vol:.09});
    if(armored)noise({freq:1200,endFreq:190,dur:.14,vol:.07});
    if(id==='splitter')tone({freq:430,endFreq:110,dur:.14,type:'sine',vol:.1,delay:.06});
  };


  function scheduleStep(step, t) {
    const bar = Math.floor(step / 16) % 8;
    const s = step % 16;
    const theme=themes[SV.map.id];
    const root = ROOTS[bar]+theme.key;
    const intensity = A.intensity;
    const mel = bar < 2 ? MEL_A : bar < 4 ? MEL_B : bar < 6 ? MEL_C : (bar === 6 ? MEL_A : MEL_B);
    const noteIdx = intensity>=2 ? battle[s] : bar%2 ? mel[s+16] : theme.notes[s];
    if(s===0&&intensity<2){
      if(SV.map.id==='tide')mnoise(1.65,.028,650,'lowpass',t);
      if(SV.map.id==='frost')mnote(root+31,1.6,'sine',.034,t);
      if(SV.map.id==='maple')mnoise(.42,.025,2100,'bandpass',t);
    }
    if(intensity>=2 && s%4===0) mnote(root-12,.3,'triangle',.21,t,520);
    /* Koto-like pluck melody (every 8th, some 16ths) */
    if (noteIdx >= 0) {
      const deg = theme.key + SCALE[noteIdx % SCALE.length] + (noteIdx >= SCALE.length ? 12 : 0);
      mnote(deg, 0.34, theme.voice, 0.1, t, 2600);
      mnote(deg + 12, 0.16, 'square', 0.022, t, 3000);
      if (intensity >= 2) mnote(deg + 12, 0.25, 'sawtooth', 0.03, t + 0.01, 2400);
    }
    /* Bass: root pulses */
    if (intensity >= 1) {
      const bassSteps = [0, 3, 6, 8, 11, 14];
      if (bassSteps.includes(s)) {
        const b = root - 12 + (s === 6 || s === 14 ? 7 : 0);
        mnote(b, 0.24, 'triangle', 0.2, t, 420);
        mnote(b, 0.18, 'square', 0.045, t, 300);
      }
      /* Taiko-style drums */
      if (s === 0 || s === 6 || s === 8 || s === 11) {
        mnote(38 + (s === 8 ? -2 : 0), 0.22, 'sine', 0.32, t);
        mnoise(0.09, 0.12, 220, 'lowpass', t);
      }
      if (s === 4 || s === 12) mnoise(0.07, 0.07, 2400, 'bandpass', t);
      if (intensity >= 2 && (s % 2 === 1)) mnoise(0.035, 0.045, 6500, 'highpass', t);
      if (s === 2 || s === 10) mnoise(0.05, 0.08, 1200, 'bandpass', t);
    } else {
      /* menu: soft pad root */
      if (s === 0) {
        mnote(root - 12, 2.2, 'sine', 0.16, t, 500);
        mnote(root - 5, 2.2, 'triangle', 0.05, t, 700);
        mnote(root + 3, 2.2, 'sine', 0.045, t + 0.1, 900);
      }
    }
  }

  function scheduler() {
    if (!A.ctx || A.ctx.state !== 'running') return;
    const spb = 60 / (A.intensity>=2?132:themes[SV.map.id].tempo) / 4; // 16th note
    const now = A.ctx.currentTime;
    if (A.nextNote < now - 0.5) A.nextNote = now + 0.05;
    while (A.nextNote < now + 0.22) {
      try { scheduleStep(A.step, A.nextNote); } catch (e) { /* ignore */ }
      A.nextNote += spb;
      A.step = (A.step + 1) % 128;
    }
  }

  A.startMusic = function () {
    if (!ensure()) return;
    if (A.timer) return;
    A.nextNote = A.ctx.currentTime + 0.08;
    A.timer = setInterval(scheduler, 80);
  };
  A.stopMusic = function () {
    if (A.timer) { clearInterval(A.timer); A.timer = null; }
  };
  A.duck = function (on) {
    A.ducked=on; A.setIntensity(A.intensity);
  };

  SV.Audio = A;
})();
