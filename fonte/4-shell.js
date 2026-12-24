/* ===== navegação e casca ===== */
let AREA='inicio',SUB='painel',PTAB=null,DATA=hoje();
const perfilAt=()=>{const p=papelAt();return PERFIS[p]?p:null};
const areasVis=()=>{const l=AREAS_PAPEL[papelAt()];return l?AREAS.filter(a=>l.includes(a.id)):AREAS};
function ajustaNav(){const pf=perfilAt();if(pf){if(!PTAB||!PERFIS[pf].tabs.some(t=>t[0]===PTAB))PTAB=PERFIS[pf].tabs[0][0];return}
  const v=areasVis();if(!v.some(a=>a.id===AREA)){AREA=v[0].id;SUB=v[0].subs[0][0]}}
function corAt(){const pf=perfilAt();if(pf)return [PERFIS[pf].cor,PERFIS[pf].ct];const a=AREAS.find(x=>x.id===AREA);return [a.cor,a.ct]}
function setCor(){const [c,t]=corAt();document.documentElement.style.setProperty('--c',c);document.documentElement.style.setProperty('--ct',t);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=mob?c:'#141A2E'}
function go(a,s){AREA=a;const ar=AREAS.find(x=>x.id===a);SUB=s||ar.subs[0][0];fecha();render();scrollTo(0,0)}
function render(){const app=$('app');
  if(GATE){document.documentElement.style.setProperty('--c','#B07D1E');app.innerHTML=telaGate();ligaGate();return}
  setCor();const pf=perfilAt();
  app.innerHTML=pf?cascaPerfil(pf):cascaEscritorio();RCONT=0;
  try{(pf?VIEWS[PTAB]:VIEWS[AREA+'_'+SUB]||VIEWS.vazio)()}catch(e){console.error(e);$('main').innerHTML=`<div class="alert bad">Algo deu errado nesta tela: ${esc(e.message)}</div>`}
  marcaSync();resolveFotos();const ol=$('olho');if(ol)ol.style.display=RCONT?'':'none';const sb=document.querySelector('.subs .sub.on');if(sb&&sb.parentElement)sb.parentElement.scrollLeft=Math.max(0,sb.offsetLeft-16)}
function syncChip(){const [c,t]=syncInfo();return `<button class="chip-sync" data-a="syncInfo" title="${esc(t)}"><i id="syncDot" style="background:${c}"></i><span id="syncTxt" class="hide-m">${esc(t)}</span></button>`}
function verComo(){if(MODO!=='local')return '';return `<select id="verComo" aria-label="Ver o app como" style="width:auto;min-height:34px;padding:5px 10px;border-radius:99px;background:rgba(0,0,0,.22);color:#fff;border:0;font-size:13px;font-weight:600">
  ${[['','Escritório'],['vendedor','Vendedor'],['motorista','Entregador'],['cliente','Portal do cliente']].map(([v,n])=>`<option value="${v}" style="color:#000" ${(VER||'')===v?'selected':''}>Ver como: ${n}</option>`).join('')}</select>`}
function cascaEscritorio(){const vis=areasVis(),a=AREAS.find(x=>x.id===AREA);
  const nav=vis.map(x=>`<button class="nav ${x.id===AREA?'on':''}" style="--a:${x.cor}" data-go="${x.id}"><span class="dot">${ic(x.ic,17)}</span>${x.nome}${x.id==='fiscal'?' <span class="tag" style="margin-left:auto;background:#262F4B;color:#AEB5C8">em breve</span>':''}</button>`).join('');
  const prim=vis.slice(0,4),resto=vis.slice(4);
  return `<div class="shell"><aside class="side"><div class="brand"><img class="lg" src="logo.svg" alt="Fornada"><div><b>Fornada</b><small>${esc(S.empresa||'Minha fábrica')}</small></div></div>
   ${nav}<div class="sep"></div>
   <button class="nav" style="--a:#8D95AB" data-a="config"><span class="dot">${ic('cfg',17)}</span>Empresa e equipe</button>
   ${mostraInst()?`<button class="nav instbtn" style="--a:#D9A441" data-a="instalar"><span class="dot">${ic('baixar',17)}</span>Instalar o app</button>`:''}
   <button class="nav" style="--a:#8D95AB" data-a="sair"><span class="dot">${ic('sair',17)}</span>${MODO==='local'?'Sair do teste':'Sair'}</button>
   <div class="foot">${MODO==='local'?'Modo teste com dados de exemplo inventados.':esc(USER&&USER.email||'')+' · '+PAPEIS[PAPEL]}</div></aside>
  <div class="main"><header class="hero"><div class="row1"><div class="ico">${ic(a.ic)}</div><div><h1>${a.nome}</h1><p>${a.desc}</p></div>
   <div class="acts"><button class="chip-sync" id="olho" data-a="olho" style="display:none" aria-label="${OCULTO?'Mostrar valores':'Esconder valores'}" title="${OCULTO?'Mostrar valores':'Esconder valores'}">${ic(OCULTO?'olhox':'olho',16)}<span class="hide-m">${OCULTO?'Mostrar valores':'Esconder valores'}</span></button>${mostraInst()?`<button class="chip-sync instbtn" data-a="instalar" aria-label="Instalar o app" style="background:#F2C46B;color:#2A1C05;font-weight:700">${ic('baixar',16)}<span>Instalar</span></button>`:''}${verComo()}${syncChip()}<button class="chip-sync only-m" data-a="config" aria-label="Empresa e equipe">${ic('cfg',16)}</button></div></div>
   ${a.subs.length>1?`<nav class="subs">${a.subs.map(([id,n])=>`<button class="sub ${id===SUB?'on':''}" data-sub="${id}">${n}</button>`).join('')}</nav>`:'<div style="height:16px"></div>'}</header>
   <main class="content" id="main"></main></div></div>
  <nav class="bot">${prim.map(x=>`<button class="${x.id===AREA?'on':''}" style="--a:${x.cor}" data-go="${x.id}"><span class="bd">${ic(x.ic)}</span><span>${{inicio:'Início',comercial:'Comercial',logistica:'Logística',producao:'Produção'}[x.id]||x.nome.split(' ')[0]}</span></button>`).join('')}
   ${resto.length?`<button class="${resto.some(x=>x.id===AREA)?'on':''}" style="--a:${(resto.find(x=>x.id===AREA)||resto[0]).cor}" data-a="maisAreas"><span class="bd">${ic('mais')}</span>Mais</button>`:''}</nav>`}
function cascaPerfil(pf){const P=PERFIS[pf];const tab=P.tabs.find(t=>t[0]===PTAB);
  const nome=pf==='cliente'?cliOf(cliAtual()).nome:(USER&&USER.user_metadata&&USER.user_metadata.full_name)||P.nome;
  return `<div class="shell" style="grid-template-columns:1fr"><div class="main">
  <header class="hero" style="padding-bottom:16px"><div class="row1"><div class="ico">${ic(tab[2])}</div><div><h1>${tab[1]}</h1><p style="display:block">${esc(P.nome)} · ${esc(nome)}</p></div>
   <div class="acts"><button class="chip-sync" id="olho" data-a="olho" style="display:none" aria-label="${OCULTO?'Mostrar valores':'Esconder valores'}" title="${OCULTO?'Mostrar valores':'Esconder valores'}">${ic(OCULTO?'olhox':'olho',16)}<span class="hide-m">${OCULTO?'Mostrar valores':'Esconder valores'}</span></button>${mostraInst()?`<button class="chip-sync instbtn" data-a="instalar" aria-label="Instalar o app" style="background:#F2C46B;color:#2A1C05;font-weight:700">${ic('baixar',16)}<span>Instalar</span></button>`:''}${verComo()}${syncChip()}<button class="chip-sync" data-a="menuPerfil" aria-label="Menu">${ic('mais',16)}</button></div></div>
   <nav class="subs hide-m" style="padding-top:14px">${P.tabs.map(([id,n])=>`<button class="sub ${id===PTAB?'on':''}" style="border-radius:12px" data-ptab="${id}">${n}</button>`).join('')}</nav></header>
  <main class="content" id="main" style="max-width:860px;margin:0 auto"></main></div></div>
  <nav class="bot" style="--a:${P.cor}">${P.tabs.map(([id,n,i,curto])=>`<button class="${id===PTAB?'on':''}" style="--a:${P.cor}" data-ptab="${id}"><span class="bd">${ic(i)}</span><span>${curto||n}</span></button>`).join('')}</nav>`}

/* folhas (modais) */
function sheet(html,wide){fecha();const o=document.createElement('div');o.className='ov';o.innerHTML=`<div class="sheet ${wide?'wide':''}" role="dialog" aria-modal="true">${html}</div>`;document.body.appendChild(o);
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x]'))fecha()});setTimeout(()=>resolveFotos(o),0);const f=o.querySelector('input,select,textarea');if(f&&!mob)setTimeout(()=>f.focus(),50);return o.firstChild}
function fecha(){document.querySelectorAll('.ov').forEach(o=>o.remove())}
function confirma(msg,ok,txt='Confirmar',perigo){const s=sheet(`<h3>${msg}</h3><div class="btns"><button class="btn ${perigo?'danger':''}" id="okc" style="flex:1">${txt}</button><button class="btn ghost" data-x>Cancelar</button></div>`);s.querySelector('#okc').onclick=()=>{fecha();ok()}}
const empty=(icn,t,btn)=>`<div class="empty">${ic(icn)}<div>${t}</div>${btn||''}</div>`;
const kpi=(l,v,s,icn,cor)=>`<div class="card kpi" style="${cor?'--k:'+cor:''}"><div class="bub">${ic(icn,18)}</div><div class="l">${l}</div><div class="v">${v}</div>${s?`<div class="s">${s}</div>`:''}</div>`;
const tagSt=st=>`<span class="tag ${STP[st][1]}">${STP[st][0]}</span>`;
const opts=(arr,sel,vazioTxt)=>(vazioTxt!=null?`<option value="">${vazioTxt}</option>`:'')+arr.map(([v,n])=>`<option value="${esc(v)}" ${String(v)===String(sel)?'selected':''}>${esc(n)}</option>`).join('');
const fval=(f,n)=>{const e=f.elements[n];return e?e.value.trim():''};
/* busca de lista (pedidos, produtos, equipamentos, chamados): filtra sem perder o foco */
const BUSCAS={};
function campoBusca(chave,ph){return `<input id="busca_${chave}" class="busca" type="search" placeholder="${ph}" value="${esc(BUSCAS[chave]||'')}" aria-label="${ph}">`}
function ligaBusca(chave){const b=$('busca_'+chave);if(!b)return;b.oninput=()=>{BUSCAS[chave]=b.value;const p=b.selectionStart;render();const n=$('busca_'+chave);if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}}}
const bateBusca=(chave,txt)=>{const q=(BUSCAS[chave]||'').toLowerCase().trim();return !q||String(txt).toLowerCase().includes(q)};

/* foto comprimida e assinatura */
function lerFoto(file,max=720){return new Promise(res=>{if(!file)return res('');const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',0.62))};im.onerror=()=>res('');im.src=r.result};r.readAsDataURL(file)})}
function campoFoto(id,val,rot='Foto'){return `<label>${rot}</label><input type="file" accept="image/*" capture="environment" id="${id}"><img id="${id}_v" class="ph" style="margin-top:8px;${val?'':'display:none'}" ${imgSrc(val)} alt="${esc(rot)}">`}
function ligaFoto(id,cb){const i=$(id);if(!i)return;i.onchange=async()=>{const d=await lerFoto(i.files[0]);const v=$(id+'_v');if(d){v.src=d;v.style.display='block'}cb(d)}}
function assinatura(cv){const ctx=cv.getContext('2d');const r=()=>{const b=cv.getBoundingClientRect();cv.width=b.width*2;cv.height=b.height*2;ctx.scale(2,2);ctx.lineWidth=2.2;ctx.lineCap='round';ctx.strokeStyle='#141A2E'};r();let on=false,vazio=true;
  const p=e=>{const b=cv.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
  cv.addEventListener('pointerdown',e=>{on=true;vazio=false;try{cv.setPointerCapture(e.pointerId)}catch(x){}const [x,y]=p(e);ctx.beginPath();ctx.moveTo(x,y)});cv.addEventListener('pointermove',e=>{if(!on)return;const [x,y]=p(e);ctx.lineTo(x,y);ctx.stroke()});cv.addEventListener('pointerup',()=>on=false);cv.addEventListener('pointercancel',()=>on=false);
  return {limpa(){ctx.clearRect(0,0,cv.width,cv.height);vazio=true},dado(){return vazio?'':cv.toDataURL('image/png')},vazio:()=>vazio}}
function mapsUrl(c){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([c.end,c.bairro,c.cidade].filter(Boolean).join(', '))}
function rotaUrl(cls){const ad=c=>[c.end,c.bairro,c.cidade].filter(Boolean).join(', ');if(!cls.length)return '#';const o=S.cfg.fabrica||'';const d=ad(cls[cls.length-1]);const w=cls.slice(0,-1).slice(0,9).map(ad).join('|');
  return 'https://www.google.com/maps/dir/?api=1'+(o?'&origin='+encodeURIComponent(o):'')+'&destination='+encodeURIComponent(d)+(w?'&waypoints='+encodeURIComponent(w):'')+'&travelmode=driving'}

/* ===== tela de entrada (cabe numa tela, sem rolar) ===== */
const logoBig=()=>`<img class="lg" src="logo.svg" alt="Fornada — cesto de pães">`;
function telaGate(){
  if(GATE==='carregando')return `<div class="gate"><div class="gbox">${logoBig()}<p style="margin-top:16px">Abrindo o Fornada…</p></div></div>`;
  if(GATE==='login')return `<div class="gate"><div class="gbox">${logoBig()}<h1>Fornada</h1><p>Gestão da fábrica de pão congelado: do pedido da padaria à entrega no caminhão.</p>
   <div class="pills">${AREAS.slice(1,7).map(a=>`<span style="--a:${a.cor}">${a.nome}</span>`).join('')}</div>
   <button class="btn cta full" data-a="google" style="padding:13px">${ic('user',18)} Entrar com Google</button>
   <button class="btn ghost full" style="margin-top:10px" data-a="local">Testar com dados de exemplo</button>
   <button class="btn ghost full instbtn" style="margin-top:10px;display:${mostraInst()?'':'none'}" data-a="instalar">${ic('baixar',18)} Instalar o app</button>
   <p class="note">No teste os dados ficam só neste aparelho. Com login, escritório, vendedor, entregador e clientes veem tudo ao vivo.</p>
   <p class="note"><a href="privacidade.html">Privacidade</a> · <a href="termos.html">Termos</a></p></div></div>`;
  if(GATE==='pendente'){const p=(MINHAS||[]).find(a=>a.papel==='pendente');return `<div class="gate"><div class="gbox">${logoBig()}<h1 style="font-size:26px">Pedido enviado</h1><p>Você pediu para entrar em <b>${esc(p?p.nome:'uma fábrica')}</b>. Assim que o dono liberar o seu acesso, toque em Atualizar.</p>
   <button class="btn cta full" data-a="atualizarGate">Atualizar</button><button class="btn ghost full" style="margin-top:10px" data-a="empresasGate">Criar ou entrar em outra fábrica</button><button class="btn ghost full" style="margin-top:10px" data-a="sair">Sair</button></div></div>`}
  return `<div class="gate"><div class="gbox">${logoBig()}<h1 style="font-size:26px">Suas fábricas</h1><p>${esc(USER&&USER.email||'')}</p>
   <div class="card">${(MINHAS||[]).map(a=>`<button class="row" style="width:100%;border:0;background:none;cursor:pointer;text-align:left" data-emp="${a.id}"><div class="av">${ini(a.nome)}</div><div class="grow"><div class="t">${esc(a.nome)}</div><div class="s">${PAPEIS[a.papel]}</div></div>${ic('check')}</button>`).join('')||'<div class="muted small">Você ainda não está em nenhuma fábrica.</div>'}
   <form id="fnova" style="margin-top:8px"><label for="nn">Cadastrar minha fábrica</label><div style="display:flex;gap:8px"><input id="nn" required placeholder="Nome da fábrica"><button class="btn" type="submit" style="--c:#B07D1E">Criar</button></div></form>
   <form id="fcod"><label for="cc">Entrar com o código que recebeu</label><div style="display:flex;gap:8px"><input id="cc" required placeholder="Ex.: 4F7K2A" style="text-transform:uppercase"><button class="btn ghost" type="submit">Entrar</button></div></form></div>
   <button class="btn ghost full" style="margin-top:12px" data-a="sair">Sair</button></div></div>`}
function ligaGate(){const fn=$('fnova');if(fn)fn.onsubmit=async e=>{e.preventDefault();const nome=$('nn').value.trim();const id=crypto.randomUUID();
   const {error}=await SB.from('pao_empresas').insert({id,nome,dono:USER.id});if(error)return toast('Não consegui criar: '+error.message);
   const {data}=await SB.from('pao_empresas').select('id,nome,codigo,dono').eq('id',id).single();toast('Fábrica criada');carregarEmpresa(Object.assign({papel:'dono'},data))};
  const fc=$('fcod');if(fc)fc.onsubmit=async e=>{e.preventDefault();const {data,error}=await SB.rpc('pao_entrar_codigo',{cod:$('cc').value});if(error)return toast('Erro: '+error.message);if(!data)return toast('Código não encontrado');await listarEmpresas();const a=(MINHAS||[]).find(x=>x.id===data);if(a&&a.papel!=='pendente')return carregarEmpresa(a);GATE='pendente';render()}}

/* cliques */
document.addEventListener('click',e=>{const t=e.target.closest('[data-go],[data-sub],[data-ptab],[data-a],[data-emp]');if(!t)return;
  if(t.dataset.go)return go(t.dataset.go);if(t.dataset.sub){SUB=t.dataset.sub;render();return}if(t.dataset.ptab){PTAB=t.dataset.ptab;render();scrollTo(0,0);return}
  if(t.dataset.emp){const a=MINHAS.find(x=>x.id===t.dataset.emp);if(a&&a.papel==='pendente'){GATE='pendente';render();return}return carregarEmpresa(a)}
  const f=ACOES[t.dataset.a];if(f){e.preventDefault();f(t)}});
document.addEventListener('change',e=>{if(e.target.id==='verComo'){VER=e.target.value||null;try{VER?localStorage.setItem('fornada_ver',VER):localStorage.removeItem('fornada_ver')}catch(x){}PTAB=null;ajustaNav();render()}});
const ACOES={google:entrarGoogle,local:entrarLocal,sair:()=>confirma(MODO==='local'?'Sair do modo teste?':'Sair da sua conta?',sair,'Sair'),instalar,atualizarGate:posLogin,empresasGate:()=>{GATE='empresas';render()},
 syncInfo:()=>{const [,t]=syncInfo();toast(t)},
 maisAreas:()=>{const vis=areasVis().slice(4);sheet(`<h3>Mais áreas</h3>${vis.map(x=>`<button class="nav" style="--a:${x.cor};color:var(--txt)" data-go="${x.id}"><span class="dot" style="color:${x.cor}">${ic(x.ic,17)}</span>${x.nome}</button>`).join('')}
   <button class="nav" style="--a:#5E6679;color:var(--txt)" data-a="config"><span class="dot">${ic('cfg',17)}</span>Empresa e equipe</button>
   ${mostraInst()?`<button class="nav instbtn" style="--a:#B07D1E;color:var(--txt)" data-a="instalar"><span class="dot">${ic('baixar',17)}</span>Instalar o app</button>`:''}
   <button class="nav" style="--a:#5E6679;color:var(--txt)" data-a="sair"><span class="dot">${ic('sair',17)}</span>Sair</button>`)},
 menuPerfil:()=>sheet(`<h3>Menu</h3>${PAPEL&&PERFIS[PAPEL]&&MODO==='nuvem'?`<p class="muted small">${esc(USER.email)} · ${PAPEIS[PAPEL]}</p>`:''}
   ${MODO==='local'&&VER==='cliente'?`<label for="vcli">Ver o portal como o cliente</label><select id="vcli">${opts(S.clientes.map(c=>[c.id,c.nome]),cliAtual())}</select>`:''}
   ${mostraInst()?`<button class="btn soft full instbtn" style="margin-top:12px" data-a="instalar">${ic('baixar',18)} Instalar o app</button>`:''}
   ${MODO==='nuvem'&&EMP?`<button class="btn ghost full" style="margin-top:10px" data-a="excluirConta">Excluir minha conta</button>`:''}
   <button class="btn ghost full" style="margin-top:10px" data-a="sair">${ic('sair',18)} Sair</button><p class="note"><a href="privacidade.html">Privacidade</a> · <a href="termos.html">Termos</a></p>`)
};
document.addEventListener('change',e=>{if(e.target.id==='vcli'){S.verCli=e.target.value;salvarLocal();fecha();render()}});
