'use strict';
const $=q=>document.querySelector(q);
const icons={
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 tempo:'<path d="M3 21 9 3h6l6 18ZM8 16h8M12 15l7-10"/>',
 music:'<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="18" cy="15" rx="3" ry="2.5"/>',
 play:'<path fill="currentColor" d="M7 4 20 12 7 20Z"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 loop:'<path d="m16 2 4 4-4 4M20 6H7a4 4 0 0 0-4 4v2m5 10-4-4 4-4M4 18h13a4 4 0 0 0 4-4v-2"/>',
 down:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',next:'<path d="m9 6 6 6-6 6"/>',
 check:'<path d="m4 12 5 5 11-11"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
 equal:'<path stroke-width="2.5" d="M4 10v4m4-8v12m4-15v18m4-14v10m4-8v6"/>'
};
const ico=(name,size=18)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
const stamp=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const audio=$('#sound'),modal=$('#modal'),seek=$('#seek'),player=$('.play');
const key='po-strunach-v1';
let state={done:[],id:'01'};
try{Object.assign(state,JSON.parse(localStorage.getItem(key))||{})}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
let l,mode,toastTimer,trackName,focusRound=-1;
const notify=msg=>{clearTimeout(toastTimer);$('#toast').textContent=msg;toastTimer=setTimeout(()=>$('#toast').textContent='',3800)};
const notes=s=>'<span class="notes">'+s.split(' ').map(n=>'<i>'+n+'</i>').join('')+'</span>';
function list(){
 return lessons.map(a=>'<button class="row '+(l===a?'now ':'')+(state.done.includes(a.id)?'done':'')+'" data-lesson="'+a.id+'" '+(a===l?'aria-current="page"':'')+'><span class="num">'+(state.done.includes(a.id)?ico('check'):a.id)+'</span><span class="name">'+a.title+'<small>'+a.time+' min · '+a.bpm+' BPM</small></span>'+ico(a===l?'equal':'next',20)+'</button>').join('');
}
function progress(){
 const done=lessons.filter(a=>state.done.includes(a.id)).length, count=lessons.length;
 $('#progress').innerHTML='<span class="ring" style="--value:'+100*done/count+'%"></span>Ukończono '+done+' z '+count;
 $('#progress').setAttribute('aria-label','Plan lekcji. Ukończono '+done+' z '+count);
 $('#counter').textContent=done+' / '+count;
 $('#outline').innerHTML=list();
 const ok=state.done.includes(l.id);
 $('#done').innerHTML=ico('check')+(ok?'Ukończono':'Oznacz jako ukończoną');
 $('#done').setAttribute('aria-pressed',String(ok));
}
function fretboard(){
 const max=Math.max(...Object.values(l.notes).flat()),cols=Array.from({length:max+1},(_,i)=>i);
 const names=['C','Cis','D','Dis','E','F','Fis','G','Gis','A','B','H'];
 const labels=cols.map(i=>'<span class="labels">'+i+'</span>').join('');
 return '<div class="fretbox" style="--count:'+max+'"><div class="fret"><span class="labels"></span>'+labels+'</div>'+Object.entries(l.notes).map(([name,frets],j)=>
 '<div class="fret" style="--gauge:'+(1+j*.5)+'px"><span class="string">'+name+'</span>'+cols.map(i=>'<span class="cell '+(!i?'zero':'')+'">'+(frets.includes(i)?'<b class="pin">'+names[({e:4,H:11,G:7,D:2,A:9,E:4}[name]+i)%12]+'</b>':'')+'</span>').join('')+'</div>').join('')+
 '<div class="try"><span class="label">Zagraj</span>'+notes(l.walk)+'</div></div>';
}
const step=(n,title)=>'<div class="step"><span class="num">'+n+'</span><h2>'+title+'</h2></div>';
function render(id){
 l=lessons.find(a=>a.id===id)||lessons[0];state.id=l.id;save();
 const next=lessons[lessons.indexOf(l)+1];
 document.title=l.title+' — Po strunach';
 $('#heading').innerHTML='<div class="eyebrow">Lekcja '+l.id+'</div><h1 class="'+(l.title.length>15?'long':'')+'">'+l.title+'</h1><p>'+l.intro+'</p><div class="meta"><span>'+ico('clock')+l.time+' min</span><span>'+ico('tempo')+l.bpm+' BPM</span><span>'+ico('music')+l.key+'</span></div>';
 $('#details').innerHTML='<section>'+step(1,l.topic)+'<p>'+l.hint+'</p>'+fretboard()+'<p>'+l.drill+'</p></section>'+
 '<section>'+step(2,'Pytanie i odpowiedź')+'<p>Po czterech uderzeniach posłuchaj gitary. Dwa kliknięcia zapowiadają Twoją kolej. Masz 6 sekund na odpowiedź.</p><p>'+l.task+'</p><p class="sub">Wybierz wiersz, żeby zacząć od wybranej frazy.</p>'+
 l.calls.map((phrase,i)=>'<button class="round" data-round="'+i+'"><span class="tick">'+ico('play',14)+stamp(3+i*12)+'</span>'+notes(phrase)+'<span class="answer">Ty od '+stamp(9+i*12)+'</span></button>').join('')+
 '</section><section>'+step(3,'Zagraj po swojemu')+'<p>'+l.jam+'</p><div class="go"><span class="notes">'+l.chords.map(c=>'<span class="chord">'+c+'</span>').join('')+'</span><button class="textlink" data-act="solo">'+ico('play',14)+'Graj od '+stamp(l.solo)+'</button></div><div class="goal"><b>Cel lekcji</b><br>'+l.goal+'</div></section>'+
 '<div class="actions"><button id="done" class="secondary" data-act="done"></button>'+(next?'<button class="primary" data-lesson="'+next.id+'">Następna lekcja '+ico('arrow')+'</button>':'<button class="primary" data-act="library">Wszystkie podkłady '+ico('music')+'</button>')+'</div>';
 progress();audio.loop=false;$('#loop').setAttribute('aria-pressed','false');loadTrack('lekcja',0,false);
}
const audioURL=name=>window.files?.[name]||'audio/'+name+'.mp3';
function draw(){
 const bars=$('#bars'), w=Math.max(100,bars.clientWidth),n=Math.floor(w/4),data=waves[trackName]||[];
 const sticks=Array.from({length:n},(_,i)=>{
 const h=(data[Math.floor(i*data.length/n)]||35)*.39;
 return '<rect width="2.5" rx="1.25" x="'+(i*4+.7)+'" y="'+(22-h/2)+'" height="'+h+'"/>';
 }).join('');
 bars.setAttribute('viewBox','0 0 '+n*4+' 44');
 bars.innerHTML='<defs><clipPath id="progressClip"><rect id="fill" width="0" height="44"/></clipPath><g id="stems">'+sticks+'</g></defs><use href="#stems" fill="#92948b"/><use href="#stems" fill="#ffbf3e" clip-path="url(#progressClip)"/>';
 sync();
}
function loadTrack(m,pos,autoplay){
 mode=m;trackName=l.id+'-'+m;
 audio.pause();audio.src=audioURL(trackName);
 if(pos>0)audio.currentTime=pos;
 seek.max=l.duration;$('#duration').textContent=stamp(l.duration);
 $('[data-act="lesson"]').setAttribute('aria-pressed',String(mode==='lekcja'));
 $('[data-act="back"]').setAttribute('aria-pressed',String(mode==='podklad'));
 focusRound=-1;draw();if(autoplay)play();
}
function sync(){
 const t=audio.currentTime||0;
 $('#elapsed').textContent=stamp(t);
 seek.value=t;seek.setAttribute('aria-valuetext',stamp(t)+' z '+stamp(l.duration));
 $('#fill').setAttribute('width',(Math.min(t/l.duration,1)*100)+'%');
 const i=mode==='lekcja'&&t>=3&&t<l.solo?Math.floor((t-3)/12):-1;
 if(focusRound!==i){document.querySelectorAll('.round').forEach((el,k)=>el.classList.toggle('active',k===i));focusRound=i}
 const cue=$('#cue');cue.hidden=audio.paused;
 if(!cue.hidden){
 const part=(t-3)%12;
 cue.textContent=t<3?'Odliczanie · '+(4-Math.floor(t/.75)):t>=l.duration-5?'Zakończenie · e0':i<0?'Twoja improwizacja':(part<6?(l.calls[i].includes('…')&&part>=3?'Zanuć zakończenie':'Słuchaj'):'Twoja kolej')+'  ·  '+l.calls[i];
 }
}
function status(){player.innerHTML=ico(audio.paused?'play':'pause',22);player.setAttribute('aria-label',audio.paused?'Odtwórz':'Pauza');sync()}
function play(){audio.play().catch(e=>{if(e.name!=='AbortError')notify('Nie udało się odtworzyć pliku. Pobierz MP3 lub otwórz stronę w przeglądarce.')})}
function jump(t,m){if(m!==mode)loadTrack(m,t,true);else{audio.currentTime=t;play()}sync()}
function popup(title,body){
 $('#dialogbody').innerHTML='<div class="liner"><h2 id="modalTitle">'+title+'</h2><button aria-label="Zamknij" data-act="close">'+ico('close',22)+'</button></div>'+body;
 modal.setAttribute('aria-labelledby','modalTitle');if(!modal.open)modal.showModal();
}
const downloadLink=(name,label)=>'<a class="secondary" href="'+audioURL(name)+'" download="'+name+'.mp3">'+ico('down')+label+'</a>';
function library(){
 popup('Podkłady','<p class="sub">Wybierz tytuł, aby zagrać bez gitary prowadzącej. Strzałka pobiera MP3.</p>'+lessons.map(a=>'<div class="libraryrow"><button data-backing="'+a.id+'">'+ico('play',15)+a.id+' · '+a.title+'</button><span class="mono">'+stamp(a.duration)+'</span><a download="'+a.id+'-podklad.mp3" aria-label="Pobierz podkład '+a.id+'" href="'+audioURL(a.id+'-podklad')+'">'+ico('down')+'</a></div>').join(''));
}
function how(){
 popup('Jak ćwiczyć?','<div class="card"><h3>1. Nastrój gitarę</h3><p>Standardowy strój od najgrubszej struny to E, A, D, G, H, e. Na tunerze H zobaczysz jako B. Zacznij od czystego brzmienia albo lekkiego przesteru.</p><h3>2. Odczytaj progi</h3><p>e0 oznacza pustą najcieńszą strunę. H3 to druga struna na 3. progu. G2 to trzecia struna na 2. progu. Żółte kółka na diagramie pokazują nazwy dźwięków.</p><p>e3/5 to przesunięcie palca z progu 3. na 5. po jednym uderzeniu. Przy e2b3 podciągnij strunę na progu 2. do wysokości dźwięku z 3. progu.</p><h3>3. Słuchaj i odpowiadaj</h3><p>Po dwóch kliknięciach masz dwa takty na odpowiedź. Jeśli zgubisz rytm, poczekaj na następny przykład. W trybie „Sam podkład” grasz przez cały utwór. Przycisk ze strzałkami powtarza całe nagranie.</p><h3>4. Zaznacz postęp</h3><p>Na końcu lekcji możesz oznaczyć ją jako ukończoną. Postęp zostaje w tej przeglądarce, o ile zezwala na zapis lokalny.</p></div>');
}
function gotoLesson(id,back=false){
 if(modal.open)modal.close();
 if(id!==l.id)render(id);
 if(location.hash!=='#'+id){try{history.pushState(null,'','#'+id)}catch{location.hash=id}}
 if(back)jump(0,'podklad');
 window.scrollTo(0,0);
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button');if(!el)return;
 const d=el.dataset;
 if(d.lesson)return gotoLesson(d.lesson);
 if(d.backing)return gotoLesson(d.backing,true);
 if(d.round!==undefined)return jump(3+12*Number(d.round),'lekcja');
 switch(d.act){
 case 'play':audio.paused?play():audio.pause();break;
 case 'loop':audio.loop=!audio.loop;el.setAttribute('aria-pressed',String(audio.loop));notify(audio.loop?'Powtarzanie włączone':'Powtarzanie wyłączone');break;
 case 'back':case 'lesson':{const m=d.act==='lesson'?'lekcja':'podklad';if(m!==mode)loadTrack(m,audio.currentTime,!audio.paused);break}
 case 'solo':jump(l.solo,'podklad');break;
 case 'download':popup('Pobierz nagrania','<p class="sub">Lekcja '+l.id+' · '+l.title+'</p><div class="downloads">'+downloadLink(l.id+'-lekcja','MP3 z przykładem')+downloadLink(l.id+'-podklad','MP3 bez przykładu')+'<a class="primary" href="'+(window.files?.[l.id+'-zip']||'audio/'+l.id+'.zip')+'" download="Po-strunach-'+l.id+'.zip">'+ico('down')+'ZIP · oba nagrania</a></div>');break;
 case 'done':state.done=state.done.includes(l.id)?state.done.filter(id=>id!==l.id):[...state.done,l.id];save();progress();break;
 case 'list':popup('Plan lekcji','<div class="lessonlist">'+list()+'</div>');break;
 case 'library':library();break;
 case 'help':how();break;
 case 'top':window.scrollTo(0,0);break;
 case 'close':modal.close();break;
 }
});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
$('#loop').innerHTML=ico('loop',20);
$('.download').innerHTML=ico('down')+'<span><span class="verb">Pobierz </span>MP3 / ZIP</span>';
$('#helpicon').innerHTML=ico('info',21);
$('.deck').insertAdjacentHTML('afterend','<div class="currentcue" id="cue" hidden></div>');
audio.addEventListener('timeupdate',sync);
['play','pause','ended','loadedmetadata'].forEach(event=>audio.addEventListener(event,status));
seek.oninput=()=>{audio.currentTime=Number(seek.value);sync()};
window.addEventListener('hashchange',()=>{const id=location.hash.slice(1)||'01';if(id!==l.id)render(id);scrollTo(0,0)});
window.addEventListener('resize',draw);
render(location.hash.slice(1)||state.id);status();
