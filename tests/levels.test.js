const test=require('node:test'),A=require('node:assert/strict'),L=require('../levels.js'),{CARDS,BASICS,EASIER}=require('./content.js');
const bs=L.bands(BASICS.concat(CARDS),EASIER),same=a=>[...a],top=bs.length-1;
test('every card is in exactly one band',()=>{
  A.equal(bs.flat().length,CARDS.length+BASICS.length);A.equal(new Set(bs.flat().map(c=>c.id)).size,bs.flat().length);
  A.ok(bs.every(b=>b.length>50));
});
test('new words are a blend: mostly the current level, with easier, harder and B1 ones',()=>{
  A.deepEqual(L.candidates(bs,{},1,8,same).map(c=>L.bandOf(bs,c)),[1,3,1,0,2,1,1,2]);
  A.deepEqual(L.candidates(bs,{},0,4,same).map(c=>L.bandOf(bs,c)),[0,3,0,0]);
});
test('a finished band gives way to the nearest, and nothing repeats',()=>{
  const w=Object.fromEntries(bs[1].map(c=>[c.id,{}])),c=L.candidates(bs,w,1,60,same);
  A.ok(c.every(x=>!w[x.id]));A.equal(new Set(c).size,60);A.equal(L.bandOf(bs,c[0]),2);
  A.equal(L.candidates(bs,Object.fromEntries(bs.flat().map(c=>[c.id,{}])),1,5,same).length,0);
});
const play=(knows,n)=>{let lv=L.START,w={};for(let k=0;k<n;k++){const c=L.candidates(bs,w,lv.l,8,same)[k%8],b=L.bandOf(bs,c);w[c.id]={};lv=L.update(lv,b,knows(b),top)}return lv.l};
test('level climbs for someone who knows A2, and settles where they stop knowing',()=>{
  A.ok(play(b=>b<=2,40)>=2);A.ok(play(b=>b<=2,200)<4.5);A.ok(play(()=>true,60)>4);A.ok(play(()=>false,40)<1);
});
test('missing a stretch word barely matters, and the level stays in range',()=>{
  A.ok(1.5-L.update({l:1.5,n:99},3,false,top).l<0.05);
  A.equal(L.nudge({l:0.2,n:1},-0.5,top).l,0);A.ok(L.nudge({l:top+.9,n:1},1,top).l<top+1);
});
