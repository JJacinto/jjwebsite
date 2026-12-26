/* Self-playing miniatures inside the three case stories (src/components/cases/stories). One story per page. */
(() => {
'use strict';
const root=document.querySelector('.story');
if(!root||window.jjStories)return;
window.jjStories=true;
const id=root.dataset.story;
const $=(s,r=root)=>r.querySelector(s),$$=(s,r=root)=>[...r.querySelectorAll(s)];
/* Script-written text: English and Portuguese here, the other languages through jjT. {x} is filled in afterwards. */
const t=(en,pt,v)=>{let s=window.jjT?window.jjT(en,pt):en;for(const k in v)s=s.split('{'+k+'}').join(v[k]);return s};
/* Remember how each line was written, so a language switch can write it again. */
const lines=new Map(),redraws=[];
const say=(node,fn)=>{lines.set(node,fn);node.textContent=fn()};
const calm=()=>document.documentElement.dataset.motion==='reduce';
const wait=ms=>new Promise(r=>setTimeout(r,calm()?0:ms));
/* Build DOM without HTML strings, so typed text is never parsed as markup. */
const h=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(props)){if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v)}e.append(...kids.flat().filter(k=>k!=null&&k!==false));return e};
const NS='http://www.w3.org/2000/svg';
const s=(tag,a={},...kids)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);e.append(...kids);return e};
const icon=n=>s('svg',{class:'i','aria-hidden':'true'},s('use',{href:'#i-'+n}));
/* Re-render a list without losing the keyboard position. */
const keep=(list,fn)=>{const k=list.contains(document.activeElement)&&document.activeElement.dataset.k;fn();if(k){const n=$(`[data-k="${k}"]`,list);(n&&!n.disabled?n:$('button:not(:disabled),input,select',n?.parentElement||list))?.focus()}};

/* Update a list in place, so a row that changes state eases into it. */
const swap=(list,items)=>{items.forEach((n,i)=>{const o=list.children[i];if(!o)return list.append(n);o.className=n.className;o.replaceChildren(...n.childNodes)});while(list.children.length>items.length)list.lastElementChild.remove()};
/* Text that answers an action fades in. Fast repeats, such as dragging a slider, just update. */
const soften=el=>{let last=0,was=el.textContent;new MutationObserver(()=>{const now=performance.now(),t=el.textContent;if(t!==was&&now-last>320&&!calm())el.animate([{opacity:.15,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.22,1,.36,1)'});if(t!==was)last=now;was=t}).observe(el,{childList:true,characterData:true,subtree:true})};

/* Each scene's pieces arrive once, in reading order. */
const PIECES='.say>:not(.case-xnote),.stage,.vaults,.under>*,.endcopy>:not(.case-xnote),.bigbtns,.sliders,.rule-foot,.rule-top>:not(.say),.drift>:not(.case-xnote)';
function reveal(roots){
  if(calm())return;
  const arrive=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.replace('wait','in');arrive.unobserve(e.target)}}),{threshold:.08});
  roots.forEach(r=>{let i=0;$$(PIECES,r).forEach(p=>{if(p.parentElement.closest('.rv'))return;p.classList.add('rv');p.style.setProperty('--i',i++)});r.classList.add('wait');arrive.observe(r)})}

/* ── 1. forty vaults, by hand first and once at the end ── */
let hand,once,copiesReset,tplReset,rolesReset,engineReset,onceOn=false;
const tally=n=>say($('.tally'),()=>!n?t('Ken is in 0 of 40 vaults.','O Ken está em 0 de 40 cofres.'):n===40?t('All 40, with 40 operations and 80 approvals. When someone leaves, it is the same round again.','Os 40, com 40 operações e 80 aprovações. Quando alguém sai, é a mesma volta outra vez.'):n===1?t('Ken is in 1 of 40 vaults. 1 operation, 2 approvals so far.','O Ken está em 1 de 40 cofres. Até agora, 1 operação e 2 aprovações.'):t('Ken is in {n} of 40 vaults. {n} operations, {a} approvals so far.','O Ken está em {n} de 40 cofres. Até agora, {n} operações e {a} aprovações.',{n,a:n*2}));
const ripple=on=>{onceOn=on;say($('.once'),()=>on?t('This time: one operation, 2 approvals, and Ken is in all 40.','Desta vez: uma operação, 2 aprovações, e o Ken está nos 40.'):t('Now one policy covers all 40.','Agora uma só política abrange os 40.'));
 const cols=getComputedStyle(once[0].parentElement).gridTemplateColumns.split(' ').length;once.forEach((c,i)=>{if(!on){c.className='vault';return}const d=Math.hypot(i%cols-cols/2,Math.floor(i/cols)-1.5);setTimeout(()=>{if(onceOn)c.className='vault all'},calm()?0:d*70)})};
const vaultName=n=>t('Vault {n}','Cofre {n}',{n});
function policies(){
const vaultGrid=k=>{const g=$(`[data-grid=${k}]`);for(let i=0;i<40;i++)g.append(h('div',{class:'vault'},icon('vault'),h('em',{},'Ken'),h('u',{})));return[...g.children]};
hand=vaultGrid('hand');once=vaultGrid('once');

/* ── the copies: the odd one only shows once it is opened ── */
{const list=$('.copies .vlist'),out=$('.copies .readout'),open=new Set(),ask=n=>n===5?t('2 of 4 approvers','2 de 4 aprovadores'):t('3 of 5 approvers','3 de 5 aprovadores');
 const tell=()=>say(out,()=>{const n=open.size;return!n?t('Five vaults. From here they look the same.','Cinco cofres. Vistos daqui, são iguais.'):n===5?t('Vault 5 asks for 2 of 4. The only way to find out was to open every vault, and one client had more than 40.','O cofre 5 pede 2 de 4. Só se descobria abrindo cofre a cofre, e um cliente tinha mais de 40.'):open.has(5)?t('Vault 5 asks for 2 of 4. That leaves {n} still to check.','O cofre 5 pede 2 de 4. Faltam ver {n}.',{n:5-n}):n===1?t('1 vault open, and nothing odd so far.','1 cofre aberto, e nada de estranho até agora.'):t('{n} vaults open, and nothing odd so far.','{n} cofres abertos, e nada de estranho até agora.',{n})});
 const draw=()=>keep(list,()=>swap(list,[1,2,3,4,5].map(n=>h('li',{class:open.has(n)&&n===5?'odd':''},h('span',{class:'nm'},vaultName(n)),h('span',{class:'st'},open.has(n)?ask(n):''),h('button',{class:'mini',type:'button','data-k':'o'+n,'aria-label':(open.has(n)?t('Close','Fechar'):t('Open','Abrir'))+' '+vaultName(n),onclick:()=>{open.has(n)?open.delete(n):open.add(n);draw();tell()}},open.has(n)?t('Close','Fechar'):t('Open','Abrir'))))));
 redraws.push(draw);copiesReset=()=>{open.clear();draw();tell()};copiesReset()}

/* ── 2. template ── */
{const T={q:3,of:5,merged:false,v:[]},list=$('.tpl .vlist'),out=$('.tpl .readout'),btn=$('[data-merge]');let msg=()=>'',fresh=[];
 const reset=()=>{T.q=3;T.of=5;T.merged=false;T.v=[1,2,3,4].map(n=>({n,q:3,of:5,on:false})).concat({n:5,q:2,of:4,on:false})};reset();
 const covered=()=>T.v.filter(v=>v.on);
 const paintT=()=>keep($('.tpl'),()=>{const c=covered().length;
  say($('.pol h3'),()=>T.merged?t('Treasury policy','Política de tesouraria'):t('Vault 1 policy','Política do cofre 1'));
  say($('.pol-n'),()=>!T.merged?t('Belongs to Vault 1 only','Só do cofre 1'):c===1?t('Assigned to 1 vault','Atribuída a 1 cofre'):t('Assigned to {n} vaults','Atribuída a {n} cofres',{n:c}));
  say($('.q'),()=>t('{n} of 5 approvers','{n} de 5 aprovadores',{n:T.q}));$('[data-q="-1"]').disabled=T.q<=2;$('[data-q="1"]').disabled=T.q>=5;
  say(btn,()=>T.merged?t('Go back to separate policies','Voltar a políticas separadas'):t('Merge the matching policies','Juntar as políticas iguais'));
  swap(list,T.v.map(v=>h('li',{class:v.on?'on':''},h('span',{class:'nm'},vaultName(v.n)),h('span',{class:'st'},h('b',{class:fresh.includes(v.n)?'pop':''},t('{q} of {of}','{q} de {of}',v)),v.on?t(', from Treasury',', da tesouraria'):t(', its own',', própria')),
   T.merged&&h('button',{class:'mini',type:'button','data-k':'v'+v.n,'aria-label':(v.on?t('Detach','Separar'):t('Attach','Juntar'))+' '+vaultName(v.n),onclick:()=>{v.on=!v.on;if(v.on){v.q=T.q;v.of=5}draw(v.on?()=>t('Vault {n} now follows the Treasury policy.','O cofre {n} passa a seguir a política de tesouraria.',{n:v.n}):()=>t('Vault {n} keeps its own copy. It won’t follow the next change.','O cofre {n} fica com a sua cópia. Não vai seguir a próxima alteração.',{n:v.n}),[v.n])}},v.on?t('Detach','Separar'):t('Attach','Juntar')))));
  say(out,msg)});
 const draw=(m,changed=[])=>{msg=m;fresh=changed;paintT()};
 $$('[data-q]').forEach(b=>{b.dataset.k='q'+b.dataset.q;b.onclick=()=>{T.q+=+b.dataset.q;const set=T.merged?covered():[T.v[0]],n=set.length,q=T.q,m=T.merged;set.forEach(v=>v.q=T.q);
  draw(()=>m?(!n?t('No vault is attached, so nothing followed.','Não há cofres ligados, por isso nada mudou.'):n===1?t('One edit. 1 vault followed.','Uma edição. 1 cofre acompanhou.'):t('One edit. {n} vaults followed.','Uma edição. {n} cofres acompanharam.',{n})):q===3?t('Vault 1 matches the others again.','O cofre 1 volta a coincidir com os outros.'):t('Only Vault 1 changed. The copies have drifted.','Só o cofre 1 mudou. As cópias divergiram.'),set.map(v=>v.n))}});
 btn.dataset.k='m';btn.onclick=()=>{if(T.merged){reset();draw(()=>t('Five vaults, five policies.','Cinco cofres, cinco políticas.'));return}
  T.merged=true;const m=T.v.filter(v=>v.q===3&&v.of===5);T.q=3;m.forEach(v=>v.on=true);const four=m.length===4;
  draw(()=>four?t('Four policies became one. Vault 5 has different rules, so it was left alone.','Quatro políticas passaram a uma. O cofre 5 tem regras diferentes e ficou como estava.'):t('Three policies became one. Vault 1 had drifted and Vault 5 was always different, so both were left alone.','Três políticas passaram a uma. O cofre 1 tinha divergido e o cofre 5 sempre foi diferente, por isso ficaram como estavam.'),m.map(v=>v.n))};
 redraws.push(()=>{fresh=[];paintT()});tplReset=()=>{reset();draw(()=>t('Five vaults, five policies. Four are copies of each other.','Cinco cofres, cinco políticas. Quatro são cópias umas das outras.'))};tplReset()}

/* ── 3. roles ── */
{const R={role:'op',p:{Treasury:'both',Trading:'start'}},box=$('.perms'),out=$('.roles .readout');
 const name=k=>k==='Treasury'?t('Treasury','Tesouraria'):t('Trading','Negociação');
 const list=a=>a.length<2?name(a[0]):t('{a} and {b}','{a} e {b}',{a:name(a[0]),b:name(a[1])});
 const words=()=>{if(R.role==='ad')return t('Emma is an administrator. That puts Emma in the admin policy, able to initiate and approve.','A Emma é administradora. Isso coloca-a na política de administração, onde pode iniciar e aprovar.');
  const by=k=>Object.keys(R.p).filter(n=>R.p[n]===k),both=by('both'),st=by('start');
  if(!both.length&&!st.length)return t('Emma is an operator with no vault policy. No vault will let Emma do anything.','A Emma é operadora sem política de cofre. Nenhum cofre a deixa fazer nada.');
  const a=both.length?t('start and approve operations in {x}','iniciar e aprovar operações em {x}',{x:list(both)}):'',b=!st.length?'':both.length?t('only start them in {x}','apenas iniciá-las em {x}',{x:list(st)}):t('start operations in {x}','iniciar operações em {x}',{x:list(st)});
  const x=a&&b?t('{a}, and {b}','{a} e {b}',{a,b}):a||b;
  return t('Emma can {x}.','A Emma pode {x}.',{x})+(both.length?'':' '+t('Someone else has to approve.','Outra pessoa tem de aprovar.'))};
 const draw=()=>{const opts=[['none',t('No access','Sem acesso')],['start',t('Initiate only','Só iniciar')],['both',t('Initiate and approve','Iniciar e aprovar')]];
  keep(box,()=>box.replaceChildren(...(R.role==='ad'?[h('p',{},t('Admin policy: initiate and approve. The role decides this, so there is nothing to set.','Política de administração: iniciar e aprovar. É o papel que decide, por isso não há nada a definir.'))]:Object.keys(R.p).map(n=>h('fieldset',{class:'seg'},h('legend',{},t('{x} policy','Política de {x}',{x:name(n)})),opts.map(([v,l])=>h('label',{},h('input',{type:'radio',name:'p-'+n,value:v,'data-k':n+v,checked:R.p[n]===v,onchange:()=>{R.p[n]=v;say(out,words)}}),h('span',{},l))))))));say(out,words)};
 $$('[name=role]').forEach(r=>r.onchange=()=>{R.role=r.value;draw()});redraws.push(draw);rolesReset=()=>{R.role='op';R.p={Treasury:'both',Trading:'start'};$('[name=role][value=op]').checked=true;draw()};rolesReset()}

/* ── 4. rule engine ── */
{const ops=()=>({w:t('withdrawals','levantamentos'),s:t('staking','staking'),a:t('any vault operation','qualquer operação do cofre')}),conds=()=>({x:t('any address','qualquer endereço'),t:t('any trusted address','qualquer endereço de confiança'),n:t('an address that isn’t trusted','um endereço que não é de confiança')}),outs=()=>({'1/3':t('1 of 3 approvers must approve','aprova 1 de 3 aprovadores'),'2/3':t('2 of 3 approvers must approve','aprovam 2 de 3 aprovadores'),'3/5':t('3 of 5 approvers must approve','aprovam 3 de 5 aprovadores'),b:t('block it','bloquear')});
 const RES={check:()=>t('Checking','A verificar'),first:()=>t('First match','Primeira que corresponde'),def:()=>t('Default applies','Aplica-se a omissão'),no:()=>t('No match','Não corresponde'),skip:()=>t('Not checked','Não verificada')};
 let rules=[{op:'w',c:'t',o:'2/3'},{op:'s',c:'x',o:'1/3'}],res=[],run=0;const list=$('.rules'),out=$('.engine .readout'),form=$('.send'),fop=$('[data-s=op]'),fto=$('[data-s=to]');
 const pick=(o,v,label,cls,k,fn)=>h('select',{'aria-label':label,class:cls,'data-k':k,onchange:e=>{fn(e.target.value);clear()}},Object.entries(o).map(([a,b])=>h('option',{value:a,selected:a===v},b)));
 const clear=()=>{run++;res=[];draw();say(out,()=>rules.some(r=>r.c==='n'&&r.o==='b')?t('Now there is a rule for new addresses.','Agora há uma regra para endereços novos.'):t('The rules changed.','As regras mudaram.'))};
 const cls=r=>({check:' now',first:' hit',def:' hit',skip:' skip2'})[r]||'';
 const shown=i=>res[i]?RES[res[i]]():'';
 const draw=()=>keep(list,()=>{swap(list,[...rules.map((r,i)=>{const n={n:i+1};return h('li',{class:'rule-row'+cls(res[i])},h('p',{},h('span',{class:'cl'},t('For','Para')+' ',pick(ops(),r.op,t('Rule {n} operation','Operação da regra {n}',n),'','op'+i,v=>{r.op=v;if(v!=='w')r.c='x'})),r.op==='w'?h('span',{class:'cl'},t('if the destination is','se o destino for')+' ',pick(conds(),r.c,t('Rule {n} condition','Condição da regra {n}',n),'c','c'+i,v=>r.c=v)):null,h('span',{class:'cl'},t('then','então')+' ',pick(outs(),r.o,t('Rule {n} outcome','Resultado da regra {n}',n),'o','o'+i,v=>r.o=v))),h('span',{class:'res'},shown(i)),
   h('span',{class:'mv'},h('button',{type:'button','data-k':'u'+i,'aria-label':t('Move rule {n} up','Subir a regra {n}',n),disabled:i===0,onclick:()=>{rules.splice(i-1,0,rules.splice(i,1)[0]);clear()}},icon('up')),h('button',{type:'button','data-k':'d'+i,'aria-label':t('Move rule {n} down','Descer a regra {n}',n),disabled:i===rules.length-1,onclick:()=>{rules.splice(i+1,0,rules.splice(i,1)[0]);clear()}},icon('down')),h('button',{type:'button','data-k':'x'+i,'aria-label':t('Remove rule {n}','Remover a regra {n}',n),onclick:()=>{rules.splice(i,1);clear()}},icon('x'))))}),
   h('li',{class:'rule-row'+cls(res[rules.length])},h('p',{},t('All remaining operations: 3 of 5 approvers must approve','Todas as outras operações: aprovam 3 de 5 aprovadores')),h('span',{class:'res'},shown(rules.length))),
   h('li',{class:'addrule'},h('button',{class:'mini',type:'button','data-k':'add',disabled:rules.length>=4,onclick:()=>{rules.push({op:'w',c:'n',o:'b'});clear()}},rules.length>=4?t('Four rules is enough here','Quatro regras chegam aqui'):t('Add a rule','Acrescentar uma regra')))])});
 fop.onchange=()=>{$('.send .to').hidden=fop.value!=='w'};
 form.onsubmit=async e=>{e.preventDefault();const n=++run,op=fop.value,to=fto.value;res=[];let hit=-1;say(out,()=>t('Checking from the top.','A verificar de cima para baixo.'));
  for(let i=0;i<=rules.length;i++){const r=rules[i],def=i===rules.length;res[i]='check';draw();await wait(480);if(n!==run)return;
   if(def||((r.op==='a'||r.op===op)&&(r.op!=='w'||r.c==='x'||r.c===to))){hit=i;res[i]=def?'def':'first';for(let j=i+1;j<=rules.length;j++)res[j]='skip';break}res[i]='no'}
  draw();const last=rules.length,o=hit===last?'3/5':rules[hit].o;
  say(out,()=>{const what={w:to==='t'?t('This withdrawal','Este levantamento'):t('This withdrawal to a new address','Este levantamento para um endereço novo'),s:t('This staking operation','Esta operação de staking'),o:t('This operation','Esta operação')}[op];
   if(o==='b')return t('{what} is blocked by rule {n}.','{what} é bloqueado pela regra {n}.',{what,n:hit+1});
   const [a,b]=o.split('/'),need=t('{what} needs {a} of {b} approvers.','{what} precisa de {a} de {b} aprovadores.',{what,a,b});
   return need+' '+(hit===last?t('No rule matched, so the default answered.','Nenhuma regra correspondeu, por isso respondeu a omissão.'):hit<last?t('Rule {n} answered, and nothing below it was checked.','Respondeu a regra {n}, e nada abaixo dela foi verificado.',{n:hit+1}):t('Rule {n} answered.','Respondeu a regra {n}.',{n:hit+1}))})};
 redraws.push(draw);engineReset=()=>{run++;res=[];rules=[{op:'w',c:'t',o:'2/3'},{op:'s',c:'x',o:'1/3'}];fop.value='w';fto.value='n';fop.onchange();draw();say(out,()=>t('A withdrawal to an address nobody has used before. No rule covers it yet.','Um levantamento para um endereço que nunca ninguém usou. Ainda nenhuma regra o cobre.'))};engineReset()}
}

/* ── webinar state ── */
const W={h:219,s:90,l:52,lit:false,tmpl:'mid',font:'body',logo:'circle',thumb:true,desc:true,page:0,custom:[],rule:false,reg:true};
const web=root;
let heroG,tmplG,formG,forms;
const rgb=(H,S,L)=>{S/=100;L/=100;const f=n=>{const k=(n+H/30)%12;return Math.round(255*(L-S*Math.min(L,1-L)*Math.max(-1,Math.min(k-3,9-k,1))))};return[f(0),f(8),f(4)]};
const hsl=x=>{const[r,g,b]=[1,3,5].map(i=>parseInt(x.substr(i,2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;let H=0;if(d)H=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return[Math.round(H*60)%360,Math.round(d?100*d/(1-Math.abs(2*l-1)):0),Math.round(l*100)]};
const lum=c=>c.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const cr=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const pct=v=>Math.log(v)/Math.log(21)*100;
function paint(){
 const c=rgb(W.h,W.s,W.l),white=cr(c,[255,255,255]),flip=white<3,dk=c.map(v=>Math.round(v*.3)),css=`rgb(${c})`;
 web.style.setProperty('--w',css);web.style.setProperty('--wt',flip?`rgb(${dk})`:'#fff');web.style.setProperty('--ws',flip?'rgba(0,0,0,.1)':'transparent');web.style.setProperty('--wb',`hsl(${W.h} ${Math.min(W.s,64)}% 91%)`);web.style.setProperty('--hue',W.h);
 web.classList.toggle('lit',W.lit);
 const sc=$('.scale');sc.style.setProperty('--at',pct(white)+'%');sc.style.setProperty('--lim',pct(3)+'%');
 $('.c-raw').textContent=white.toFixed(1)+':1';$('.c-ruled').textContent=(flip?cr(c,dk):white).toFixed(1)+':1';
 const on=W.rule;$('.rule').classList.toggle('on',on);say($('.bb.ruled'),()=>on?t('Register','Registar'):t('No rule yet','Ainda sem regra'));$('.cap-ruled').hidden=!on;say($('[data-rule]'),()=>on?t('Switch the rule off','Desligar a regra'):t('Switch the rule on','Ligar a regra'));
  const ratio=white.toFixed(1);say($('.rule .readout'),()=>{const v={n:window.jjT&&window.jjT('.',',')===','?ratio.replace('.',','):ratio};return on?(flip?t('White only reaches {n}:1 here, so the rule changed the text and added an outline.','Aqui o branco só chega a {n}:1, por isso a regra mudou o texto e acrescentou um contorno.',v):t('White reaches {n}:1 here, so the rule leaves it alone.','Aqui o branco chega a {n}:1, por isso a regra não mexe.',v)):flip?t('White only reaches {n}:1 here. It needs 3:1.','Aqui o branco só chega a {n}:1. Precisa de 3:1.',v):t('White reaches {n}:1 here, so it reads well.','Aqui o branco chega a {n}:1, por isso lê-se bem.',v)});
 const H=$('[data-h]'),L=$('[data-l]');if(document.activeElement!==H)H.value=W.h;if(document.activeElement!==L)L.value=W.l;
 $$('.sw').forEach(b=>b.setAttribute('aria-pressed',W.lit&&b.dataset.c===W.hex));dots.webinar?.draw()}
let scrolled=0;addEventListener('scroll',()=>scrolled=performance.now(),{passive:true});
async function flood(hex,from){
 const go=()=>{W.hex=hex;[W.h,W.s,W.l]=hsl(hex);W.lit=true;paint()};
 if(!document.startViewTransition||calm()||!from||performance.now()-scrolled<500)return go();
 const b=from.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
 web.style.transition='none';document.documentElement.classList.add('story-vt');const vt=document.startViewTransition(go);try{await vt.ready;document.documentElement.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:700,easing:'cubic-bezier(.22,1,.36,1)',pseudoElement:'::view-transition-new(root)'})}catch{}finally{await vt.finished.catch(()=>{});web.style.transition='';document.documentElement.classList.remove('story-vt')}}
const colour={blue:()=>t('Blue','Azul'),yellow:()=>t('Yellow','Amarelo'),red:()=>t('Red','Vermelho'),mint:()=>t('Mint','Menta'),green:()=>t('Green','Verde'),violet:()=>t('Violet','Violeta'),orange:()=>t('Orange','Laranja')};
function swatches(){
[['#1463f3','blue'],['#ffd60a','yellow'],['#e23b24','red'],['#a8f0dc','mint'],['#17803d','green']].forEach(([c,n])=>$('.swatches').append(h('button',{class:'sw',type:'button','data-c':c,'data-k':n,'aria-label':colour[n](),'aria-pressed':'false',style:`--c:${c}`,onclick:e=>flood(c,e.currentTarget)})));
const own=h('span',{}),input=h('input',{type:'color',value:'#8080f0',oninput:e=>flood(e.target.value)});
$('.swatches').append(h('label',{class:'any'},own,input));
const label=()=>{$$('.sw').forEach(b=>b.setAttribute('aria-label',colour[b.dataset.k]()));own.textContent=t('Your own','A sua');input.setAttribute('aria-label',t('Pick your own colour','Escolher a sua cor'))};
label();redraws.push(label);
$('[data-rule]').onclick=()=>{W.rule=!W.rule;paint()};
$('[data-h]').oninput=e=>{W.h=+e.target.value;W.s=85;W.lit=true;W.hex='';paint()};$('[data-l]').oninput=e=>{W.l=+e.target.value;W.s=Math.max(W.s,60);W.lit=true;W.hex='';paint()}}

/* ── guest page ── */
const logoArt=k=>k==='circle'?s('svg',{viewBox:'0 0 28 28'},s('path',{d:'M14 1a13 13 0 1 0 0 26 13 13 0 0 0 0-26Zm0 7a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z','fill-rule':'evenodd'})):s('svg',{viewBox:'0 0 34 28'},s('path',{d:'M2 12h7v14H2zM13 2h7v24h-7zM24 8h7v18h-7z'}));
const cover=()=>s('svg',{viewBox:'0 0 160 70',preserveAspectRatio:'xMidYMid slice','aria-hidden':'true'},s('circle',{cx:122,cy:20,r:44,fill:'rgba(255,255,255,.2)'}),s('circle',{cx:144,cy:62,r:30,fill:'rgba(0,0,0,.14)'}),s('path',{d:'M0 70 58 26l44 44Z',fill:'rgba(255,255,255,.14)'}));
const FIX=[()=>t('Email address','Endereço de email'),()=>t('First name','Nome próprio'),()=>t('Last name','Apelido')];
const types=()=>({tel:[t('Phone number','Número de telefone'),t('Phone number','Número de telefone')],cty:[t('Country','País'),t('Country','País')],txt:[t('Custom text','Texto livre'),t('What would you like to ask?','O que gostaria de perguntar?')],chk:[t('Checkbox','Caixa de verificação'),t('Send me the recording','Enviem-me a gravação')],sel:[t('Single-select','Escolha única'),t('How did you hear about us?','Como soube de nós?')]});
/* A field keeps the default wording of its type, in the current language, until someone types over it. */
const fieldName=f=>f.label??types()[f.t][1];
function guest(el,o){
 const real=o.form;let fs=[...FIX.map(l=>({label:l(),t:'txt',req:true})),...(o.custom||[]).map(f=>({...f,label:fieldName(f)}))],pages=Math.ceil(fs.length/6);if(real)W.page=Math.min(W.page,pages-1);const pg=real?W.page:0,shown=fs.slice(pg*6,pg*6+6),last=pg===pages-1;
 const title=h('p',{class:'g-t'},t('Quarterly town hall','Town hall trimestral')),date=h('p',{class:'g-d'},t('Thursday at 16:00','Quinta-feira às 16:00')),desc=o.desc&&h('p',{class:'g-d'},t('What we shipped, what we didn’t, and your questions at the end.','O que lançámos, o que não lançámos, e as suas perguntas no fim.'));
 const cov=o.thumb&&h('div',{class:'g-cover'},cover()),card=o.reg===false?'':h('div',{class:'g-card'},h('h4',{},t('Register to watch the stream','Registe-se para ver a transmissão')),shown.map(f=>h('div',{class:'g-f '+({sel:'sel',cty:'sel',chk:'chk'}[f.t]||'')},f.t==='chk'?[h('i'),f.label||t('Untitled','Sem título')]:[(f.label||t('Untitled','Sem título'))+(f.req?' *':''),h('i')])),
  real&&!last?h('button',{class:'g-b',type:'button','data-k':'next',onclick:()=>{W.page++;forms()}},t('Next','Seguinte')):h('span',{class:'g-b'},t('Register','Registar')),
  pages>1&&real&&h('div',{class:'g-pg'},t('Page {a} of {b}','Página {a} de {b}',{a:pg+1,b:pages}),pg>0&&h('button',{type:'button','data-k':'back',onclick:()=>{W.page--;forms()}},t('Back','Voltar'))));
 const g=h('div',{class:'g '+o.tmpl,style:`--gf:${{body:'var(--body)',serif:'Georgia,serif',head:'var(--head)'}[o.font]}`},o.logo!=='none'&&h('div',{class:'g-logo','aria-hidden':'true'},logoArt(o.logo)));
 if(o.tmpl==='over'){const c=h('div',{class:'g-cover'},cover(),title,date);g.append(c,h('div',{class:'g-body'},desc||'',card))}
 else if(o.tmpl==='side')g.append(h('div',{class:'g-body'},h('div',{class:'g-main'},cov||'',title,date,desc||''),card));
 else g.append(cov||'',h('div',{class:'g-body'},h('div',{class:'g-main'},title,date,desc||''),card));
 keep(el,()=>el.replaceChildren(g));el.setAttribute('role','group');el.setAttribute('aria-label',t('Guest page preview','Pré-visualização da página do convidado'))}
heroG=()=>guest($('[data-guest=hero]'),{tmpl:'side',font:'body',logo:'none',thumb:false,desc:true,reg:W.reg});
const regLine=()=>say($('.hero-w .readout'),()=>W.reg?t('Registration is on. There is nothing else to set.','O registo está ligado. Não há mais nada para configurar.'):t('Registration is off, so the form is gone. The page still isn’t yours.','O registo está desligado e o formulário desapareceu. A página continua a não ser sua.'));
tmplG=()=>guest($('[data-guest=tmpl]'),{tmpl:W.tmpl,font:W.font,logo:W.logo,thumb:true,desc:true});
formG=()=>guest($('[data-guest=form]'),{tmpl:'mid',font:W.font,logo:W.logo,thumb:W.thumb,desc:W.desc,custom:W.custom,form:true});
function webinar(){
$('[data-reg]').onchange=e=>{W.reg=e.target.checked;heroG();regLine()};
{const art={mid:[[14,8,76,20],[26,34,52,28]],side:[[8,8,48,52],[62,8,34,52]],over:[[0,0,104,36],[26,40,52,24]]};
 const names={mid:()=>t('Centred','Centrado'),side:()=>t('Side by side','Lado a lado'),over:()=>t('Full cover','Capa inteira')};
 Object.keys(art).forEach(k=>{const a=art[k],n=h('span',{});say(n,names[k]);$('.thumbs').append(h('label',{},h('input',{type:'radio',name:'tmpl',value:k,checked:k===W.tmpl,onchange:()=>{W.tmpl=k;tmplG()}}),s('svg',{viewBox:'0 0 104 68','aria-hidden':'true'},s('rect',{x:a[0][0],y:a[0][1],width:a[0][2],height:a[0][3],rx:4,style:'fill:var(--w)'}),s('rect',{x:a[1][0],y:a[1][1],width:a[1][2],height:a[1][3],rx:4,fill:'#fff'})),n))});
 $$('[name=font]').forEach(r=>r.onchange=()=>{W.font=r.value;tmplG();formG()});$$('[name=logo]').forEach(r=>r.onchange=()=>{W.logo=r.value;tmplG();formG()})}
forms=()=>{const out=$('.builder .readout'),T=types();
 keep($('.edit'),()=>{
  $('.fields').replaceChildren(...FIX.map(f=>h('li',{class:'fix'},icon('lock'),f())),...W.custom.map((f,i)=>{const n={x:fieldName(f)};return h('li',{},h('input',{type:'text',value:fieldName(f),maxlength:60,'aria-label':t('Label of the {x} field','Nome do campo {x}',{x:T[f.t][0]}),'data-k':'l'+i,oninput:e=>{f.label=e.target.value;formG()}}),
   h('button',{type:'button','data-k':'u'+i,'aria-label':t('Move up: {x}','Subir: {x}',n),disabled:i===0,onclick:()=>{W.custom.splice(i-1,0,W.custom.splice(i,1)[0]);forms()}},icon('up')),h('button',{type:'button','data-k':'d'+i,'aria-label':t('Move down: {x}','Descer: {x}',n),disabled:i===W.custom.length-1,onclick:()=>{W.custom.splice(i+1,0,W.custom.splice(i,1)[0]);forms()}},icon('down')),h('button',{type:'button','data-k':'x'+i,'aria-label':t('Remove: {x}','Remover: {x}',n),onclick:()=>{W.custom.splice(i,1);say(out,()=>t('{x} removed.','{x} removido.',{x:fieldName(f)}));forms()}},icon('x')))}));
  $('.adds').replaceChildren(...Object.entries(T).map(([k,[n]])=>h('button',{class:'mini',type:'button','data-k':'a'+k,disabled:W.custom.length>=7,onclick:()=>{W.custom.push({t:k,label:null});const c=W.custom.length,tot=c+3;W.page=Math.ceil(tot/6)-1;say(out,()=>c>=7?t('That is plenty for one webinar.','Já chega para um webinar.'):tot===7?t('Seven fields is too many at once, so the guest gets a second page.','Sete campos de uma vez é demais, por isso o convidado ganha uma segunda página.'):t('{x} added. The guest sees it straight away.','{x} acrescentado. O convidado vê-o logo.',{x:types()[k][0]}));forms()}},icon('plus'),n)))});formG()};
$$('[data-t]').forEach(c=>c.onchange=()=>{W[c.dataset.t==='thumb'?'thumb':'desc']=c.checked;formG()});
swatches();redraws.push(()=>{heroG();tmplG();forms();paint()});
}

/* ── system ── */
const sys=root;
let fixOne,driftReset,line,flowReset,boardReset,tokensReset;
function system(){
{const sp=$$('.drift .saves span'),o=$('.drift .readout'),lu=$('.lineup'),al=$('[data-align]'),lo=$('.lineup .readout');let n=0,ok=[];
 fixOne=()=>{let i=n++%5;ok.push(i);let back=null;if(ok.length>2)back=ok.shift();sp.forEach((x,j)=>x.classList.toggle('ok',ok.includes(j)));const c=n;
  say(o,()=>c===1?t('One fixed. Four to go.','Um corrigido. Faltam quatro.'):c===2?t('Two match. Nothing stops the next person from drawing their own.','Dois iguais. Nada impede a próxima pessoa de desenhar o seu.'):t('{n} fixes, and still only two that match. Someone has redrawn number {x}.','{n} correções, e continuam só dois iguais. Alguém redesenhou o número {x}.',{n:c,x:back+1}))};
 driftReset=()=>{n=0;ok=[];sp.forEach(x=>x.classList.remove('ok'));say(o,()=>t('Five versions of one Save button, and a heading to match.','Cinco versões de um botão Guardar, e um título a condizer.'))};
 al.onclick=()=>line(lu.dataset.state==='off');line=on=>{lu.dataset.state=$('.drift').dataset.state=on?'on':'off';say(al,()=>on?t('Take the tokens away','Tirar os tokens'):t('Give all five the same tokens','Dar os mesmos tokens aos cinco'));say(lo,()=>on?t('One Save button, used five times. The heading on the first screen is straight too.','Um só botão Guardar, usado cinco vezes. O título do primeiro ecrã também ficou direito.'):t('The same five buttons from the first screen.','Os mesmos cinco botões do primeiro ecrã.'))}}
{const flow=()=>({q1:[t('Do we already have a potential solution to the problem?','Já temos uma possível solução para o problema?'),'q2','q4'],q2:[t('Does it meet all the requirements?','Cumpre todos os requisitos?'),'q3','q4'],q3:[t('Is it part of our new library?','Faz parte da nossa biblioteca nova?'),'use','cp0',t('Not yet, let’s add it','Ainda não, vamos acrescentá-lo')],q4:[t('Are you absolutely sure you have to propose a new change?','Tem mesmo a certeza de que é preciso propor uma alteração nova?'),'q5','chal'],q5:[t('Do we have an agreement to proceed?','Temos acordo para avançar?'),'cp2','q6',null,t('You share an early mock. At least one designer, one engineer and one PM have to approve it.','Partilha-se um primeiro esboço. Pelo menos um designer, um engenheiro e um PM têm de o aprovar.')],q6:[t('Do we still need it?','Ainda precisamos disto?'),'q5','chal',null,t('If so, you go back with another version.','Se sim, volta-se com outra versão.')]});
 const names=()=>[t('Research completed','Investigação concluída'),t('Validated need','Necessidade validada'),t('Design reviewed','Design revisto'),t('Checklist verified','Checklist verificada'),t('Code reviewed','Código revisto'),t('Published','Publicado')];
 let trail=[],cur='q1';const ask=$('.ask'),tr=$('.trail');
 const btn=(k,label,fn,q)=>h('button',{class:'btn'+(q?' quiet':''),type:'button','data-k':k,onclick:fn},label);
 const again=()=>btn('again',t('Start again','Recomeçar'),()=>{trail=[];show('q1')},true);
 const answer=(q,yes)=>yes?t('Yes','Sim'):flow()[q][3]||t('No','Não');
 function show(k,still){cur=k;const had=ask.contains(document.activeElement),Q=flow(),cps=names();tr.replaceChildren(...trail.slice(-6).map(([q,y])=>h('li',{},Q[q][0],h('b',{},answer(q,y)))));let kids;
  if(Q[k]){const[q,y,n,,sub]=Q[k];const go=(a,to)=>()=>{trail.push([k,a]);show(to)};kids=[h('h3',{},q),sub&&h('p',{},sub),h('div',{class:'row'},btn('yes',answer(k,true),go(true,y)),btn('no',answer(k,false),go(false,n),true))]}
  else if(k==='use')kids=[h('h3',{},t('Great, use it!','Ótimo, usa-se!')),h('p',{},t('No new component. This is the cheapest way through, and the first question exists to find it.','Sem componente novo. É o caminho mais barato, e a primeira pergunta existe para o encontrar.')),h('div',{class:'row'},again())];
  else if(k==='chal')kids=[h('h3',{},t('Challenge your design','Questionar o design')),h('p',{},t('The proposal stops here, before anyone has specified or coded it.','A proposta para aqui, antes de alguém a especificar ou programar.')),h('div',{class:'row'},again())];
  else{const n=+k.slice(2),done=n>=6;kids=[h('h3',{},done?t('Published. Now teams have to adopt it.','Publicado. Agora as equipas têm de o adotar.'):t('Tooltip is moving','O Tooltip está a avançar')),h('ol',{class:'cps'},cps.map((c,i)=>h('li',{class:i<n?'ok':''},icon('check'),c))),h('div',{class:'row'},done?again():btn('mark',t('Mark “{x}”','Marcar «{x}»',{x:cps[n]}),()=>show('cp'+(n+1))))]}
  ask.replaceChildren(...kids.filter(Boolean));if(!still&&!calm())[...ask.children].forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350,delay:i*40,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'}));if(had)$('button',ask)?.focus({preventScroll:true})}
 redraws.push(()=>show(cur,true));flowReset=()=>{trail=[];show('q1')};flowReset()}
{const titles=()=>[t('To do','Por fazer'),t('In progress','Em curso'),t('Ready to publish','Pronto a publicar'),t('Published','Publicado'),t('In adoption','Em adoção')],start=()=>[['Checkbox',0],['Badge',0],['Segmented control',0],['Icon button',0],['Hotkey block',1],['Toggle',1],['Tooltip',1],['Radio button',1],['Core icons',1],['Spinner',4],['Notification pip',4]];let cards=start();
 const st=$('.board'),cols=h('div',{class:'cols'}),out=h('p',{class:'readout',role:'status'}),rowb=h('div',{class:'row'});st.append(cols,h('div',{style:'display:grid;gap:12px'},out,rowb));
 const draw=()=>{const names=titles(),old=new Map($$('.card',cols).map(c=>[c.dataset.k,c.getBoundingClientRect()]));
  keep(cols,()=>cols.replaceChildren(...names.map((n,i)=>{const cs=cards.filter(c=>c[1]===i);return h('div',{class:'col'},h('h3',{},n,h('span',{},String(cs.length))),cs.map(c=>i===4?h('div',{class:'card','data-k':c[0],tabindex:'-1'},c[0]):h('button',{class:'card',type:'button','data-k':c[0],'aria-label':t('{x}, move to {y}','{x}, passar para {y}',{x:c[0],y:names[i+1]}),onclick:()=>{c[1]++;draw()}},c[0])),!cs.length&&h('p',{class:'empty'},t('Nothing here','Nada aqui')))})));
  if(!calm())$$('.card',cols).forEach(c=>{const a=old.get(c.dataset.k),b=c.getBoundingClientRect();if(a&&(a.x!==b.x||a.y!==b.y))c.animate([{transform:`translate(${a.x-b.x}px,${a.y-b.y}px)`},{transform:'none'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'})});
  const n=cards.filter(c=>c[1]===4).length,p=cards.filter(c=>c[1]===3).length;say(out,()=>n===cards.length?t('All 11 in adoption.','Os 11 em adoção.'):!p?t('{n} of 11 in adoption.','{n} de 11 em adoção.',{n}):p===1?t('{n} of 11 in adoption, 1 published and still waiting for a team to use it.','{n} de 11 em adoção, 1 publicado e ainda à espera de uma equipa que o use.',{n}):t('{n} of 11 in adoption, {p} published and still waiting for a team to use them.','{n} de 11 em adoção, {p} publicados e ainda à espera de uma equipa que os use.',{n,p}));
  keep(rowb,()=>rowb.replaceChildren(h('button',{class:'btn',type:'button','data-k':'step',disabled:n===cards.length,onclick:()=>{cards.forEach(c=>c[1]=Math.min(4,c[1]+1));draw()}},t('Move everything one step','Avançar tudo um passo')),h('button',{class:'btn quiet',type:'button','data-k':'reset',onclick:()=>{cards=start();draw()}},t('Reset','Repor'))))};redraws.push(draw);boardReset=()=>{cards=start();draw()};draw()}
{const P={violet:['#8d8df5','#4b4bc4'],blue:['#8fb4ff','#1f56d8'],green:['#7fd1a0','#17703a'],orange:['#ffb27a','#a8480a']};let pick='violet',light=false,r=8,sp=13;
 const set=$('.tsw');Object.keys(P).forEach(k=>set.append(h('label',{class:'tk'},h('input',{type:'radio',name:'pr',value:k,checked:k===pick,onchange:()=>{pick=k;go()}}),h('span',{}))));
 const sheet=$('.sheet'),tl=h('dl',{class:'tl'}),txt=fn=>{const n=h('span',{});say(n,fn);return n};
 const save=()=>t('Save','Guardar');
 sheet.append(h('div',{class:'sz'},[32,40,48,56].map(n=>h('button',{class:'btn',type:'button',style:`--hh:${n}px`},txt(save))),h('button',{class:'btn',type:'button',disabled:true,style:'--hh:48px'},txt(()=>t('Disabled','Desativado')))),
  h('label',{class:'fld'},txt(()=>t('Component name','Nome do componente')),h('input',{type:'text',value:'Tooltip'})),h('div',{class:'ctl'},h('label',{},h('input',{type:'checkbox',checked:true}),txt(()=>t('Design reviewed','Design revisto'))),h('label',{},h('input',{type:'checkbox'}),txt(()=>t('Code reviewed','Código revisto'))),h('button',{class:'btn quiet',type:'button'},txt(()=>t('Cancel','Cancelar')))),tl);
 const b=$('[data-theme-btn]');
 const go=()=>{sys.classList.toggle('light',light);for(const[k,v]of Object.entries({'--tp':P[pick][+light],'--on':light?'#fff':'#0e0d0c','--r':r+'px','--sp':sp+'px'}))sys.style.setProperty(k,v);
  $$('.tsw span').forEach((x,i)=>x.style.setProperty('--c',P[Object.keys(P)[i]][+light]));$$('.tsw input').forEach(x=>x.setAttribute('aria-label',colour[x.value]()));
  $$('.sz .btn:not(:disabled)').forEach((x,i)=>x.setAttribute('aria-label',t('Save, {n} pixels high','Guardar, {n} píxeis de altura',{n:[32,40,48,56][i]})));
  say(b,()=>light?t('Switch to dark','Mudar para escuro'):t('Switch to light','Mudar para claro'));
  tl.replaceChildren(...[[t('primary','primária'),P[pick][+light]],[t('on-primary','sobre a primária'),light?'#ffffff':'#0e0d0c'],[t('radius','raio'),r+'px'],[t('space','espaço'),sp+'px']].map(([k,v])=>h('div',{},h('dt',{},k),h('dd',{},v))));dots.system?.draw()};
 b.onclick=()=>{light=!light;const x=b.getBoundingClientRect();if(!document.startViewTransition||calm()||performance.now()-scrolled<500)return go();sys.style.transition='none';document.documentElement.classList.add('story-vt');const vt=document.startViewTransition(go);vt.ready.then(()=>document.documentElement.animate({clipPath:[`circle(0 at ${x.x+x.width/2}px ${x.y+x.height/2}px)`,`circle(150vmax at ${x.x+x.width/2}px ${x.y+x.height/2}px)`]},{duration:800,easing:'cubic-bezier(.22,1,.36,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});vt.finished.finally(()=>{sys.style.transition='';document.documentElement.classList.remove('story-vt')})};
 $('[data-tok=r]').oninput=e=>{r=+e.target.value;go()};$('[data-tok=s]').oninput=e=>{sp=+e.target.value;go()};redraws.push(go);tokensReset=()=>{pick='violet';light=false;r=8;sp=13;$('[name=pr][value=violet]').checked=true;$('[data-tok=r]').value=8;$('[data-tok=s]').value=13;go()};go()}
}

/* ── result canvases ── */
const dots={};
function stage(draw){const c=$('.dots'),x=c.getContext('2d'),o={w:0,h:0,t:0,state:0,raf:0,x,
 size(){const d=Math.min(devicePixelRatio||1,2),b=c.getBoundingClientRect();if(!b.width)return;o.w=b.width;o.h=b.height;c.width=b.width*d;c.height=b.height*d;x.setTransform(d,0,0,d,0,0);o.draw()},
 draw(){if(!o.w)return;x.clearRect(0,0,o.w,o.h);draw(o)},
 play(ms){cancelAnimationFrame(o.raf);if(calm()){o.t=ms===Infinity?3:1;o.draw();return}let a=performance.now(),last=a;const f=n=>{if(o.hold)a+=n-last;last=n;if(o.hold){o.raf=requestAnimationFrame(f);return}o.t=ms===Infinity?(n-a)/1000:Math.min(1,(n-a)/ms);o.draw();if(ms===Infinity||o.t<1)o.raf=requestAnimationFrame(f)};o.raf=requestAnimationFrame(f)},stop(){cancelAnimationFrame(o.raf)}};
 new ResizeObserver(()=>o.size()).observe(c);return o}
const token=v=>getComputedStyle(root).getPropertyValue(v).trim();
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const gridOf=(n,w,hh)=>{const a=Math.sqrt(w*hh/n),cols=Math.max(1,Math.round(w/a));return i=>[(i%cols+.5)*w/cols,(Math.floor(i/cols)+.5)*hh/Math.ceil(n/cols)]};
const DRAW={policies:o=>{const g=gridOf(2500,o.w,o.h),x=o.x;x.fillStyle='#8080f0';for(let i=0;i<2500;i++){const[a,b]=g(i),d=rnd(i)*.55,t=o.state?Math.max(0,Math.min(1,(o.t-d)/.45)):0;if(t>=1)continue;x.globalAlpha=(.35+rnd(i+9)*.5)*(1-t*.4);x.beginPath();x.arc(a+(rnd(i+3)-.5)*60*t,b+t*t*(o.h-b+30),3,0,7);x.fill()}x.globalAlpha=1},
webinar:o=>{const g=gridOf(600,o.w,o.h),x=o.x;x.fillStyle=W.lit?token('--w'):'#5c8cf5';x.strokeStyle='rgba(0,0,0,.18)';for(let i=0;i<600;i++){const[a,b]=g(i),base=Math.floor(i*200/600)!==Math.floor((i-1)*200/600);const t=base?1:o.state?Math.max(0,Math.min(1,(o.t-rnd(i)*.75)/.25)):0;if(!t)continue;x.beginPath();x.arc(a,b,Math.min(9,o.w/70)*t,0,7);x.fill();if(W.lit)x.stroke()}},
system:o=>{const x=o.x,cs=['#8fb4ff','#7fd1a0','#ffb27a','#f79ac0','#c9b6ff','#ffe08a'],small=o.w<700,cx=small?o.w/2:o.w*.75,cy=small?o.h-165:o.h*.52,R=small?Math.min(105,o.w*.27):Math.min(o.w*.155,o.h*.27),j=o.state===2?1:o.state?Math.min(1,o.t/2.2):0,e=1-(1-j)**3,spin=o.t*.35*e;
 for(let k=0;k<6;k++){const hx=cx+Math.cos(k*1.047+.4)*R*(.9+rnd(k)*.35),hy=cy+Math.sin(k*1.047+.4)*R*(.9+rnd(k+5)*.35);for(let i=0;i<22;i++){const a=i/22*6.283,r=R*(.16+rnd(k+2)*.14),ang=(k+i/22)*1.047+spin,px=hx+Math.cos(a)*r,py=hy+Math.sin(a)*r,qx=cx+Math.cos(ang)*R*1.05,qy=cy+Math.sin(ang)*R*1.05;x.fillStyle=e>.98?token('--tp'):cs[k];x.beginPath();x.arc(px+(qx-px)*e,py+(qy-py)*e,5,0,7);x.fill()}}}};

/* ── playback: each scene tells its part when it is on screen ──
   A story is a list of [how long to stay on this, what to do]. The first step puts the scene back to its start,
   so a story can always be told again. The last step is the message, and the scene rests there. */
let telling=false;
const press=(hold,get)=>[[340,()=>{const e=get();(e.closest('label')||e).classList.add('press')}],[hold,()=>{const e=get();(e.closest('label')||e).classList.remove('press');e.click()}]];
const slide=(sel,from,to,ms)=>Array.from({length:12},(_,i)=>[ms/12,()=>{const e=$(sel);e.value=Math.round(from+(to-from)*(i+1)/12);e.dispatchEvent(new Event('input'))}]);
const el=s=>()=>$(s);
const vaultByVault=()=>hand.flatMap((c,i)=>{const d=i<2?230:i<6?110:44;return[[d,()=>c.classList.add('wait')],[d,()=>c.classList.add('one')],[d,()=>c.classList.add('two')],[i<2?500:0,()=>{c.className='vault done';tally(i+1)}]]});
const answer=k=>el(`.ask [data-k=${k}]`);
const status=fn=>say($('.end .readout'),fn);
const still=fn=>{const o=dots[id];o.stop();o.state=0;o.t=0;o.draw();status(fn)};
const STORIES={
 policies:()=>[
  [[1700,()=>{hand.forEach(c=>c.className='vault');tally(0)}],...vaultByVault()],
  [[1300,copiesReset],...[1,2,3,4,5].flatMap(n=>press(n===4?900:620,el(`[data-k=o${n}]`)))],
  [[1900,tplReset],...press(2600,el('[data-q="1"]')),...press(1500,el('[data-q="-1"]')),...press(3400,el('[data-merge]')),...press(0,el('[data-q="1"]'))],
  [[2600,rolesReset],...press(2600,el('[name=p-Trading][value=both]')),...press(2800,el('[name=role][value=ad]')),...press(1900,el('[name=role][value=op]')),...press(0,el('[name=p-Trading][value=start]'))],
  [[1900,engineReset],...press(4600,el('.send .btn')),...press(2600,el('[data-k=add]')),...press(2400,el('.send .btn'))],
  [[1900,()=>still(()=>t('2,500 dots, one for each policy.','2500 pontos, um por cada política.'))],[2700,()=>{dots.policies.state=1;status(()=>t('Matching policies are being merged.','As políticas iguais estão a ser juntas.'));dots.policies.play(2600)}],[0,()=>status(()=>t('2,500 policies removed.','2500 políticas eliminadas.'))]],
  [[1900,()=>ripple(false)],[900,()=>ripple(true)]]],
 webinar:()=>[
  [[2000,()=>{const c=$('[data-reg]');c.checked=true;c.onchange({target:c})}],...press(3000,el('[data-reg]')),...press(0,el('[data-reg]'))],
  [[1500,()=>{W.tmpl='mid';W.font='body';W.logo='circle';for(const q of['[name=tmpl][value=mid]','[name=font][value=body]','[name=logo][value=circle]'])$(q).checked=true;tmplG();formG()}],...press(1300,el('[name=tmpl][value=side]')),...press(1300,el('[name=font][value=serif]')),...press(1300,el('[name=tmpl][value=over]')),...press(1300,el('[name=logo][value=bars]')),...press(1300,el('[name=font][value=head]')),...press(0,el('[name=tmpl][value=side]'))],
  [[1500,()=>{[W.h,W.s,W.l]=[219,90,52];W.lit=W.rule=false;W.hex='';paint()}],...press(2200,el('[data-k=blue]')),...press(3200,el('[data-k=yellow]')),...press(3400,el('[data-rule]')),...press(1900,el('[data-k=mint]')),...press(1900,el('[data-k=red]')),...press(700,el('[data-k=yellow]'))],
  [[1700,()=>{W.custom=[];W.page=0;W.thumb=W.desc=true;$$('[data-t]').forEach(c=>c.checked=true);forms();say($('.builder .readout'),()=>t('Name and email stay on top, because webinar security depends on them.','O nome e o email ficam sempre no topo, porque a segurança do webinar depende deles.'))}],...['tel','cty','sel'].flatMap(k=>press(1300,el(`[data-k=a${k}]`))),...press(0,el('[data-k=atxt]'))],
  [[1900,()=>still(()=>t('About 200 webinars a week, one dot each.','Cerca de 200 webinars por semana, um ponto cada.'))],[2300,()=>{dots.webinar.state=1;dots.webinar.play(2200)}],[0,()=>status(()=>t('About 600 webinars a week.','Cerca de 600 webinars por semana.'))]]],
 system:()=>[
  [[1900,driftReset],[1700,()=>fixOne()],[2500,()=>fixOne()],[2500,()=>fixOne()],[0,()=>fixOne()]],
  [[2300,flowReset],...press(2300,answer('no')),...press(2900,answer('yes')),...press(1100,answer('yes')),...press(500,answer('mark')),...press(500,answer('mark')),...press(500,answer('mark')),...press(0,answer('mark'))],
  [[1700,()=>{line(false);tokensReset()}],...press(2500,el('[data-align]')),...press(1400,el('[name=pr][value=orange]')),...slide('[data-tok=r]',8,20,700),[1100,()=>{}],...press(2600,el('[data-theme-btn]')),...press(1300,el('[data-theme-btn]')),...slide('[data-tok=r]',20,8,500),...press(0,el('[name=pr][value=violet]'))],
  [[1900,boardReset],...[1700,1700,0].flatMap(ms=>press(ms,el('.board [data-k=step]')))],
  [[1900,()=>still(()=>t('Six teams, each on its own track.','Seis equipas, cada uma no seu carril.'))],[5200,()=>{dots.system.state=1;status(()=>t('One team, one roadmap.','Uma equipa, um roadmap.'));dots.system.play(Infinity)}],[0,()=>{dots.system.stop();dots.system.state=3;status(()=>t('Stopped early. What was already built stayed in the product.','Parou antes do tempo. O que já estava feito ficou no produto.'))}]]]};

/* What has to be on screen before a scene starts. On a phone that is the picture, below the words. */
const PICTURE='.stage,.vaults,.bigbtns,.drift>.saves,.dots';
const player=$('.player');let live=null,paused=false,all=[];const shown=new Map();
/* A screen reader is not read every step. The words in the scene already say it. */
const quiet=(sc,on)=>$$('[role=status],.ask',sc).forEach(x=>x.setAttribute('aria-live',on?'off':'polite'));
const act=st=>{telling=true;try{st.steps[st.at][1]()}finally{telling=false}};
const arm=st=>{st.t0=performance.now();st.timer=setTimeout(()=>{st.timer=0;next(st)},st.left)};
function next(st){if(st.at>=0)st.spent+=st.steps[st.at][0];st.at++;if(st.at>=st.steps.length){st.state='done';show();return}act(st);st.left=st.steps[st.at][0];show();arm(st)}
function halt(st){if(st.timer){clearTimeout(st.timer);st.timer=0;st.left=Math.max(0,st.left-(performance.now()-st.t0))}if(st.canvas)st.canvas.hold=true}
function go(st){if(st.canvas)st.canvas.hold=false;if(st.state==='playing'){if(!st.timer)arm(st)}else if(st.state==='ready'){st.state='playing';quiet(st.sc,true);if(st.left)arm(st);else next(st)}}
function rewind(st){halt(st);if(st.canvas)st.canvas.hold=false;$$('.press',st.sc).forEach(x=>x.classList.remove('press'));st.at=0;st.spent=0;st.state='ready';act(st);st.left=st.steps[0][0]}
const LABEL={pause:()=>t('Pause the animation','Pausar a animação'),play:()=>t('Play the animation','Reproduzir a animação'),replay:()=>t('Replay the animation','Repetir a animação')};
/* Each scene also says where its own telling is (data-play), for the styles and the tests. */
function show(){all.forEach(st=>st.sc.dataset.play=st.state==='playing'&&(paused||st!==live||document.hidden)?'paused':st.state);
 if(!live)return;const on=live.state==='playing'&&!paused,end=live.state==='done'||live.state==='taken',k=on?'pause':end?'replay':'play';
 player.dataset.s=k;player.setAttribute('aria-label',LABEL[k]());player.title=LABEL[k]();const step=on?live.steps[live.at]?.[0]||0:0;player.style.setProperty('--ms',step+'ms');player.style.setProperty('--p',end?1:Math.min(1,(live.spent+step)/live.total))}
const pick=()=>{let best=null,most=.4;shown.forEach((n,st)=>{if(n>=most){most=n;best=st}});player.hidden=!best;if(best===live&&!live?.away)return;if(live)halt(live);if(best){live=best;live.away=false;if(!paused&&!document.hidden)go(best)}else if(live)live.away=true;show()};
player.onclick=()=>{if(!live)return;if(live.state==='done'||live.state==='taken'){paused=false;rewind(live);go(live)}else if(paused){paused=false;go(live)}else{paused=true;halt(live)}show()};
document.addEventListener('visibilitychange',()=>{if(!live||paused)return;document.hidden?halt(live):live.away||go(live);show()});

/* ── start ── */
if(id==='policies')policies();else if(id==='webinar'){webinar();heroG();tmplG();forms();paint()}else system();
if($('.dots'))dots[id]=stage(DRAW[id]);
addEventListener('jj:langchange',()=>{redraws.forEach(f=>f());lines.forEach((fn,node)=>{if(node.isConnected)node.textContent=fn();else lines.delete(node)});dots[id]?.draw();show()});

const steps=STORIES[id]();
all=$$('.scene').map((sc,i)=>{const total=steps[i].reduce((a,x)=>a+x[0],0);
 const st={sc,steps:steps[i],total,at:-1,left:0,t0:0,timer:0,spent:0,state:'ready',away:false,canvas:$('.dots',sc)?dots[id]:null};
 /* Taking hold of a miniature stops its story. Reading on, opening a detail or following a link does not. */
 const take=e=>{if(telling||st.state==='taken'||!e.target.closest('.stage,.swatches,.sliders,.onoff')||!e.target.closest('button,input,select,label'))return;halt(st);if(st.canvas)st.canvas.hold=false;st.state='taken';$$('.press',sc).forEach(x=>x.classList.remove('press'));quiet(sc,false);show()};
 ['pointerdown','click','input','keydown'].forEach(n=>sc.addEventListener(n,e=>{if(n!=='keydown'||[' ','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))take(e)},true));
 return st});

/* With reduced motion a scene goes straight to its last step as the reader reaches it, together with
   any it skipped, so a later scene can't restyle the page before its turn. */
(async()=>{reveal($$('.scene'));all.forEach(rewind);
 if(calm()){let upTo=-1,busy=false;
  const finish=async()=>{if(busy)return;busy=true;for(const st of all){if(all.indexOf(st)>upTo)break;if(st.state!=='ready')continue;for(st.at=1;st.at<st.steps.length;st.at++){act(st);if(st.sc.id==='rules')await new Promise(r=>setTimeout(r,20))}st.state='done';show()}busy=false};
  const near=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)upTo=Math.max(upTo,all.findIndex(st=>st.sc===e.target))});finish().then(finish)},{rootMargin:'0px 0px -25% 0px'});
  all.forEach(st=>near.observe(st.sc));show();return}
 const eye=new IntersectionObserver(es=>{es.forEach(e=>shown.set(all.find(st=>st.sc.contains(e.target)),e.isIntersecting?Math.max(e.intersectionRatio,e.intersectionRect.height/innerHeight):0));pick()},{rootMargin:'-64px 0px 0px',threshold:[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1]});
 all.forEach(st=>eye.observe($(PICTURE,st.sc)));show()})();
})();
