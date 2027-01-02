/* Accesso ai corsi riservati: si entra solo con la sessione @lscortese.com creata da login.html (auth-enterprise.js).
   Senza sessione valida si passa dal login, che poi riporta alla pagina richiesta.
   Va incluso come primo script nell'<head>. È un controllo nel browser: non protegge i file da chi conosce il codice del sito. */
(function () {
  "use strict";
  var KEY = "lsc_auth_session_v1", ok = false;
  ["sessionStorage", "localStorage"].forEach(function (s) {
    try {
      var v = JSON.parse(window[s].getItem(KEY) || "null");
      if (v && /@lscortese\.com$/i.test(String(v.email).trim()) && v.expiresAt > Date.now()) ok = true;
    } catch (e) {}
  });
  if (ok) return;
  document.documentElement.style.visibility = "hidden";
  location.replace("/login.html?return=" + encodeURIComponent(location.href));
})();
