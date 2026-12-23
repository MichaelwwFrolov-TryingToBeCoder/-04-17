'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const {channels,lock,next,restore,mark,clamp,prompts}=Air;
const modal=$('dialog'), page=$('article'), dial=$('#tune'), storeKey='tihaya:1', num=f=>(f/10).toFixed(1).replace('.',','), pct=f=>(f-880)/2+'%';
for(let n of ['night','scenes','dawn'])document.documentElement.style.setProperty('--'+n,'url("'+media[n]+'")');
let seen=[],players=[],vol=.75,last=.75,frame,blocked=false;
try{seen=restore(localStorage.getItem(storeKey))}catch{blocked=true}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(seen))}catch{blocked=true}sync()}
function stop(){cancelAnimationFrame(frame);players.forEach(a=>a.pause());players=[]}
function show(html,wide=false){
 stop();modal.classList.toggle('wide',wide);page.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0;$('#close').focus({preventScroll:true});
}
$('#close').onclick=()=>modal.close();modal.onclose=stop;
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
$('#ticks').innerHTML=Array.from({length:101},(_,i)=>i%10?'<b></b>':'<b class="big '+(i%20?'alt':'')+'"><span>'+(88+i/5)+'</span></b>').join('');
$('#pins').innerHTML=channels.map(c=>'<button class="pin" title="'+num(c.f)+' МГц" aria-label="Слушать '+num(c.f)+' МГц" style="left:'+pct(c.f)+'"></button>').join('');
all('.pin').forEach((el,i)=>el.onclick=()=>receive(channels[i]));
function sync(){
 const f=clamp(dial.value),c=lock(f);
 $('#dial').style.setProperty('--x',pct(f));$('#value').textContent=num(f);dial.setAttribute('aria-valuetext',num(f)+' МГц');
 $('#status').textContent=c?'Сигнал найден':'Настройка приёмника';$('#status').classList.toggle('on',!!c);
 $('#go').textContent=seen.length===3?'Открыть финал':c?'Слушать':'Найти сигнал';
 $('#count').textContent=seen.length+'/3';$('#lights').innerHTML=channels.map(c=>'<i class="led '+(seen.includes(c.id)?'lit':'')+'"></i>').join('');
 all('.pin').forEach((el,i)=>el.classList.toggle('done',seen.includes(channels[i].id)));
 $('#tip').textContent=seen.length===3?'Все записи в журнале. Сравните долину в двух эпохах.':seen.length?'Оранжевые метки — новые сигналы. Бирюзовые — раскрытые.':'Нажмите на метку шкалы или начните поиск';
}
dial.oninput=sync;dial.onchange=()=>{let c=lock(+dial.value);if(c)dial.value=c.f;sync()};
$('#go').onclick=()=>seen.length===3?ending():receive(lock(+dial.value)||next(+dial.value,seen));
dial.onkeydown=e=>{if(e.key==='Enter')$('#go').click()};
function gain(v){vol=v;if(v)last=v;$('#volume').value=v*100;$('#mute').style.opacity=v?1:.45;$('#mute').setAttribute('aria-label',v?'Выключить звук':'Включить звук');players.forEach(a=>a.volume=v)}
$('#volume').oninput=e=>gain(+e.target.value/100);$('#mute').onclick=()=>gain(vol?0:last);
function player(id){return '<div class="listen" data-id="'+id+'"><button class="play" aria-label="Воспроизвести">▶</button><canvas class="wave" width="1000" height="128" title="Перемотка"></canvas><span class="time">00 / 12</span></div>'}
function wire(auto=false){
 const boxes=all('.listen');
 boxes.forEach((box,i)=>{
  const src=media[box.dataset.id],a=new Audio(src),btn=box.querySelector('button'),c=box.querySelector('canvas'),ctx=c.getContext('2d'),t=box.querySelector('.time');
  players.push(a);a.volume=vol;
  const raw=atob(src.split(',')[1]),peaks=new Array(125).fill(0);
  for(let j=44;j<raw.length;j+=8){let v=(raw.charCodeAt(j+1)<<8)|raw.charCodeAt(j);if(v>32767)v-=65536;const k=Math.floor((j-44)*125/(raw.length-44));peaks[k]=Math.max(peaks[k],Math.abs(v))}
  const max=Math.max(1,...peaks);
  function paint(){ctx.clearRect(0,0,1000,128);peaks.forEach((v,k)=>{ctx.fillStyle=k/125<a.currentTime/12?'#ff8b54':'#8cbbc4';let h=Math.max(4,120*Math.sqrt(v/max));ctx.fillRect(8*k,64-h/2,4.7,h)});t.textContent=String(Math.floor(a.currentTime)).padStart(2,'0')+' / 12';if(!a.paused&&a===players[i])frame=requestAnimationFrame(paint)}
  a.onplay=()=>{btn.textContent='Ⅱ';btn.setAttribute('aria-label','Пауза');paint()};
  a.onpause=()=>{btn.textContent='▶';btn.setAttribute('aria-label','Воспроизвести');paint()};
  btn.onclick=()=>{if(!a.paused){a.pause();return}players.forEach(p=>p.pause());a.play().catch(e=>{if(e.name!=='AbortError')t.textContent='Ошибка звука'})};
  c.onclick=e=>{a.currentTime=12*e.offsetX/c.clientWidth;paintOnce()};
  function paintOnce(){if(a.paused)paint()}
  paint();if(auto&&i===0)btn.click();
 })
}
function receive(c){
 dial.value=c.f;sync();if(seen.includes(c.id))return found(c);
 show('<div class="pad"><div class="kicker">Сигнал '+num(c.f)+' МГц</div><h2 id="heading">Что слышно в эфире?</h2>'+player(c.id)+'<details><summary>Текстовая подсказка</summary><p>'+c.caption+'</p></details><div class="opts">'+c.choices.map(x=>'<button class="opt">'+x+'</button>').join('')+'</div><div role="status" class="hint"></div></div>');
 wire(true);all('.opt').forEach((el,i)=>el.onclick=()=>{seen=mark(seen,c,i);if(!seen.includes(c.id)){el.classList.add('wrong');$('.hint').textContent='Прислушайтесь ещё раз или откройте подсказку.';return}save();found(c)})
}
function found(c){
 const k=channels.indexOf(c),end=seen.length===3;
 show('<div class="card"><div class="scene" role="img" aria-label="'+c.place+'" style="--pos:'+50*k+'%"></div><div class="pad"><div class="kicker">Запись 0'+(k+1)+' · '+num(c.f)+' МГц</div><h2 id="heading">'+c.place+'</h2><p class="note">«'+c.note+'»</p>'+player(c.id)+'<button class="cta" id="next">'+(end?'Открыть финал':'Следующий сигнал')+'</button></div></div>');wire();
 $('#next').onclick=()=>end?ending():receive(next(c.f,seen))
}
function journal(){
 show('<div class="pad"><div class="kicker">Радиоархив · '+seen.length+' из 3</div><h2 id="heading">Журнал приёма</h2>'+channels.map((c,i)=>'<button class="row"><small>'+num(c.f)+' МГц</small><b>'+(seen.includes(c.id)?c.place:'Сигнал 0'+(i+1))+'</b><span>→</span></button>').join('')+'<p class="muted">'+(blocked?'В этом браузере записи сохраняются до закрытия страницы.':'Прогресс сохраняется в этом браузере. Нажмите на частоту, чтобы открыть запись.')+'</p>'+(seen.length===3?'<button id="end" class="cta">Открыть финал</button><br>':'')+(seen.length?'<button class="danger" id="reset">Начать заново</button>':'')+'</div>');
 all('.row').forEach((e,i)=>e.onclick=()=>receive(channels[i]));if($('#end'))$('#end').onclick=ending;
 if($('#reset'))$('#reset').onclick=()=>{if($('#reset').dataset.confirm){seen=[];dial.value=880;save();modal.close()}else{$('#reset').textContent='Стереть прогресс и начать заново?';$('#reset').dataset.confirm='1'}}
}
function ending(){
 if(seen.length!==3)return journal();
 show('<div class="compare"><div></div><i></i><span>1986</span><span>2026</span><input id="split" type="range" min="0" max="100" value="64" aria-label="Доля панорамы 1986 года"></div><div class="ending"><div class="kicker">Передвиньте границу между эпохами</div><h2 id="heading">Долина под водой</h2><p>В 1986 году перед затоплением посёлка дежурная станции записала своё последнее утро дома. На коробке с плёнкой она оставила просьбу.</p><p class="note">«Через сорок лет, ровно в 04:17, включите все три дорожки вместе. Хочу ещё раз услышать, как мама отвечает папе».</p><div class="chips"><button class="cta" id="mix">Включить эфир</button>'+channels.map((c,i)=>'<button class="chip" aria-pressed="true">'+['Вода','Поезд','Пианино'][i]+'</button>').join('')+'</div><p class="muted" id="mixinfo">Нажимайте на названия звуков, чтобы менять состав записи.</p></div>',true);
 $('#split').oninput=e=>$('.compare').style.setProperty('--split',e.target.value+'%');
 players=channels.map(c=>new Audio(media[c.id]));const levels=[1,.34,.7],mix=$('#mix');
 function adjust(){players.forEach((p,i)=>p.volume=vol*levels[i]*(all('.chip')[i].getAttribute('aria-pressed')==='true'?1:0))}
 all('.chip').forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));adjust()});adjust();
 players[0].onended=()=>{mix.textContent='Включить эфир'};
 mix.onclick=()=>{if(!players[0].paused){players.forEach(p=>p.pause());mix.textContent='Продолжить';return}
 if(players[0].ended)players.forEach(p=>p.currentTime=0);mix.textContent='Пауза';
 players.forEach(p=>p.play().catch(e=>{if(e.name!=='AbortError'&&$('#mixinfo'))$('#mixinfo').textContent='Браузер заблокировал звук. Откройте запись в журнале.'}))}
}
function lab(tab=0){
 show('<div class="pad"><div class="kicker">Промпт-инжиниринг</div><h2 id="heading">Лаборатория</h2><div class="tabs"><button>Два дубля</button><button>Своя сцена</button></div><div id="body"></div></div>');
 all('.tabs button').forEach((b,i)=>{b.classList.toggle('active',i===tab);b.onclick=()=>lab(i)});
 if(!tab){$('#body').innerHTML='<p class="labtext">Как сделать поезд узнаваемым? В первом запросе описана вся поездка, во втором на первый план вынесен гудок. Для сравнения громкость обоих дублей выровнена по RMS.</p>'+['draft','rail'].map((id,i)=>'<div class="kicker">'+(i?'Б · Гудок крупным планом':'А · Обстановка на платформе')+'</div>'+player(id)+'<details><summary>Показать исходный промпт</summary><pre>'+brief[i?'rail_b':'rail_a']+'</pre></details>').join('')+'<p class="muted">В первом дубле остались гул и дальние стуки. Во втором хорошо различимы две группы гудков. Сравниваются два конкретных результата.</p>';wire()}
 else{$('#body').innerHTML='<p class="labtext">Опишите эпизод. Один контекст свяжет три запроса. Для генерации перенесите их в соответствующие модели.</p><div class="fields"><label>Место<input id="where" type="text" maxlength="70" value="Пустая пристань"></label><label>Звук<input id="what" type="text" maxlength="70" value="Плеск воды"></label><label>Время<select id="when"><option>перед рассветом</option><option>в сумерках</option><option>в полдень</option></select></label></div><textarea aria-label="Промпты" readonly></textarea><button class="soft" id="copy">Копировать</button><span id="copymsg" role="status"></span>';
 function fill(){$('textarea').value=prompts($('#where').value,$('#what').value,$('#when').value);$('#copymsg').textContent=''}all('.fields input,.fields select').forEach(e=>e.oninput=fill);fill();
 $('#copy').onclick=async()=>{const t=$('textarea');t.select();try{await navigator.clipboard.writeText(t.value);$('#copymsg').textContent='Скопировано'}catch{$('#copymsg').textContent='Нажмите Ctrl+C'}}}
}
$('#info').onclick=()=>show('<div class="pad"><div class="kicker">Радиоархив «Тихая»</div><h2 id="heading">Эфир 04:17</h2><p>Найдите три частоты, узнайте звуки и прочитайте записи дежурной. Сигналы можно слушать в любом порядке. В финале вы сами сведёте три дорожки.</p><p>Выберите метку на шкале или нажмите «Найти сигнал». На клавиатуре используйте Tab, стрелки и Enter. Чтобы закрыть окно, нажмите Esc.</p><p class="muted">Вымышленная история. Иллюстрации и звук созданы с помощью ImageGen и Sound. В лаборатории можно сравнить дубли и составить промпты без подключения к сети.</p><h3>Фролов Михаил Юрьевич</h3><div class="muted">РЭУ им. Г. В. Плеханова · 15.27Д-ИСТ03/25б · 2026</div></div>');
$('#log').onclick=journal;$('#lab').onclick=()=>lab();sync();
