'use strict';
const fs=require('node:fs');const read=p=>fs.readFileSync(p,'utf8');
const media={};
for(const name of ['night.jpg','dawn.jpg','scenes.jpg','pier.wav','room.wav','rail.wav','draft.wav']){
 const [k,ext]=name.split('.'),bytes=fs.readFileSync('media/'+name);
 if(bytes.length<10000)throw Error(name);
 media[k]='data:'+(ext==='jpg'?'image/jpeg':'audio/wav')+';base64,'+bytes.toString('base64');
}
let html=read('src/index.html');
for(const [k,v] of Object.entries({STYLE:read('src/style.css'),FILES:JSON.stringify(media),PROMPTS:JSON.stringify(JSON.parse(read('docs/prompts.json'))).replaceAll('<','\\u003c'),MODEL:read('src/model.js'),APP:read('src/app.js')})){
 if(!html.includes('/*'+k+'*/'))throw Error(k);
 html=html.replace('/*'+k+'*/',()=>v)
}
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/Efir.html',html);
console.log('Efir.html',Buffer.byteLength(html));
