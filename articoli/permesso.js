/* «Chiedi il PDF»: ogni elemento con data-chiedi="titolo dell'articolo" apre la finestra
   con l'indirizzo dell'autore e un messaggio già pronto. Per cambiare indirizzo basta la riga qui sotto. */
(()=>{'use strict';
const EMAIL='indirizzo-rimosso';
const st=document.createElement('style');st.textContent=`
#permesso{border:0;border-radius:8px;border-top:4px solid #c8963e;padding:26px 28px 28px;width:min(520px,calc(100% - 32px));background:#fff;color:#171717;font:16px/1.55 'DM Sans',system-ui,sans-serif;-webkit-user-select:text;user-select:text}
#permesso::backdrop{background:rgba(5,12,24,.66)}#permesso h2{font:400 28px/1.2 'DM Serif Display',Georgia,serif;margin:0 0 10px;color:#0d1b2e}#permesso p{margin:0 0 14px}
#permesso .ind{display:block;font-weight:700;font-size:18px;overflow-wrap:anywhere;background:#efe9df;border-radius:5px;padding:12px 14px;margin-bottom:16px}
#permesso div{display:grid;grid-template-columns:1fr 1fr;gap:10px}#permesso a,#permesso button{display:grid;place-items:center;text-align:center;min-height:46px;padding:8px 12px;border-radius:5px;border:1px solid #8d8d8d;background:#fff;color:#171717;font:600 15px/1.25 'DM Sans',system-ui,sans-serif;text-decoration:none;cursor:pointer}
#permesso .oro{grid-column:1/-1;background:#c8963e;border-color:#c8963e;color:#0d1b2e}#permesso a:hover,#permesso button:hover{border-color:#0d1b2e}#permesso .oro:hover{background:#e8b96a}#permesso .chiudi{border-color:transparent;text-decoration:underline;text-underline-offset:4px;grid-column:1/-1}@media(max-width:480px){#permesso{padding:22px 20px}#permesso .ind{font-size:16px;padding:12px 10px}}#permesso :focus-visible{outline:2px solid #24356a;outline-offset:2px}`;
document.head.append(st);
const d=document.createElement('dialog');d.id='permesso';d.setAttribute('aria-labelledby','per-t');
d.innerHTML=`<h2 id="per-t">Chiedi il PDF</h2><p>Per scaricare un articolo serve il permesso dell’autore. Scrivi a:</p><span class="ind">${EMAIL}</span><p>Il messaggio è già pronto: aggiungi il tuo nome e il motivo della richiesta.</p><div><a class="oro" data-g target="_blank" rel="noopener noreferrer">Scrivi con Gmail</a><a data-m>Altro programma di posta</a><button type="button" data-c>Copia l’indirizzo</button><button type="button" class="chiudi">Chiudi</button></div>`;
document.body.append(d);const q=x=>d.querySelector(x);
q('.chiudi').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});
q('[data-c]').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(EMAIL);b.textContent='Copiato'}catch{const r=document.createRange();r.selectNodeContents(q('.ind'));getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Ora premi Ctrl+C'}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-chiedi]');if(!b)return;
 const t=b.dataset.chiedi,o=encodeURIComponent('Richiesta PDF: '+t),c=encodeURIComponent('Gentile prof. Adinolfi,\r\nchiedo il permesso di scaricare il PDF dell’articolo «'+t+'».\r\n\r\nNome e cognome: \r\nScuola o ente: \r\nMotivo della richiesta: \r\n\r\nGrazie.');
 q('[data-g]').href='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(EMAIL)+'&su='+o+'&body='+c;q('[data-m]').href='mailto:'+EMAIL+'?subject='+o+'&body='+c;q('[data-c]').textContent='Copia l’indirizzo';d.showModal()});
})();
