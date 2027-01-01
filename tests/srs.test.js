const test=require('node:test'),A=require('node:assert/strict'),S=require('../srs.js');
const cards=Array.from({length:120},(_,id)=>({id})),now=new Date(2027,0,1,23,30).getTime(),T=S.dayOf(now),day=864e5;
test('new learner gets new words, each asked twice and well apart',()=>{
  const q=S.plan({},cards,now).map(c=>c.id);
  A.deepEqual(q,[0,1,2,3,4,5,6,0,1,2,3,4,5,6]);
});
test('due words share the lesson, and a backlog gets more room',()=>{
  const mk=n=>Object.fromEntries(cards.slice(0,n).map(c=>[c.id,{s:0,due:T,t:0}]));
  const split=n=>{const q=S.plan(mk(n),cards,now);return [q.length,q.filter(c=>c.id<n).length]};
  A.deepEqual(split(5),[15,5]);A.deepEqual(split(40),[15,9]);
  A.deepEqual(split(120),[15,15]);A.deepEqual(split(2),[14,2]);
});
test('words not due are never asked; finished list gives an empty lesson',()=>{
  A.equal(S.plan(Object.fromEntries(cards.map(c=>[c.id,{s:2,due:T+1,t:0}])),cards,now).length,0);
});
test('intervals grow 1,3,7,14,30,60 days and stop growing',()=>{
  let e,t=now;const gaps=[];
  for(let k=0;k<7;k++){e=S.grade(e,true,true,t);const g=e.due-S.dayOf(t);gaps.push(g);t+=g*day}
  A.deepEqual(gaps,[1,3,7,14,30,60,60]);
});
test('a miss returns tomorrow and a later right answer in the lesson does not undo that',()=>{
  const m=S.grade({s:4,due:T,t:0},false,true,now);
  A.deepEqual(m,{s:0,due:T+1,t:now});A.equal(S.grade(m,true,false,now),m);
});
test('practising early does not push a word further away',()=>{const e={s:2,due:T+4,t:0};A.equal(S.grade(e,true,true,now),e)});
test('missed word returns after three others, once, and stops after four tries',()=>{
  const q=S.requeue(cards.slice(1,7).concat(cards[0]),cards[0],1).map(c=>c.id);
  A.deepEqual(q,[1,2,3,0,4,5,6,0]);
  A.deepEqual(S.requeue([cards[1],cards[0],cards[2]],cards[0],1).map(c=>c.id),[1,2,0]);
  A.deepEqual(S.requeue([],cards[0],3).map(c=>c.id),[0]);A.equal(S.requeue([],cards[0],4).length,0);
});
test('saved progress from the 50-word version is carried over',()=>{
  const old={failed:{3:{id:3,t:now-5*day}},recovered:{7:now-2*day},blocks:{0:{score:49,total:50,at:now-5*day}}};
  const w=S.merge({},old,cards,50,now);
  A.equal(Object.keys(w).length,50);A.equal(w[3].due,T);A.equal(w[7].due,T+1);A.equal(w[10].due,T-2);A.equal(w[50],undefined);
  A.deepEqual(S.merge(w,old,cards,50,now),w);
  const kept={3:{s:2,due:T+7,t:now}};A.deepEqual(S.merge(kept,old,cards,50,now)[3],kept[3]);
  A.equal(S.merge(kept,{failed:{3:{t:now+1}}},cards,50,now)[3].due,T);
});
test('missed words come up before other due words',()=>{
  const w={1:{s:1,due:T-9,t:0},2:{s:1,due:T-3,t:0},3:{s:0,due:T,t:0}};
  A.deepEqual(S.dueIds(w,cards,now).map(c=>c.id),[3,1,2]);
});
test('a new word already known comes back in a week, then moves on',()=>{
  const e=S.know(now);A.equal(e.due,T+7);A.equal(S.grade(e,true,true,now+7*day).due,T+7+14);A.equal(S.grade(e,false,true,now).due,T+1);
});
test('a lesson can be given its own choice of new words',()=>{
  A.deepEqual(S.plan({},cards,now,Math.random,[cards[90],cards[5]]).map(c=>c.id),[90,5,90,5]);
});
