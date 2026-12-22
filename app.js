{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const mix=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const EX=[['قِطَّة','cat'],['كَلْب','dog'],['أَسَد','lion'],['جَمَل','camel'],['سَمَكَة','fish']];
/* saved in this browser */
let D={games:[],plan:null,draft:null};try{D={...D,...JSON.parse(localStorage.getItem('wow1')||'{}')}}catch{}
const save=()=>{try{localStorage.setItem('wow1',JSON.stringify(D))}catch{}};
const copy=async(b,t)=>{const o=b.dataset.o||(b.dataset.o=b.textContent);try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{b.textContent='Select the text to copy'}setTimeout(()=>b.textContent=o,1600)};
const clean=p=>{const a=new Set,b=new Set;return(Array.isArray(p)?p:[]).filter(Array.isArray).map(x=>[0,1].map(i=>String(x[i]??'').trim().slice(0,40))).filter(x=>x[0]&&x[1]&&!a.has(x[0])&&!b.has(x[1])&&a.add(x[0])&&b.add(x[1])).slice(0,30)};
const pack=d=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([d.t,d.pairs])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unpack=s=>{try{const [t,p]=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));const pairs=clean(p);return pairs.length>3?{t:String(t).slice(0,40),pairs}:null}catch{return null}};
const link=d=>location.href.split('#')[0]+'#play-'+pack(d);

/* games */
const SKY='<svg viewBox="0 0 700 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="610" cy="120" r="46" fill="#ffe27a"/><path d="M40 170q8-34 42-26 18-30 48-8 34-4 34 34zM430 90q6-24 30-19 16-22 38-4 26-2 26 23z" fill="#fff" opacity=".75"/><path d="M0 330q160-90 330-20t370-40v150H0z" fill="#8fd0a0"/><path d="M0 370q190-70 380-10t320-30v90H0z" fill="#4fa876"/></svg>';
function mount(el,deck,kind='Balloons'){
 clearTimeout(el.tm);const kinds=deck.pairs?['Balloons','Memory','Wheel']:['Balloons'];let teams=1,turn=0,sc=[0,0];
 const qs=mix(deck.quiz||deck.pairs.map(p=>['Find “'+p[1]+'”',p[0],mix(deck.pairs.filter(x=>x!==p)).slice(0,3).map(x=>x[0]),p[0]+' = '+p[1]]));
 el.innerHTML=`<div class="tabs">${kinds.map(k=>`<button data-k="${k}">${k}</button>`).join('')}<button class="tm2"></button></div><div class="sky">${SKY}<div class="q"><b></b><div class="sc"></div></div><div class="play"></div><div class="say"><span role="status"></span><button class="go"></button></div></div>`;
 const q=s=>el.querySelector(s),ask=q('.q b'),say=q('.say span'),nx=q('.say button'),pl=q('.play'),tb=q('.tm2');
 const score=()=>{q('.sc').innerHTML=(teams>1?[0,1]:[0]).map(i=>`<span class="${teams>1&&i===turn?'on':''}">${teams>1?'Team '+(i+1)+': ':'Points: '}${sc[i]}</span>`).join('');tb.textContent=teams>1?'One team':'Two teams'};
 const swap=()=>{if(teams>1)turn=1-turn;score()},win=()=>{sc[turn]++;score()};
 let n=0;
 const run={
 Balloons(){const [t,r,w,f]=qs[n%qs.length];let done=false;ask.textContent=t;say.textContent='Tap a balloon.';nx.textContent='Skip';
  const o=mix([r,...w]),m=Math.max(...o.map(x=>x.length));pl.innerHTML=`<div class="bal ${m<2?'big':m>10?'long':''}">${o.map(x=>`<button>${esc(x)}</button>`).join('')}</div>`;
  pl.onclick=e=>{const b=e.target.closest('button');if(!b||done||b.disabled)return;if(b.textContent===r){done=true;b.className='ok';win();say.textContent='Correct! '+f;nx.textContent='Next'}else{b.className='no';b.disabled=true;say.textContent='Not that one. Try again.'}};
  nx.onclick=()=>{n++;swap();run.Balloons()}},
 Memory(){const ps=mix(deck.pairs).slice(0,6),cs=mix(ps.flatMap((p,i)=>p.map(x=>[i,x])));let up=[],left=ps.length,lock=false;ask.textContent='Match the word and its meaning';say.textContent='Turn over two cards.';nx.textContent='New game';
  pl.innerHTML=`<div class="mem">${cs.map((c,i)=>`<button data-i="${i}" aria-label="Card ${i+1}">?</button>`).join('')}</div>`;
  pl.onclick=e=>{const b=e.target.closest('button');if(!b||lock||b.className)return;const c=cs[b.dataset.i];b.className='up';b.textContent=c[1];b.setAttribute('aria-label',c[1]);up.push([b,c]);if(up.length<2)return;const [x,y]=up;up=[];
   if(x[1][0]===y[1][0]){x[0].className=y[0].className='hit';win();left--;say.textContent=left?'A match! Go again.':'All matched. Well done!'}
   else{lock=true;say.textContent='Not a match. Remember them.';el.tm=setTimeout(()=>{for(const [k] of[x,y]){k.className='';k.textContent='?';k.setAttribute('aria-label','Card '+(+k.dataset.i+1))}lock=false;swap()},1300)}};
  nx.onclick=()=>{sc=[0,0];turn=0;score();run.Memory()}},
 Wheel(){const ps=mix(deck.pairs).slice(0,8),a=360/ps.length,cl=['#cf2f2a','#1f56b0','#0b6f86','#8a4b1d'];let rot=0,busy=false;ask.textContent='Spin, read the word, say what it means';say.textContent='Ready?';nx.textContent='Spin';
  pl.innerHTML=`<div class="wh"><i style="background:conic-gradient(from ${90-a/2}deg,${ps.map((p,i)=>`${i===ps.length-1&&i%4===0?'#2f7d4f':cl[i%4]} ${i*a}deg ${(i+1)*a}deg`).join()})">${ps.map((p,i)=>`<span style="transform:rotate(${i*a}deg)">${esc(p[0])}</span>`).join('')}</i></div>`;pl.onclick=null;let shown=null;
  nx.onclick=()=>{if(busy)return;if(shown){say.textContent=shown[0]+' = '+shown[1];shown=null;nx.textContent='Spin again';return}busy=true;const i=Math.floor(Math.random()*ps.length);rot=Math.ceil(rot/360)*360+1440-i*a;pl.querySelector('i').style.transform=`rotate(${rot}deg)`;say.textContent='Spinning…';el.tm=setTimeout(()=>{busy=false;shown=ps[i];say.textContent=ps[i][0]+' … what does it mean?';nx.textContent='Show answer'},matchMedia('(prefers-reduced-motion:reduce)').matches?50:3050)}}
 };
 const go=k=>{clearTimeout(el.tm);el.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));q('.sc').hidden=tb.hidden=k==='Wheel';sc=[0,0];turn=0;score();run[k]()};
 q('.tabs').onclick=e=>{const b=e.target.closest('button');if(b?.dataset.k)go(b.dataset.k);else if(b){teams=3-teams;sc=[0,0];turn=0;score()}};go(kind)}

/* ready + my games */
let cur=0;const all=()=>[...D.games.map(g=>({...g,my:1})),...DECKS];
function decks(){const A=all();cur=Math.min(cur,A.length-1);$('decks').innerHTML=A.map((d,i)=>{const b=`<button class="dk" data-i="${i}" aria-pressed="${i===cur}"><b>${esc(d.t)}</b><small>${d.my?'My game':d.s}, ${(d.pairs||d.quiz).length} ${d.pairs?'words':'questions'}</small></button>`;return d.my?`<div class="mine">${b}<button data-l="${i}">Copy link</button><button data-x="${i}">Delete</button></div>`:b}).join('')}
$('decks').onclick=e=>{const b=e.target.closest('button');if(!b)return;const {i,l,x}=b.dataset;if(l)return copy(b,link(all()[l]));
 if(x){if(b.textContent!=='Sure?'){b.textContent='Sure?';return}D.games.splice(+x,1);save();cur=0}else cur=+i;decks();mount($('g1'),all()[cur]);if(i&&innerWidth<901)$('g1').scrollIntoView({block:'center'})};

/* maker */
let P=(D.draft?.p||EX).map(x=>[...x]);if(D.draft)$('mt').value=D.draft.t;
const rows=()=>$('pairs').innerHTML=P.map((p,i)=>`<div><input id="a${i}" data-i="${i}" data-s="0" dir="rtl" maxlength="40" aria-label="Arabic word ${i+1}" placeholder="عربي" value="${esc(p[0])}"><input id="e${i}" data-i="${i}" data-s="1" maxlength="40" aria-label="English meaning ${i+1}" placeholder="English" value="${esc(p[1])}"><button type="button" data-x="${i}" aria-label="Remove word ${i+1}">×</button></div>`).join('');
let mk;const draft=()=>{D.draft={t:$('mt').value,p:P};save();$('mo').hidden=true;clearTimeout(mk);mk=setTimeout(prev,500)},prev=()=>{const c=clean(P);if(c.length>3)mount($('g2'),{t:'',pairs:c})};
$('pairs').oninput=e=>{const d=e.target.dataset;P[d.i][d.s]=e.target.value;draft()};$('mt').oninput=draft;
$('pairs').onclick=e=>{const x=e.target.dataset.x;if(x){P.splice(+x,1);rows();draft()}};
$('add').onclick=()=>{if(P.length<30){P.push(['','']);rows();$('a'+(P.length-1)).focus()}else $('me').textContent='A game can have up to 30 words.'};
$('mf').onsubmit=e=>{e.preventDefault();const c=clean(P);if(c.length<4){$('me').textContent='Add at least four different words, each with its meaning.';return}
 const g={t:$('mt').value.trim()||'My game',pairs:c},i=D.games.findIndex(x=>x.t===g.t);if(i<0)D.games.unshift(g);else D.games[i]=g;save();cur=0;decks();sets();$('me').textContent='Saved under Games in this browser.';$('ml').value=link(g);$('mw').href='https://wa.me/?text='+encodeURIComponent('Let’s play! '+g.t+'\n'+link(g));$('mo').hidden=false};
$('mc').onclick=e=>copy(e.target,$('ml').value);

/* lesson timer */
let L=D.plan||PLAN.map(x=>[...x]),st=0,left=0,end=0,tk=0,tot=1,ac;
const lt=()=>{$('lt').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');$('lp').style.width=Math.min(100,100-left/tot*100)+'%'};
const stop=()=>{clearInterval(tk);tk=0;$('lgo').textContent='Start'};
const beep=()=>{try{[0,.25,.5].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=780;g.gain.value=.15;o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.15)})}catch{}};
function tabs(){$('ltabs').innerHTML=L.map((x,i)=>`<button data-i="${i}" aria-pressed="${i===st}">${esc(x[1]||'Stage')}, ${x[0]} min</button>`).join('');$('ls').textContent=L[st][2]||'…'}
function stage(i){stop();st=i;left=tot=L[i][0]*60;tabs();lt()}
function run(){end=Date.now()+left*1000;clearInterval(tk);$('lgo').textContent='Pause';tk=setInterval(()=>{left=Math.max(0,Math.round((end-Date.now())/1000));lt();if(!left){stop();beep();$('ls').textContent=st<L.length-1?'Time for: '+L[st+1][1]:'Lesson finished. Well done!'}},250)}
$('lgo').onclick=()=>{ac??=window.AudioContext&&new AudioContext;ac?.resume?.();if(tk)stop();else{if(!left)stage(st);run()}};
$('lnext').onclick=()=>{const r=tk;stage((st+1)%L.length);if(r)run()};$('lplus').onclick=()=>{left+=60;tot=Math.max(tot,left);lt();if(tk)run()};
$('ltabs').onclick=e=>{const b=e.target.closest('button');if(b)stage(+b.dataset.i)};
const lrows=()=>$('stages').innerHTML=L.map((x,i)=>`<div class="sg"><input id="m${i}" type="number" min="1" max="90" data-i="${i}" data-s="0" aria-label="Minutes" value="${x[0]}"><input id="n${i}" data-i="${i}" data-s="1" maxlength="30" aria-label="Stage name" value="${esc(x[1])}"><button type="button" data-x="${i}" aria-label="Remove stage">×</button><textarea id="y${i}" data-i="${i}" data-s="2" maxlength="300" aria-label="What to say" placeholder="What to say">${esc(x[2])}</textarea></div>`).join('');
$('stages').oninput=e=>{const {i,s}=e.target.dataset;L[i][s]=s==='0'?Math.min(90,Math.max(1,Math.round(+e.target.value)||1)):e.target.value;D.plan=L;save();if(+i===st&&!tk&&s==='0')stage(st);else tabs()};
$('stages').onclick=e=>{const x=e.target.dataset.x;if(x&&L.length>1){L.splice(+x,1);D.plan=L;save();lrows();stage(0)}};
$('ladd').onclick=()=>{L.push([5,'New stage','']);D.plan=L;save();lrows();tabs()};
$('lreset').onclick=e=>{if(e.target.textContent!=='Replace my plan?'){e.target.textContent='Replace my plan?';setTimeout(()=>e.target.textContent='Back to the example',3000);return}L=PLAN.map(x=>[...x]);D.plan=null;save();lrows();stage(0)};$('lf').onsubmit=e=>e.preventDefault();

/* worksheets */
const PS=()=>all().filter(d=>d.pairs);const sets=()=>{const v=$('sd').value;$('sd').innerHTML=PS().map((d,i)=>`<option value="${i}">${esc(d.t)}</option>`).join('');if(v)$('sd').value=v;if(!$('sd').value)$('sd').value=0;sheet()};
function sheet(){const k=$('sk').value,nm='<div class="nm">Name</div>';$('swl').hidden=k!=='trace';$('sdl').hidden=k!=='match';
 if(k==='trace')$('sheet').innerHTML='<h3>Trace and write</h3>'+nm+$('sw').value.split(/[,،]/).map(x=>x.trim()).filter(Boolean).slice(0,6).map(w=>`<div class="tr" lang="ar">${`<span>${esc(w)}</span>`.repeat(w.length<2?6:w.length<5?4:w.length<8?3:2)}</div>`).join('');
 else if(k==='match'){const d=PS()[$('sd').value],p=mix(d.pairs).slice(0,8),r=mix(p);$('sheet').innerHTML=`<h3>${esc(d.t)}: draw a line to the match</h3>${nm}<div class="mt">${p.map((x,i)=>`<b>${esc(r[i][1])}</b><b lang="ar" dir="rtl">${esc(x[0])}</b>`).join('')}</div>`}
 else $('sheet').innerHTML=`<h3>My Quran week</h3>${nm}<table class="hz"><tr><th>Day</th><th>New</th><th>Review</th><th>Parent</th></tr>${['Saturday','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday'].map(d=>`<tr><td>${d}</td><td></td><td></td><td></td></tr>`).join('')}</table>`}
$('sf').oninput=sheet;$('sf').onsubmit=e=>e.preventDefault();$('sp').onclick=()=>window.print();

/* parents + starters */
function par(){const n=$('pn').value.trim()||'Maryam',x=$('px').value.trim(),t=`Assalamu alaikum,\n\n${n} ${$('pw').value} today, and it was lovely to see.\n\nBefore our next class, please help with ${$('pp').value}. Five minutes is enough.${x?'\n\n'+x:''}\n\nJazakum Allahu khayran`;$('pm').textContent=t;$('pa').href='https://wa.me/?text='+encodeURIComponent(t)}
$('pf').oninput=par;$('pf').onsubmit=e=>e.preventDefault();$('pc').onclick=e=>copy(e.target,$('pm').textContent);
let c=0;const card=()=>$('card').innerHTML=`<h3>${STARTERS[c][0]}</h3><p>${STARTERS[c][1]}</p>`;$('pull').onclick=()=>{c=(c+1)%STARTERS.length;card()};

/* pages */
function route(){const h=location.hash.slice(1),d=h.startsWith('play-')?unpack(h.slice(5)):null;let v=d?'play':document.querySelector(`[data-v="${CSS.escape(h)}"]`)&&h!=='play'?h:'home';
 document.querySelectorAll('[data-v]').forEach(x=>x.hidden=x.dataset.v!==v);document.body.classList.toggle('solo',v==='play');document.querySelectorAll('#nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(d){$('pt').textContent=d.t;document.title=d.t;mount($('g3'),d)}else document.title=WOW.name;scrollTo(0,0)}
const wa=String(WOW.whatsapp||'').replace(/\D/g,'');$('join').innerHTML=wa?`<a class="btn go" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent('Assalamu alaikum, I teach with WOW Class and I would like: ')}">Message us on WhatsApp</a>`:'Contact details are coming soon.';
mount($('g0'),DECKS[0]);decks();mount($('g1'),all()[0]);rows();mount($('g2'),{t:'',pairs:clean(P).length>3?clean(P):EX});lrows();stage(0);sets();par();card();addEventListener('hashchange',route);route();
}
