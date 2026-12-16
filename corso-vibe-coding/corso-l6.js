/* Lezione 6 · Richiesta di modifica a sorpresa e questionario finale anonimo
   © 2026 Prof. Antonio Adinolfi · CC BY-NC-SA 4.0 */
(function(){
'use strict';

/* Indirizzo della web app Apps Script che riceve le risposte (vedi questionario-apps-script.gs).
   Finché resta vuoto il questionario si compila ma non viene inviato. */
const ENDPOINT='https://script.google.com/macros/s/AKfycbw7MurVf3XMmUivQ8AGf1zkgRjnYsWDCupKV3dzb1xVVkAIWggvPZUiquizojiaksSsAw/exec';
const SENT_KEY='vibeQuestionario6Inviato';

/* ---------- Richiesta di modifica: esito delle prove ---------- */
document.querySelectorAll('.cr-variant').forEach(box=>{
  const boxes=[...box.querySelectorAll('input[type=checkbox]')],status=box.querySelector('.cr-status');
  const update=()=>{const done=boxes.filter(b=>b.checked).length;
    box.classList.toggle('cr-done',done===boxes.length);
    status.textContent=done===boxes.length?'Modifica accettata: tutte le prove superate, compresa la regressione.':done?done+' prove su '+boxes.length+' superate.':'';};
  boxes.forEach(b=>b.addEventListener('change',update));
});

/* ---------- Questionario ---------- */
const scale=['1','2','3','4','5'];
const Q=[
 {part:'A · Contesto'},
 {id:'a1',type:'choice',text:'Disciplina insegnata',options:['Lettere','Lingue straniere','Matematica e fisica','Scienze','Informatica','Storia, filosofia, arte','Altro']},
 {id:'a2',type:'choice',text:'Prima del corso avevo esperienza di programmazione',options:['Nessuna','Qualche esperienza di base','Buona','Professionale']},
 {id:'a3',type:'choice',text:'Prima del corso usavo l’IA generativa',options:['Mai','Qualche volta','Ogni settimana','Ogni giorno']},
 {part:'B · Prima e adesso',note:'1 = per niente d’accordo · 5 = del tutto d’accordo'},
 {id:'b4',type:'prepost',text:'So spiegare a un collega che cos’è il vibe coding e come funziona'},
 {id:'b5',type:'prepost',text:'Sono in grado di creare da solo una piccola app utile per la mia classe'},
 {id:'b6',type:'prepost',text:'Mi fido che un’app generata dall’IA funzioni correttamente anche senza controllarla'},
 {id:'b7',type:'prepost',text:'So trovare un errore in un’app generata dall’IA e farlo correggere'},
 {id:'b8',type:'prepost',text:'Mi sento a mio agio a usare l’IA nella progettazione didattica'},
 {part:'C · La tua esperienza nel corso',note:'1 = per niente d’accordo · 5 = del tutto d’accordo'},
 {id:'c9',type:'scale',text:'Con l’IA ho realizzato in un’ora più di quanto avrei fatto in un’ora senza IA'},
 {id:'c10',type:'scale',text:'Durante il lavoro mi è capitato di perdere la cognizione del tempo'},
 {id:'c11',type:'scale',text:'Mi sono sentito frustrato quando l’IA non faceva quello che chiedevo'},
 {id:'c12',type:'scale',text:'Mi ha messo a disagio usare un’app senza capire il codice che c’è dietro'},
 {id:'c13',type:'choice',text:'Durante il corso l’IA è stata soprattutto',options:['Un collega con cui lavorare','Un esperto che mi insegnava','Un oracolo a cui chiedere risposte','Un critico che mi correggeva','Uno che imparava con me']},
 {part:'D · Richiesta a sorpresa e uso futuro'},
 {id:'d14',type:'choice',text:'Quale variante della richiesta a sorpresa hai scelto?',options:['A · Ricomincia','B · Leggibilità','C · Istruzioni','Non l’ho svolta']},
 {id:'d15',type:'choice',text:'La modifica ha rotto qualcosa che prima funzionava?',options:['Sì, e l’ho sistemato','Sì, e non sono riuscito a sistemarlo','No','Non lo so']},
 {id:'d16',type:'text',text:'Che cosa userai nelle tue classi nei prossimi mesi? Non scrivere nomi di persone.',optional:true},
 {id:'d17',type:'text',text:'Che cosa cambieresti nel corso? Non scrivere nomi di persone.',optional:true}
];
const form=document.getElementById('questionnaire');
if(!form)return;
const body=document.getElementById('qBody'),count=document.getElementById('qCount'),msg=document.getElementById('qMessage'),submit=document.getElementById('qSubmit');
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const radios=(name,opts,cls)=>'<div class="q-options '+(cls||'')+'">'+opts.map(o=>'<label><input type="radio" name="'+name+'" value="'+esc(o)+'"><span>'+esc(o)+'</span></label>').join('')+'</div>';
let n=0;
body.innerHTML=Q.map(q=>{
  if(q.part)return '<h3 class="q-part">'+esc(q.part)+'</h3>'+(q.note?'<p class="muted">'+esc(q.note)+'</p>':'');
  n++;const head='<legend><span class="q-num">'+n+'.</span> '+esc(q.text)+(q.optional?' <span class="muted">(facoltativa)</span>':'')+'</legend>';
  if(q.type==='choice')return '<fieldset class="q-item" data-q="'+q.id+'">'+head+radios(q.id,q.options)+'</fieldset>';
  if(q.type==='scale')return '<fieldset class="q-item" data-q="'+q.id+'">'+head+radios(q.id,scale,'q-scale')+'</fieldset>';
  if(q.type==='prepost')return '<fieldset class="q-item" data-q="'+q.id+'">'+head+'<div class="q-prepost"><span class="q-when">Prima del corso</span>'+radios(q.id+'_prima',scale,'q-scale')+'</div><div class="q-prepost"><span class="q-when">Adesso</span>'+radios(q.id+'_adesso',scale,'q-scale')+'</div></fieldset>';
  return '<fieldset class="q-item" data-q="'+q.id+'">'+head+'<textarea name="'+q.id+'" maxlength="500" rows="3"></textarea></fieldset>';
}).join('');

const required=Q.filter(q=>q.id&&!q.optional).flatMap(q=>q.type==='prepost'?[q.id+'_prima',q.id+'_adesso']:[q.id]);
const answered=()=>required.filter(k=>form.querySelector('input[name="'+k+'"]:checked'));
const refresh=()=>{const missing=required.length-answered().length;count.textContent=missing?'Risposte mancanti: '+missing+'.':'Tutte le risposte obbligatorie sono complete.';};
const sentAlready=()=>{try{return localStorage.getItem(SENT_KEY)==='1'}catch{return false}};
const lock=text=>{form.querySelectorAll('input,textarea,button').forEach(el=>el.disabled=true);msg.textContent=text;count.textContent='';};
form.addEventListener('change',refresh);
refresh();
if(sentAlready())lock('Hai già inviato il questionario da questo browser. Grazie!');

form.addEventListener('submit',async e=>{
  e.preventDefault();
  const missing=required.filter(k=>!form.querySelector('input[name="'+k+'"]:checked'));
  form.querySelectorAll('.q-item').forEach(f=>f.classList.toggle('q-missing',missing.some(k=>k.split('_')[0]===f.dataset.q)));
  if(missing.length){msg.textContent='Rispondi a tutte le domande obbligatorie: quelle mancanti sono evidenziate.';const first=form.querySelector('.q-missing');if(first)first.scrollIntoView({behavior:'smooth',block:'center'});return;}
  if(!ENDPOINT){msg.textContent='L’invio non è ancora attivo: il docente deve collegare il questionario. Le tue risposte restano in questa pagina finché non la chiudi.';return;}
  const data=new URLSearchParams();
  new FormData(form).forEach((v,k)=>data.append(k,String(v).slice(0,500)));
  submit.disabled=true;msg.textContent='Invio in corso…';
  try{
    await fetch(ENDPOINT,{method:'POST',mode:'no-cors',body:data});
    try{localStorage.setItem(SENT_KEY,'1')}catch{}
    lock('Risposte inviate. Grazie per aver partecipato al corso!');
  }catch{submit.disabled=false;msg.textContent='Invio non riuscito: controlla la connessione e riprova.';}
});
})();
