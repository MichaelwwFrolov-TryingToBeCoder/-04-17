const a=require('node:assert/strict'),fs=require('fs');
const {channels,lock,next,clamp,mark,restore,prompts}=require('../src/model');
const ok=[];function check(name,value){a.ok(value,name);ok.push(name)}
check('lower bound',clamp(846)===880);check('upper bound',clamp(1111)===1080);
check('invalid dial value',clamp('abc')===880);check('no station',!lock(900));
check('bad JSON',!restore('{').length);check('bad schema',!restore('42').length);
check('allowlist + unique',restore('["room","room","other"]').join()==='room');
check('first station',next(880,[]).id==='pier');check('wrap',next(1080,[]).id==='pier');
check('skip found',next(914,['rail']).id==='room');
for(const c of channels){
 check('lock '+c.id,lock(c.f)===c);check('tolerance '+c.id,lock(c.f+2)===c&&lock(c.f-2)===c);
 check('outside '+c.id,!lock(c.f+3)&&!lock(c.f-3));
 check('wrong '+c.id,!mark([],c,(c.ok+1)%3).length);
 check('success '+c.id,mark([],c,c.ok)[0]===c.id);
 check('unique '+c.id,mark([c.id],c,c.ok).length===1);
}
check('context inherited',prompts('Сад','Сова','ночь').split('Сова').length===4);
check('empty fields',prompts('','','утро').includes('Причал'));
for(const x of ['draft','pier','room','rail']){
 let b=fs.readFileSync('media/'+x+'.wav');check(x+' audio format and duration',b.toString('ascii',0,4)==='RIFF'&&b.readUInt32LE(24)===24000&&b.readUInt32LE(40)===576000&&b.length===576044);
}
check('offline build',!/<(?:script|link|img)[^>]+(?:src|href)=/i.test(fs.readFileSync('dist/Efir.html','utf8')));
fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/unit.json',JSON.stringify(ok,null,2));console.log('PASS',ok.length);
