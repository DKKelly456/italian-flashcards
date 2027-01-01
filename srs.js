/* Repetition rules for Italian lessons. No page or storage access, so it can be tested with Node. */
(function(root){
const DAYS=[1,3,7,14,30,60]; // days until a word returns, by stage
const LESSON=15, REVIEWS=5, BUSY=20, BUSY_REVIEWS=9, MAX_TRIES=4, GAP=3;

const dayOf=t=>{const d=new Date(t);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};

/* Bring in results from the 50-word version. Words already tracked here change only if that version recorded a newer miss. */
function merge(words,old,cards,blockSize,now){
  const out={...words},today=dayOf(now),failed=old.failed||{},learned=old.recovered||{},blocks=old.blocks||{};
  cards.forEach((c,i)=>{
    const f=failed[c.id],b=blocks[Math.floor(i/blockSize)],e=out[c.id];
    if(f){if(!e||(f.t||0)>e.t)out[c.id]={s:0,due:today,t:f.t||now}}
    else if(!e&&learned[c.id])out[c.id]={s:1,due:dayOf(learned[c.id])+DAYS[1],t:learned[c.id]};
    else if(!e&&b&&b.total)out[c.id]={s:1,due:dayOf(b.at||now)+DAYS[1],t:b.at||now};
  });
  return out;
}

/* Weakest words first, then the longest overdue. */
const dueIds=(words,cards,now)=>{const d=dayOf(now);return cards.filter(c=>words[c.id]&&words[c.id].due<=d).sort((a,b)=>words[a.id].s-words[b.id].s||words[a.id].due-words[b.id].due||a.id-b.id)};

function shuffle(a,rnd=Math.random){a=[...a];for(let k=a.length-1;k>0;k--){const j=Math.floor(rnd()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a}

/* About 15 questions: new words are asked twice, due words once. A big backlog gets more of the room. */
function plan(words,cards,now,rnd,fresh=cards.filter(c=>!words[c.id])){
  const due=dueIds(words,cards,now);
  let nr=Math.min(due.length,due.length>BUSY?BUSY_REVIEWS:REVIEWS);
  const nn=Math.min(fresh.length,Math.floor((LESSON-nr)/2));
  nr=Math.min(due.length,LESSON-2*nn);
  const news=fresh.slice(0,nn),revs=shuffle(due.slice(0,nr),rnd),first=[];
  for(let k=0;k<Math.max(nn,nr);k++){if(news[k])first.push(news[k]);if(revs[k])first.push(revs[k])}
  return [...first,...news];
}

/* One answer. A miss sends the word back to tomorrow; a right first answer on a new or due word moves it on. */
function grade(e,ok,first,now){
  const today=dayOf(now);
  if(!ok)return {s:0,due:today+DAYS[0],t:now};
  if(!e)return {s:0,due:today+DAYS[0],t:now};
  if(!first||e.due>today)return e;
  const s=Math.min(e.s+1,DAYS.length-1);
  return {s,due:today+DAYS[s],t:now};
}

/* A new word that was already known: skip the early steps, and check it again in a week. */
const know=now=>({s:2,due:dayOf(now)+DAYS[2],t:now});

/* Put a missed word back a few questions later. A copy waiting further on stays, for extra practice. */
function requeue(queue,card,tries){
  if(tries>=MAX_TRIES)return queue;
  const q=queue.filter((c,k)=>c.id!==card.id||k>GAP+1);
  q.splice(Math.min(GAP,q.length),0,card);
  return q;
}

const api={DAYS,LESSON,MAX_TRIES,GAP,dayOf,merge,dueIds,shuffle,plan,grade,know,requeue};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SRS=api;
})(typeof self!=='undefined'?self:this);
