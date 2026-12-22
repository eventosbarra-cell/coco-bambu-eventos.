{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ST=[['Leads novos','#f0dfc8','#1d0b08'],['Contatado','#dcb487','#1d0b08'],['Em atendimento','#c4905f','#1d0b08'],['Proposta enviada','#a3633f','#fff'],['Em negociação','#7f3a28','#fff'],['Aguardando contrato','#481913','#fff'],['Fechado','light-dark(#120b09,#fff)','light-dark(#fff,#120b09)'],['Perdido','#b8b1ad','#1d0b08']];
const MES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const rs=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const br=d=>d?d.split('-').reverse().join('/'):'sem data';
// ---- Ligação com a planilha ----
const API='https://gpdkdxxpgtivjrwuarae.supabase.co',CH='sb_publishable_sTTFJ7QT4nbsUpNBoII8fg_aeH6YeFn';
let S=null,LK='',G=null,D=[],prazo=30,ver=0,pend=0,fila=Promise.resolve(),lendo=false,desf=null,edit=null,tm,dr=null;
const meta=Array(12).fill(0);
const ci=c=>[...c].reduce((a,x)=>a*26+x.charCodeAt(0)-64,0)-1,cn=i=>i<26?String.fromCharCode(65+i):'A'+String.fromCharCode(39+i);
const B0={Clientes:6,Leads:6,Eventos:6,Pagamentos:6,Vendas:10,CRM:5,Contratos:2},off=s=>s==='Vendas'?7:s==='CRM'?9:0;
const get=(s,r,c)=>String(G[s][r-B0[s]]?.[ci(c)-off(s)]??'').trim();
const put=(s,r,c,v)=>{const l=G[s][r-B0[s]]??=[];l[ci(c)-off(s)]=typeof v==='number'?String(v).replace('.',','):v};
const num=s=>typeof s==='number'?s:parseFloat(String(s??'').replace(/[^\d,-]/g,'').replace(',','.'))||0;
const isoBR=s=>{const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s||'');if(!m||+m[2]<1||+m[2]>12||+m[1]<1||+m[1]>31)return '';return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`};
const fone=s=>{const d=String(s||'').replace(/\D/g,'');return !d?'':d.length<=11&&!/^\s*'?\+/.test(s)?'55'+d:d};
const chave=s=>String(s||'').trim().toLowerCase();
const hj=()=>br(iso(new Date())),dias=d=>{const [y,m,k]=d.split('-').map(Number),h=new Date();return Math.round((Date.UTC(h.getFullYear(),h.getMonth(),h.getDate())-Date.UTC(y,m-1,k))/864e5)};
const etapa=n=>{const i=ST.findIndex(e=>e[0]===n);return i>0?i:n==='Realizado'?6:n==='Reserva comum'||n==='Adiado'?7:-1};
const turno=(t,o,h)=>t||(/Período:\s*(Almoço|Jantar)/.exec(o)||[])[1]||(h?(+h.split(':')[0]<16?'Almoço':'Jantar'):'');
const TIPO={'Noivado / Casamento':'Casamento','Aniversário ou Comemoração':'Aniversário','Evento Corporativo (Privado ou Público)':'Corporativo','Confraternização de Trabalho':'Confraternização'};
const SEV=['','Interesse na data','Interesse na data','Proposta enviada','Em negociação','Aguardando contrato','Confirmado','Declinou'];
const tx0=s=>s===''?13:num(s),lerEx=s=>String(s||'').split('\n').filter(l=>l.trim()).map(l=>{const m=/^(.*): (?:R\$ ?)?([\d.]+(?:,\d+)?)$/.exec(l.trim());return m?{n:m[1],v:num(m[2])}:{n:l.trim(),v:0}}),escEx=l=>l.map(e=>e.v?`${e.n||'Extra'}: ${e.v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}`:e.n).join('\n');
function build(){
const dcs={};(G.Contratos||[]).forEach((l,i)=>{const n=chave(l?.[0]);if(n&&!dcs[n])dcs[n]={r:i+2,t:String(l[1]??'').trim()}});const evs={},pg={},L=[],fones=new Set();prazo=num(get('CRM',5,'J'))||30;
G.Eventos.forEach((_,i)=>{const n=chave(get('Eventos',i+6,'H'));if(n&&!evs[n])evs[n]=i+6});
G.Pagamentos.forEach((_,i)=>{const r=i+6,n=chave(get('Pagamentos',r,'B'));if(n)(pg[n]??=[]).push({r,d:isoBR(get('Pagamentos',r,'A')),v:num(get('Pagamentos',r,'C')),f:get('Pagamentos',r,'D'),o:get('Pagamentos',r,'E')})});
G.Clientes.forEach((_,i)=>{const r=i+6,c=k=>get('Clientes',r,k),n=c('B');if(!n)return;
const f=fone(c('C')),ev=evs[chave(n)]||0,e=k=>ev?get('Eventos',ev,k):'',K=c('K')||'Contatado',ul=isoBR(c('AD'))||isoBR(c('A')),d=ul?dias(ul):null,px=isoBR(c('L')),pausa=px&&px>=iso(new Date());
if(f)fones.add(f);let s=etapa(K);if(s<0)s=1;const auto=s<5&&d!==null&&d>=prazo&&!pausa;
L.push({id:'c'+r,r,ev,K,s:auto?7:s,a:s===7?Math.max(1,etapa(c('AK'))<0?2:etapa(c('AK'))):s,n,tel:c('C'),u:f,em:c('E'),k:c('G'),d:isoBR(c('H')),h:c('I')||e('C'),g:c('J')||e('N'),v:num(c('N'))||num(e('P')),c:d,pausa,m:auto?'Sem retorno':s===7?(c('AE')||(K!=='Perdido'?K:'Motivo não informado')):'',o:c('O'),t:turno(c('AL'),c('O'),c('I')||e('C')),l:e('L')||c('AM')||'A definir',p:pg[chave(n)]||[],or:c('F'),pc:e('O')||c('AN')||'A definir',aq:num(c('AO')),av:num(c('AP')),at:tx0(c('AQ')),bq:num(c('AR')),bv:num(c('AS')),bt:tx0(c('AT')),ex:lerEx(c('AU')),ct:tx0(c('AV')),pr:c('AW'),pt:c('AX'),dc:dcs[chave(n)]?.t||'',dr:dcs[chave(n)]?.r||0})});
G.Leads.forEach((_,i)=>{const c=k=>get('Leads',i+6,k),en0=isoBR(c('A')),pd=!!en0&&dias(en0)>=prazo,nv=!pd,f=c('J').replace(/\D/g,'');if(!(nv||pd)||!f||fones.has(f))return;const en=isoBR(c('A'));
L.push({id:'l'+f,s:nv?0:7,a:1,or:'Formulário de leads',n:c('B')||'Sem nome',tel:c('D'),u:f,em:c('C'),k:TIPO[c('E')]||c('E'),d:isoBR(c('H')),dx:c('H'),h:'',g:c('G'),v:0,c:en?dias(en):null,en,m:pd?'Sem retorno':'',o:c('I')?'Lead da planilha '+c('I'):'',per:c('F'),t:turno('','Período: '+c('F'),''),l:'A definir',p:[]})});
for(let i=0;i<12;i++)meta[i]=num(get('Vendas',i+10,'H'));D=L}
// Tudo que é gravado passa por aqui: confere a linha na planilha, grava e permite desfazer
const KEY={Clientes:['B','K'],Eventos:['H'],Pagamentos:['B','C'],Vendas:[],Contratos:['A']};
const txt=v=>v==null?'':typeof v==='number'?String(v).replace('.',','):String(v);
// ---- Acesso ----
const guarda=s=>{S=s&&{a:s.access_token,r:s.refresh_token,e:Date.now()+(s.expires_in||3600)*1000};try{S?localStorage.setItem('cb-eventos',JSON.stringify(S)):localStorage.removeItem('cb-eventos')}catch{}};
async function pede(c,{b,m,t}={}){let r;try{r=await fetch(API+c,{method:m||(b?'POST':'GET'),headers:{apikey:CH,...(t?{Authorization:'Bearer '+t}:{}),...(b?{'Content-Type':'application/json'}:{})},body:b&&JSON.stringify(b),cache:'no-store'})}catch{throw {code:'rede'}}
const x=await r.text();let j=null;try{j=x?JSON.parse(x):null}catch{}if(!r.ok)throw {code:j?.message==='mudou'?'mudou':j?.message==='link invalido'?'link':r.status===401?'sessao':r.status===429?'muitas':r.status===403?'proibido':r.status>=500?'rede':'erro',st:r.status,ec:j?.error_code||''};return j}
let renova=null;
async function ficha0(){if(!S)throw {code:'sessao'};if(S.e-Date.now()>90000)return S.a;
renova??=pede('/auth/v1/token?grant_type=refresh_token',{b:{refresh_token:S.r}}).then(guarda,e=>{if(e.code==='rede'||e.code==='muitas')throw e;throw {code:'sessao'}}).finally(()=>renova=null);await renova;return S.a}
const db=async(c,b)=>pede(c,{b,t:await ficha0()});
function tx(msg,ops,un=true){
const inv=ops.map(o=>({s:o.s,r:o.r,v:Object.fromEntries(Object.keys(o.v).map(c=>[c,get(o.s,o.r,c)]))})),env=ops.map(o=>({aba:o.s,linha:o.r,antes:Object.fromEntries([...new Set([...KEY[o.s],...Object.keys(o.v)])].map(c=>[c,get(o.s,o.r,c)])),novo:Object.fromEntries(Object.entries(o.v).map(([c,v])=>[c,txt(v)]))}));
ops.forEach(o=>{for(const c in o.v)put(o.s,o.r,c,txt(o.v[c]))});ver++;pend++;build();draw();say('Salvando…',null,1);
fila=fila.then(async()=>{let er=null;try{await (LK?pede('/rest/v1/rpc/crm_gravar_link',{b:{chave:LK,ops:env}}):db('/rest/v1/rpc/crm_gravar',{ops:env}))}catch(e){er=e}pend--;
if(er){ver++;const ok=await carrega(true);if(S||LK)say((er.code==='mudou'?'Estes dados mudaram agora há pouco, então não gravei.':'Não consegui confirmar a gravação. '+ERR(er))+(ok?' A tela já mostra o que está salvo. Confira e tente de novo.':' Atualize antes de tentar de novo.'),null,1)}
else if(!pend){say(msg,un?()=>tx('Desfeito.',inv,false):null);carrega()}})}
const ERR=e=>({rede:'Sem conexão com o servidor agora.',sessao:'Seu acesso expirou. Entre de novo.',link:'Este link de acesso não vale mais. Peça o novo.',proibido:'Este login não tem permissão para isso.',muitas:'Muitas tentativas seguidas. Espere um minuto.'}[e?.code]||'O servidor recusou o pedido.');
function porta(t){guarda(null);LK='';try{localStorage.removeItem('cb-link')}catch{}G=null;D=[];$('dlg').close();$('pd').close();$('toast').hidden=true;draw();estado('Carregando os seus eventos…');modo(0);$('li').textContent=t||'';document.body.classList.add('fora')}
let nova=0;function modo(n){nova=n;if(n){$('lm').hidden=true;$('lw').hidden=false}$('lt').textContent=n?'Crie a nova senha':'Gestão de eventos';$('lel').hidden=!!n;$('le').required=!n;$('lsn').textContent=n?'Nova senha, com 8 letras ou números no mínimo':'Senha';$('ls').value='';$('ls').minLength=n?8:0;$('ls').autocomplete=n?'new-password':'current-password';$('lb').textContent=n?'Salvar senha':'Entrar';$('lp').hidden=!!n}
async function entra(){document.body.classList.remove('fora');estado('Carregando os seus eventos…');await carrega(true)}
$('lf').onsubmit=async e=>{e.preventDefault();$('lb').disabled=true;$('li').textContent='';try{
if(nova){await pede('/auth/v1/user',{m:'PUT',b:{password:$('ls').value},t:await ficha0()});modo(0)}else{guarda(await pede('/auth/v1/token?grant_type=password',{b:{email:$('le').value.trim(),password:$('ls').value}}));$('ls').value=''}await entra()
}catch(x){$('li').textContent=x.ec==='invalid_credentials'?'E-mail ou senha não conferem.':x.ec==='same_password'?'A nova senha precisa ser diferente da anterior.':x.ec==='weak_password'?'Escolha uma senha mais forte.':ERR(x)}$('lb').disabled=false};
$('lp').onclick=async()=>{const m=$('le').value.trim();if(!m||!$('le').checkValidity()){$('li').textContent='Digite o seu e-mail acima e toque de novo em Esqueci a senha.';return}
try{await pede('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{b:{email:m}});$('li').textContent='Se este e-mail tiver acesso, chega uma mensagem com o link para criar outra senha.'}catch(x){$('li').textContent=x.ec==='over_email_send_rate_limit'?'O limite é de 2 e-mails por hora. Use o último link que chegou ou tente de novo em uma hora.':ERR(x)}};
$('lm').onclick=()=>{$('lm').hidden=true;$('lw').hidden=false;$('le').focus()};
$('sair').onclick=async()=>{if(pend)return say('Espere terminar de salvar.');const t=S?.a;porta('Você saiu neste aparelho.');if(location.hash.includes('chave='))history.replaceState(null,'',location.pathname);if(t)pede('/auth/v1/logout?scope=local',{m:'POST',t}).catch(()=>{})};
const espera=ms=>new Promise(r=>setTimeout(r,ms));
function estado(t,b){$('st').hidden=!t;$('sx').textContent=t||'';$('sb').hidden=!b;document.body.classList.toggle('off',!!t)}
async function carrega(forca){
if(!S&&!LK||lendo&&!forca||pend&&!forca)return false;lendo=true;$('at').disabled=true;const v0=ver;
try{const g={Clientes:[],Leads:[],Eventos:[],Pagamentos:[],Vendas:[],CRM:[],Contratos:[]};let tot=0;
for(let i=0;;i+=1000){const l=LK?await pede('/rest/v1/rpc/crm_ler_link',{b:{chave:LK}}):await db(`/rest/v1/crm_linhas?select=aba,linha,dados&order=aba,linha&limit=1000&offset=${i}`);tot+=l.length;for(const x of l){const a=g[x.aba];if(!a||x.linha<B0[x.aba])continue;const v=[];for(const c in x.dados)if(/^[A-Z]{1,2}$/.test(c)&&ci(c)>=off(x.aba))v[ci(c)-off(x.aba)]=String(x.dados[c]??'');a[x.linha-B0[x.aba]]=v}if(LK||l.length<1000)break}
if(LK)g.Contratos=null;
if(v0!==ver||pend||dr!==null||!S&&!LK)return false;
if(!tot){estado('Este login ainda não tem acesso aos eventos. Peça a liberação para a coordenação.',1);return false}
for(const a in g)if(g[a])g[a]=Array.from(g[a],x=>x||[]);
G=g;build();draw();estado('');$('hr').textContent='Atualizado às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'. Atualiza sozinho.';return true
}catch(e){if(e?.code==='sessao'||e?.code==='link')porta(ERR(e));else if(!G)estado(ERR(e),1);else $('hr').textContent='Sem atualizar agora. '+ERR(e);return false}
finally{lendo=false;$('at').disabled=false}}
const livre=(s,c,ini=6)=>{let r=ini;while(get(s,r,c)||(s==='Eventos'&&get(s,r,'A')))r++;return r};
const telBR=t=>{const x=String(t||'').replace(/^p:\s*/,'').trim();return x.replace(/^\+55\s*/,'')};
function perda(x,m){const o={K:'Perdido',AE:m,AF:hj(),AK:ST[x.s>0&&x.s<7?x.s:1][0]};if(m==='Declinou da proposta')o.AD=hj();return o}
// Cria o evento no calendário quando o cliente chega em contrato ou fechado
const novoEv=x=>({s:'Eventos',r:livre('Eventos','H'),v:{A:br(x.d),C:x.h||'',E:SEV[x.s],G:x.k||'',H:x.n,J:x.tel||'',K:'Recreio',L:x.l||'A definir',N:x.g||'',O:x.pc||'A definir',P:x.v||''}});
function cadastro(x,s,m){return {s:'Clientes',r:livre('Clientes','B'),v:{A:x.en?br(x.en):hj(),B:x.n,C:telBR(x.tel),E:x.em||'',F:x.or||(x.u&&x.id?'Formulário de leads':''),G:x.k||'',H:x.d?br(x.d):'',I:x.h||'',J:x.g||'',N:x.v||'',O:[x.per&&`Período: ${x.per}.`,x.dx&&!x.d&&`Data informada: ${x.dx}.`].filter(Boolean).join(' ')||x.o||'',AL:x.t||'',AM:x.l==='A definir'?'':x.l,...(s===7?perda(x,m||'Sem retorno'):{K:ST[s][0],AD:hj()}),...(s===6?{X:hj()}:{})}}}
const COR=[['#c62828','#fff','Leads'],['#f4c430','#1d0b08','Negociando'],['#2e7d32','#fff','Fechados']],CC=x=>COR[x.s<2?0:x.s<5?1:2];
const lost=x=>x.s>0&&x.s<5&&x.c!==null&&!x.pausa;
function say(t,undo,fica){$('tt').textContent=t;desf=undo||null;$('tu').hidden=!undo;$('toast').hidden=false;clearTimeout(tm);tm=setTimeout(()=>$('toast').hidden=true,fica?12000:7000)}
function move(id,s,m){const x=D.find(y=>y.id===id);if(!x||x.s===s)return;
if(s===0){draw();return say(x.n+' já foi contatado, não volta para Leads novos.')}
const y={...x,s},ops=[];
if(!x.r)ops.push(cadastro(x,s,m));
else{const v=s===7?perda(x,m||'Sem retorno'):{K:ST[s][0],AD:hj(),AE:'',AF:''};if(s===6&&!get('Clientes',x.r,'X'))v.X=hj();ops.push({s:'Clientes',r:x.r,v});if(x.ev)ops.push({s:'Eventos',r:x.ev,v:{E:SEV[s]}})}
const ct=(s===5||s===6)&&!x.ev;if(ct&&x.d)ops.push(novoEv(y));
tx(x.n+' foi para '+ST[s][0]+'.'+(ct?x.d?' Já está no calendário.':' Falta a data para entrar no calendário.':''),ops)}
function card(x){const left=prazo-x.c,no=x.s===3?'Declinou':'Perder';return `<li class="card" draggable="true" data-id="${x.id}"><button class="n" data-a="ver">${E(x.n)}</button><p>${E(x.k||'Tipo a definir')}, ${br(x.d)}, ${E(x.g||'?')} pessoas</p>${x.v?`<p><b style="font-size:15px;color:var(--ink)">${rs(x.v)}</b></p>`:''}${x.o?`<p>${E(x.o)}</p>`:''}${x.s===7?`<p class="w">${E(x.m)}</p>`:lost(x)&&left<=10?`<p class="w">Perde em ${left} ${left===1?'dia':'dias'} sem retorno</p>`:''}<div class="acts">${x.s===7?'<button class="go" data-a="volta">Voltar lead</button>':x.s===6?'<button class="go" data-a="paga">Pagamento</button>':`<button class="go" data-a="vai">${x.s?'Avançar':'Contatei'}</button><button class="no" data-a="perde">${no}</button>`}${x.u?`<a class="zap" href="https://wa.me/${E(x.u)}" target="_blank" rel="noopener" aria-label="WhatsApp de ${E(x.n)}">Zap</a>`:''}</div></li>`}
function draw(){
const q=$('busca').value.trim().toLowerCase(),L=D.filter(x=>x.n.toLowerCase().includes(q));
const pos=[...document.querySelectorAll('.lane ul')].map(u=>u.scrollTop);
$('board').innerHTML=ST.map(([n,c,t0],s)=>{const l=L.filter(x=>x.s===s).sort((a,b)=>(a.d||'9')<(b.d||'9')?-1:1),t=l.reduce((a,x)=>a+x.v,0);return `<div class="lane" data-s="${s}" style="--c:${c};--t:${t0}"><div><h2>${n}</h2><b>${l.length}</b></div><small>${s===7?prazo+' dias sem retorno cai aqui':t?rs(t):'&nbsp;'}</small><ul>${l.map(card).join('')||'<li class="none">Arraste um cliente para cá</li>'}</ul></div>`}).join('');
document.querySelectorAll('.lane ul').forEach((u,i)=>u.scrollTop=pos[i]||0);
const A=L.filter(x=>x.s<7&&x.d);
$('cal').innerHTML='<div class="leg">'+COR.map((k,i)=>`<span><i style="background:${k[0]}"></i>${k[2]} <b>${A.filter(x=>CC(x)===COR[i]).length}</b></span>`).join('')+'</div>'+MES.map((m,i)=>{const f=(new Date(2027,i,1).getDay()+6)%7,z=new Date(2027,i+1,0).getDate();let h=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(d=>`<div class="h">${d}</div>`).join('')+'<div class="x"></div>'.repeat(f);for(let d=1;d<=z;d++){const k=`2027-${String(i+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,e=A.filter(x=>x.d===k);h+=`<div class="${e.length?'':'v'}">${d}${e.map(x=>`<button class="ev" data-id="${x.id}" style="--c:${CC(x)[0]};--t:${CC(x)[1]}"><b>${E(x.n)}</b><br>${ST[x.s][0]}, ${E(x.g||'?')} pessoas</button>`).join('')}</div>`}return `<div class="month"><h2>${m} 2027</h2><div class="days">${h}${'<div class="x"></div>'.repeat((7-(f+z)%7)%7)}</div></div>`}).join('')+(A.some(x=>!x.d.startsWith('2027'))?`<div class="month"><h2>Fora de 2027</h2>${A.filter(x=>!x.d.startsWith('2027')).sort((a,b)=>a.d<b.d?-1:1).map(x=>`<button class="ev" data-id="${x.id}" style="--c:${CC(x)[0]};--t:${CC(x)[1]}"><b>${br(x.d)}, ${E(x.n)}</b><br>${ST[x.s][0]}, ${E(x.g||'?')} pessoas</button>`).join('')}</div>`:'');
vendas();pagos();inicio();lista()}
const pago=x=>x.p.reduce((a,q)=>a+q.v,0);
let mi=0;
const noMes=(i,f)=>D.filter(x=>x.d&&x.d.slice(0,4)==='2027'&&+x.d.slice(5,7)===i+1&&f(x)).sort((a,b)=>a.d<b.d?-1:1),sum=(l,k='v')=>l.reduce((a,x)=>a+num(x[k]||0),0),fech=x=>x.s===5||x.s===6;
const linhas=(l,z)=>l.map(x=>`<button data-id="${x.id}"><time>${+x.d.slice(8)}</time><span><b>${E(x.n)}</b><small>${E(x.k||'Tipo a definir')}, ${E(x.g||'?')} pessoas${x.s===7?', '+E(x.m).toLowerCase():''}</small></span><span>${x.v?rs(x.v):'Sem valor'}${x.s<6?`<br><em style="--c:${ST[x.s][1]};--t:${ST[x.s][2]}">${ST[x.s][0]}</em>`:''}</span></button>`).join('')||`<p class="vz">${z}</p>`;
function vendas(){
const T=MES.map((_,i)=>sum(noMes(i,fech))),mx=Math.max(1,...T),F=noMes(mi,fech),A=noMes(mi,x=>x.s<5),P=noMes(mi,x=>x.s===7),v=T[mi],r=Math.min(v,F.reduce((a,x)=>a+pago(x),0)),pc=meta[mi]?Math.round(100*v/meta[mi]):0,df=mi?v-T[mi-1]:0;
$('mt').textContent=MES[mi]+' 2027';$('ant').disabled=!mi;$('prox').disabled=mi===11;
$('ano').innerHTML=MES.map((m,i)=>`<button data-m="${i}" aria-pressed="${i===mi}" aria-label="${m}, ${rs(T[i])}"><i style="height:${68*T[i]/mx}px"></i>${m.slice(0,3)}</button>`).join('');
$('vf').textContent=rs(v);$('vc').textContent=!mi?'Primeiro mês do ano':df?`${rs(Math.abs(df))} ${df>0?'a mais':'a menos'} que em ${MES[mi-1].toLowerCase()}`:'Igual a '+MES[mi-1].toLowerCase();
$('mb').style.width=Math.min(100,pc)+'%';$('mp').textContent=!meta[mi]?'Sem meta neste mês':pc>=100?`Meta batida: ${pc}%`:`${pc}% da meta, faltam ${rs(meta[mi]-v)}`;$('metaMes').value=meta[mi]||'';
$('rb').innerHTML=v?`<i class="r" style="width:${100*r/v}%"></i><i class="f" style="width:${100*(v-r)/v}%"></i>`:'';$('rl').innerHTML=`<span><b>${rs(r)}</b> recebido</span><span><b>${rs(v-r)}</b> a receber</span>`;
$('nm').innerHTML=[[F.length,F.length===1?'evento fechado':'eventos fechados'],[sum(F,'g'),'convidados'],[F.length?rs(v/F.length):'0','valor médio']].map(k=>`<div><strong>${k[0]}</strong><span>${k[1]}</span></div>`).join('');
$('ef').innerHTML=linhas(F,'Nenhum evento fechado para este mês.');$('ea').innerHTML=linhas(A,'Nada em aberto.');$('ep').innerHTML=linhas(P,'Nenhuma perda.')}
const ir=i=>{if(i>=0&&i<12){mi=i;vendas()}};
$('ant').onclick=()=>ir(mi-1);$('prox').onclick=()=>ir(mi+1);
$('ano').onclick=e=>{const b=e.target.closest('[data-m]');if(b)ir(+b.dataset.m)};
$('metaMes').onchange=e=>{const v=Math.max(0,+e.target.value||0);tx(v?`Meta de ${MES[mi].toLowerCase()} salva.`:'Meta removida.',[{s:'Vendas',r:10+mi,v:{H:v||''}}])};
$('vendas').addEventListener('click',e=>{const b=e.target.closest('.evs button');if(b)open(D.find(x=>x.id==b.dataset.id))});
addEventListener('keydown',e=>{if($('vendas').hidden||$('dlg').open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowLeft')ir(mi-1);if(e.key==='ArrowRight')ir(mi+1)});
let per='';$('per').innerHTML='<option value="">Todos</option>'+MES.map((m,i)=>`<option value="${i}">${m} 2027`).join('');$('per').onchange=e=>{per=e.target.value;inicio()};
function inicio(){
const Q=D.filter(x=>per===''||(x.d&&+x.d.slice(5,7)===+per+1&&x.d.startsWith('2027'))),V=Q.filter(x=>x.s<7),F=Q.filter(fech),pd=Q.length-V.length,cv=V.filter(x=>x.v),t=sum(V);
$('hp').textContent=`${F.length} ${F.length===1?'evento fechado':'eventos fechados'} e ${V.length-F.length} em andamento`;
$('ki').innerHTML=[['Visão comercial',rs(t),'Fechados e propostas em aberto'],['Eventos',V.length,'Sem contar os perdidos'],['Almoço',rs(sum(V.filter(x=>x.t==='Almoço'))),'Valor no turno'],['Jantar',rs(sum(V.filter(x=>x.t==='Jantar'))),'Valor no turno'],['Valor médio',rs(cv.length?t/cv.length:0),'Por evento com valor'],['Conversão',Math.round(100*F.length/Math.max(1,Q.length))+'%','Fechados sobre o total'],['Recebido',rs(F.reduce((a,x)=>a+pago(x),0)),'Dos eventos fechados']].map(k=>`<div><span>${k[0]}</span><strong>${k[1]}</strong><small>${k[2]}</small></div>`).join('');
const h=new Date(),a=iso(new Date(h.getFullYear(),h.getMonth(),h.getDate()-(h.getDay()+6)%7)),z=iso(new Date(h.getFullYear(),h.getMonth(),h.getDate()-(h.getDay()+6)%7+6)),T=D.filter(x=>fech(x)&&x.d).sort((m,n)=>m.d<n.d?-1:1),W=T.filter(x=>x.d>=a&&x.d<=z),N=T.filter(x=>x.d>z).slice(0,3);
const ln=l=>l.map(x=>`<button data-id="${x.id}"><time>${x.d.slice(8)}</time><span><b>${E(x.n)}</b><small>${MES[+x.d.slice(5,7)-1]}, ${E(x.t||'turno a definir').toLowerCase()}, ${E(x.l==='A definir'?'salão a definir':x.l)}, ${E(x.g||'?')} pessoas</small></span><span>${x.v?rs(x.v):'Sem valor'}</span></button>`).join('');
$('sem').innerHTML=W.length?ln(W):`<p class="nada">Nenhum evento fechado nesta semana.${N.length?' Os próximos são:':''}</p>`+ln(N);
const S=['Salão Recreio','Salão Jeri','A definir'].map((n,i)=>[n,V.filter(x=>(/^Salão (Recreio|Jeri)$/.test(x.l)?x.l:'A definir')===n).length,['#dcb487','#fff','#8a4a2f'][i]]),C=2*Math.PI*40;let o=0;
$('sal').innerHTML=`<svg viewBox="0 0 120 120" role="img" aria-label="${V.length} eventos por salão"><g transform="rotate(-90 60 60)" fill="none" stroke-width="21">${S.map(r=>{const w=C*r[1]/Math.max(1,V.length),q=`<circle cx="60" cy="60" r="40" stroke="${r[2]}" stroke-dasharray="${w} ${C-w}" stroke-dashoffset="${-o}"/>`;o+=w;return q}).join('')}</g><text x="60" y="61" text-anchor="middle" font-size="24" font-weight="900" fill="currentColor">${V.length}</text><text x="60" y="75" text-anchor="middle" font-size="11" fill="currentColor">eventos</text></svg><ul>${S.map(r=>`<li><i style="background:${r[2]}"></i>${r[0]}<b>${Math.round(100*r[1]/Math.max(1,V.length))}%</b></li>`).join('')}</ul>`;
$('fun').innerHTML=ST.map((e,i)=>{const l=Q.filter(x=>x.s===i);return `<a href="#funil" data-l="${i}" style="--c:${e[1]};--t:${e[2]}"><span>${e[0]}</span><b>${l.length}</b><small>${rs(sum(l))}</small></a>`}).join('');
const at=(x,w)=>`<button data-id="${x.id}"><time>${x.d?x.d.slice(8):'?'}</time><span><b>${E(x.n)}</b><small>${x.d?MES[+x.d.slice(5,7)-1]:'Sem data'}, ${ST[x.s][0].toLowerCase()}</small></span><span class="warn" style="white-space:normal;max-width:210px">${w}</span></button>`;
const ho=iso(h);$('ate').innerHTML=Q.filter(x=>x.s<5&&x.d&&x.d<ho).map(x=>at(x,'A data do evento já passou')).concat(Q.filter(x=>fech(x)&&!x.v).map(x=>at(x,'Falta lançar o valor')),Q.filter(x=>lost(x)&&prazo-x.c<=10&&!(x.d&&x.d<ho)).sort((m,n)=>n.c-m.c).map(x=>at(x,`Perde em ${prazo-x.c} ${prazo-x.c===1?'dia':'dias'} sem retorno`))).concat(Q.filter(x=>(x.s===5||x.s===6)&&x.v&&pago(x)<x.v*.3&&x.d).sort((m,n)=>m.d<n.d?-1:1).slice(0,4).map(x=>at(x,`Faltam ${rs(x.v*.3-pago(x))} para os 30%`))).join('')||'<p class="nada">Tudo em dia.</p>'}
function lista(){const q=$('busca').value.trim().toLowerCase();$('tb').innerHTML=D.filter(x=>x.n.toLowerCase().includes(q)).sort((a,b)=>a.n.localeCompare(b.n)).map(x=>`<tr><td><button data-id="${x.id}">${E(x.n)}</button><td>${E(x.k||'A definir')}<td>${br(x.d)}<td>${E(x.t||'A definir')}<td>${E(x.l)}<td>${E(x.g||'?')} pessoas<td><em style="--c:${ST[x.s][1]};--t:${ST[x.s][2]}">${ST[x.s][0]}</em><td>${x.v?rs(x.v):''}`).join('')||'<tr><td>Nenhum cliente encontrado.'}
for(const i of ['inicio','clientes'])$(i).addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(b)open(D.find(x=>x.id==b.dataset.id));const l=e.target.closest('[data-l]');if(l)setTimeout(()=>{const n=$('board').children[l.dataset.l];$('board').scrollLeft=n.offsetLeft-$('board').offsetLeft-16},60)});
$('busca').onkeydown=e=>{if(e.key==='Enter'&&/^#?(inicio)?$/.test(location.hash))location.hash='clientes'};
const rc=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function pagos(){
const C=D.filter(x=>(x.s===5||x.s===6)&&x.v),V=C.filter(x=>x.v-pago(x)>.005).sort((a,b)=>(a.d||'9')<(b.d||'9')?-1:1),q=$('busca').value.trim().toLowerCase(),bx=C.filter(x=>pago(x)<x.v*.3);
$('tot').innerHTML=[[rc(V.reduce((a,x)=>a+x.v-pago(x),0)),'a receber de '+V.length+(V.length===1?' cliente':' clientes')],[rc(D.reduce((a,x)=>a+pago(x),0)),'já recebido'],[bx.length,'ainda sem os 30%']].map(k=>`<div><strong>${k[0]}</strong><span>${k[1]}</span></div>`).join('');
$('dev').innerHTML=V.filter(x=>x.n.toLowerCase().includes(q)).map(x=>{const g=pago(x),t=x.v*.3-g;let w='30% garantidos, saldo no evento';if(t>.005&&x.d){const [y,m,d]=x.d.split('-').map(Number),l=new Date(y,m-1,d-30),k=iso(l)<iso(new Date());w=`<span class="warn">${k?'30% venceu em':'Faltam '+rc(t)+' para os 30%, até'} ${br(iso(l))}</span>`}return `<div class="dev"><span><b>${E(x.n)}</b><small>Evento em ${br(x.d)}, total ${rc(x.v)}</small></span><button data-p="${x.id}">Registrar</button><div class="meta"><i class="r" style="width:${100*g/x.v}%"></i></div><div class="ml"><span>${rc(g)} pago, <b>${rc(x.v-g)}</b> a receber</span><span>${w}</span></div></div>`}).join('')||'<p class="vz">Ninguém com saldo a pagar.</p>';
$('rec').innerHTML=D.flatMap(x=>x.p.map((z,i)=>({x,z,i}))).filter(r=>r.x.n.toLowerCase().includes(q)).sort((a,b)=>a.z.d<b.z.d?1:-1).map(({x,z,i})=>`<div class="rec"><span><b>${E(x.n)}</b><small>${br(z.d)}, ${E(z.f)}${z.o?', '+E(z.o):''}</small></span><strong>${rc(z.v)}</strong><button data-x="${x.id}" data-i="${i}" aria-label="Apagar pagamento de ${E(x.n)}">×</button></div>`).join('')||'<p class="vz">Nenhum pagamento registrado.</p>'}
const saldo=()=>{const x=D.find(y=>y.id==$('pc').value);$('ps').textContent=x?`Total ${rc(x.v)}, pago ${rc(pago(x))}, falta ${rc(Math.max(0,x.v-pago(x)))}`:''};
function pagar(id){const C=D.filter(x=>(x.s===5||x.s===6)&&x.v).sort((a,b)=>a.n.localeCompare(b.n));if(!C.length)return say('Nenhum cliente com valor fechado.');if(id!=null&&!C.some(x=>x.id===id))return say('Preencha o valor do evento antes.');$('pc').innerHTML=C.map(x=>`<option value="${x.id}">${E(x.n)}`).join('');if(id!=null)$('pc').value=id;$('pv').value='';$('po').value='';$('pt').value=iso(new Date());saldo();$('pd').showModal();$('pv').focus()}
$('pc').onchange=saldo;$('reg').onclick=()=>pagar();$('px').onclick=()=>$('pd').close();
$('dev').onclick=e=>{const b=e.target.closest('[data-p]');if(b)pagar(b.dataset.p)};
$('rec').onclick=e=>{const b=e.target.closest('[data-x]');if(!b)return;const x=D.find(y=>y.id==b.dataset.x);const z=x?.p[+b.dataset.i];if(z)tx('Pagamento de '+x.n+' apagado.',[{s:'Pagamentos',r:z.r,v:{A:'',B:'',C:'',D:'',E:''}}])};
$('pf').onsubmit=e=>{e.preventDefault();const x=D.find(y=>y.id==$('pc').value),v=+$('pv').value;if(!x||!(v>0))return;const f=x.v-pago(x);$('pd').close();tx(rc(v)+' de '+x.n+(v>f+.005?', acima do saldo de '+rc(Math.max(0,f)):v>f-.005?': quitado':' registrado')+'.',[{s:'Pagamentos',r:livre('Pagamentos','B'),v:{A:br($('pt').value),B:x.n,C:v,D:$('pm').value,E:$('po').value.trim()}}])};
const CP=['fn','fp','fe','fd','fh','fu','fg','fs','fm','fk','fr','fq','fl','fo','xc','xp','xr','aq','av','at0','bq','bv','bt','ct','fv'];let foto='';
const r2=v=>Math.round((v+1e-9)*100)/100,exs=()=>[...$('xe').children].map(l=>({n:l.children[0].value.trim().replace(/\s+/g,' '),v:+l.children[1].value||0})).filter(e=>e.n||e.v),tira=()=>JSON.stringify([CP.map(i=>$(i).value),exs()]);
function novoEx(n='',v=''){const d=document.createElement('div');d.className='xe';d.innerHTML='<input aria-label="Descrição do extra" placeholder="Ex.: mesa extra"><input type="number" min="0" step="0.01" aria-label="Valor do extra" placeholder="R$" style="text-align:right"><button type="button" aria-label="Remover extra">×</button>';d.children[0].value=n;d.children[1].value=v||'';$('xe').append(d);return d}
function contas(auto){const k=(b,t)=>{b=r2(b);const x=r2(b*t/100);return [b,x,r2(b+x)]},A=k($('aq').value*$('av').value,+$('at0').value),B=k($('bq').value*$('bv').value,+$('bt').value),C=k(sum(exs()),+$('ct').value),T=r2(A[2]+B[2]+C[2]);
$('ta').textContent=rc(A[2]);$('tb0').textContent=rc(B[2]);$('tc').textContent=rc(C[2]);
if(auto===true&&T)$('fv').value=T;const v=+$('fv').value||0,g=edit?pago(edit):0,bl=(n,l,a)=>`<p><span>${a}</span><b>${rc(l[0])}</b></p><p><span>Taxa de serviço</span><b>${rc(l[1])}</b></p><p class="t"><span>${n}</span><b>${rc(l[2])}</b></p>`;
$('rsm').innerHTML=(T?bl('Contrato (A)',A,'Sem taxa')+(B[2]?bl('Excedentes (B)',B,'Sem taxa'):'')+(C[2]?bl('Extras (C)',C,'Subtotal'):''):'')+`<p class="g"><span>Total geral</span><b>${rc(v)}</b></p><p><span>Recebido</span><b>${rc(g)}</b></p><p><span>A receber</span><b>${rc(Math.max(0,v-g))}</b></p>`;$('fvs').textContent=!T?'Preencha A, B ou C para calcular, ou digite o valor.':Math.abs(T-v)>.004?'O cálculo de A, B e C dá '+rc(T)+'.':'Vem do cálculo. Pode mudar se precisar.';$('fml').hidden=+$('fs').value!==7;return T}
function open(x){if(!G)return;edit=x||null;$('fn').setCustomValidity('');$('ft').textContent=x?x.n:'Novo cliente';const S=(i,v)=>{const e=$(i);if(v&&![...e.options].some(o=>o.value===v))e.add(new Option(v,v));e.value=v||''},y=x||{};
$('xc').hidden=!!LK;$('xw').hidden=!LK;$('fz').style.display=y.u?'':'none';if(y.u)$('fz').href='https://wa.me/'+y.u;
$('fn').value=y.n||'';$('fs').value=y.s||1;S('fk',x?x.k:'Casamento');$('fp').value=telBR(y.tel);$('fe').value=y.em||'';$('fd').value=y.d||'';$('fh').value=hr0(y.h);$('fg').value=num(y.g)||'';$('fv').value=y.v||'';S('fm',y.m);$('fo').value=y.o||'';S('fu',y.t);S('fl',y.l||'A definir');S('fr',y.or);S('fq',y.pc||'A definir');
$('xp').value=y.pr||'';$('xr').value=y.pt||'';$('xc').value=y.dc||'';$('xc').disabled=!G.Contratos;$('xs').textContent=LK?'':G.Contratos?'Só aparece para quem entra com login de coordenação.':'Não consegui abrir agora. Feche e toque em Atualizar.';
$('aq').value=y.aq||'';$('av').value=y.av||'';$('at0').value=y.at??13;$('bq').value=y.bq||'';$('bv').value=y.bv||'';$('bt').value=y.bt??13;$('ct').value=y.ct??13;$('xe').textContent='';(y.ex||[]).forEach(e=>novoEx(e.n,e.v));
contas();foto=tira();$('fx').textContent='Cancelar';$('dlg').showModal();document.querySelector('.fb').scrollTop=0}
const hr0=h=>/^\d{1,2}:\d\d/.test(h||'')?h.split(':').slice(0,2).join(':').padStart(5,'0'):'';
function sai(e){e?.preventDefault?.();if(tira()!==foto&&$('fx').textContent==='Cancelar'){$('fx').textContent='Sair sem salvar?';return}$('dlg').close()}
$('dlg').addEventListener('cancel',sai);$('f').addEventListener('input',e=>{$('fx').textContent='Cancelar';contas(!!e.target.closest('#calc')&&e.target.id!=='fv')});
$('xm').onclick=()=>novoEx().children[0].focus();$('xe').onclick=e=>{const b=e.target.closest('button');if(b){b.parentNode.remove();contas(true)}};
$('fs').innerHTML=ST.map((s,i)=>i?`<option value="${i}">${s[0]}`:'').join('');
$('board').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const x=D.find(y=>y.id==b.closest('.card').dataset.id),a=b.dataset.a;
if(a==='ver')open(x);if(a==='vai')move(x.id,x.s+1);if(a==='perde')move(x.id,7,x.s===3?'Declinou da proposta':'');if(a==='volta')move(x.id,x.a);if(a==='paga')x.v?pagar(x.id):say('Preencha o valor do evento antes.');};
$('cal').onclick=e=>{const b=e.target.closest('.ev');if(b)open(D.find(x=>x.id==b.dataset.id))};
const B=$('board'),clear=()=>B.querySelectorAll('.over').forEach(l=>l.classList.remove('over'));
B.addEventListener('dragstart',e=>{const c=e.target.closest('.card');if(!c)return;dr=c.dataset.id;c.classList.add('drag');e.dataTransfer.setData('text/plain',dr);e.dataTransfer.effectAllowed='move'});
B.addEventListener('dragover',e=>{const l=e.target.closest('.lane');if(dr===null||!l)return;e.preventDefault();if(!l.classList.contains('over')){clear();l.classList.add('over')}const r=B.getBoundingClientRect();if(e.clientX>r.right-60)B.scrollLeft+=14;if(e.clientX<r.left+60)B.scrollLeft-=14});
B.addEventListener('drop',e=>{const l=e.target.closest('.lane');if(!l||dr===null)return;e.preventDefault();const i=dr,x=D.find(y=>y.id===i);dr=null;clear();if(x)move(i,+l.dataset.s,x.s===3?'Declinou da proposta':'')});
B.addEventListener('dragend',()=>{dr=null;clear();B.querySelectorAll('.drag').forEach(c=>c.classList.remove('drag'))});
$('novo').onclick=()=>open();$('fx').onclick=sai;$('busca').oninput=draw;
$('tu').onclick=()=>{const f=desf;desf=null;$('toast').hidden=true;f?.()};
$('fn').oninput=()=>$('fn').setCustomValidity('');
$('f').onsubmit=e=>{e.preventDefault();const n=$('fn').value.trim().replace(/\s+/g,' ');if(!n||!G)return;
const x=edit?D.find(y=>y.id===edit.id&&y.n===edit.n):null;if(edit&&!x){$('dlg').close();return say('Este cliente mudou na planilha. Abra de novo para editar.')}
if(D.some(y=>y!==x&&y.r&&chave(y.n)===chave(n))){$('fn').setCustomValidity('Já existe um cliente com esse nome. Coloque o sobrenome para diferenciar.');$('fn').reportValidity();return}
if(x&&!G.Contratos&&!LK&&n!==x.n){$('fn').setCustomValidity('Não dá para trocar o nome agora. Feche, toque em Atualizar e tente de novo.');$('fn').reportValidity();return}
const s=+$('fs').value,m=s===7?$('fm').value||'Sem retorno':'',N={n,s,k:$('fk').value,tel:$('fp').value.trim(),em:$('fe').value.trim(),d:$('fd').value,h:$('fh').value,t:$('fu').value,l:$('fl').value,g:$('fg').value,v:+$('fv').value||0,o:$('fo').value.trim(),or:$('fr').value,pc:$('fq').value},ops=[],e0=edit||{},V=i=>+$(i).value||0,X=exs();$('dlg').close();
const fi={AN:[N.pc==='A definir'?'':N.pc,e0.pc==='A definir'?'':e0.pc],AO:[V('aq'),e0.aq],AP:[V('av'),e0.av],AQ:[$('at0').value===''?0:V('at0'),e0.at??13],AR:[V('bq'),e0.bq],AS:[V('bv'),e0.bv],AT:[$('bt').value===''?0:V('bt'),e0.bt??13],AU:[escEx(X),escEx(e0.ex||[])],AV:[$('ct').value===''?0:V('ct'),e0.ct??13],AW:[$('xp').value.trim(),e0.pr],AX:[$('xr').value.trim(),e0.pt]},ficha=o=>{for(const c in fi){const [a,b]=fi[c];if(String(a||'')!==String(b||''))o[c]=['AQ','AT','AV'].includes(c)?a:a||''}},dc=$('xc').value.trim(),priv=()=>{if(!G.Contratos)return;const o={};if(x?.dr&&n!==x.n)o.A=n;if(dc!==(e0.dc||'')){o.A=n;o.B=dc;o.C=hj()}if(Object.keys(o).length)ops.push({s:'Contratos',r:x?.dr||livre('Contratos','A',2),v:o})};
if(!x||!x.r){const y={...(x||{}),...N},o=cadastro(y,s,m);if(!x)o.v.O=N.o;else if(N.o!==x.o)o.v.O=[N.o,o.v.O].filter(Boolean).join(' ');ficha(o.v);ops.push(o);if((s===5||s===6)&&N.d)ops.push(novoEv(y));priv();return tx(n+' foi cadastrado em '+ST[s][0]+'.',ops)}
const v={},w={},dif=(a,b)=>String(a||'')!==String(b||''),h0=hr0(e0.h);
if(dif(n,x.n)){v.B=n;w.H=n;x.p.forEach(z=>ops.push({s:'Pagamentos',r:z.r,v:{B:n}}))}
if(dif(N.tel,telBR(e0.tel))){v.C=N.tel;w.J=N.tel}if(dif(N.em,e0.em))v.E=N.em;if(dif(N.k,e0.k)){v.G=N.k;w.G=N.k}
if(dif(N.d,e0.d)){v.H=N.d?br(N.d):'';if(N.d)w.A=br(N.d)}if(dif(N.h,h0)){v.I=N.h;w.C=N.h}if(dif(N.g,num(e0.g)||'')){v.J=N.g;w.N=N.g}
if(Math.abs(N.v-e0.v)>.004){v.N=N.v||'';w.P=N.v||''}if(dif(N.o,e0.o))v.O=N.o;if(dif(N.t,e0.t))v.AL=N.t;if(dif(N.l,e0.l)){v.AM=N.l==='A definir'?'':N.l;w.L=N.l}
if(s!==e0.s){Object.assign(v,s===7?perda(x,m):{K:ST[s][0],AD:hj(),AE:'',AF:''});if(s===6&&!get('Clientes',x.r,'X'))v.X=hj();w.E=SEV[s]}else if(s===7&&dif(m,e0.m)&&x.K==='Perdido')v.AE=m;
if(dif(N.or,e0.or))v.F=N.or;if(dif(N.pc,e0.pc))w.O=N.pc;ficha(v);
if(Object.keys(v).length)ops.unshift({s:'Clientes',r:x.r,v});if(x.ev&&Object.keys(w).length)ops.push({s:'Eventos',r:x.ev,v:w});if(!x.ev&&(s===5||s===6)&&N.d)ops.push(novoEv({...x,...N}));
priv();if(!ops.length)return say('Nada mudou.');tx(n+' foi atualizado.',ops)};
const TL={inicio:'Início',funil:'Funil',calendario:'Calendário',vendas:'Vendas',pagamentos:'Pagamentos',clientes:'Clientes'};
function route(){const k=location.hash.slice(1),h=TL[k]?k:'inicio';Object.keys(TL).forEach(i=>$(i).hidden=i!==h);$('tit').textContent=TL[h];document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}
addEventListener('hashchange',()=>{if(/chave=/.test(location.hash))location.reload();else route()});
$('at').onclick=()=>carrega();$('sb').onclick=()=>{estado('Carregando os seus eventos…');carrega(true)};
function liga(){const q=new URLSearchParams(location.hash.slice(1));if(q.has('access_token')||q.has('error_code')){history.replaceState(null,'',location.pathname);
if(q.get('type')==='recovery'&&q.has('access_token')){guarda({access_token:q.get('access_token'),refresh_token:q.get('refresh_token'),expires_in:+q.get('expires_in')});modo(1);return}
if(q.has('error_code'))$('li').textContent='Esse link venceu ou já foi usado. Toque em Esqueci a senha para receber outro.'}
let c=/(?:^#|&)chave=([\w-]{40,})/.exec(location.hash)?.[1]||'';try{if(c)localStorage.setItem('cb-link',c);else c=localStorage.getItem('cb-link')||''}catch{}
if(c){LK=c;entra();return}try{S=JSON.parse(localStorage.getItem('cb-eventos'))}catch{}if(S?.r)entra();else{S=null}}
setInterval(()=>{if(!document.hidden&&G)carrega()},30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&G)carrega()});
liga();route();
}
