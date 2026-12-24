/* ===== telas ===== */
const VIEWS={vazio(){$('main').innerHTML=empty('alerta','Tela não encontrada')}};
const M=()=>$('main');

/* ---------- Início ---------- */
VIEWS.inicio_painel=()=>{const t=hoje(),m=mesDe(t);const dia=pedidosDoDia(t),novos=S.pedidos.filter(p=>p.st==='novo');
  const venMes=sum(S.pedidos.filter(p=>p.st!=='cancelado'&&mesDe(p.data)===m),totPed);
  const receber=S.pedidos.filter(p=>p.st==='entregue'&&!p.pago),venc=receber.filter(p=>vencPed(p)<t);
  const chAb=S.chamados.filter(c=>c.st!=='resolvido');const tempAlta=ativos(S.camaras).map(c=>ultTemp(c.id)).filter(u=>u&&u.data>=addD(t,-1)&&tempFora(u));const semLeit=new Date().getHours()>=9?ativos(S.camaras).filter(c=>{const u=ultTemp(c.id);return !u||u.data<t}):[];
  const vencLote=S.lotes.filter(l=>l.val&&l.val<=addD(t,7)&&l.val>=t);
  const alertas=[];
  if(novos.length)alertas.push(['warn',`${novos.length} pedido(s) novo(s) esperando aceite`,'comercial','pedidos']);
  if(venc.length)alertas.push(['bad',`${venc.length} conta(s) vencida(s), somando ${R$(sum(venc,totPed))}`,'financeiro','receber']);
  if(chAb.length)alertas.push(['warn',`${chAb.length} chamado(s) de manutenção aberto(s)`,'comodato','chamados']);
  if(tempAlta.length)alertas.push(['bad',tempAlta.length===1?`${camDe(tempAlta[0]).nome} fora da faixa: ${N(tempAlta[0].temp,1)} °C na última leitura`:`${tempAlta.length} câmaras fora da faixa na última leitura`,'producao','camara']);if(semLeit.length)alertas.push(['warn',`${semLeit.length} câmara(s) sem leitura de temperatura hoje`,'producao','camara']);
  if(vencLote.length)alertas.push(['warn',`${vencLote.length} lote(s) vencem nos próximos 7 dias`,'producao','lotes']);
  S.veiculos.forEach(v=>{const c=consumoVeic(v.id);if(c.ultimo&&num(v.meta)>0&&c.ultimo.kml<num(v.meta)*0.85)alertas.push(['warn',`${v.nome}: consumo de ${N(c.ultimo.kml,1)} km/l, abaixo da meta de ${N(v.meta,1)}`,'logistica','combustivel'])});
  const porReg=by(S.regioes,r=>r.nome).map(r=>({r,peds:dia.filter(p=>cliOf(p.cli).reg===r.id)})).filter(x=>x.peds.length);
  M().innerHTML=`${MODO==='local'?`<div class="alert info">${ic('olho')}<div><b>Modo teste.</b> Todos os clientes, preços, custos e números são inventados, só para mostrar como o app funciona. Use "Ver como" no topo para ver as telas do vendedor, do entregador e do portal do cliente.</div></div>`:''}
  <div class="grid g4">${kpi('Pedidos para hoje',dia.length,`${N(sum(dia,pctPed))} pacotes · ${N(sum(dia,kgPed))} kg`,'caixa','#2445A8')}
   ${kpi('Vendas do mês',R$(venMes),'pedidos não cancelados','grafico','#237032')}
   ${kpi('A receber',R$(sum(receber,totPed)),`${venc.length} vencida(s)`,'financeiro',venc.length?'#C92A2A':'#237032')}
   ${kpi('Chamados abertos',chAb.length,'comodato e técnico','ferramenta','#5F3DC4')}</div>
  <div class="grid g2" style="margin-top:14px">
   <div class="card"><h3>${ic('alerta')} O que precisa de atenção</h3>${alertas.length?alertas.map(([k,t,a,s])=>`<button class="row" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);cursor:pointer;text-align:left" data-go2="${a}:${s}"><span class="tag ${k}">${k==='bad'?'Urgente':'Atenção'}</span><div class="grow">${esc(t)}</div>${ic('rota',16)}</button>`).join(''):empty('check','Tudo em dia por aqui.')}</div>
   <div class="card"><h3 style="color:#B23A0B">${ic('logistica')} Entregas de hoje por região</h3>${porReg.length?porReg.map(x=>{const ent=x.peds.filter(p=>p.st==='entregue').length;return `<div class="row"><div class="av" style="background:#FDEEE6;color:#B23A0B">${ini(x.r.nome)}</div><div class="grow"><div class="t">${esc(x.r.nome)}</div><div class="s">${x.peds.length} entrega(s) · ${ent} feita(s) · ${esc(veicOf(x.r.veic).nome)}</div><div class="bar" style="margin-top:6px"><i style="width:${Math.round(ent/x.peds.length*100)}%;background:#B23A0B"></i></div></div></div>`}).join(''):empty('logistica','Nenhuma entrega marcada para hoje.')}</div></div>
  <div class="atalhos">${AREAS.slice(1).filter(a=>areasVis().includes(a)).map(a=>`<button class="card atalho" style="border-left:4px solid ${a.cor}" data-go="${a.id}"><span class="av" style="background:${a.ct};color:${a.cor}">${ic(a.ic,18)}</span><span>${a.nome}</span></button>`).join('')}</div>`;
  M().querySelectorAll('[data-go2]').forEach(b=>b.onclick=()=>{const [a,s]=b.dataset.go2.split(':');go(a,s)})};

/* ---------- Comercial: painel de vendas ---------- */
VIEWS.comercial_painel=()=>{const t=hoje(),m=mesDe(t);const mesP=S.pedidos.filter(p=>p.st!=='cancelado'&&mesDe(p.data)===m);
  const sem=addD(t,-6);const semP=S.pedidos.filter(p=>p.st!=='cancelado'&&p.data>=sem&&p.data<=t);
  const topC=by(S.clientes.map(c=>({c,v:compraMes(c.id)})),x=>-x.v).slice(0,6);const mx=Math.max(1,...topC.map(x=>x.v));
  const porProd=by(S.produtos.map(p=>({p,q:sum(mesP,pd=>sum(pd.itens.filter(i=>i[0]===p.id),i=>i[1]))})),x=>-x.q).filter(x=>x.q>0);const mxp=Math.max(1,...porProd.map(x=>x.q));
  const parados=ativos(S.clientes).map(c=>({c,u:ultimoPedido(c.id)})).filter(x=>!x.u||x.u.data<addD(t,-10));
  const orig=['portal','vendedor','escritorio'].map(o=>[o,mesP.filter(p=>p.origem===o).length]);
  const dias=[];for(let i=13;i>=0;i--){const d=addD(t,-i);dias.push([d,sum(S.pedidos.filter(p=>p.data===d&&p.st!=='cancelado'),totPed)])}const mxd=Math.max(1,...dias.map(d=>d[1]));
  M().innerHTML=`<div class="grid g4">${kpi('Vendas no mês',R$(sum(mesP,totPed)),mesP.length+' pedidos','grafico')}${kpi('Últimos 7 dias',R$(sum(semP,totPed)),semP.length+' pedidos','relogio')}${kpi('Ticket médio',R$(mesP.length?sum(mesP,totPed)/mesP.length:0),'por pedido no mês','comercial')}${kpi('Pacotes no mês',N(sum(mesP,pctPed)),N(sum(mesP,kgPed))+' kg','caixa')}</div>
  <div class="card" style="margin-top:14px"><h3>${ic('grafico')} Vendas por dia (14 dias)</h3><div style="display:flex;align-items:flex-end;gap:6px;height:150px">${dias.map(([d,v])=>`<button type="button" data-dia="${fd(d)}: ${R$(v)}" aria-label="${fd(d)}: ${R$(v)}" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end;background:none;border:0;cursor:pointer;padding:0"><span style="width:100%;max-width:34px;border-radius:7px 7px 3px 3px;background:${d===t?'var(--c)':'color-mix(in srgb,var(--c) 45%,#fff)'};height:${Math.max(2,v/mxd*112)}px"></span><span class="small muted" style="font-size:11px">${pad(dt(d).getDate())}</span></button>`).join('')}</div><p class="note">Hoje: <b>${R$(dias[dias.length-1][1])}</b> · toque numa barra para ver o valor do dia.</p></div>
  <div class="grid g3" style="margin-top:14px">
   <div class="card"><h3>${ic('users')} Quem mais compra no mês</h3>${topC.map(x=>`<div style="margin:9px 0"><div style="display:flex;justify-content:space-between;font-size:14px"><span>${esc(x.c.nome)}</span><b>${R$(x.v)}</b></div><div class="bar"><i style="width:${x.v/mx*100}%"></i></div></div>`).join('')}</div>
   <div class="card"><h3>${ic('caixa')} Produtos mais pedidos</h3>${porProd.slice(0,7).map(x=>`<div style="margin:9px 0"><div style="display:flex;justify-content:space-between;font-size:14px"><span>${esc(x.p.nome)}</span><b>${N(x.q)} pct</b></div><div class="bar"><i style="width:${x.q/mxp*100}%"></i></div></div>`).join('')||empty('caixa','Sem pedidos no mês.')}</div>
   <div class="card"><h3>${ic('nuvem')} De onde vêm os pedidos</h3>${orig.map(([o,q])=>`<div class="row"><span class="tag ar">${ORIG[o]}</span><div class="grow"></div><b>${q}</b></div>`).join('')}
    <h3 style="margin-top:14px">${ic('alerta')} Sem pedir há mais de 10 dias</h3>${parados.slice(0,6).map(x=>`<div class="row"><div class="grow"><div class="t">${esc(x.c.nome)}</div><div class="s">${x.u?'último em '+fd(x.u.data):'nunca pediu'}</div></div></div>`).join('')||'<div class="muted small">Todos os clientes pediram recentemente.</div>'}</div></div>`;
  M().querySelectorAll('[data-dia]').forEach(b=>b.onclick=()=>toast(b.dataset.dia))};

/* ---------- Comercial: pedidos ---------- */
let FST='abertos';
VIEWS.comercial_pedidos=()=>{const t=hoje();let l=S.pedidos.slice();
  if(FST==='abertos')l=l.filter(p=>!['entregue','cancelado'].includes(p.st));else if(FST==='novos')l=l.filter(p=>p.st==='novo');else if(FST==='dia')l=l.filter(p=>p.data===DATA);else if(FST==='entregues')l=l.filter(p=>p.st==='entregue').slice(-200);
  l=by(l,p=>p.data+(p.criado||'')).reverse().filter(p=>bateBusca('pedidos',cliOf(p.cli).nome+' #'+(p.n||'')+' '+(ORIG[p.origem]||'')+' '+(regOf(cliOf(p.cli).reg)||{}).nome));
  M().innerHTML=`<div class="toolbar"><div class="seg">${[['novos','Novos'],['abertos','Em aberto'],['dia','Por dia'],['entregues','Entregues']].map(([v,n])=>`<button class="${FST===v?'on':''}" data-fst="${v}">${n}</button>`).join('')}</div>
   ${FST==='dia'?`<input type="date" id="fdia" value="${DATA}" style="width:auto">`:''}${campoBusca('pedidos','Buscar cliente/nº')}<div class="sp"></div>${pode('pedido')?`<button class="btn" data-a="novoPedido">${ic('plus',18)} Novo pedido</button>`:''}</div>
  <div class="card">${l.length?`<div class="scroll tblwrap"><table class="tbl"><thead><tr><th>Nº</th><th>Cliente</th><th>Entrega</th><th>Origem</th><th class="n">Pacotes</th><th class="n">Total</th><th>Situação</th><th></th></tr></thead><tbody>
   ${l.map(p=>`<tr><td class="muted">#${p.n||String(p.id).slice(-4)}</td><td><b>${esc(cliOf(p.cli).nome)}</b><div class="small muted">${esc((regOf(cliOf(p.cli).reg)||{}).nome||'Sem região')}</div></td><td>${fd(p.data)}</td><td><span class="tag">${ORIG[p.origem]||'—'}</span></td><td class="n">${N(pctPed(p))}</td><td class="n b">${R$(totPed(p))}</td><td>${tagSt(p.st)}</td>
   <td class="right">${p.st==='novo'&&pode('pedido')?`<button class="btn sm" data-aceitar="${p.id}">Aceitar</button> `:''}<button class="btn ghost sm" data-ped="${p.id}">Abrir</button></td></tr>`).join('')}</tbody></table></div>
   <div class="mcards">${l.map(p=>`<div class="mcard"><div class="top"><div class="grow"><div class="t">${esc(cliOf(p.cli).nome)}</div><div class="s">#${p.n||String(p.id).slice(-4)} · entrega ${fd(p.data)} · ${ORIG[p.origem]||''}</div></div>${tagSt(p.st)}</div>
    <div class="meta"><span>Total <b>${R$(totPed(p))}</b></span><span><b>${N(pctPed(p))}</b> pacotes</span><span>${esc((regOf(cliOf(p.cli).reg)||{}).nome||'Sem região')}</span></div>
    <div class="acts">${p.st==='novo'&&pode('pedido')?`<button class="btn sm" data-aceitar="${p.id}">Aceitar</button>`:''}<button class="btn ghost sm" data-ped="${p.id}">Abrir</button></div></div>`).join('')}</div>`:empty('lista','Nenhum pedido neste filtro.')}</div>`;
  ligaBusca('pedidos');
  M().querySelectorAll('[data-fst]').forEach(b=>b.onclick=()=>{FST=b.dataset.fst;render()});const fdI=$('fdia');if(fdI)fdI.onchange=()=>{DATA=fdI.value;render()};
  M().querySelectorAll('[data-ped]').forEach(b=>b.onclick=()=>verPedido(b.dataset.ped));M().querySelectorAll('[data-aceitar]').forEach(b=>b.onclick=()=>aceitar(b.dataset.aceitar))};
function aceitar(id){const p=S.pedidos.find(x=>x.id===id);const c=cliOf(p.cli);p.itens=p.itens.map(([pid,q])=>[pid,q,precoCli(c,prodOf(pid))]);p.st='aceito';p.aceitoEm=new Date().toISOString();save();render();toast('Pedido aceito, com os preços da tabela do cliente')}
function verPedido(id){const p=S.pedidos.find(x=>x.id===id);if(!p)return;const c=cliOf(p.cli);const e=p.entrega||{};const ed=pode('pedido');
  const s=sheet(`<h3>Pedido #${p.n||String(p.id).slice(-4)} · ${esc(c.nome)}</h3><p class="muted small">Entrega ${fdl(p.data)} · ${ORIG[p.origem]||''}${p.por?' · por '+esc(p.por):''} · ${tagSt(p.st)}</p>
   <table class="tbl"><thead><tr><th>Produto</th><th class="n">Pacotes</th><th class="n">Preço</th><th class="n">Subtotal</th></tr></thead><tbody>${p.itens.map(([pid,q,pr])=>`<tr><td>${esc(prodOf(pid).nome)}</td><td class="n">${N(q)}</td><td class="n">${R$(pr)}</td><td class="n">${R$(q*pr)}</td></tr>`).join('')}
   ${(e.devol||[]).map(([pid,q,mo])=>`<tr><td class="muted">Devolução: ${esc(prodOf(pid).nome)} (${esc(mo||'')})</td><td class="n">-${N(q)}</td><td></td><td class="n">-${R$(q*num((p.itens.find(i=>i[0]===pid)||[])[2]))}</td></tr>`).join('')}
   <tr><td colspan="3" class="b">Total</td><td class="n b">${R$(totPed(p))}</td></tr></tbody></table>
   ${p.obs?`<p class="small"><b>Obs.:</b> ${esc(p.obs)}</p>`:''}
   ${e.t?`<div class="card" style="margin-top:12px"><b>Entregue em ${fdt(e.t)}</b>${e.receb?' · recebido por '+esc(e.receb):''}${e.mot?' · '+esc(e.mot):''}<div class="two" style="margin-top:8px">${e.foto?`<img class="ph" ${imgSrc(e.foto)} alt="Foto da entrega">`:''}${e.ass?`<img class="ph" style="background:#fff;object-fit:contain" ${imgSrc(e.ass)} alt="Assinatura">`:''}</div></div>`:''}
   ${p.st==='entregue'?`<p class="small">Vencimento: <b>${fd(vencPed(p))}</b> · ${p.pago?'<span class="tag ok">Pago</span>':'<span class="tag warn">Em aberto</span>'}</p>`:''}
   ${ed?`<label for="pst">Situação</label><select id="pst">${opts(Object.entries(STP).map(([k,v])=>[k,v[0]]),p.st)}</select>`:''}
   <div class="btns">${ed&&!['entregue','cancelado'].includes(p.st)?`<button class="btn" id="pedEd">${ic('edit',18)} Editar itens</button>`:''}<button class="btn ghost" data-x>Fechar</button></div>`,1);
  const ps=s.querySelector('#pst');if(ps)ps.onchange=()=>{p.st=ps.value;if(ps.value==='entregue'&&!p.entrega)p.entrega={t:new Date().toISOString(),mot:'Escritório'};save();render();toast('Situação atualizada')};
  const pe=s.querySelector('#pedEd');if(pe)pe.onclick=()=>formPedido({ped:p})}

/* formulário de pedido (escritório, vendedor e portal) */
function formPedido(o={}){const ped=o.ped;const fixo=o.cli||null;let cli=ped?ped.cli:fixo||'';let qt={};if(ped)ped.itens.forEach(([pid,q])=>qt[pid]=q);if(o.repetir){const u=ultimoPedido(cli);if(u)u.itens.forEach(([pid,q])=>qt[pid]=q)}
  const portal=o.origem==='portal';
  const draw=()=>{const c=cli?cliOf(cli):null;const pe=c?proxEntrega(c):null;const data=ped?ped.data:(o.data||(pe&&pe.data)||addD(hoje(),1));
   const prods=ativos(S.produtos);const tot=sum(prods,p=>num(qt[p.id])*(c?precoCli(c,p):num(p.preco)));const minimo=c?num(c.minimo||S.cfg.minimo):0;
   const s=sheet(`<h3>${ped?'Editar pedido':'Novo pedido'}</h3>
    ${fixo?'':`<label for="pcli">Cliente</label><select id="pcli">${opts(by(ativos(S.clientes),x=>x.nome).map(x=>[x.id,x.nome+' · '+(x.cidade||'')]),cli,'Escolha o cliente')}</select>`}
    ${c?`<div class="alert info" style="margin-top:10px">${ic('logistica')}<div>Entrega <b>${fdl(data)}</b>${pe&&pe.corte&&!ped?` · pedidos até <b>${corteTxt(pe.corte)}</b>`:''}<br><span class="small">${esc((regOf(c.reg)||{}).nome||'Sem região definida')}${c.km?' · '+N(c.km)+' km da fábrica':''}</span></div></div>`:''}
    ${c&&!ped&&ultimoPedido(c.id)?`<button class="btn soft sm" id="rep">${ic('repetir',16)} Repetir o último pedido (${fd(ultimoPedido(c.id).data)})</button>`:''}
    ${c?`<div style="margin-top:8px">${CATS.map(cat=>{const ps=prods.filter(p=>p.cat===cat);if(!ps.length)return '';return `<div class="small b muted" style="margin:12px 0 2px">${cat}</div>`+ps.map(p=>`<div class="row"><div class="grow"><div class="t">${esc(p.nome)}</div><div class="s">${R$(precoCli(c,p))} o pacote · ${N(p.un)} un · ${N(p.peso,1)} kg</div></div><div class="qty"><button type="button" data-m="${p.id}" aria-label="Menos ${esc(p.nome)}">−</button><input inputmode="numeric" data-q="${p.id}" value="${qt[p.id]||''}" placeholder="0" aria-label="Pacotes de ${esc(p.nome)}"><button type="button" data-p="${p.id}" aria-label="Mais ${esc(p.nome)}">+</button></div></div>`).join('')}).join('')}</div>
    <label for="pobs">Observação</label><input id="pobs" value="${esc(ped&&ped.obs||'')}" placeholder="Opcional">`:''}
    <div class="pedfoot"><div class="tot"><div class="small muted" style="white-space:nowrap">Total${minimo?' · mínimo '+R$(minimo):''}</div><div class="ttl" style="font-size:22px;font-weight:700" id="ptot">${R$(tot)}</div></div><span class="tag warn" id="pmin" style="display:${minimo&&tot<minimo?'':'none'}">Faltam ${R$(Math.max(0,minimo-tot))}</span>
    <div class="bts"><button class="btn" id="psalva" ${c?'':'disabled'}>${ic('check',18)} ${ped?'Salvar':portal?'Enviar pedido':'Salvar pedido'}</button><button class="btn ghost" data-x>Cancelar</button></div></div>`,1);
   const sel=s.querySelector('#pcli');if(sel)sel.onchange=()=>{cli=sel.value;draw()};const rp=s.querySelector('#rep');if(rp)rp.onclick=()=>{ultimoPedido(cli).itens.forEach(([pid,q])=>qt[pid]=q);draw()};
   const atual=()=>{const t2=sum(prods,p=>num(qt[p.id])*precoCli(c,p));s.querySelector('#ptot').textContent=R$(t2);const pm=s.querySelector('#pmin');if(pm){pm.style.display=minimo&&t2<minimo?'':'none';pm.textContent='Faltam '+R$(Math.max(0,minimo-t2))}};
   s.querySelectorAll('[data-q]').forEach(i=>i.oninput=()=>{qt[i.dataset.q]=Math.max(0,parseInt(i.value)||0);atual()});
   s.querySelectorAll('[data-m],[data-p]').forEach(b=>b.onclick=()=>{const id=b.dataset.m||b.dataset.p;qt[id]=Math.max(0,num(qt[id])+(b.dataset.p?1:-1));s.querySelector(`[data-q="${id}"]`).value=qt[id]||'';atual()});
   s.querySelector('#psalva').onclick=()=>{const itens=prods.filter(p=>num(qt[p.id])>0).map(p=>[p.id,num(qt[p.id]),precoCli(c,p)]);if(!itens.length)return toast('Escolha ao menos um produto');
    const t2=sum(itens,i=>i[1]*i[2]);if(portal&&minimo&&t2<minimo)return toast('O pedido mínimo é '+R$real(minimo));
    const obs=s.querySelector('#pobs').value.trim();
    if(ped){ped.itens=itens;ped.obs=obs}else{const n=Math.max(0,...S.pedidos.map(x=>num(x.n)))+1;S.pedidos.push({id:uid(),n,cli,data,itens,obs,st:portal?'novo':(o.origem==='vendedor'?'novo':'aceito'),origem:o.origem||'escritorio',por:(USER&&USER.user_metadata&&USER.user_metadata.full_name)||PAPEIS[papelAt()]||'',criado:new Date().toISOString()})}
    save();fecha();render();toast(ped?'Pedido atualizado':portal?'Pedido enviado. A fábrica já recebeu.':(navigator.onLine||MODO==='local'?'Pedido salvo':'Pedido guardado: vai quando o sinal voltar'))}};
  draw()}
ACOES.novoPedido=()=>formPedido({});

/* ---------- Comercial: clientes e preços ---------- */
let BUSCA='';
VIEWS.comercial_clientes=()=>{const q=BUSCA.toLowerCase();const l=by(S.clientes.filter(c=>!q||(c.nome+' '+c.cidade+' '+c.bairro).toLowerCase().includes(q)),c=>c.nome);
  M().innerHTML=`<div class="toolbar"><input id="busca" placeholder="Buscar cliente ou cidade" value="${esc(BUSCA)}" style="max-width:320px"><div class="sp"></div>${pode('cliente')?`<button class="btn" data-a="novoCliente">${ic('plus',18)} Novo cliente</button>`:''}</div>
  <div class="card">${l.length?`<div class="scroll tblwrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Região</th><th class="n">Distância</th><th class="n">Compra no mês</th><th class="n">Em aberto</th><th>Próxima entrega</th><th></th></tr></thead><tbody>
  ${l.map(c=>{const pe=proxEntrega(c);const sa=saldoAberto(c.id);return `<tr${c.ativo===false?' style="opacity:.55"':''}><td><b>${esc(c.nome)}</b>${c.exemplo?' <span class="tag">exemplo</span>':''}<div class="small muted">${esc([c.bairro,c.cidade].filter(Boolean).join(' · '))}</div></td><td>${esc((regOf(c.reg)||{}).nome||'—')}</td><td class="n">${c.km?N(c.km)+' km':'—'}</td><td class="n">${R$(compraMes(c.id))}</td><td class="n">${sa?`<span class="tag warn">${R$(sa)}</span>`:'—'}</td><td>${fd(pe.data)}</td><td class="right"><button class="btn ghost sm" data-cli="${c.id}">Abrir</button></td></tr>`}).join('')}</tbody></table></div>
  <div class="mcards">${l.map(c=>{const pe=proxEntrega(c);const sa=saldoAberto(c.id);return `<div class="mcard"${c.ativo===false?' style="opacity:.55"':''}><div class="top"><div class="grow"><div class="t">${esc(c.nome)}${c.exemplo?' <span class="tag">exemplo</span>':''}</div><div class="s">${esc([c.bairro,c.cidade].filter(Boolean).join(' · '))} · ${esc((regOf(c.reg)||{}).nome||'Sem região')}${c.km?' · '+N(c.km)+' km':''}</div></div><button class="btn ghost sm" data-cli="${c.id}">Abrir</button></div>
   <div class="meta"><span>Compra no mês <b>${R$(compraMes(c.id))}</b></span>${sa?`<span>Em aberto <b>${R$(sa)}</b></span>`:''}<span>Próxima entrega <b>${fd(pe.data)}</b></span></div></div>`}).join('')}</div>`:empty('users','Nenhum cliente encontrado.')}</div>`;
  const b=$('busca');b.oninput=()=>{BUSCA=b.value;const p=b.selectionStart;render();const n=$('busca');n.focus();n.setSelectionRange(p,p)};
  M().querySelectorAll('[data-cli]').forEach(x=>x.onclick=()=>formCliente(x.dataset.cli))};
ACOES.novoCliente=()=>formCliente();
function formCliente(id){const c=id?S.clientes.find(x=>x.id===id):{id:uid(),precos:{},ativo:true};const novo=!id;const ed=pode('cliente');
  const conv=MODO==='nuvem'?CONVITES.filter(x=>x.cliente_id===c.id):[];const mem=MODO==='nuvem'?MEMBROS.filter(x=>x.cliente_id===c.id):[];
  const s=sheet(`<h3>${novo?'Novo cliente':esc(c.nome)}</h3><form id="fc">
   <div class="two"><div><label>Nome da padaria ou mercado</label><input name="nome" required value="${esc(c.nome||'')}"></div><div><label>CNPJ ou CPF</label><input name="doc" value="${esc(c.doc||'')}"></div></div>
   <div class="two"><div><label>Contato</label><input name="contato" value="${esc(c.contato||'')}"></div><div><label>Telefone ou WhatsApp</label><input name="tel" value="${esc(c.tel||'')}"></div></div>
   <label>Endereço</label><input name="end" value="${esc(c.end||'')}">
   <div class="three"><div><label>Bairro</label><input name="bairro" value="${esc(c.bairro||'')}"></div><div><label>Cidade</label><input name="cidade" value="${esc(c.cidade||'')}"></div><div><label>Distância da fábrica (km)</label><input name="km" inputmode="decimal" value="${esc(c.km||'')}"></div></div>
   <div class="three"><div><label>Região de entrega</label><select name="reg">${opts(S.regioes.map(r=>[r.id,r.nome]),c.reg,'Sem região')}</select></div><div><label>Prazo para pagar (dias)</label><input name="prazo" inputmode="numeric" value="${esc(c.prazo||'')}"></div><div><label>Pedido mínimo (R$)</label><input name="minimo" inputmode="decimal" value="${esc(c.minimo||'')}"></div></div>
   <h3 style="margin-top:16px;font-size:15px">Tabela de preço deste cliente</h3><p class="note" style="margin-top:0">Deixe em branco para usar o preço padrão do produto.</p>
   <div class="scroll"><table class="tbl"><tbody>${ativos(S.produtos).map(p=>`<tr><td>${esc(p.nome)}</td><td class="n muted small">padrão ${R$(p.preco)}</td><td style="width:130px"><input name="pr_${p.id}" inputmode="decimal" placeholder="${N(p.preco,2)}" value="${c.precos&&c.precos[p.id]!=null?esc(c.precos[p.id]):''}" aria-label="Preço de ${esc(p.nome)}"></td></tr>`).join('')}</tbody></table></div>
   <label>Observações</label><textarea name="obs">${esc(c.obs||'')}</textarea>
   <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="ativo" style="width:auto;min-height:0" ${c.ativo!==false?'checked':''}> Cliente ativo</label>
   ${!novo?`<div class="card" style="margin-top:12px"><b>${ic('olho',16)} Acesso ao portal</b><p class="small muted" style="margin:4px 0 8px">A padaria entra com a conta Google e já cai no portal dela: faz pedido, vê receitas, guia de preparo e abre chamado.</p>
    ${MODO==='nuvem'?`${mem.map(m=>`<div class="small">✓ ${esc(m.email)} já tem acesso</div>`).join('')}${conv.map(x=>`<div class="small">Convite enviado para ${esc(x.email)}</div>`).join('')}
    ${gestor()?`<div style="display:flex;gap:8px;margin-top:6px"><input id="cvem" type="email" placeholder="e-mail Google da padaria"><button type="button" class="btn sm" id="cvok">Dar acesso</button></div>`:''}`:'<div class="small muted">No modo teste, use "Ver como: Portal do cliente" no topo.</div>'}</div>`:''}
   <div class="btns">${ed?`<button class="btn" type="submit" style="flex:1">${ic('check',18)} Salvar</button>`:''}${!novo&&ed&&gestor()?`<button class="btn ghost" type="button" id="cdel">${ic('trash',18)}</button>`:''}<button class="btn ghost" type="button" data-x>Fechar</button></div></form>`,1);
  s.querySelector('#fc').onsubmit=e=>{e.preventDefault();const f=e.target;['nome','doc','contato','tel','end','bairro','cidade','reg','obs'].forEach(k=>c[k]=fval(f,k));['km','prazo','minimo'].forEach(k=>c[k]=fval(f,k)===''?'':num(fval(f,k)));
   c.precos={};ativos(S.produtos).forEach(p=>{const v=fval(f,'pr_'+p.id);if(v!=='')c.precos[p.id]=num(v)});c.ativo=f.elements.ativo.checked;delete c.exemplo;
   if(novo)S.clientes.push(c);save();fecha();render();toast('Cliente salvo')};
  const d=s.querySelector('#cdel');if(d)d.onclick=()=>confirma('Apagar '+esc(c.nome)+'? Os pedidos antigos continuam.',()=>{S.clientes=S.clientes.filter(x=>x.id!==c.id);save();render()},'Apagar',1);
  const cv=s.querySelector('#cvok');if(cv)cv.onclick=async()=>{const em=s.querySelector('#cvem').value.trim().toLowerCase();if(!/@/.test(em))return toast('Digite o e-mail Google da padaria');
   const {error}=await SB.from('pao_convites').upsert({empresa_id:EMP.id,email:em,papel:'cliente',cliente_id:c.id});if(error)return toast('Erro: '+error.message);await carregarEquipe();toast('Pronto: quando '+em+' entrar com Google no Fornada, já cai no portal');formCliente(c.id)}}

/* ---------- Comercial: produtos ---------- */
VIEWS.comercial_produtos=()=>{const l=S.produtos.filter(p=>bateBusca('produtos',p.nome+' '+(p.cat||'')));
  M().innerHTML=`<div class="toolbar">${campoBusca('produtos','Buscar produto ou categoria')}<div class="muted small">Preços por cliente ficam em Clientes e preços.</div><div class="sp"></div>${pode('produto')?`<button class="btn" data-a="novoProduto">${ic('plus',18)} Novo produto</button>`:''}</div>
  <div class="feat">${l.map(p=>`<button class="card" style="text-align:left;cursor:pointer${p.ativo===false?';opacity:.55':''}" data-prod="${p.id}"><div style="display:flex;gap:10px;align-items:center"><span class="av">${ic(p.cat==='Massa'?'cozinha':'trigo')}</span><div class="grow"><b>${esc(p.nome)}</b><div class="small muted">${esc(p.cat||'')}</div></div></div>
   <div style="display:flex;justify-content:space-between;margin-top:12px"><span class="small muted">${N(p.un)} un · ${N(p.peso,1)} kg · validade ${N(p.val)} dias</span><b>${R$(p.preco)}</b></div></button>`).join('')||empty('caixa','Nenhum produto encontrado.')}</div>`;
  ligaBusca('produtos');
  M().querySelectorAll('[data-prod]').forEach(b=>b.onclick=()=>formProduto(b.dataset.prod))};
ACOES.novoProduto=()=>formProduto();
function formProduto(id){const p=id?S.produtos.find(x=>x.id===id):{id:uid(),ativo:true,cat:'Pão francês',preparo:[]};const novo=!id;const ed=pode('produto');
  const s=sheet(`<h3>${novo?'Novo produto':esc(p.nome)}</h3><form id="fp"><div class="two"><div><label>Nome</label><input name="nome" required value="${esc(p.nome||'')}"></div><div><label>Categoria</label><select name="cat">${opts(CATS.map(c=>[c,c]),p.cat)}</select></div></div>
   <div class="three"><div><label>Preço padrão do pacote (R$)</label><input name="preco" inputmode="decimal" value="${esc(p.preco||'')}"></div><div><label>Peso do pacote (kg)</label><input name="peso" inputmode="decimal" value="${esc(p.peso||'')}"></div><div><label>Unidades por pacote</label><input name="un" inputmode="numeric" value="${esc(p.un||'')}"></div></div>
   <div class="two"><div><label>Validade congelado (dias)</label><input name="val" inputmode="numeric" value="${esc(p.val||'')}"></div><div><label style="margin-top:34px;display:flex;gap:8px;align-items:center"><input type="checkbox" name="ativo" style="width:auto;min-height:0" ${p.ativo!==false?'checked':''}> À venda</label></div></div>
   <label>Ingredientes (vai na etiqueta)</label><textarea name="ingr" rows="2" placeholder="Como está no rótulo aprovado da fábrica">${esc(p.ingr||'')}</textarea>
   <label>Alergênicos (vai na etiqueta)</label><input name="alerg" value="${esc(p.alerg||'')}" placeholder="Ex.: Contém glúten">
   <p class="note">O guia de preparo deste produto fica em Treinamento › Guia de preparo.</p>
   <div class="btns">${ed?`<button class="btn" type="submit" style="flex:1">${ic('check',18)} Salvar</button>`:''}<button class="btn ghost" type="button" data-x>Fechar</button></div></form>`);
  s.querySelector('#fp').onsubmit=e=>{e.preventDefault();const f=e.target;p.nome=fval(f,'nome');p.cat=fval(f,'cat');['preco','peso','un','val'].forEach(k=>p[k]=num(fval(f,k)));p.ingr=fval(f,'ingr');p.alerg=fval(f,'alerg');p.ativo=f.elements.ativo.checked;if(novo)S.produtos.push(p);save();fecha();render();toast('Produto salvo')}}
