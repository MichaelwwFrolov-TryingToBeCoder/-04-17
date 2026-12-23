const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),a=require('assert/strict');
const path=pathToFileURL(process.cwd()+'/dist/Efir.html').href;
async function run(label,exe){
 const b=await chromium.launch({executablePath:exe,headless:true});
 const ok=[],errors=[];function check(name,value){a.ok(value,name);ok.push(name)}
 try{
 let p=await b.newPage({viewport:{width:1440,height:880}});p.setDefaultTimeout(4000);
 p.on('pageerror',e=>errors.push(e.message));p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('network')});
 const shot=async n=>{if(label!=='Edge')await p.screenshot({path:'evidence/'+n+'.jpg',quality:92,fullPage:true})};
 const click=s=>p.locator(s).first().click(),text=s=>p.locator(s).innerText(),esc=()=>p.keyboard.press('Escape');
 const local=async f=>p.evaluate(f);
 await p.goto(path);await p.waitForTimeout(200);await shot('start');check('clean journal',await text('#count')==='0/3');
 await click('#mute');check('mute',await p.inputValue('#volume')==='0');await click('#mute');check('restore volume',await p.inputValue('#volume')==='75');
 await p.locator('#tune').focus();await p.keyboard.press('ArrowRight');check('keyboard step',await text('#value')==='88,1');
 await click('#go');check('first signal',await text('#value')==='91,4');await p.waitForFunction(()=>players[0].currentTime>.18);
 check('playback',await local(()=>players[0].duration===12));await click('.play');check('pause',await local(()=>players[0].paused));await click('summary');await click('.opt');check('retry',await text('#count')==='0/3'&&(await text('.hint')).length>3);
 await click('.opt:nth-child(2)');check('first entry',await text('#count')==='1/3');await shot('entry');await esc();await p.reload();
 check('persist',await text('#count')==='1/3');await click('.pin');check('revisit',await text('#heading')==='Старая пристань');await click('#next');check('second signal',await text('#value')==='98,6');await click('.opt');await click('#next');await click('.opt:nth-child(3)');check('all three',await text('#count')==='3/3');await click('#next');check('ending',await text('#heading')==='Долина под водой');
 await click('#mix');await p.waitForFunction(()=>players.length===3&&players.every(p=>p.currentTime>0));
 await click('.chip');check('mix isolated',await local(()=>players[0].volume===0&&players[1].volume>0));await click('.chip');await shot('final');
 await p.locator('#split').focus();await p.keyboard.press('End');check('panorama',await p.inputValue('#split')==='100');
 await esc();await p.waitForFunction(()=>!players.length);check('audio cleanup',await local(()=>!players.length));
 await click('#lab');await shot('lab');await click('.play');await p.locator('.play').last().click();
 check('only one take',await local(()=>players.filter(p=>!p.paused).length===1));
 await click('.tabs button:nth-child(2)');await p.fill('#what','<b>проверка</b>');check('safe prompts',(await p.inputValue('textarea')).includes('<b>проверка</b>')&&!await p.locator('article b').count());await esc();
 await click('#log');await click('#reset');check('confirm reset',await text('#count')==='3/3');await click('#reset');check('cleared',await text('#count')==='0/3');
 for(let [width,height] of [[1366,768],[768,1024],[390,844],[320,640]]){
  await p.setViewportSize({width,height});if(width===390)await shot('mobile');
  check('screen '+width,await local(()=>document.documentElement.scrollWidth<=innerWidth));
  await click('.pin');await click('.opt:nth-child(2)');check('entry '+width,await local(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth+1));
  await esc();await click('#log');await click('#reset');await click('#reset');
 }
 check('offline and no page errors',!errors.length);
 fs.writeFileSync('evidence/'+label+'.json',JSON.stringify({name:label,version:b.version(),ok},null,2));console.log(label,b.version(),ok.length,'PASS')
 }finally{await b.close()}
}
(async()=>{await run(process.env.OPENCHROME?'Chrome':'Chromium',process.env.OPENCHROME);if(process.env.OPENEDGE)await run('Edge',process.env.OPENEDGE)})().catch(e=>{console.error(e);process.exitCode=1})

