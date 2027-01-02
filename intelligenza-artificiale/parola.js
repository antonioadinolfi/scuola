/* La parola successiva: conta quali parole seguono le ultime due (o l'ultima) in un piccolo testo e propone le più probabili. */
"use strict";
(() => {
  const TESTO = `il gatto dorme sul divano . il gatto dorme sul letto . il gatto mangia il pesce . il gatto guarda la finestra . il gatto guarda il cane .
il cane dorme sul tappeto . il cane insegue il gatto . il cane mangia la carne . il cane guarda la porta . il cane aspetta la ragazza .
la ragazza legge un libro . la ragazza legge un messaggio . la ragazza scrive un programma . la ragazza guarda il mare . la ragazza aspetta il treno .
il professore legge un libro . il professore scrive un programma . il professore spiega la lezione . il professore aspetta la classe .
la classe ascolta la lezione . la classe scrive un programma . la classe aspetta il treno . il treno arriva la sera . il treno arriva in ritardo .
la sera il gatto dorme sul divano . la sera la ragazza legge un libro . la sera il professore guarda il mare .`;
  const P = TESTO.split(/\s+/), uno = {}, due = {}, piu = (o, k, w) => { (o[k] ||= {})[w] = (o[k][w] || 0) + 1; };
  P.forEach((w, i) => { if (i) piu(uno, P[i - 1], w); if (i > 1) piu(due, P[i - 2] + ' ' + P[i - 1], w); });
  const $ = i => document.getElementById(i); let frase = ['il'];
  function prossime() {
    const n = frase.length, t = +$('pT').value, c = (n > 1 && due[frase[n - 2] + ' ' + frase[n - 1]]) || uno[frase[n - 1]] || {};
    const v = Object.entries(c).map(([w, k]) => [w, Math.pow(k, 1 / t)]), s = v.reduce((a, x) => a + x[1], 0);
    return v.map(([w, k]) => [w, k / s]).sort((a, b) => b[1] - a[1]);
  }
  const finita = () => frase[frase.length - 1] === '.' || frase.length > 24;
  function disegna() {
    $('pFrase').textContent = frase.join(' ').replace(/ \./g, '.') + (finita() ? '' : ' …'); $('pTV').textContent = (+$('pT').value).toLocaleString('it-IT');
    $('pLista').innerHTML = finita() ? '<li class="fine">Frase finita. Ricomincia e confronta il risultato.</li>' : prossime().slice(0, 6).map(([w, p]) => `<li><button type="button" data-w="${w}"><span>${w === '.' ? 'punto' : w}</span><i style="width:${Math.max(2, p * 100)}%"></i><b>${Math.round(p * 100)}%</b></button></li>`).join('');
    $('pUna').disabled = $('pTutta').disabled = finita();
  }
  const aggiungi = w => { frase.push(w); disegna(); };
  const sorteggia = () => { let r = Math.random(); const v = prossime(); for (const [w, p] of v) if ((r -= p) <= 0) return w; return v[0][0]; };
  $('pLista').onclick = e => { const b = e.target.closest('button'); if (b) aggiungi(b.dataset.w); };
  $('pUna').onclick = () => aggiungi(sorteggia());
  $('pTutta').onclick = () => { while (!finita()) frase.push(sorteggia()); disegna(); };
  $('pZero').onclick = () => { frase = [$('pInizio').value]; disegna(); };
  $('pInizio').onchange = $('pZero').onclick; $('pT').oninput = disegna; disegna();
})();
