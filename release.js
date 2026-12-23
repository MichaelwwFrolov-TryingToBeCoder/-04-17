const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const mode=process.argv[2]||'publish',target='release/Efir.html',prev='release/previous.html';
const sum=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const check=f=>{assert.equal(sum(f),fs.readFileSync(f+'.sha256','utf8'));console.log('OK',f,sum(f))};
const save=(from,to)=>{fs.copyFileSync(from,to+'.new');assert.equal(sum(from),sum(to+'.new'));fs.renameSync(to+'.new',to);fs.writeFileSync(to+'.sha256',sum(to))};
fs.mkdirSync('release',{recursive:true});
if(mode==='publish'){
 assert.equal(sum('dist/Efir.html'),fs.readFileSync('evidence/verified.txt','utf8'),'Run check.js first');
 if(fs.existsSync(target)){check(target);save(target,prev)}
 save('dist/Efir.html',target)
}else if(mode==='restore'){check(prev);save(prev,target)}else if(mode!=='health'){throw Error('Use publish, restore or health')}
check(target);fs.appendFileSync('release/history.log',new Date().toISOString()+' '+mode+' '+sum(target)+'\n');
