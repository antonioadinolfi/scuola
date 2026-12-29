/* «Chiedi il PDF»: ogni elemento con data-chiedi="titolo dell'articolo" apre il modulo di richiesta.
   Il modulo parla con un programma Google Apps Script dell'autore, che registra la richiesta e restituisce il PDF.
   Finché SERVIZIO è vuoto i pulsanti restano nascosti. */
(()=>{'use strict';
const SERVIZIO='https://script.google.com/macros/s/AKfycbyGcsD3iRK1Q8zZ90gxzOTbH2SFZdA-TF32NPJgkRKDMH4E47DCdeRDLoD07IdYm8G0/exec';
const st=document.createElement('style');
if(!SERVIZIO){st.textContent='[data-chiedi]{display:none!important}';document.head.append(st);return}
st.textContent=`
#permesso{border:0;border-radius:8px;border-top:4px solid #c8963e;padding:26px 28px 24px;width:min(540px,calc(100% - 32px));max-height:calc(100dvh - 32px);overflow:auto;background:#fff;color:#171717;color-scheme:light;font:16px/1.5 'DM Sans',system-ui,sans-serif;-webkit-user-select:text;user-select:text}
#permesso::backdrop{background:rgba(5,12,24,.66)}#permesso h2{font:400 28px/1.2 'DM Serif Display',Georgia,serif;margin:0 0 6px;color:#0d1b2e}#permesso p{margin:0 0 16px}#permesso .art{color:#5a5a5a}
#permesso label{display:block;font-weight:600;margin-bottom:14px}#permesso input:not([type=checkbox]){display:block;width:100%;margin-top:5px;min-height:46px;border:1px solid #8d8d8d;border-radius:5px;background:#fff;color:#171717;padding:9px 12px;font:16px/1.4 'DM Sans',system-ui,sans-serif}
#permesso .si{display:flex;gap:10px;font-weight:400;align-items:start}#permesso .si input{width:20px;height:20px;flex:none;margin:2px 0 0;accent-color:#c8963e}#permesso .trap{position:absolute;left:-9999px}
#permesso .tasti{display:grid;grid-template-columns:1fr auto;gap:10px}#permesso button{min-height:48px;padding:8px 18px;border-radius:5px;border:1px solid #8d8d8d;background:#fff;color:#171717;font:600 16px 'DM Sans',system-ui,sans-serif;cursor:pointer}#permesso .oro{background:#c8963e;border-color:#c8963e;color:#0d1b2e}#permesso button:hover{border-color:#0d1b2e}#permesso .oro:hover{background:#e8b96a}#permesso button:disabled{opacity:.65;cursor:default}
#permesso .esito{margin:14px 0 0;font-weight:600}#permesso .esito:empty{display:none}#permesso .male{color:#a3261b}#permesso .nota{font-size:14px;color:#5a5a5a;margin:14px 0 0}#permesso :focus-visible{outline:2px solid #24356a;outline-offset:2px}
@media(max-width:480px){#permesso{padding:22px 20px}}`;
document.head.append(st);
const d=document.createElement('dialog');d.id='permesso';d.setAttribute('aria-labelledby','per-t');
d.innerHTML=`<form><h2 id="per-t">Chiedi il PDF</h2><p class="art"></p>
<label>Nome e cognome<input name="nome" required maxlength="100" autocomplete="name"></label>
<label>La tua email<input name="email" type="email" required maxlength="120" autocomplete="email"></label>
<label>Scuola o ente (facoltativo)<input name="ente" maxlength="120" autocomplete="organization"></label>
<label>A che cosa ti serve?<input name="motivo" required minlength="4" maxlength="300"></label>
<label class="trap" aria-hidden="true">Sito<input name="sito" tabindex="-1" autocomplete="off"></label>
<label class="si"><input type="checkbox" name="impegno" required><span>Lo uso solo per questo motivo, non lo ripubblico e non lo inoltro.</span></label>
<div class="tasti"><button class="oro">Invia e scarica</button><button type="button" class="chiudi">Chiudi</button></div>
<p class="esito" role="status"></p><p class="nota">I dati servono solo all’autore per tenere traccia dei permessi. <a href="/privacy.html" target="_blank">Informativa privacy</a></p></form>`;
document.body.append(d);
const f=d.querySelector('form'),art=d.querySelector('.art'),es=d.querySelector('.esito'),ok=d.querySelector('.oro');
const dico=(t,male)=>{es.textContent=t;es.classList.toggle('male',!!male)};
d.querySelector('.chiudi').onclick=()=>d.close();
document.addEventListener('click',e=>{const b=e.target.closest('[data-chiedi]');if(!b)return;art.textContent=b.dataset.chiedi;f.impegno.checked=false;dico('');d.showModal()});
f.addEventListener('submit',async e=>{e.preventDefault();ok.disabled=true;dico('Preparo il PDF: può servire qualche secondo.');
 try{
  /* text/plain: così il browser non chiede un permesso preliminare che Apps Script non sa dare */
  const r=await fetch(SERVIZIO,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({articolo:art.textContent,nome:f.nome.value,email:f.email.value,ente:f.ente.value,motivo:f.motivo.value,impegno:f.impegno.checked,sito:f.sito.value})});
  const j=await r.json();if(!j.ok){dico(j.errore||'Richiesta non riuscita.',1);return}
  const u=URL.createObjectURL(new Blob([Uint8Array.from(atob(j.pdf),c=>c.charCodeAt(0))],{type:'application/pdf'})),a=document.createElement('a');a.href=u;a.download=j.file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);
  dico('Permesso concesso: il PDF è fra i tuoi download.')
 }catch{dico('Collegamento non riuscito. Riprova fra poco.',1)}finally{ok.disabled=false}});
})();
