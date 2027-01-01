/* Loads the page's word data for the tests. */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const js=(f,names)=>new Function(read(f)+`;return {${names}}`)();
module.exports={CARDS:JSON.parse(read('lessons.html').match(/const CARDS=(\[.*?\]);?<\/script>/s)[1]),...js('sentences.js','SENTENCES'),...js('basics.js','BASICS,EASIER'),...js('stories.js','STORIES')};
