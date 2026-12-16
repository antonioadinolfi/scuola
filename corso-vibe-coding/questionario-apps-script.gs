/**
 * Riceve il questionario finale anonimo della Lezione 6 (corso-l6.js) e lo salva in un Foglio Google.
 * © 2026 Prof. Antonio Adinolfi · CC BY-NC-SA 4.0
 *
 * Installazione (account docente):
 * 1. Crea un Foglio Google vuoto, poi Estensioni → Apps Script e incolla questo file.
 * 2. Esegui una volta la funzione "prepara" e concedi le autorizzazioni.
 * 3. Esegui il deployment → Nuovo deployment → Applicazione web:
 *    Esegui come: Me · Chi ha accesso: Chiunque.
 * 4. Copia l'URL che termina con /exec nella costante ENDPOINT di corso-l6.js.
 * Non vengono raccolti nomi, email né indirizzi: solo le risposte e la data di invio.
 */
const CAMPI = ['a1','a2','a3',
  'b4_prima','b4_adesso','b5_prima','b5_adesso','b6_prima','b6_adesso','b7_prima','b7_adesso','b8_prima','b8_adesso',
  'c9','c10','c11','c12','c13','d14','d15','d16','d17'];
const FOGLIO = 'Risposte';

function prepara() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(FOGLIO) || ss.insertSheet(FOGLIO);
  if (sh.getLastRow() === 0) sh.appendRow(['data'].concat(CAMPI));
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FOGLIO);
    const data = Utilities.formatDate(new Date(), 'Europe/Rome', 'yyyy-MM-dd');
    // Il prefisso ' impedisce che un testo libero venga interpretato come formula.
    const riga = CAMPI.map(k => { const v = String(p[k] || '').slice(0, 500); return /^[=+\-@]/.test(v) ? "'" + v : v; });
    sh.appendRow([data].concat(riga));
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
