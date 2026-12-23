// Контролируемая реконструкция трёх уровней детализации спецификации.
const {lock,mark,channels}=require('../src/model'),fs=require('fs'),assert=require('assert/strict');
const first=channels[0];
const models=[
 ['A',f=>channels.find(x=>x.f===f),(s,c,i)=>i===c.ok?s.concat(c.id):s],
 ['B',f=>channels.find(x=>Math.abs(x.f-f)<=2),(s,c,i)=>i===c.ok?s.concat(c.id):s],
 ['C',lock,mark]
];
const result=models.map(([version,find,add])=>{
 const flags=[...([911,912,913,914,915,916,917].map(f=>(find(f)===first)===(f>=912&&f<=916))),
 add([],first,0).length===0,add([],first,1).length===1,add(['pier'],first,1).length===1];
 return {version,flags,score:flags.filter(Boolean).length}
});
console.log(result.map(x=>x.score));assert.deepEqual(result.map(x=>x.score),[5,9,10]);
fs.writeFileSync('evidence/experiment.json',JSON.stringify(result,null,2));
