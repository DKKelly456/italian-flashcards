const test=require('node:test'),A=require('node:assert/strict');
const {CARDS,BASICS,STORIES}=require('./content.js'),ids=new Set(CARDS.concat(BASICS).map(c=>c.id));
test('stories are complete and their questions can be answered',()=>{
  A.equal(new Set(STORIES.map(s=>s.id)).size,STORIES.length);
  for(const s of STORIES){
    A.equal(s.words.length,5);A.ok(s.words.every(i=>ids.has(i)),s.id);A.ok(s.steps.filter(x=>x.ask).length>=4,s.id);
    for(const x of s.steps){
      if(x.ask==='next')A.equal(new Set(x.options).size,3);
      if(x.ask==='word')A.equal(x.it.split(`[${x.answer}]`).length,2);
      if(x.ask!=='true')A.ok(x.en);
      if(!x.ask)A.ok(!/[_[\]]/.test(x.it),x.it);
    }
  }
});
