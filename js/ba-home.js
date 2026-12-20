/* BlackArch home page: constellation, finder, phases, boot. Needs js/tools.js */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
var T=window.TOOLS||[];
/* data quirks: a few tools have no group or a mis-cased one */
T.forEach(function(t){t[3]=(t[3]||'misc').toLowerCase();if(t[3]==='checker')t[3]='misc'});
$('#cnt0').textContent=T.length;
var PH=[
 {n:'Reconnoiter',c:'#d9b46a',cats:['recon','scanner','fingerprint','social','sniffer','voip']},
 {n:'Exploit',c:'#ff5468',cats:['exploitation','webapp','fuzzer','code-audit','dos','database']},
 {n:'Access',c:'#ff9a5c',cats:['cracker','crypto','wireless','bluetooth','radio','nfc','spoof','wordlist','keylogger']},
 {n:'Pivot',c:'#46e0a0',cats:['windows','networking','proxy','tunnel','backdoor','automation','anti-forensic','packer']},
 {n:'Analyze',c:'#8fb8ff',cats:['forensic','binary','reversing','decompiler','disassembler','debugger','stego','firmware','malware','defensive','honeypot','ids','threat-model','ai','mobile','hardware','automobile','drone']}
];
var phOf={};PH.forEach(function(p,i){p.cats.forEach(function(c){phOf[c]=i})});

/* reveal + counters */
function count(el){var to=+el.dataset.to,suf=el.dataset.suf||'';if(reduce||to<100){el.textContent=to+suf;return}
  var t0=performance.now(),d=1600;setTimeout(function(){el.textContent=to+suf},d+250);(function f(t){var p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,4);el.textContent=Math.round(to*e)+suf;if(p<1)requestAnimationFrame(f)})(t0)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;e.target.classList.add('in');
  $$('[data-to]',e.target).concat(e.target.dataset.to?[e.target]:[]).forEach(count);io.unobserve(e.target)})},{threshold:.15});
$$('.rv').forEach(function(e){io.observe(e)});

/* tile spotlight */
$$('.tile').forEach(function(t){t.addEventListener('pointermove',function(e){var r=t.getBoundingClientRect();t.style.setProperty('--mx',(e.clientX-r.left)+'px');t.style.setProperty('--my',(e.clientY-r.top)+'px')})});

/* marquee */
var names=['nmap','sqlmap','metasploit','aircrack-ng','hashcat','burpsuite','wireshark','john','hydra','ghidra','radare2','nikto','masscan','gobuster','ffuf','bettercap','responder','impacket','crackmapexec','volatility'];
var have=names.filter(function(n){return T.some(function(t){return t[0]===n})});if(have.length<8)have=names;
var m=$('#marq');m.innerHTML=have.concat(have).map(function(n){return '<span><b>'+n+'</b></span>'}).join('');

/* terminal typing */
var script=[
 ['p','curl -O https://blackarch.org/strap.sh'],['o','<span class="c">  strap.sh  100%  ok</span>'],
 ['p','sudo ./strap.sh'],['o','<span class="g">✓</span> keyring verified'],['o','<span class="g">✓</span> blackarch repository added'],
 ['p','sudo pacman -S blackarch-webapp'],['o','<span class="y">::</span> '+(T.filter(function(t){return t[3]==='webapp'}).length||317)+' packages in group'],['o','<span class="g">✓</span> installation complete']
];
var tty=$('#tty');
function typeTerm(){tty.innerHTML='';var i=0;
 (function line(){if(i>=script.length){tty.insertAdjacentHTML('beforeend','<span class="p">$</span> <span class="caret"></span>');setTimeout(typeTerm,6000);return}
  var s=script[i++],d=document.createElement('div');tty.appendChild(d);
  if(s[0]==='o'){d.innerHTML=s[1];setTimeout(line,reduce?0:260);return}
  d.innerHTML='<span class="p">$</span> <span></span><span class="caret"></span>';var sp=d.children[1],j=0;
  (function ch(){if(j<s[1].length){sp.textContent+=s[1][j++];setTimeout(ch,reduce?0:24+Math.random()*30)}else{d.querySelector('.caret').remove();setTimeout(line,reduce?0:380)}})()
 })()}
if(reduce){script.forEach(function(s){tty.insertAdjacentHTML('beforeend',s[0]==='p'?'<div><span class="p">$</span> '+s[1]+'</div>':'<div>'+s[1]+'</div>')})}else typeTerm();

/* finder */
var cats={};T.forEach(function(t){cats[t[3]]=(cats[t[3]]||0)+1});
var cc=$('[data-cats]');if(cc)cc.dataset.to=Object.keys(cats).length;
var order=Object.keys(cats).sort(function(a,b){return cats[b]-cats[a]});
var active='',phase=-1,chips=$('#chips'),q=$('#q'),res=$('#res'),rc=$('#rc'),fcmd=$('#fcmd');
function chip(label,val,n){var b=document.createElement('button');b.className='chip';b.setAttribute('aria-pressed',val===active);b.textContent=label+(n?' '+n:'');b.onclick=function(){active=val;phase=-1;sync();render()};b.dataset.v=val;return b}
chips.appendChild(chip('all','',T.length));order.forEach(function(c){chips.appendChild(chip(c,c,cats[c]))});
var mb=document.createElement('button');mb.className='chip more';mb.textContent='show all categories';mb.onclick=function(){var o=chips.classList.toggle('open');mb.textContent=o?'show less':'show all categories'};chips.appendChild(mb);
function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function hl(s,t){var e=esc(s);if(!t)return e;var i=s.toLowerCase().indexOf(t);if(i<0)return e;return esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+t.length))+'</mark>'+esc(s.slice(i+t.length))}
function render(){var t=q.value.trim().toLowerCase(),out=[];
 for(var i=0;i<T.length;i++){var r=T[i];if(active&&r[3]!==active)continue;if(phase>=0&&phOf[r[3]]!==phase)continue;
  var s=0;if(!t)s=1;else if(r[0].toLowerCase()===t)s=4;else if(r[0].toLowerCase().indexOf(t)===0)s=3;else if(r[0].toLowerCase().indexOf(t)>0)s=2;else if(r[2].toLowerCase().indexOf(t)>=0)s=1;
  if(s)out.push([s,r])}
 var total=out.length;out.sort(function(a,b){return b[0]-a[0]});out=out.slice(0,60);
 rc.textContent=(phase>=0?PH[phase].n+' · ':'')+total.toLocaleString('en')+' result'+(total===1?'':'s');
 res.innerHTML=out.length?out.map(function(o){var r=o[1];return '<div class="fr" tabindex="0" data-n="'+esc(r[0])+'"><b>'+hl(r[0],t)+'</b><span>'+esc(r[2])+'</span><em>'+esc(r[3])+'</em></div>'}).join(''):'<div class="empty">no tool matches “'+esc(q.value)+'”</div>'}
function sync(){$$('.chip[data-v]',chips).forEach(function(c){c.setAttribute('aria-pressed',c.dataset.v===active&&phase<0)})}
function go(cat,p){active=cat||'';phase=p===undefined?-1:p;q.value='';sync();render();$('#tools').scrollIntoView()}
res.addEventListener('click',function(e){var r=e.target.closest('.fr');if(!r)return;var cmd='sudo pacman -S '+r.dataset.n;fcmd.textContent=cmd;if(navigator.clipboard)navigator.clipboard.writeText(cmd).then(function(){fcmd.textContent=cmd+'   ✓ copied'},function(){})});
res.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.classList.contains('fr'))e.target.click()});
q.addEventListener('input',render);render();
addEventListener('keydown',function(e){if(e.key==='/'&&document.activeElement!==q&&!/input|textarea/i.test(document.activeElement.tagName)){e.preventDefault();$('#tools').scrollIntoView();q.focus()}if(e.key==='Escape'){$('#lb').classList.remove('on')}});

/* tabs */
$$('.tab').forEach(function(t){t.onclick=function(){$$('.tab').forEach(function(x){x.setAttribute('aria-selected',x===t)});$$('.tp').forEach(function(p,i){p.classList.toggle('on',i==t.dataset.p)})}});
$$('.copy').forEach(function(b){b.onclick=function(){var txt=b.parentNode.innerText.replace(/^copy\n?/,'').split('\n').filter(function(l){return l[0]!=='#'}).join('\n');if(navigator.clipboard)navigator.clipboard.writeText(txt);b.textContent='copied';setTimeout(function(){b.textContent='copy'},1500)}});

/* lightbox */
var lb=$('#lb');$$('.shot').forEach(function(s){s.onclick=function(){$('img',lb).src=s.dataset.full;lb.classList.add('on')}});lb.onclick=function(){lb.classList.remove('on')};

/* phase counts + engagement section */
PH.forEach(function(p){p.count=p.cats.reduce(function(n,c){return n+(cats[c]||0)},0)});
var maxc=Math.max.apply(null,PH.map(function(p){return p.count}));
var phx=$('#phases');
phx.innerHTML=PH.map(function(p,i){
 var top=p.cats.filter(function(c){return cats[c]}).sort(function(a,b){return cats[b]-cats[a]}).slice(0,4);
 return '<button class="ph" data-i="'+i+'" style="--c:'+p.c+';--w:'+Math.round(p.count/maxc*100)+'%"><span class="go" aria-hidden="true">&#8599;</span><small>0'+(i+1)+' / '+p.n.toUpperCase()+'</small><div class="n" data-to="'+p.count+'">0</div><h3>'+p.n+'</h3><ul>'+top.map(function(c){return '<li>'+c+'<b>'+cats[c]+'</b></li>'}).join('')+'</ul><div class="bar"><u></u></div></button>'}).join('');
$$('.ph',phx).forEach(function(b){b.onclick=function(){go('',+b.dataset.i)};b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.setProperty('--mx',(e.clientX-r.left)+'px');b.style.setProperty('--my',(e.clientY-r.top)+'px')})});

/* constellation: every tool is a point, grouped by category, coloured by phase */
(function(){
 var c=$('#net'),x=c.getContext('2d'),hero=$('#hero'),tip=$('#tip'),hudsel=$('#hudsel'),dpr=Math.min(2,devicePixelRatio||1),W=0,H=0;
 var seed=11;function rnd(){seed=seed*16807%2147483647;return (seed-1)/2147483646}
 var cl=Object.keys(cats).map(function(n){return {n:n,k:cats[n],ph:phOf[n]===undefined?-1:phOf[n],x:0,y:0,r:Math.sqrt(cats[n]),m:[]}}).sort(function(a,b){return a.ph-b.ph||b.k-a.k});
 var by={};cl.forEach(function(q){by[q.n]=q});
 (function(){var n=PH.length;
  cl.forEach(function(q){var a=-Math.PI/2+q.ph*2*Math.PI/n,rr=q.ph<0?0:46;q.hx=Math.cos(a)*rr;q.hy=Math.sin(a)*rr;q.x=q.hx+(rnd()-.5)*30;q.y=q.hy+(rnd()-.5)*30});
  for(var it=0;it<320;it++)for(var i=0;i<cl.length;i++){var a=cl[i];a.x+=(a.hx-a.x)*.02;a.y+=(a.hy-a.y)*.02;
   for(var j=i+1;j<cl.length;j++){var b=cl[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,m=a.r+b.r+3;if(d<m){var f=(m-d)/2/d;a.x-=dx*f;a.y-=dy*f;b.x+=dx*f;b.y+=dy*f}}}})();
 var pts=T.map(function(t){var q=by[t[3]];return {t:t,q:q,a:rnd()*6.283,d:Math.pow(rnd(),.6),w:(rnd()-.5)*2,z:.4+rnd()*.9,x:0,y:0}});
 pts.sort(function(a,b){return a.q.ph-b.q.ph});
 pts.forEach(function(p,i){p.q.m.push(i)});
 function size(){W=hero.clientWidth;H=hero.clientHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
  var wide=W>=960,rx=wide?W*.47:0,rw=W-rx-(wide?24:0),ry=100,rh=Math.max(200,H-ry-100);
  var x1=1e9,x2=-1e9,y1=1e9,y2=-1e9;cl.forEach(function(q){x1=Math.min(x1,q.x-q.r);x2=Math.max(x2,q.x+q.r);y1=Math.min(y1,q.y-q.r);y2=Math.max(y2,q.y+q.r)});
  var sc=Math.min(rw/(x2-x1),rh/(y2-y1)),ox=rx+(rw-(x2-x1)*sc)/2-x1*sc,oy=ry+(rh-(y2-y1)*sc)/2-y1*sc;
  cl.forEach(function(q){q.sx=q.x*sc+ox;q.sy=q.y*sc+oy;q.R=q.r*sc*.98});buildNet()}
 var mx=-9999,my=-9999,hv=-1,hot=-1,lock=-1,vis=true,t0=performance.now(),lastHv=-2;var pax=0,pay=0,ppx=0,ppy=0,edges=[],packets=[],bcx=0,bcy=0,bR=0;
 function col(q){return q.ph<0?'#8d97a6':PH[q.ph].c}
  var spr={};
  function sprite(c){if(spr[c])return spr[c];var s=document.createElement('canvas');s.width=s.height=32;var g=s.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);
   r.addColorStop(0,c+'ee');r.addColorStop(.28,c+'55');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,32,32);return (spr[c]=s)}
  cl.forEach(function(q){q.spr=sprite(col(q))});
  function buildNet(){var seen={},sx=0,sy=0,sk=0;edges=[];
   cl.forEach(function(q){sx+=q.sx*q.k;sy+=q.sy*q.k;sk+=q.k});bcx=sx/sk;bcy=sy/sk;bR=0;
   cl.forEach(function(q){bR=Math.max(bR,Math.hypot(q.sx-bcx,q.sy-bcy)+q.R)});
   cl.forEach(function(a){cl.filter(function(b){return b!==a}).sort(function(m,n){return Math.hypot(m.sx-a.sx,m.sy-a.sy)-Math.hypot(n.sx-a.sx,n.sy-a.sy)}).slice(0,2).forEach(function(b){
    var k=a.n<b.n?a.n+'|'+b.n:b.n+'|'+a.n;if(!seen[k]){seen[k]=1;edges.push([a,b])}})});
   packets=[];for(var i=0;i<Math.min(24,edges.length);i++)packets.push({e:edges[(i*7)%edges.length],o:rnd(),s:.05+rnd()*.12})}
 function draw(now){
   var t=reduce?0:(now-t0)*.001,hcl=hv>=0?pts[hv].q:null,ph=lock>=0?lock:hot,best=-1,bd=324,curc='',curA=-1,TAU=6.2832;
   ppx+=(pax-ppx)*.06;ppy+=(pay-ppy)*.06;
   var ox2=-ppx*28*.9,oy2=-ppy*18*.9,beam=(t*.55)%TAU,dim=ph>=0||!!hcl;
   x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,W,H);
   /* network skeleton + data packets */
   if(!dim){x.strokeStyle='rgba(141,151,166,.11)';x.lineWidth=.7;x.beginPath();
    for(var ei=0;ei<edges.length;ei++){var e=edges[ei];x.moveTo(e[0].sx+ox2,e[0].sy+oy2);x.lineTo(e[1].sx+ox2,e[1].sy+oy2)}x.stroke();
    if(!reduce){x.globalCompositeOperation='lighter';
     for(var pi=0;pi<packets.length;pi++){var k=packets[pi],u=(k.o+t*k.s)%1,pa=k.e[0],pb=k.e[1],qx=pa.sx+(pb.sx-pa.sx)*u+ox2,qy=pa.sy+(pb.sy-pa.sy)*u+oy2;
      x.globalAlpha=.95;x.drawImage(pa.spr,qx-10,qy-10,20,20);x.globalAlpha=1;x.fillStyle='#fff';x.fillRect(qx-1,qy-1,2,2)}
     x.globalCompositeOperation='source-over'}}
   /* radar sweep */
   if(!reduce&&!dim&&x.createConicGradient){var cx=bcx+ox2,cy=bcy+oy2,g=x.createConicGradient(beam-.9,cx,cy);
    g.addColorStop(0,'rgba(255,84,104,0)');g.addColorStop(.1432,'rgba(255,84,104,.14)');g.addColorStop(.1435,'rgba(255,84,104,0)');g.addColorStop(1,'rgba(255,84,104,0)');
    x.fillStyle=g;x.beginPath();x.arc(cx,cy,bR+12,0,TAU);x.fill();
    x.strokeStyle='rgba(255,150,160,.38)';x.lineWidth=1;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(beam)*(bR+12),cy+Math.sin(beam)*(bR+12));x.stroke();
    x.strokeStyle='rgba(255,84,104,.12)';x.beginPath();x.arc(cx,cy,bR+12,0,TAU);x.stroke()}
   /* points: additive blending so dense clusters bloom */
   x.globalCompositeOperation='lighter';
   for(var i=0;i<pts.length;i++){var p=pts[i],q=p.q,a=p.a+t*.05*(p.w<0?-1:1)*(.4+Math.abs(p.w)),rr=p.d*q.R,
     px=q.sx+Math.cos(a)*rr-ppx*28*p.z,py=q.sy+Math.sin(a)*rr*.94-ppy*18*p.z;
    var dx=px-mx,dy=py-my,d2=dx*dx+dy*dy;
    if(d2<8100&&!reduce){var d=Math.sqrt(d2)||1,f=(1-d/90)*16;px+=dx/d*f;py+=dy/d*f}
    p.x=px;p.y=py;if(d2<bd){bd=d2;best=i}
    var al=.72;if(ph>=0&&q.ph!==ph)al=.07;else if(hcl&&q!==hcl)al=.13;
    var bo=0;if(!reduce&&!dim){var df=(beam-Math.atan2(py-(bcy+oy2),px-(bcx+ox2)))%TAU;if(df<0)df+=TAU;if(df<.9)bo=1-df/.9}
    var cc=col(q);if(cc!==curc){x.fillStyle=cc;curc=cc}
    var aa=Math.min(1,al+bo*.5);if(aa!==curA){x.globalAlpha=aa;curA=aa}
    var sz=1.7+bo*1.5;x.fillRect(px-sz/2,py-sz/2,sz,sz);
    if(al>.5&&(bo>.05||p.z>1.1)){var gs=14+bo*12;x.globalAlpha=Math.min(1,.15+bo*.75);x.drawImage(q.spr,px-gs/2,py-gs/2,gs,gs);curA=-1}}
   x.globalCompositeOperation='source-over';
  x.globalAlpha=1;x.font='10px ui-monospace,Menlo,monospace';x.textAlign='center';
  for(var k=0;k<cl.length;k++){var q2=cl[k],on=q2===hcl;if(!on&&(q2.k<70||(ph>=0&&q2.ph!==ph)))continue;
   x.fillStyle=on?'#fff':'rgba(141,151,166,.6)';x.fillText(q2.n.toUpperCase()+(on?'  '+q2.k:''),q2.sx+ox2,q2.sy+oy2-q2.R-9)}
  if(hv>=0){var h=pts[hv],m=h.q.m,st=Math.max(1,Math.floor(m.length/16));
   x.strokeStyle=col(h.q);x.globalAlpha=.4;x.lineWidth=.7;x.beginPath();
   for(var z=0;z<m.length;z+=st){var o=pts[m[z]];x.moveTo(h.x,h.y);x.lineTo(o.x,o.y)}x.stroke();
   x.globalAlpha=.25;x.beginPath();x.arc(h.q.sx+ox2,h.q.sy+oy2,h.q.R+4,0,6.2832);x.stroke();
   x.globalAlpha=1;x.fillStyle='#fff';x.beginPath();x.arc(h.x,h.y,3.2,0,6.2832);x.fill();
   x.strokeStyle=col(h.q);x.lineWidth=1;x.beginPath();x.arc(h.x,h.y,8,0,6.2832);x.stroke()}
  var nh=(mx>-9000&&best>=0)?best:-1;
  if(nh!==hv){hv=nh;hero.classList.toggle('hot',hv>=0);tip.classList.toggle('on',hv>=0);
   if(hv>=0){var tt=pts[hv].t;tip.innerHTML='<b>'+esc(tt[0])+'</b><em>'+esc(tt[1])+'</em><small>'+esc(tt[3])+' &middot; '+esc(tt[2].slice(0,120))+'</small>';hudsel.textContent='▸ '+tt[0]+'  /  '+tt[3]}
   else hudsel.textContent=T.length+' nodes · '+cl.length+' clusters'}}
 function frame(now){requestAnimationFrame(frame);if(vis)draw(now)}
 size();hudsel.textContent=T.length+' nodes · '+cl.length+' clusters';
 addEventListener('resize',function(){size();if(reduce)draw(0)});
 new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(hero);
 hero.addEventListener('pointermove',function(e){var r0=hero.getBoundingClientRect();pax=(e.clientX-r0.left)/W-.5;pay=(e.clientY-r0.top)/H-.5;if(e.target.closest('.hl,.legend')||W<960){mx=my=-9999;return}var r=hero.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;tip.style.left=e.clientX+'px';tip.style.top=e.clientY+'px';if(reduce)draw(0)});
 hero.addEventListener('pointerleave',function(){mx=my=-9999;pax=pay=0;if(reduce)draw(0)});
 hero.addEventListener('click',function(e){if(hv>=0&&!e.target.closest('.hl,.legend,a,button'))go(pts[hv].q.n)});
 var lg=$('#legend');
 PH.forEach(function(p,i){var b=document.createElement('button');b.className='lg';b.style.setProperty('--c',p.c);b.setAttribute('aria-pressed','false');b.innerHTML='<i></i>'+p.n+' <small>'+p.count+'</small>';
  function on(){hot=i;if(reduce)draw(0)}function off(){hot=-1;if(reduce)draw(0)}
  b.onmouseenter=on;b.onmouseleave=off;b.onfocus=on;b.onblur=off;
  b.onclick=function(){lock=lock===i?-1:i;$$('.lg',lg).forEach(function(z,k){z.setAttribute('aria-pressed',k===lock)});if(reduce)draw(0)};lg.appendChild(b)});
 var utc=$('#utc');function clock(){utc.textContent=new Date().toISOString().slice(11,19)}clock();setInterval(clock,1000);
 if(reduce)draw(0);else requestAnimationFrame(frame);
})();

/* category ticker */
var m2=$('#marq2');if(m2){var it=order.slice(0,26).map(function(c){return '<span><b>'+c+'</b><i>'+cats[c]+'</i></span>'});m2.innerHTML=it.concat(it).join('')}

/* boot sequence (once per session) */
(function(){var boot=$('#boot');if(!boot||document.documentElement.classList.contains('nb'))return;
 var log=$('#bootlog'),L=[
  '<span class="w">BlackArch Linux</span> · penetration testing distribution',
  '<span class="ok">[  OK  ]</span> mounting repository',
  '<span class="ok">[  OK  ]</span> verifying keyring',
  '<span class="ok">[  OK  ]</span> indexing <span class="w">'+T.length+'</span> packages',
  '<span class="ok">[  OK  ]</span> linking <span class="w">'+Object.keys(cats).length+'</span> categories',
  '<span class="ok">[  OK  ]</span> rendering node map',
  '<span class="r">▸</span> ready'],i=0,done=false;
 function end(){if(done)return;done=true;clearInterval(iv);try{sessionStorage.setItem('bab','1')}catch(e){}boot.classList.add('out');dispatchEvent(new Event('ba-start'));setTimeout(function(){boot.style.display='none'},700)}
 var iv=setInterval(function(){if(i<L.length){log.insertAdjacentHTML('beforeend',L[i++]+'\n')}else{clearInterval(iv);setTimeout(end,350)}},170);
 boot.onclick=end;addEventListener('keydown',end,{once:true});
})();

/* gallery tabs (Full ISO / Slim ISO) */
$$('.gt').forEach(function(t){t.onclick=function(){$$('.gt').forEach(function(x){x.setAttribute('aria-selected',x===t)});$$('.shots').forEach(function(g){g.hidden=g.dataset.g!==t.dataset.g})}});
})();
