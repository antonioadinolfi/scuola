/* Simulazioni del corso. © Antonio Adinolfi, CC BY-NC-SA 4.0. Ogni blocco si attiva se trova il proprio contenitore nella pagina. */
"use strict";
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 3. ELIZA ---------- */
  const REFL = { io: 'tu', me: 'te', mi: 'ti', mio: 'tuo', mia: 'tua', miei: 'tuoi', mie: 'tue', tu: 'io', te: 'me', ti: 'mi', tuo: 'mio', tua: 'mia', tuoi: 'miei', tue: 'mie', sono: 'sei', sei: 'sono', ho: 'hai', hai: 'ho', posso: 'puoi', voglio: 'vuoi' };
  const reflect = s => s.replace(/[.!?]+$/, '').split(/\s+/).map(w => REFL[w] || w).join(' ');
  const RULES = [
    [/\b(ciao|salve|buongiorno|buonasera)\b/, 'saluto', ['Ciao. Di che cosa vorresti parlare oggi?', 'Salve. Come ti senti?']],
    [/\bmi sento (.+)/, 'mi sento (X)', ['Da quanto tempo ti senti {1}?', 'Perché pensi di sentirti {1}?', 'Ti capita spesso di sentirti {1}?']],
    [/\bho bisogno di (.+)/, 'ho bisogno di (X)', ['Perché hai bisogno di {1}?', 'Ti aiuterebbe davvero avere {1}?']],
    [/\bnon (?:riesco|posso) (?:a )?(.+)/, 'non riesco a (X)', ['Che cosa ti impedisce di {1}?', 'Hai provato davvero a {1}?']],
    [/\bsono (.+)/, 'sono (X)', ['Da quanto tempo sei {1}?', 'Come ti fa sentire essere {1}?']],
    [/\b(?:tu sei|sei) (.+)/, 'sei (X)', ['Perché pensi che io sia {1}?', 'Ti piacerebbe che io fossi {1}?']],
    [/\b(mamma|madre|padre|papà|famiglia|fratello|sorella|genitori)\b/, 'parola chiave: famiglia', ['Raccontami di più della tua famiglia.', 'Chi altro nella tua famiglia ti viene in mente?']],
    [/\b(scuola|verifica|compito|compiti|interrogazione|prof|professore|professoressa|voto|voti)\b/, 'parola chiave: scuola', ['La scuola sembra importante per te. Che cosa ti preoccupa?', 'Che cosa provi quando pensi alla {1}?']],
    [/\b(computer|macchina|macchine|robot|ia|intelligenza artificiale|chatbot)\b/, 'parola chiave: macchine', ['Le macchine ti preoccupano?', 'Stai parlando di me?', 'Che cosa pensi delle macchine che parlano?']],
    [/\b(sogno|sognato|sogni)\b/, 'parola chiave: sogno', ['Che cosa ti suggerisce quel sogno?', 'Sogni spesso?']],
    [/\b(sempre|mai)\b/, 'parola chiave: sempre/mai', ['Puoi farmi un esempio specifico?', 'Proprio {1}?']],
    [/\bperch[eé]\b.*\?$/, 'domanda «perché…?»', ['Tu che risposta ti daresti?', 'Perché me lo chiedi?']],
    [/^(sì|si|certo|esatto)\b/, 'risposta: sì', ['Sembri molto sicuro.', 'Capisco. Continua.']],
    [/^no\b/, 'risposta: no', ['Perché no?', 'Stai dicendo no solo per contraddirmi?']]
  ];
  const DEFAULT = ['Capisco. Continua.', 'Interessante: dimmi di più.', 'Come ti fa sentire questo?', 'E questo che cosa ti fa pensare?'];
  const eliza = $('#eliza');
  if (eliza) {
    const chat = $('.chat', eliza), form = $('form', eliza), inp = $('input', eliza), tog = $('#elizaRules'), cnt = { n: 0 };
    const add = (cls, t) => { const m = el('div', 'msg ' + cls, t); if (cls === 'rule') m.className = 'rule'; chat.append(m); chat.scrollTop = chat.scrollHeight; };
    add('bot', 'ELIZA: Ciao, sono ELIZA. Raccontami che cosa ti passa per la testa.');
    form.onsubmit = e => {
      e.preventDefault();
      const raw = inp.value.trim(); if (!raw) return; inp.value = '';
      add('me', raw);
      const s = raw.toLowerCase();
      let out = null, rule = 'nessuna regola: risposta generica';
      for (const [re, name, resp] of RULES) {
        const m = s.match(re);
        if (m) { const r = resp[cnt.n++ % resp.length]; out = r.replace('{1}', reflect((m[1] || '').trim())); rule = 'regola «' + name + '»' + (m[1] && r.includes('{1}') ? ' · X = «' + m[1].trim() + '» → «' + reflect(m[1].trim()) + '»' : ''); break; }
      }
      if (!out) out = DEFAULT[cnt.n++ % DEFAULT.length];
      setTimeout(() => { add('rule', '⚙ ' + rule); add('bot', 'ELIZA: ' + out); }, reduce ? 0 : 350);
    };
    tog.onclick = () => { const on = tog.getAttribute('aria-pressed') !== 'true'; tog.setAttribute('aria-pressed', String(on)); chat.classList.toggle('hide-rules', !on); tog.textContent = on ? 'Nascondi le regole' : 'Mostra le regole'; };
    chat.classList.add('hide-rules');
    eliza.querySelectorAll('[data-say]').forEach(b => b.onclick = () => { inp.value = b.dataset.say; form.requestSubmit(); });
  }

  /* ---------- 4. Sistema esperto della diga ---------- */
  const ex = $('#expert');
  if (ex) {
    const RULE = [
      { id: 'R1', txt: 'SE livello > 90% ALLORA invaso_alto', when: f => f.livello > 90, then: 'invaso_alto' },
      { id: 'R2', txt: 'SE pioggia > 80 mm ALLORA piena_in_arrivo', when: f => f.pioggia > 80, then: 'piena_in_arrivo' },
      { id: 'R3', txt: 'SE spostamento > 15 mm E livello > 90% ALLORA ALLARME', when: f => f.spost > 15 && f.livello > 90, then: 'ALLARME', lv: 2, why: 'la diga si deforma molto con il serbatoio quasi pieno' },
      { id: 'R4', txt: 'SE invaso_alto E piena_in_arrivo ALLORA ATTENZIONE', when: f => f.invaso_alto && f.piena_in_arrivo, then: 'ATTENZIONE', lv: 1, why: 'serbatoio quasi pieno e piena in arrivo: aprire gli scarichi' },
      { id: 'R5', txt: 'SE spostamento > 8 mm ALLORA anomalia_strutturale', when: f => f.spost > 8, then: 'anomalia_strutturale' },
      { id: 'R6', txt: 'SE anomalia_strutturale E scossa_recente ALLORA ALLARME', when: f => f.anomalia_strutturale && f.scossa, then: 'ALLARME', lv: 2, why: 'deformazione anomala dopo un terremoto' },
      { id: 'R7', txt: 'SE anomalia_strutturale ALLORA ATTENZIONE', when: f => f.anomalia_strutturale, then: 'ATTENZIONE', lv: 1, why: 'deformazione anomala: serve un’ispezione' }
    ];
    const list = $('.rules-list', ex);
    RULE.forEach(r => { const li = el('li', '', r.id + ': ' + r.txt); li.dataset.id = r.id; list.append(li); });
    const ctrl = { livello: $('#exLivello'), pioggia: $('#exPioggia'), spost: $('#exSpost'), scossa: $('#exScossa') };
    const out = $('.sim-out', ex), ver = $('.verdict', ex);
    function run() {
      const f = { livello: +ctrl.livello.value, pioggia: +ctrl.pioggia.value, spost: +ctrl.spost.value, scossa: ctrl.scossa.checked };
      ex.querySelectorAll('[data-show]').forEach(s => { s.textContent = ctrl[s.dataset.show].value; });
      const lines = ['<span class="dim">Fatti iniziali: livello=' + f.livello + '%, pioggia=' + f.pioggia + ' mm, spostamento=' + f.spost + ' mm, scossa_recente=' + (f.scossa ? 'sì' : 'no') + '</span>'];
      const fired = new Set(); let level = 0, reason = 'nessuna regola di allarme è scattata', changed = true, step = 0;
      while (changed) {   // concatenazione in avanti (forward chaining): si ripete finché nasce un fatto nuovo
        changed = false; step++;
        for (const r of RULE) {
          if (fired.has(r.id) || !r.when(f)) continue;
          fired.add(r.id); changed = true;
          if (r.lv != null) { lines.push('<span class="hl">Ciclo ' + step + ' · ' + r.id + ' scatta → conclusione ' + r.then + '</span> <span class="dim">(' + r.why + ')</span>'); if (r.lv > level) { level = r.lv; reason = r.id + ': ' + r.why; } }
          else { f[r.then] = true; lines.push('<span class="ok">Ciclo ' + step + ' · ' + r.id + ' scatta → nuovo fatto: ' + r.then + '</span>'); }
        }
      }
      if (!fired.size) lines.push('Nessuna regola applicabile.');
      out.innerHTML = lines.join('\n');
      list.querySelectorAll('li').forEach(li => li.classList.toggle('fired', fired.has(li.dataset.id)));
      ver.className = 'verdict v' + level;
      ver.textContent = ['✓ NORMALE', '⚠ ATTENZIONE', '⛔ ALLARME'][level] + ' — ' + reason;
    }
    Object.values(ctrl).forEach(c => c.addEventListener('input', run));
    run();
  }

  /* ---------- 5. Tris con minimax ---------- */
  const ttt = $('#ttt');
  if (ttt) {
    const grid = $('.ttt', ttt), info = $('.sim-out', ttt), ab = $('#tttAB'), reset = $('#tttReset'), stats = { last: $('#tttLast'), tot: $('#tttTot') };
    const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    let b, over, nodes, total;
    const win = s => { for (const l of L) if (s[l[0]] && s[l[0]] === s[l[1]] && s[l[1]] === s[l[2]]) return l; return null; };
    function mm(s, player, alpha, beta, depth) {
      nodes++;
      const w = win(s); if (w) return s[w[0]] === 'O' ? 10 - depth : depth - 10;
      if (s.every(Boolean)) return 0;
      let best = player === 'O' ? -Infinity : Infinity;
      for (let i = 0; i < 9; i++) {
        if (s[i]) continue; s[i] = player;
        const v = mm(s, player === 'O' ? 'X' : 'O', alpha, beta, depth + 1); s[i] = null;
        if (player === 'O') { best = Math.max(best, v); alpha = Math.max(alpha, v); } else { best = Math.min(best, v); beta = Math.min(beta, v); }
        if (ab.checked && beta <= alpha) break;
      }
      return best;
    }
    const btns = [...Array(9)].map((_, i) => { const x = el('button'); x.type = 'button'; x.setAttribute('aria-label', 'Casella ' + (i + 1)); x.onclick = () => play(i); grid.append(x); return x; });
    function draw() { btns.forEach((x, i) => { x.textContent = b[i] || ''; x.disabled = over || !!b[i]; x.classList.remove('win'); }); const w = win(b); if (w) w.forEach(i => btns[i].classList.add('win')); }
    function end() { const w = win(b); if (w) { over = true; info.textContent += '\n' + (b[w[0]] === 'X' ? 'Hai vinto! (impossibile se il computer gioca bene…)' : 'Ha vinto il computer.'); } else if (b.every(Boolean)) { over = true; info.textContent += '\nPareggio: contro minimax non si può fare di meglio.'; } draw(); }
    function play(i) {
      if (over || b[i]) return; b[i] = 'X'; draw(); end(); if (over) return;
      nodes = 0; let best = -Infinity, move = -1;
      for (let j = 0; j < 9; j++) { if (b[j]) continue; b[j] = 'O'; const v = mm(b, 'X', -Infinity, Infinity, 1); b[j] = null; if (v > best) { best = v; move = j; } }
      b[move] = 'O'; total += nodes;
      stats.last.textContent = nodes.toLocaleString('it-IT'); stats.tot.textContent = total.toLocaleString('it-IT');
      info.textContent = 'Il computer ha esplorato ' + nodes.toLocaleString('it-IT') + ' posizioni future prima di scegliere la casella ' + (move + 1) + (ab.checked ? ' (con potatura alfa-beta).' : '.');
      end();
    }
    function start() { b = Array(9).fill(null); over = false; total = 0; stats.last.textContent = stats.tot.textContent = '0'; info.textContent = 'Tocca a te: sei X. Il computer (O) esplora tutte le partite possibili da ogni posizione (algoritmo minimax).'; draw(); }
    reset.onclick = start; start();
  }

  /* ---------- 6. Calcolo seriale e parallelo ---------- */
  const par = $('#parallel');
  if (par) {
    const N = 256, mk = box => { const g = $(box, par); return [...Array(N)].map(() => { const i = el('i'); g.append(i); return i; }); };
    const cpu = mk('.cores.cpu'), gpu = mk('.cores.gpu'), go = $('#parGo'), tc = $('#parCpu'), tg = $('#parGpu'), cores = $('#parCores');
    let timer = null;
    go.onclick = () => {
      clearInterval(timer); [...cpu, ...gpu].forEach(i => i.classList.remove('on'));
      const k = +cores.value; let t = 0, c = 0, g = 0;
      timer = setInterval(() => {
        t++; if (c < N) { cpu[c++].classList.add('on'); tc.textContent = t; }
        if (g < N) { for (let j = 0; j < k && g < N; j++) gpu[g++].classList.add('on'); tg.textContent = t; }
        if (c >= N) clearInterval(timer);
      }, reduce ? 4 : 18);
    };
    cores.oninput = () => { $('#parCoresV').textContent = cores.value; };
  }
})();

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const fmt = (x, d = 0) => x.toLocaleString('it-IT', { maximumFractionDigits: d });
  const big = x => {
    if (x < 1e6) return fmt(x, x < 10 ? 1 : 0);
    const u = [[1e18, 'miliardi di miliardi'], [1e15, 'milioni di miliardi'], [1e12, 'mila miliardi'], [1e9, 'miliardi'], [1e6, 'milioni']];
    for (const [v, n] of u) if (x >= v) return x === v && n === 'miliardi' ? 'un miliardo' : x === v && n === 'milioni' ? 'un milione' : fmt(x / v, 1) + ' ' + n;
  };

  /* ---------- 1. Scala dei byte ---------- */
  const UNITS = [['kB', 'kilobyte', 3], ['MB', 'megabyte', 6], ['GB', 'gigabyte', 9], ['TB', 'terabyte', 12], ['PB', 'petabyte', 15], ['EB', 'exabyte', 18], ['ZB', 'zettabyte', 21]];
  const ITEMS = [['📄', 'pagine di solo testo', 2e3], ['📷', 'foto da smartphone', 3e6], ['🎵', 'canzoni MP3', 4e6], ['🎬', 'ore di video in alta definizione', 3e9], ['💽', 'DVD da 4,7 GB', 4.7e9], ['💾', 'dischi da 1 TB', 1e12]];
  const bs = $('#bytes');
  if (bs) {
    const qty = $('#bQty'), unit = $('#bUnit'), scale = $('.byte-scale', bs), out = $('.bytes-out', bs), sci = $('#bSci');
    UNITS.forEach(([s, n], i) => { const o = el('option', '', s + ' · ' + n); o.value = i; unit.append(o); scale.append(el('span', '', s)); });
    unit.value = 2;
    function upd() {
      const q = Math.max(0, Number(String(qty.value).replace(',', '.')) || 0), u = UNITS[unit.value], bytes = q * 10 ** u[2];
      scale.querySelectorAll('span').forEach((s, i) => s.classList.toggle('on', i <= +unit.value));
      sci.textContent = fmt(q, 3) + ' ' + u[0] + ' = ' + fmt(q, 3) + ' × 10' + String(u[2]).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) + ' byte';
      out.innerHTML = '';
      ITEMS.forEach(([ic, n, size]) => {
        const k = bytes / size; const d = el('div', 'stat');
        d.append(el('span', '', ic + ' ' + n), el('b', '', k < 0.01 ? '< 0,01' : big(k)));
        out.append(d);
      });
    }
    qty.addEventListener('input', upd); unit.addEventListener('change', upd); upd();
  }

  /* ---------- 4. Motore di ricerca: autocompletamento ---------- */
  const LOG = {
    'verifica di matematica': 420, 'verifica di informatica': 260, 'verbi irregolari inglese': 380, 'versione di latino': 510, 'verona cosa vedere': 190,
    'meteo roma': 640, 'meteo napoli': 900, 'meteo domani': 1200, 'metro napoli orari': 330,
    'intelligenza artificiale': 870, 'intelligenza artificiale esempi': 300, 'interrogazione storia': 210,
    'python for': 280, 'python liste': 350, 'python installare': 410, 'promessi sposi riassunto': 760, 'pitagora teorema': 520,
    'reti neurali': 240, 'regola di ruffini': 450, 'reggia di caserta orari': 380
  };
  const TREND = ['meteo neve oggi', 'verifica di informatica soluzioni', 'reti neurali spiegazione semplice', 'intelligenza artificiale a scuola', 'reggia di caserta mercatini'];
  const se = $('#search');
  if (se) {
    const log = { ...LOG }, inp = $('input', se), ul = $('.suggest', se), tot = $('#qTot'), msg = $('#qMsg');
    const total = () => Object.values(log).reduce((a, b) => a + b, 0);
    function render() {
      const p = inp.value.trim().toLowerCase();
      const list = Object.entries(log).filter(([q]) => p && q.startsWith(p)).sort((a, b) => b[1] - a[1]).slice(0, 5);
      ul.innerHTML = '';
      if (!p) ul.append(el('li', '', 'Scrivi «ve», «me», «in» oppure «re».'));
      else if (!list.length) ul.append(el('li', '', 'Nessuna ricerca passata comincia così: premi Invio per farla tu.'));
      const max = list.length ? list[0][1] : 1;
      list.forEach(([q, n]) => { const li = el('li'); const a = el('span', '', q); const bar = el('i', 'bar'); bar.style.width = Math.max(4, 80 * n / max) + 'px'; a.append(bar); li.append(a, el('small', '', fmt(n) + ' ricerche')); ul.append(li); });
      tot.textContent = fmt(total());
    }
    inp.addEventListener('input', render);
    se.querySelector('form').onsubmit = e => { e.preventDefault(); const q = inp.value.trim().toLowerCase(); if (!q) return; log[q] = (log[q] || 0) + 1; msg.textContent = 'Hai aggiunto la ricerca «' + q + '» al registro: ora vale ' + fmt(log[q]) + '.'; render(); };
    $('#qSim').onclick = () => {
      const t = TREND[Math.floor(Math.random() * TREND.length)], keys = Object.keys(log);
      let nt = 0;
      for (let i = 0; i < 1000; i++) { if (Math.random() < 0.6) { log[t] = (log[t] || 0) + 1; nt++; } else { const k = keys[Math.floor(Math.random() * keys.length)]; log[k]++; } }
      msg.textContent = 'Mille utenti hanno cercato: ' + nt + ' di loro «' + t + '». È un argomento di tendenza: prova a scriverne l’inizio.';
      render();
    };
    $('#qReset').onclick = () => { Object.keys(log).forEach(k => delete log[k]); Object.assign(log, LOG); msg.textContent = 'Registro ripristinato.'; render(); };
    render();
  }

  /* ---------- 5. Correlazione e variabile nascosta ---------- */
  const co = $('#corr');
  if (co) {
    const cv = $('canvas', co), ctx = cv.getContext('2d'), W = cv.width, H = cv.height, P = 44;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += rnd(); return s - 3; };
    const data = [...Array(80)].map(() => { const t = 8 + rnd() * 26; return { t, g: Math.max(5, 12 + t * 7.5 + gauss() * 28), s: Math.max(0, -16 + t * 1.6 + gauss() * 6.5) }; });
    const colorT = $('#cColor'), band = $('#cBand'), rEl = $('#cR'), nEl = $('#cN'), msg = $('#cMsg');
    const pearson = pts => { const n = pts.length; if (n < 3) return NaN; const mx = pts.reduce((a, p) => a + p.g, 0) / n, my = pts.reduce((a, p) => a + p.s, 0) / n; let sxy = 0, sxx = 0, syy = 0; pts.forEach(p => { sxy += (p.g - mx) * (p.s - my); sxx += (p.g - mx) ** 2; syy += (p.s - my) ** 2; }); return sxy / Math.sqrt(sxx * syy); };
    const tCol = t => { const k = (t - 8) / 26; return 'rgb(' + Math.round(42 + k * 205) + ',' + Math.round(157 - k * 60) + ',' + Math.round(143 - k * 110) + ')'; };
    const gx = v => P + (W - P - 12) * (v - 0) / 300, sy = v => H - P - (H - P - 12) * v / 45;
    function draw() {
      const b = band.checked, sel = b ? data.filter(p => p.t >= 24 && p.t <= 28) : data;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = '#4c5563'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(P, 10); ctx.lineTo(P, H - P); ctx.lineTo(W - 10, H - P); ctx.stroke();
      ctx.fillStyle = '#4c5563'; ctx.font = '16px DM Sans'; ctx.textAlign = 'center';
      ctx.fillText('gelati venduti in un giorno', (W + P) / 2, H - 10);
      for (let v = 0; v <= 300; v += 50) { ctx.fillText(v, gx(v), H - P + 18); }
      ctx.save(); ctx.translate(14, (H - P) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('persone con scottature', 0, 0); ctx.restore();
      ctx.textAlign = 'right'; for (let v = 0; v <= 40; v += 10) ctx.fillText(v, P - 6, sy(v) + 4);
      data.forEach(p => { const on = sel.includes(p); ctx.globalAlpha = on ? 1 : 0.12; ctx.fillStyle = colorT.checked ? tCol(p.t) : '#24507a'; ctx.beginPath(); ctx.arc(gx(p.g), sy(p.s), 5, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
      const r = pearson(sel); rEl.textContent = Number.isFinite(r) ? r.toLocaleString('it-IT', { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '—'; nEl.textContent = sel.length;
      msg.textContent = b ? 'Confrontando solo giorni con temperatura simile (24-28 °C) la correlazione quasi sparisce: era la temperatura a far salire entrambe le grandezze.' : colorT.checked ? 'I punti a destra e in alto sono tutti rossi: i giorni più caldi. La temperatura è la variabile nascosta (o confondente).' : 'Più gelati, più scottature: la correlazione è forte. Ma i gelati causano le scottature?';
    }
    colorT.onchange = band.onchange = draw; draw();
  }
})();

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const pct = x => Math.round(x * 100) + '%';
  const C = { a: '#c8963e', b: '#24507a', grid: '#ddd8ce', text: '#4c5563', gold: '#e8b96a', navy: '#0d1b2e' };
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += rnd(); return (s - 3) * 1.41; };
  const pointer = (cv, e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; };
  function shape(ctx, cls, x, y, r, stroke) {
    ctx.fillStyle = cls ? C.b : C.a; ctx.beginPath();
    if (cls) ctx.rect(x - r, y - r, 2 * r, 2 * r); else { ctx.moveTo(x, y - r * 1.2); ctx.lineTo(x + r * 1.1, y + r * .9); ctx.lineTo(x - r * 1.1, y + r * .9); ctx.closePath(); }
    ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke(); }
  }

  /* ---------- 1. Classificatore lineare addestrato: gatti (0) e cani (1) ---------- */
  const tr = $('#train');
  if (tr) {
    const cv = $('canvas', tr), ctx = cv.getContext('2d'), W = cv.width, H = cv.height, P = 46;
    // caratteristiche: peso (kg, 0-40) e altezza al garrese (cm, 10-80)
    const mk = (n, cls) => [...Array(n)].map(() => cls
      ? { x: Math.min(38, Math.max(4, 16 + gauss() * 8)), y: Math.min(78, Math.max(22, 48 + gauss() * 12)), c: 1 }
      : { x: Math.min(9, Math.max(2.2, 4.5 + gauss() * 1.2)), y: Math.min(32, Math.max(18, 25 + gauss() * 2.5)), c: 0 });
    let train, test, w, i, ep, newPts;
    const sx = v => P + (W - P - 12) * v / 40, sy = v => H - P - (H - P - 12) * (v - 10) / 70;
    const ix = px => (px - P) / (W - P - 12) * 40, iy = py => 10 + (H - P - py) / (H - P - 12) * 70;
    const norm = p => [p.x / 40, (p.y - 10) / 70, 1];
    const predict = p => { const f = norm(p); return w[0] * f[0] + w[1] * f[1] + w[2] * f[2] >= 0 ? 1 : 0; };
    const acc = set => set.filter(p => predict(p) === p.c).length / set.length;
    function reset() { seed = 11; train = [...mk(18, 0), ...mk(18, 1)].sort(() => rnd() - .5); test = [...mk(10, 0), ...mk(10, 1)]; w = [-0.6, 0.3, 0.15]; i = 0; ep = 0; newPts = []; $('#trLog').textContent = 'Pesi iniziali scelti a caso: la retta divide male gatti e cani.'; draw(); }
    function step() {
      const p = train[i], f = norm(p), y = predict(p), err = p.c - y;
      if (err) for (let k = 0; k < 3; k++) w[k] += 0.5 * err * f[k];
      $('#trLog').textContent = 'Esempio ' + (i + 1) + ': ' + (p.c ? 'cane' : 'gatto') + ' di ' + p.x.toFixed(1) + ' kg e ' + p.y.toFixed(0) + ' cm → previsto ' + (y ? 'cane' : 'gatto') + (err ? '. Sbagliato: i parametri si correggono e la retta si sposta.' : '. Giusto: i parametri restano uguali.');
      i = (i + 1) % train.length; if (!i) ep++;
      draw(p);
    }
    function draw(hl) {
      const showTest = $('#trTest').checked;
      ctx.clearRect(0, 0, W, H);
      // regioni
      for (let gx = P; gx < W - 12; gx += 8) for (let gy = 12; gy < H - P; gy += 8) { ctx.fillStyle = predict({ x: ix(gx + 4), y: iy(gy + 4) }) ? 'rgba(36,80,122,.10)' : 'rgba(200,150,62,.10)'; ctx.fillRect(gx, gy, 8, 8); }
      ctx.strokeStyle = C.text; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(P, 10); ctx.lineTo(P, H - P); ctx.lineTo(W - 10, H - P); ctx.stroke();
      ctx.fillStyle = C.text; ctx.font = '16px DM Sans'; ctx.textAlign = 'center';
      for (let v = 0; v <= 40; v += 10) ctx.fillText(v, sx(v), H - P + 18); ctx.fillText('peso (kg)', (W + P) / 2, H - 8);
      ctx.textAlign = 'right'; for (let v = 10; v <= 80; v += 10) ctx.fillText(v, P - 6, sy(v) + 4);
      ctx.save(); ctx.translate(14, (H - P) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('altezza (cm)', 0, 0); ctx.restore();
      // retta di separazione w0*x' + w1*y' + w2 = 0
      if (Math.abs(w[1]) > 1e-6) { ctx.strokeStyle = C.navy; ctx.lineWidth = 3; ctx.beginPath(); for (const xv of [0, 40]) { const yn = -(w[0] * xv / 40 + w[2]) / w[1], yv = 10 + yn * 70; xv ? ctx.lineTo(sx(xv), sy(yv)) : ctx.moveTo(sx(xv), sy(yv)); } ctx.save(); ctx.beginPath(); ctx.rect(P, 10, W - P - 12, H - P - 10); ctx.clip(); ctx.beginPath(); for (const xv of [0, 40]) { const yn = -(w[0] * xv / 40 + w[2]) / w[1], yv = 10 + yn * 70; xv ? ctx.lineTo(sx(xv), sy(yv)) : ctx.moveTo(sx(xv), sy(yv)); } ctx.stroke(); ctx.restore(); }
      train.forEach(p => shape(ctx, p.c, sx(p.x), sy(p.y), 5, p === hl ? C.gold : null));
      if (showTest) test.forEach(p => { ctx.globalAlpha = 1; ctx.strokeStyle = predict(p) === p.c ? '#1f8a70' : '#c0562b'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), 8, 0, 7); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.fillStyle = p.c ? C.b : C.a; ctx.font = '700 11px DM Sans'; ctx.textAlign = 'center'; ctx.fillText('?', sx(p.x), sy(p.y) + 4); });
      newPts.forEach(p => { const c = predict(p); ctx.fillStyle = C.navy; ctx.font = '700 12px DM Sans'; ctx.textAlign = 'left'; shape(ctx, c, sx(p.x), sy(p.y), 7, C.navy); ctx.fillText('f(X) = ' + (c ? 'cane' : 'gatto'), sx(p.x) + 10, sy(p.y) - 8); });
      $('#trEp').textContent = ep; $('#trAcc').textContent = pct(acc(train)); $('#trTestAcc').textContent = showTest ? pct(acc(test)) : '—';
      $('#trW').textContent = 'w = (' + w.map(v => v.toFixed(2).replace('.', ',')).join('; ') + ')';
    }
    $('#trStep').onclick = () => step();
    $('#trEpoch').onclick = () => { for (let k = 0; k < train.length; k++) step(); };
    $('#trReset').onclick = reset; $('#trTest').onchange = () => draw();
    cv.addEventListener('click', e => { const p = pointer(cv, e), x = ix(p.x), y = iy(p.y); if (x < 0 || x > 40 || y < 10 || y > 80) return; newPts.push({ x, y }); if (newPts.length > 5) newPts.shift(); $('#trLog').textContent = 'Nuovo animale di ' + x.toFixed(1) + ' kg e ' + y.toFixed(0) + ' cm: il modello prevede «' + (predict({ x, y }) ? 'cane' : 'gatto') + '».'; draw(); });
    reset();
  }

  /* ---------- 2. KNN ---------- */
  const kn = $('#knn');
  if (kn) {
    const cv = $('canvas', kn), ctx = cv.getContext('2d'), W = cv.width, H = cv.height, kS = $('#knnK'), reg = $('#knnReg');
    seed = 5;
    const pts = [];
    [[170, 130, 0], [420, 250, 1], [250, 300, 0], [470, 110, 1]].forEach(([cx, cy, c]) => { for (let j = 0; j < 14; j++) pts.push({ x: cx + gauss() * 55, y: cy + gauss() * 50, c }); });
    let q = { x: 330, y: 200 };
    const near = (p, k) => pts.map(o => ({ o, d: Math.hypot(o.x - p.x, o.y - p.y) })).sort((a, b) => a.d - b.d).slice(0, k);
    const vote = nb => { const n1 = nb.filter(v => v.o.c).length; return { n1, n0: nb.length - n1, c: n1 > nb.length - n1 ? 1 : 0 }; };
    function draw() {
      const k = +kS.value; $('#knnKV').textContent = k;
      ctx.clearRect(0, 0, W, H);
      if (reg.checked) for (let x = 0; x < W; x += 10) for (let y = 0; y < H; y += 10) { ctx.fillStyle = vote(near({ x: x + 5, y: y + 5 }, k)).c ? 'rgba(36,80,122,.13)' : 'rgba(200,150,62,.13)'; ctx.fillRect(x, y, 10, 10); }
      const nb = near(q, k), r = nb[nb.length - 1].d, v = vote(nb);
      ctx.setLineDash([6, 5]); ctx.strokeStyle = C.navy; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(q.x, q.y, r + 6, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      nb.forEach(({ o }) => { ctx.strokeStyle = o.c ? C.b : C.a; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(o.x, o.y); ctx.stroke(); });
      pts.forEach(o => shape(ctx, o.c, o.x, o.y, 6, nb.some(n => n.o === o) ? C.navy : null));
      ctx.fillStyle = C.gold; ctx.strokeStyle = C.navy; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(q.x, q.y, 9, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.navy; ctx.font = '800 13px DM Sans'; ctx.textAlign = 'center'; ctx.fillText('?', q.x, q.y + 4);
      $('#knnVote').textContent = v.n0 + ' ▲ contro ' + v.n1 + ' ■';
      $('#knnRes').textContent = v.c ? '■ quadrato' : '▲ triangolo';
      $('#knnRes').style.color = v.c ? C.b : C.a;
    }
    let drag = false;
    const move = e => { q = pointer(cv, e); draw(); };
    cv.addEventListener('pointerdown', e => { drag = true; cv.setPointerCapture(e.pointerId); move(e); });
    cv.addEventListener('pointermove', e => { if (drag) move(e); });
    cv.addEventListener('pointerup', () => { drag = false; });
    kS.oninput = draw; reg.onchange = draw; draw();
  }

  /* ---------- 3. Naive Bayes antispam ---------- */
  const TRAIN = [
    ['spam', 'hai vinto un premio gratis clicca subito'], ['spam', 'offerta gratis solo oggi clicca qui'], ['spam', 'guadagna soldi subito da casa'],
    ['spam', 'premio in denaro per te clicca il link'], ['spam', 'soldi facili offerta imperdibile gratis'],
    ['normale', 'domani verifica di informatica in aula'], ['normale', 'ciao ci vediamo oggi a scuola'], ['normale', 'ti mando gli appunti di storia'],
    ['normale', 'la riunione di classe è domani'], ['normale', 'hai finito i compiti di matematica'], ['normale', 'oggi pranzo dalla nonna ci vieni']
  ];
  const by = $('#bayes');
  if (by) {
    const tok = s => s.toLowerCase().normalize('NFC').match(/[a-zàèéìòù]+/g) || [];
    const cnt = { spam: {}, normale: {} }, tot = { spam: 0, normale: 0 }, docs = { spam: 0, normale: 0 }, vocab = new Set();
    TRAIN.forEach(([c, t]) => { docs[c]++; tok(t).forEach(w => { cnt[c][w] = (cnt[c][w] || 0) + 1; tot[c]++; vocab.add(w); }); });
    const tb = $('#bayesTrain tbody');
    TRAIN.forEach(([c, t]) => { const r = el('tr'); r.append(el('td', '', c === 'spam' ? '🚫 spam' : '✉️ normale'), el('td', '', t)); tb.append(r); });
    const inp = $('#bayesIn'), chips = $('.word-chips', by), bar = $('.prob-bar i', by), lbl = $('.prob-bar b', by), out = $('.sim-out', by);
    const V = vocab.size;
    const pw = (w, c) => ((cnt[c][w] || 0) + 1) / (tot[c] + V);   // stima con correzione di Laplace (+1)
    function run() {
      const words = tok(inp.value);
      let ls = Math.log(docs.spam / TRAIN.length), ln = Math.log(docs.normale / TRAIN.length);
      chips.innerHTML = ''; const lines = ['P(spam) = ' + docs.spam + '/' + TRAIN.length + '   P(normale) = ' + docs.normale + '/' + TRAIN.length];
      words.forEach(w => {
        const known = vocab.has(w), a = pw(w, 'spam'), b = pw(w, 'normale');
        if (known) { ls += Math.log(a); ln += Math.log(b); }
        chips.append(el('span', !known ? 'nu' : a > b ? 'sp' : 'hm', w));
        if (known) lines.push(w.padEnd(12) + ' P(w|spam)=' + a.toFixed(3) + '  P(w|normale)=' + b.toFixed(3) + '  → ' + (a > b ? 'indizio di spam ×' + (a / b).toFixed(1) : 'indizio normale ×' + (b / a).toFixed(1)));
        else lines.push(w.padEnd(12) + ' parola mai vista nel training: ignorata');
      });
      const m = Math.max(ls, ln), ps = Math.exp(ls - m) / (Math.exp(ls - m) + Math.exp(ln - m));
      bar.style.width = (ps * 100).toFixed(1) + '%'; lbl.textContent = 'P(spam | messaggio) = ' + (ps * 100).toFixed(1).replace('.', ',') + '%  →  ' + (ps > 0.5 ? 'SPAM' : 'NORMALE');
      out.textContent = lines.join('\n');
    }
    inp.addEventListener('input', run);
    by.querySelectorAll('[data-msg]').forEach(b => b.onclick = () => { inp.value = b.dataset.msg; run(); });
    run();
  }

  /* ---------- 5. K-means ---------- */
  const km = $('#kmeans');
  if (km) {
    const cv = $('canvas', km), ctx = cv.getContext('2d'), W = cv.width, H = cv.height, kS = $('#kmK'), info = $('#kmInfo');
    const COL = ['#c8963e', '#24507a', '#2a9d8f', '#8e5bc7', '#c0562b'];
    seed = 23; const pts = [];
    [[150, 120], [430, 110], [300, 280], [520, 300]].forEach(([cx, cy]) => { for (let j = 0; j < 22; j++) pts.push({ x: cx + gauss() * 38, y: cy + gauss() * 34, c: -1 }); });
    let cen = [], phase = 0, it = 0, timer = null;
    function init() { const k = +kS.value; $('#kmKV').textContent = k; cen = [...Array(k)].map(() => ({ x: 60 + Math.random() * (W - 120), y: 50 + Math.random() * (H - 100) })); pts.forEach(p => p.c = -1); phase = 0; it = 0; info.textContent = 'Centri messi a caso. I punti non hanno etichetta: sono tutti grigi.'; draw(); }
    function assign() { let ch = 0; pts.forEach(p => { let b = 0, bd = Infinity; cen.forEach((c, j) => { const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2; if (d < bd) { bd = d; b = j; } }); if (p.c !== b) ch++; p.c = b; }); return ch; }
    function update() { cen.forEach((c, j) => { const m = pts.filter(p => p.c === j); if (m.length) { c.x = m.reduce((a, p) => a + p.x, 0) / m.length; c.y = m.reduce((a, p) => a + p.y, 0) / m.length; } }); }
    function step() {
      if (phase === 0) { const ch = assign(); it++; info.textContent = 'Passo ' + it + ' · assegnazione: ogni punto va al centro più vicino (' + ch + ' punti hanno cambiato gruppo).'; phase = 1; draw(); return ch; }
      update(); info.textContent = 'Passo ' + it + ' · aggiornamento: ogni centro si sposta nella media dei suoi punti.'; phase = 0; draw(); return 1;
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      pts.forEach(p => { ctx.fillStyle = p.c < 0 ? '#b8b3a8' : COL[p.c]; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); });
      cen.forEach((c, j) => { ctx.fillStyle = COL[j]; ctx.strokeStyle = C.navy; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(c.x - 11, c.y - 11); ctx.lineTo(c.x + 11, c.y + 11); ctx.moveTo(c.x + 11, c.y - 11); ctx.lineTo(c.x - 11, c.y + 11); ctx.stroke(); ctx.beginPath(); ctx.arc(c.x, c.y, 6, 0, 7); ctx.fill(); });
    }
    $('#kmStep').onclick = () => { clearInterval(timer); step(); };
    $('#kmAuto').onclick = () => { clearInterval(timer); let still = 0; timer = setInterval(() => { const ch = step(); if (phase === 1 && ch === 0) still++; if (still) { clearInterval(timer); info.textContent = 'Convergenza dopo ' + it + ' passi: nessun punto cambia più gruppo. Il k-means ha trovato ' + cen.length + ' gruppi senza alcuna etichetta.'; } }, 450); };
    $('#kmInit').onclick = () => { clearInterval(timer); init(); };
    kS.oninput = () => { clearInterval(timer); init(); };
    init();
  }
})();

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const nf = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
  const SVGNS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs, txt) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (txt != null) e.textContent = txt; return e; };
  const ACT = {
    gradino: { n: 'gradino (percettrone)', f: z => z >= 0 ? 1 : 0, lo: -0.2, hi: 1.2, tex: 'f(z) = 1 se z ≥ 0, altrimenti 0' },
    sigmoide: { n: 'sigmoide', f: z => 1 / (1 + Math.exp(-z)), lo: -0.2, hi: 1.2, tex: 'f(z) = 1 / (1 + e⁻ᶻ)' },
    tanh: { n: 'tangente iperbolica', f: z => Math.tanh(z), lo: -1.2, hi: 1.2, tex: 'f(z) = tanh(z)' },
    softplus: { n: 'softplus', f: z => Math.log(1 + Math.exp(z)), lo: -0.5, hi: 5, tex: 'f(z) = ln(1 + eᶻ)' },
    relu: { n: 'ReLU (rettificatore)', f: z => Math.max(0, z), lo: -0.5, hi: 5, tex: 'f(z) = max(0, z)' }
  };
  function plotAct(cv, key, z) {
    const ctx = cv.getContext('2d'), W = cv.width, H = cv.height, a = ACT[key], P = 30, zr = 5;
    const X = v => P + (W - P - 10) * (v + zr) / (2 * zr), Y = v => H - P - (H - P - 10) * (v - a.lo) / (a.hi - a.lo);
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = '#ddd8ce'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), 8); ctx.lineTo(X(0), H - P); ctx.moveTo(P, Y(0)); ctx.lineTo(W - 8, Y(0)); ctx.stroke();
    ctx.fillStyle = '#4c5563'; ctx.font = '16px DM Sans'; ctx.textAlign = 'center';
    for (let v = -4; v <= 4; v += 2) ctx.fillText(v, X(v), H - P + 16); ctx.fillText('z', W - 14, Y(0) - 6);
    ctx.textAlign = 'right'; [a.lo < 0 && a.lo > -1 ? 0 : a.lo, a.hi > 2 ? 4 : 1].forEach(v => ctx.fillText(nf(v, 0), P - 4, Y(v) + 4));
    ctx.strokeStyle = '#24507a'; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i <= 300; i++) { const v = -zr + 2 * zr * i / 300, y = Math.min(a.hi, a.f(v)); i ? ctx.lineTo(X(v), Y(y)) : ctx.moveTo(X(v), Y(y)); }
    ctx.stroke();
    if (z != null) { const zz = Math.max(-zr, Math.min(zr, z)), y = Math.min(a.hi, a.f(zz)); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#c8963e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(zz), Y(0)); ctx.lineTo(X(zz), Y(y)); ctx.lineTo(P, Y(y)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#e8b96a'; ctx.strokeStyle = '#0d1b2e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(zz), Y(y), 7, 0, 7); ctx.fill(); ctx.stroke(); }
  }

  /* ---------- 1. Il neurone artificiale ---------- */
  const ne = $('#neuron');
  if (ne) {
    const svg = $('svg', ne), sel = $('#nAct'), cv = $('canvas', ne);
    Object.entries(ACT).forEach(([k, a]) => { const o = el('option', '', a.n); o.value = k; sel.append(o); }); sel.value = 'relu';
    const ids = ['x1', 'x2', 'x3', 'w1', 'w2', 'w3', 'b'], inp = Object.fromEntries(ids.map(k => [k, $('#n_' + k)]));
    function draw() {
      const v = Object.fromEntries(ids.map(k => [k, +inp[k].value]));
      ids.forEach(k => { $('#n_' + k + 'V').textContent = nf(v[k], 1); });
      const z = v.w1 * v.x1 + v.w2 * v.x2 + v.w3 * v.x3 + v.b, y = ACT[sel.value].f(z);
      svg.innerHTML = '';
      const defs = sv('defs'); defs.append(sv('marker', { id: 'arN', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' })); defs.firstChild.append(sv('path', { d: 'M0 0L10 5L0 10z', fill: '#0d1b2e' })); svg.append(defs);
      [70, 150, 230].forEach((yy, i) => {
        const x = v['x' + (i + 1)], w = v['w' + (i + 1)];
        svg.append(sv('line', { x1: 70, y1: yy, x2: 262, y2: 150, stroke: w >= 0 ? '#24507a' : '#c8963e', 'stroke-width': 1 + Math.abs(w) * 3, 'stroke-opacity': Math.abs(w) < 0.05 ? 0.15 : 0.9 }));
        svg.append(sv('circle', { cx: 45, cy: yy, r: 24, fill: '#e8edf4', stroke: '#24507a', 'stroke-width': 2 }));
        svg.append(sv('text', { x: 45, y: yy + 5, 'text-anchor': 'middle', class: 'ig-t' }, nf(x, 1)));
        svg.append(sv('text', { x: 45, y: yy - 30, 'text-anchor': 'middle', class: 'ig-s' }, 'x' + (i + 1)));
        svg.append(sv('text', { x: 150, y: yy + (150 - yy) * 0.45 - 8, 'text-anchor': 'middle', class: 'ig-s', style: 'font-weight:700;fill:' + (w >= 0 ? '#24507a' : '#c0562b') }, 'w' + (i + 1) + ' = ' + nf(w, 1)));
      });
      svg.append(sv('circle', { cx: 300, cy: 150, r: 46, fill: '#0d1b2e' }));
      svg.append(sv('text', { x: 300, y: 143, 'text-anchor': 'middle', style: 'font:700 22px DM Sans;fill:#fff' }, 'Σ'));
      svg.append(sv('text', { x: 300, y: 168, 'text-anchor': 'middle', style: 'font:700 13px DM Sans;fill:#e8b96a' }, 'z = ' + nf(z)));
      svg.append(sv('text', { x: 300, y: 222, 'text-anchor': 'middle', class: 'ig-s' }, 'bias b = ' + nf(v.b, 1)));
      svg.append(sv('rect', { x: 372, y: 124, width: 92, height: 52, rx: 12, fill: '#fbf3e2', stroke: '#c8963e', 'stroke-width': 2 }));
      svg.append(sv('text', { x: 418, y: 156, 'text-anchor': 'middle', class: 'ig-t' }, 'f(z)'));
      svg.append(sv('line', { x1: 346, y1: 150, x2: 368, y2: 150, stroke: '#0d1b2e', 'stroke-width': 2, 'marker-end': 'url(#arN)' }));
      svg.append(sv('line', { x1: 464, y1: 150, x2: 500, y2: 150, stroke: '#0d1b2e', 'stroke-width': 2, 'marker-end': 'url(#arN)' }));
      const t = Math.max(0, Math.min(1, y / (sel.value === 'relu' || sel.value === 'softplus' ? 4 : 1)));
      svg.append(sv('circle', { cx: 535, cy: 150, r: 30, fill: 'rgb(' + Math.round(244 - 30 * t) + ',' + Math.round(244 - 59 * t) + ',' + Math.round(244 - 178 * t) + ')', stroke: '#0d1b2e', 'stroke-width': 2 }));
      svg.append(sv('text', { x: 535, y: 155, 'text-anchor': 'middle', class: 'ig-t' }, nf(y)));
      svg.append(sv('text', { x: 535, y: 200, 'text-anchor': 'middle', class: 'ig-s' }, 'output'));
      $('#nCalc').textContent = 'z = ' + nf(v.w1, 1) + '·' + nf(v.x1, 1) + ' + ' + nf(v.w2, 1) + '·' + nf(v.x2, 1) + ' + ' + nf(v.w3, 1) + '·' + nf(v.x3, 1) + ' + ' + nf(v.b, 1) + ' = ' + nf(z) + '\n' + ACT[sel.value].tex + '  →  output = ' + nf(y, 3);
      plotAct(cv, sel.value, z);
    }
    ids.forEach(k => inp[k].addEventListener('input', draw)); sel.addEventListener('change', draw); draw();
  }

  /* ---------- 3. Il percettrone impara (AND, OR… e XOR) ---------- */
  const pc = $('#perc');
  if (pc) {
    const cv = $('canvas', pc), ctx = cv.getContext('2d'), W = cv.width, H = cv.height, sel = $('#pFun'), log = $('#pLog');
    const F = { and: [0, 0, 0, 1], or: [0, 1, 1, 1], xor: [0, 1, 1, 0] }, X = [[0, 0], [0, 1], [1, 0], [1, 1]];
    let w, ep;
    const out = p => w[0] * p[0] + w[1] * p[1] + w[2] >= 0 ? 1 : 0;
    const map = v => 60 + v * (W - 120);
    function reset() { w = [0.2, -0.4, 0.1]; ep = 0; log.textContent = 'Pesi iniziali: w₁ = 0,2  w₂ = −0,4  b = 0,1'; draw(); }
    function epoch() {
      let errs = 0; ep++;
      X.forEach((p, i) => { const e = F[sel.value][i] - out(p); if (e) { errs++; w[0] += 0.2 * e * p[0]; w[1] += 0.2 * e * p[1]; w[2] += 0.2 * e; } });
      log.textContent = 'Epoca ' + ep + ': ' + errs + ' errori.  w₁ = ' + nf(w[0]) + '  w₂ = ' + nf(w[1]) + '  b = ' + nf(w[2]) + (errs ? '' : '\nNessun errore: il percettrone ha imparato ' + sel.value.toUpperCase() + '!') + (sel.value === 'xor' && ep >= 12 ? '\nDopo ' + ep + ' epoche ci sono ancora errori: nessuna retta separa gli 1 dagli 0 di XOR.' : '');
      draw(); return errs;
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (let gx = 0; gx < W; gx += 8) for (let gy = 0; gy < H; gy += 8) { const p = [(gx + 4 - 60) / (W - 120), (H - (gy + 4) - 60) / (H - 120)]; ctx.fillStyle = out(p) ? 'rgba(36,80,122,.12)' : 'rgba(200,150,62,.10)'; ctx.fillRect(gx, gy, 8, 8); }
      X.forEach((p, i) => { const y = F[sel.value][i], cx = map(p[0]); ctx.fillStyle = y ? '#24507a' : '#c8963e'; ctx.beginPath(); ctx.arc(cx, H - (60 + p[1] * (H - 120)), 16, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 15px DM Sans'; ctx.textAlign = 'center'; ctx.fillText(y, cx, H - (60 + p[1] * (H - 120)) + 5); ctx.fillStyle = '#4c5563'; ctx.font = '16px DM Sans'; ctx.fillText('(' + p[0] + ',' + p[1] + ')', cx, H - (60 + p[1] * (H - 120)) + 34); });
      $('#pEp').textContent = ep;
    }
    $('#pStep').onclick = epoch;
    $('#pRun').onclick = () => { for (let k = 0; k < 30; k++) if (!epoch()) break; };
    $('#pReset').onclick = reset; sel.onchange = reset; reset();
  }

  /* ---------- 5. Discesa del gradiente ---------- */
  const gdn = $('#descent');
  if (gdn) {
    const cv = $('canvas', gdn), ctx = cv.getContext('2d'), W = cv.width, H = cv.height, lr = $('#dLr'), fsel = $('#dFun'), log = $('#dLog');
    const FUN = { valle: { f: w => (w - 1) ** 2 + 0.5, lo: -4, hi: 5, ymax: 17 }, buche: { f: w => 0.08 * w ** 4 - 0.9 * w ** 2 + 0.6 * w + 4, lo: -4, hi: 4, ymax: 9 } };
    let w, hist, timer;
    const F = () => FUN[fsel.value], d = w0 => (F().f(w0 + 1e-4) - F().f(w0 - 1e-4)) / 2e-4;
    const X = v => 40 + (W - 60) * (v - F().lo) / (F().hi - F().lo), Y = v => H - 30 - (H - 50) * Math.min(v, F().ymax) / F().ymax;
    function reset(w0) { clearInterval(timer); w = w0 != null ? w0 : F().lo + 1.3; hist = [w]; log.textContent = 'Fai clic sulla curva per scegliere il peso iniziale, poi avvia.'; draw(); }
    function step() {
      const g = d(w); w -= +lr.value * g; hist.push(w);
      const out = w < F().lo - 2 || w > F().hi + 2 || !Number.isFinite(w);
      log.textContent = 'Passo ' + (hist.length - 1) + ': pendenza = ' + nf(g) + '  →  w = w − ' + nf(+lr.value) + ' · pendenza = ' + nf(w) + '   errore E = ' + (Number.isFinite(F().f(w)) ? nf(F().f(w)) : '∞') + (out ? '\nLa pallina è schizzata via: il learning rate è troppo grande.' : '');
      draw(); return !out && Math.abs(g) > 1e-3;
    }
    function draw() {
      $('#dLrV').textContent = nf(+lr.value);
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = '#4c5563'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(40, 10); ctx.lineTo(40, H - 30); ctx.lineTo(W - 10, H - 30); ctx.stroke();
      ctx.fillStyle = '#4c5563'; ctx.font = '16px DM Sans'; ctx.textAlign = 'center'; ctx.fillText('peso w', W - 40, H - 10); ctx.fillText('errore E(w)', 150, 22);
      ctx.strokeStyle = '#24507a'; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 300; i++) { const v = F().lo + (F().hi - F().lo) * i / 300; i ? ctx.lineTo(X(v), Y(F().f(v))) : ctx.moveTo(X(v), Y(F().f(v))); } ctx.stroke();
      ctx.strokeStyle = 'rgba(200,150,62,.7)'; ctx.lineWidth = 1.5; ctx.beginPath();
      hist.forEach((v, i) => { const vv = Math.max(F().lo, Math.min(F().hi, v)); i ? ctx.lineTo(X(vv), Y(F().f(vv))) : ctx.moveTo(X(vv), Y(F().f(vv))); }); ctx.stroke();
      hist.slice(0, -1).forEach(v => { if (v < F().lo || v > F().hi) return; ctx.fillStyle = 'rgba(200,150,62,.5)'; ctx.beginPath(); ctx.arc(X(v), Y(F().f(v)), 4, 0, 7); ctx.fill(); });
      const v = Math.max(F().lo, Math.min(F().hi, w)); ctx.fillStyle = '#e8b96a'; ctx.strokeStyle = '#0d1b2e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(v), Y(F().f(v)) - 9, 9, 0, 7); ctx.fill(); ctx.stroke();
      $('#dSteps').textContent = hist.length - 1; $('#dErr').textContent = Number.isFinite(F().f(w)) && Math.abs(w) < 50 ? nf(F().f(w)) : '∞';
    }
    cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width; reset(F().lo + (px - 40) / (W - 60) * (F().hi - F().lo)); });
    $('#dStep').onclick = () => { clearInterval(timer); step(); };
    $('#dRun').onclick = () => { clearInterval(timer); let n = 0; timer = setInterval(() => { if (!step() || ++n > 60) clearInterval(timer); }, 160); };
    $('#dReset').onclick = () => reset(); fsel.onchange = () => reset(); lr.oninput = draw;
    reset();
  }

  /* ---------- 6. Mini playground: rete neurale addestrata con backpropagation ---------- */
  const pg = $('#playground');
  if (pg) {
    const cv = $('#pgCanvas'), ctx = cv.getContext('2d'), W = cv.width, H = cv.height, lc = $('#pgLoss'), lctx = lc.getContext('2d');
    const ui = { data: $('#pgData'), h: $('#pgH'), layers: $('#pgL'), act: $('#pgAct'), lr: $('#pgLr'), go: $('#pgGo'), reset: $('#pgReset') };
    let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, g = () => { let t = 0; for (let i = 0; i < 6; i++) t += r(); return (t - 3) * 1.41; };
    const DATA = {
      cerchio: () => [...Array(240)].map(() => { const a = r() * 6.283, inside = r() < 0.5, rad = inside ? r() * 0.45 : 0.62 + r() * 0.33; return { x: rad * Math.cos(a), y: rad * Math.sin(a), c: inside ? 1 : 0 }; }),
      xor: () => [...Array(240)].map(() => { const x = r() * 2 - 1, y = r() * 2 - 1, xx = x + (x > 0 ? 0.06 : -0.06), yy = y + (y > 0 ? 0.06 : -0.06); return { x: Math.max(-1, Math.min(1, xx)), y: Math.max(-1, Math.min(1, yy)), c: x * y > 0 ? 1 : 0 }; }),
      nuvole: () => [...Array(240)].map((_, i) => { const c = i % 2; return { x: (c ? 0.45 : -0.45) + g() * 0.22, y: (c ? 0.4 : -0.4) + g() * 0.22, c }; }),
      spirale: () => [...Array(240)].map((_, i) => { const c = i % 2, t = (i >> 1) / 120 * 3.6 + 0.3, a = t * 1.75 + c * Math.PI; return { x: t / 4.2 * Math.cos(a) + g() * 0.025, y: t / 4.2 * Math.sin(a) + g() * 0.025, c }; })
    };
    const AF = {
      tanh: [z => Math.tanh(z), (z, a) => 1 - a * a],
      relu: [z => z > 0 ? z : 0, z => z > 0 ? 1 : 0],
      sigmoide: [z => 1 / (1 + Math.exp(-z)), (z, a) => a * (1 - a)]
    };
    const sig = z => 1 / (1 + Math.exp(-z));
    let pts, net, epoch, losses, running = false;
    function build() {
      s = 3; pts = DATA[ui.data.value]();
      const H1 = +ui.h.value, sizes = [2, ...Array(+ui.layers.value).fill(H1), 1];
      let w = 99; const wr = () => (w = (w * 16807) % 2147483647) / 2147483647;
      net = sizes.slice(1).map((n, l) => ({ W: [...Array(n)].map(() => [...Array(sizes[l])].map(() => (wr() * 2 - 1) * Math.sqrt(3 / sizes[l]))), b: Array(n).fill(0.1 * (ui.act.value === 'relu' ? 1 : 0)) }));
      epoch = 0; losses = []; $('#pgHV').textContent = H1; $('#pgLrV').textContent = nf(+ui.lr.value, 2); render();
    }
    function forward(x) {
      const acts = [x], zs = []; let a = x; const f = AF[ui.act.value][0];
      net.forEach((L, li) => { const z = L.W.map((row, j) => row.reduce((s2, wij, i) => s2 + wij * a[i], L.b[j])); zs.push(z); a = li === net.length - 1 ? z.map(sig) : z.map(f); acts.push(a); });
      return { acts, zs };
    }
    function trainEpoch() {
      const grads = net.map(L => ({ W: L.W.map(r2 => r2.map(() => 0)), b: L.b.map(() => 0) })), df = AF[ui.act.value][1];
      let loss = 0;
      pts.forEach(p => {
        const { acts, zs } = forward([p.x, p.y]), yh = acts[acts.length - 1][0];
        loss += -(p.c * Math.log(yh + 1e-9) + (1 - p.c) * Math.log(1 - yh + 1e-9));
        let delta = [yh - p.c];                                      // entropia incrociata + sigmoide: δ = ŷ − y
        for (let l = net.length - 1; l >= 0; l--) {
          const aPrev = acts[l];
          delta.forEach((dj, j) => { grads[l].b[j] += dj; aPrev.forEach((ai, i) => { grads[l].W[j][i] += dj * ai; }); });
          if (l > 0) delta = aPrev.map((ai, i) => net[l].W.reduce((s2, row, j) => s2 + row[i] * delta[j], 0) * df(zs[l - 1][i], ai));
        }
      });
      const n = pts.length, lr = +ui.lr.value;
      net.forEach((L, l) => { L.W.forEach((row, j) => row.forEach((_, i) => { row[i] -= lr * grads[l].W[j][i] / n; })); L.b.forEach((_, j) => { L.b[j] -= lr * grads[l].b[j] / n; }); });
      epoch++; return loss / n;
    }
    const accuracy = () => pts.filter(p => (forward([p.x, p.y]).acts.at(-1)[0] >= 0.5 ? 1 : 0) === p.c).length / pts.length;
    function render() {
      const R = 6; ctx.clearRect(0, 0, W, H);
      for (let x = 0; x < W; x += R) for (let y = 0; y < H; y += R) {
        const o = forward([(x + R / 2) / W * 2 - 1, 1 - (y + R / 2) / H * 2]).acts.at(-1)[0];
        ctx.fillStyle = o >= 0.5 ? 'rgba(36,80,122,' + (0.08 + (o - 0.5) * 0.7) + ')' : 'rgba(200,150,62,' + (0.08 + (0.5 - o) * 0.7) + ')'; ctx.fillRect(x, y, R, R);
      }
      pts.forEach(p => { ctx.fillStyle = p.c ? '#24507a' : '#c8963e'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc((p.x + 1) / 2 * W, (1 - p.y) / 2 * H, 4.2, 0, 7); ctx.fill(); ctx.stroke(); });
      const acc = accuracy();
      $('#pgEp').textContent = epoch; $('#pgLossV').textContent = losses.length ? nf(losses.at(-1), 3) : '—'; $('#pgAcc').textContent = Math.round(acc * 100) + '%';
      const nW = net.reduce((a, L) => a + L.W.length * L.W[0].length + L.b.length, 0); $('#pgParams').textContent = nW;
      lctx.clearRect(0, 0, lc.width, lc.height);
      if (losses.length > 1) { const m = Math.max(...losses); lctx.strokeStyle = '#c8963e'; lctx.lineWidth = 2; lctx.beginPath(); losses.forEach((v, i) => { const x = i / (losses.length - 1) * (lc.width - 4) + 2, y = lc.height - 4 - (lc.height - 8) * v / m; i ? lctx.lineTo(x, y) : lctx.moveTo(x, y); }); lctx.stroke(); }
    }
    function loop() {
      if (!running) return;
      for (let k = 0; k < 8; k++) losses.push(trainEpoch());
      if (losses.length > 600) losses = losses.filter((_, i) => i % 2 === 0);
      render(); if (epoch >= 4000) { stop(); $('#pgMsg').textContent = 'Raggiunte 4000 epoche: premi Ricomincia per ripartire.'; return; }
      requestAnimationFrame(loop);
    }
    const stop = () => { running = false; ui.go.textContent = '▶ Addestra'; };
    ui.go.onclick = () => { if (running) return stop(); running = true; ui.go.textContent = '⏸ Pausa'; $('#pgMsg').textContent = ''; requestAnimationFrame(loop); };
    ui.reset.onclick = () => { stop(); build(); };
    [ui.data, ui.h, ui.layers, ui.act].forEach(x => x.addEventListener('change', () => { stop(); build(); }));
    ui.h.addEventListener('input', () => { stop(); build(); });
    ui.lr.addEventListener('input', () => { $('#pgLrV').textContent = nf(+ui.lr.value, 2); });
    build();
  }
})();
