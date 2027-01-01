/* Chooses new words to suit the learner. No page or storage access, so it can be tested with Node. */
(function(root){
const B1=3, B1_BAND=200, START={l:1.5,n:0}, SETTLING=15; // start in the middle of A2; move faster for the first answers
/* Which step above or below the current level each new word comes from. "b1" is always a B1 word. */
const BLEND=[0,'b1',0,-1,1,0,0,1];

/* Put the cards into bands: 0 A1, 1 A2, 2 A2+, then B1 in steps from common to rare. */
function bands(cards,easier){
  const e=new Set(easier),out=[];
  for(const c of cards){const b=c.lv??(e.has(c.id)?2:B1+Math.floor(c.id/B1_BAND));(out[b]??=[]).push(c)}
  return Array.from(out,x=>x||[]);
}
const bandOf=(bs,c)=>bs.findIndex(b=>b.includes(c));
const name=(l,bs)=>{const b=Math.floor(l);return b<=0?'A1':b===1?'A2':b===2?'A2+':`B1, step ${b-B1+1} of ${bs.length-B1}`};

/* Up to n unseen words, blended around the level. A band that has run out gives way to the nearest one. */
function candidates(bs,words,l,n,shuffle){
  const cur=Math.floor(l),left=bs.map((b,i)=>{const f=b.filter(c=>!words[c.id]);return shuffle(i<B1?f:f.slice(0,40))}),out=[];
  for(let k=0;out.length<n&&left.some(b=>b.length);k++){
    const step=BLEND[k%BLEND.length],want=step==='b1'?Math.max(B1,cur):Math.max(0,Math.min(bs.length-1,cur+step));
    const from=left.map((b,i)=>i).filter(i=>left[i].length).sort((a,b)=>Math.abs(a-want)-Math.abs(b-want)||b-a)[0];
    out.push(left[from].shift());
  }
  return out;
}

/* One first answer on a new word. Surprising answers are not held against the learner when the word was a stretch. */
function update(lv,band,ok,top){
  const cur=Math.floor(lv.l),fast=lv.n<SETTLING?2:1;
  let d;
  if(ok)d=band>=cur?0.12:0.04;else d=band>cur?-0.03:-0.18;
  return {l:Math.max(0,Math.min(top+0.99,lv.l+d*fast)),n:lv.n+1};
}
const nudge=(lv,d,top)=>({l:Math.max(0,Math.min(top+0.99,lv.l+d)),n:lv.n});

const api={B1,START,bands,bandOf,name,candidates,update,nudge};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LV=api;
})(typeof self!=='undefined'?self:this);
