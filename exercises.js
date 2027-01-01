/* Builds the on-screen exercises. No page or storage access, so it can be tested with Node. */
(function(root){
const WORDS=6, MAX_DUE=3, BUSY=20, BUSY_DUE=4, EXTRA_TILES=4, PAIRS=5;

const clean=s=>String(s).replace(/\*/g,'');
const tokens=s=>clean(s).replace(/\([^)]*\)/g,' ').replace(/[.,!?;:"“”]/g,' ').split(/\s+/).filter(Boolean);
const key=s=>tokens(s).join(' ').toLowerCase();
/* The sentence for a card, or the bare word when none has been written yet. */
const textOf=(c,sents)=>{const s=sents[c.id];return s?{it:s[0],en:s[1],full:true}:{it:`*${c.it}*`,en:c.en,full:false}};

/* A few words per lesson, so each one can come round in several exercises. */
function pick(words,cards,due,fresh){
  let nd=Math.min(due.length,due.length>BUSY?BUSY_DUE:MAX_DUE);
  const nn=Math.min(fresh.length,WORDS-nd);
  nd=Math.min(due.length,WORDS-nn);
  return [...fresh.slice(0,nn).map(c=>({c,isNew:true})),...due.slice(0,nd).map(c=>({c,isNew:false}))];
}

/* Each word gets two or three exercises, easiest first, in rounds so that its turns are spread out. */
function lesson(picked,shuffle){
  const round=f=>shuffle(picked.map(f).filter(Boolean));
  const ex=(p,type)=>({type,c:p.c,isNew:p.isNew});
  const out=[
    ...round(p=>ex(p,p.isNew?'translate':'choose')),
    ...(picked.length>1?[{type:'pairs',cards:picked.map(p=>p.c)}]:[]),
    ...round((p,k)=>ex(p,p.isNew?'choose':k%2?'hear':'gap')),
    ...round((p,k)=>p.isNew?ex(p,k%2?'hear':'speak'):null)];
  const seen=new Set();
  for(const e of out)if(e.c){e.intro=e.isNew&&!seen.has(e.c.id);seen.add(e.c.id)}
  return out;
}

const big=s=>new Set((key(s).match(/[a-zà-ú]{4,}/g))||[]);
const overlap=(a,b)=>{const B=big(b);return [...big(a)].some(w=>B.has(w))};
/* Wrong options must not share a word with the right one in either language. */
function others(c,cards,n,shuffle,ok=()=>true){
  const near=cards.filter(o=>Math.abs(o.id-c.id)<=60);
  const out=[];
  for(const o of shuffle(near)){
    if(out.length===n)break;
    if(o.id!==c.id&&ok(o)&&![c,...out].some(x=>key(x.it)===key(o.it)||key(x.en)===key(o.en)||overlap(x.en,o.en)||overlap([x.it,...(x.alt||[])].join(' '),[o.it,...(o.alt||[])].join(' '))))out.push(o);
  }
  return out;
}

/* Tiles for a sentence: its own words plus a few from other sentences. */
function tiles(c,lang,cards,sents,shuffle){
  const own=tokens(textOf(c,sents)[lang]),used=new Set(own.map(w=>w.toLowerCase())),extra=[];
  for(const o of others(c,cards,12,shuffle))for(const w of shuffle(tokens(textOf(o,sents)[lang]))){
    if(extra.length<EXTRA_TILES&&w.length>2&&!used.has(w.toLowerCase())){used.add(w.toLowerCase());extra.push(w);break}
  }
  return shuffle([...own,...extra]);
}

const marked=it=>(it.match(/\*[^*]+\*/g)||[]).map(clean).sort((a,b)=>b.length-a.length)[0];
/* Fill the gap: the sentence with its practised word blanked, and three options. Null without a real sentence. */
function gap(c,cards,sents,shuffle){
  const t=textOf(c,sents);if(!t.full)return null;
  const answer=marked(t.it),low=s=>s.toLowerCase();
  const wrong=others(c,cards,2,shuffle,o=>sents[o.id]).map(o=>low(marked(sents[o.id][0])));
  return {before:clean(t.it.slice(0,t.it.indexOf(`*${answer}*`))),after:clean(t.it.slice(t.it.indexOf(`*${answer}*`)+answer.length+2)),answer:low(answer),options:shuffle([low(answer),...wrong])};
}

/* Up to five pairs with no repeated text on either side, topped up with other words. */
function pairs(list,cards,shuffle){
  const out=[];
  const add=c=>{if(out.length<PAIRS&&!out.some(x=>x.id===c.id||key(x.it)===key(c.it)||key(x.en)===key(c.en)))out.push(c)};
  list.forEach(add);if(list.length)others(list[0],cards,PAIRS,shuffle).forEach(add);
  return out;
}

/* Share of the sentence's words that speech recognition heard, in order. */
function heardShare(want,got){
  const plain=s=>key(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,' ').split(/\s+/).filter(Boolean);
  const a=plain(want),b=plain(got);if(!a.length)return 0;
  let row=new Array(b.length+1).fill(0);
  for(const x of a){const next=[0];for(let j=0;j<b.length;j++)next.push(x===b[j]?row[j]+1:Math.max(row[j+1],next[j]));row=next}
  return row[b.length]/a.length;
}

const api={clean,tokens,key,textOf,pick,lesson,others,tiles,gap,pairs,heardShare,SPOKEN_OK:0.7};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EX=api;
})(typeof self!=='undefined'?self:this);
