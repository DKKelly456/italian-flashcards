const test=require('node:test'),A=require('node:assert/strict');
const E=require('../exercises.js'),S=require('../srs.js');
const {CARDS:B1,BASICS,SENTENCES:SENT}=require('./content.js'),CARDS=BASICS.concat(B1),byId=new Map(CARDS.map(c=>[c.id,c]));
const same=a=>[...a];
test('every sentence belongs to a card and has a marked word',()=>{
  for(const [id,[it,en]] of Object.entries(SENT)){A.ok(byId.has(+id),id);A.ok(E.gap(byId.get(+id),CARDS,SENT,same),id);A.ok(en)}
});
test('tiles can always build the answer, and extras never repeat its words',()=>{
  for(const c of CARDS)for(const l of ['it','en']){
    const own=E.tokens(E.textOf(c,SENT)[l]),t=E.tiles(c,l,CARDS,SENT,S.shuffle),rest=[...t];
    for(const w of own){const i=rest.indexOf(w);A.ok(i>=0,`${c.id} ${w}`);rest.splice(i,1)}
    A.equal(rest.length,4,c.id+l);for(const w of rest)A.ok(!own.some(o=>o.toLowerCase()===w.toLowerCase()));
  }
});
test('every card has two wrong options; gap has one right answer and rebuilds the sentence',()=>{
  for(const c of CARDS)A.equal(E.others(c,CARDS,2,S.shuffle).length,2,c.en);
  for(const id of Object.keys(SENT)){const g=E.gap(byId.get(+id),CARDS,SENT,S.shuffle);
    A.equal(new Set(g.options).size,3,id);A.equal((g.before+g.answer+g.after).toLowerCase(),E.clean(SENT[id][0]).toLowerCase())}
  A.equal(E.gap(byId.get(1987),CARDS,SENT,same),null);
});
test('a lesson recycles six words through different exercises',()=>{
  const p=E.pick(CARDS.slice(0,10),CARDS.slice(10,30));
  A.deepEqual(p.map(x=>x.isNew),[true,true,true,false,false,false]);
  const l=E.lesson(p,same),by={};l.forEach(e=>{if(e.c)(by[e.c.id]??=[]).push(e.type)});
  A.equal(l.length,16);A.ok(Object.entries(by).every(([id,t])=>new Set(t).size===t.length&&t.length===(p.find(x=>x.c.id==id).isNew?3:2)));
  A.equal(l.filter(e=>e.intro).length,3);
  A.equal(E.pick([],CARDS).length,6);A.equal(E.pick(CARDS.slice(0,50),[]).length,6);A.equal(E.pick([],[]).length,0);
});
test('pairs never show the same text twice',()=>{
  const p=E.pairs([byId.get(49),byId.get(50)],CARDS,S.shuffle);
  A.equal(p.length,5);A.equal(new Set(p.map(c=>E.key(c.it))).size,5);A.equal(new Set(p.map(c=>E.key(c.en))).size,5);
});
test('spoken sentences allow small slips only',()=>{
  const s="*Non vedo l'ora* di partire.";
  A.equal(E.heardShare(s,'non vedo l’ora di partire'),1);A.ok(E.heardShare(s,'non vedo ora di partire')>=E.SPOKEN_OK);
  A.ok(E.heardShare(s,'vorrei partire')<E.SPOKEN_OK);A.equal(E.heardShare(s,''),0);
});
test('words already known get only the harder exercises',()=>{
  const l=E.lesson([{c:CARDS[0],isNew:false,known:true},{c:CARDS[1],isNew:false}],same);
  A.deepEqual(l.filter(e=>e.c===CARDS[0]).map(e=>e.type),['hear','speak']);
});
