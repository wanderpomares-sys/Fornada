'use strict';
/* ===== Fornada · núcleo ===== */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0');
const num=v=>{const n=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(n)?n:0};
/* valores em dinheiro: começam escondidos e o olho no topo mostra ou esconde (vale para a sessão) */
let OCULTO=true,RCONT=0;
const R$real=v=>(num(v)).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const R$=v=>{RCONT++;return OCULTO?'R$ *****':R$real(v)};
const N=(v,d=0)=>(num(v)).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hoje=()=>iso(new Date());
const addD=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return iso(d)};
const dt=s=>s?new Date(s+'T12:00:00'):null;
const DIAS=['dom','seg','ter','qua','qui','sex','sáb'],DIASL=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const fd=s=>{if(!s)return '';const d=dt(s);return DIAS[d.getDay()]+' '+pad(d.getDate())+'/'+pad(d.getMonth()+1)};
const fdl=s=>{if(!s)return '';const d=dt(s);return DIASL[d.getDay()]+', '+pad(d.getDate())+'/'+pad(d.getMonth()+1)};
const fdt=t=>{if(!t)return '';const d=new Date(t);return pad(d.getDate())+'/'+pad(d.getMonth()+1)+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
const ini=s=>String(s||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const mesDe=s=>String(s||'').slice(0,7);
const sum=(a,f)=>a.reduce((t,x)=>t+num(f(x)),0);
const by=(a,f)=>a.slice().sort((x,y)=>{const p=f(x),q=f(y);return p<q?-1:p>q?1:0});
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2800)}
/* celular ou tablet de verdade (pelo aparelho, nunca pela largura da janela): notebook e desktop nunca veem o botão de instalar */
const mob=/Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent))||matchMedia('(pointer:coarse) and (hover:none)').matches;
const isInst=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const KEY='fornada_local';

/* ícones (traço) */
const IC={
 inicio:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 comercial:'<path d="M3 7h18l-2 11H5L3 7z"/><path d="M8 7a4 4 0 0 1 8 0"/>',
 logistica:'<path d="M1 6h13v10H1z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="5.5" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/>',
 producao:'<path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11"/><path d="M9 3l3 2 3-2M9 21l3-2 3 2"/>',
 comodato:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M8 6h1M8 13v4"/>',
 treino:'<path d="M2 8l10-5 10 5-10 5z"/><path d="M6 10v5c3 2.5 9 2.5 12 0v-5"/>',
 financeiro:'<rect x="2" y="6" width="20" height="13" rx="2"/><circle cx="12" cy="12.5" r="3"/><path d="M6 6V4h12v2"/>',
 fiscal:'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
 cfg:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 trigo:'<path d="M12 22V9"/><path d="M12 9c-2.5 0-4-1.8-4-4.5C10.5 4.5 12 6.3 12 9zM12 9c2.5 0 4-1.8 4-4.5C13.5 4.5 12 6.3 12 9z"/><path d="M12 14c-2.5 0-4-1.8-4-4.5 2.5 0 4 1.8 4 4.5zM12 14c2.5 0 4-1.8 4-4.5-2.5 0-4 1.8-4 4.5zM12 19c-2.5 0-4-1.8-4-4.5 2.5 0 4 1.8 4 4.5zM12 19c2.5 0 4-1.8 4-4.5-2.5 0-4 1.8-4 4.5z"/>',
 mais:'<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
 mapa:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 check:'<path d="M5 12l5 5L20 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',foto:'<path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="3.5"/>',
 relogio:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',bomba:'<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3"/><path d="M7 7h4"/>',
 termo:'<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>',caixa:'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 20a7 7 0 0 0-2-5"/>',
 qr:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v7M14 20h3"/>',
 ferramenta:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5z"/>',
 play:'<path d="M7 4l13 8-13 8z"/>',pause:'<path d="M7 4h4v16H7zM14 4h4v16h-4z"/>',video:'<rect x="2" y="5" width="14" height="14" rx="2"/><path d="M16 10l6-3v10l-6-3"/>',
 grafico:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-6"/>',alerta:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
 rota:'<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5"/>',
 neve:'<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17"/>',lista:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
 sair:'<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>',baixar:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',repetir:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
 olhox:'<path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c7 0 11 7 11 7a18.6 18.6 0 0 1-3.2 4.1M6.6 6.6C3.2 8.7 1 12 1 12s4 7 11 7a10.6 10.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',olho:'<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
 nuvem:'<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/>',
 ass:'<path d="M3 17c3-6 5-6 6-2s3 4 5-1 4-4 7-1"/><path d="M3 21h18"/>',
 cozinha:'<path d="M6 3v8a3 3 0 0 0 6 0V3M9 3v18M17 3c-2 2-2 6 0 8v10"/>',
 whats:'<path d="M21 12a9 9 0 0 1-13.2 8L3 21l1.1-4.6A9 9 0 1 1 21 12z"/><path d="M9 9.5c.5 2.5 3 5 5.5 5.5l1-1.5 2.5 1c-.3 1.5-1.5 2.5-3 2.3C10.5 16.3 7.7 13.5 7.2 9c-.2-1.5.8-2.7 2.3-3l1 2.5z"/>'
};
const ic=(n,s)=>`<svg class="i" viewBox="0 0 24 24"${s?` style="width:${s}px;height:${s}px"`:''}>${IC[n]||''}</svg>`;

/* ===== Áreas (cada uma com cor e identidade próprias) ===== */
const AREAS=[
 {id:'inicio',nome:'Início',desc:'Visão geral da fábrica hoje',cor:'#8A5A12',ct:'#FBF3E4',ic:'trigo',subs:[['painel','Painel do dia']]},
 {id:'comercial',nome:'Comercial',desc:'Clientes, preços, pedidos do portal e do vendedor',cor:'#2445A8',ct:'#E9EEFB',ic:'comercial',subs:[['painel','Painel de vendas'],['pedidos','Pedidos'],['clientes','Clientes e preços'],['produtos','Produtos']]},
 {id:'logistica',nome:'Logística',desc:'Regiões, rotas, entregas, frota, km e combustível',cor:'#B23A0B',ct:'#FDEEE6',ic:'logistica',subs:[['rotas','Rotas do dia'],['regioes','Regiões e dias'],['frota','Frota e km'],['combustivel','Combustível e consumo']]},
 {id:'producao',nome:'Produção',desc:'Programação, câmaras frias, estoque, lote e validade',cor:'#0B7285',ct:'#E3F4F7',ic:'producao',subs:[['programa','Programação'],['lotes','Lotes e validade'],['camara','Câmaras frias']]},
 {id:'comodato',nome:'Comodato e Técnico',desc:'Equipamentos, contratos, mínimo combinado e chamados',cor:'#5F3DC4',ct:'#EFEAFC',ic:'comodato',subs:[['equips','Equipamentos'],['minimo','Mínimo x compra'],['chamados','Chamados']]},
 {id:'treino',nome:'Treinamento',desc:'Receitas, guia de preparo e registro de treinados',cor:'#C2255C',ct:'#FCE8EF',ic:'treino',subs:[['receitas','Receitas'],['preparo','Guia de preparo'],['treinados','Treinados'],['cardapio','Cardápio de fotos']]},
 {id:'financeiro',nome:'Custos e Financeiro',desc:'Custo por kg, insumos, custos, margem e contas a receber',cor:'#237032',ct:'#E7F5EA',ic:'financeiro',subs:[['receber','Contas a receber'],['margem','Margem e lucro'],['custokg','Custo por kg'],['insumos','Insumos e matéria-prima'],['custos','Custos fixos e variáveis']]},
 {id:'fiscal',nome:'Fiscal',desc:'Impostos: próxima etapa, tratada à parte',cor:'#495057',ct:'#EEF0F2',ic:'fiscal',subs:[['fiscal','Impostos']]}
];
/* perfis de uso no celular, cada um com sua cor */
const PERFIS={
 vendedor:{nome:'Vendedor',cor:'#1864AB',ct:'#E7F2FC',tabs:[['vpedido','Novo pedido','plus','Pedido'],['vclientes','Clientes','users','Clientes'],['vfila','Meus pedidos','lista','Pedidos']]},
 motorista:{nome:'Entregador',cor:'#C2410C',ct:'#FFF0E6',tabs:[['mrota','Rota','rota','Rota'],['mviagem','Km e viagem','logistica','Viagem'],['mabast','Abastecer','bomba','Abastecer']]},
 cliente:{nome:'Portal do cliente',cor:'#9C36B5',ct:'#F6E9FA',tabs:[['cpedir','Fazer pedido','comercial','Pedir'],['cpedidos','Meus pedidos','lista','Pedidos'],['cpreparo','Preparo','relogio','Preparo'],['cequip','Equipamentos','comodato','Equip.']]}
};
const PAPEIS={dono:'Dono',gerente:'Gerente',comercial:'Comercial',vendedor:'Vendedor',logistica:'Logística',motorista:'Entregador',producao:'Produção',tecnico:'Técnico e treinamento',financeiro:'Financeiro',cliente:'Cliente (portal)',pendente:'Aguardando'};
const AREAS_PAPEL={dono:null,gerente:null,local:null,comercial:['inicio','comercial','treino'],logistica:['inicio','logistica','comercial'],producao:['inicio','producao','financeiro'],tecnico:['inicio','comodato','treino'],financeiro:['inicio','financeiro','comercial','fiscal']};
const PODE={dono:'*',gerente:'*',local:'*',comercial:['cliente','pedido','produto'],vendedor:['cliente','pedido'],logistica:['regiao','pedido','viagem','abast','veiculo','lote'],motorista:['pedido','viagem','abast'],producao:['lote','temp','camara','insumo','ficha'],tecnico:['equip','chamado','treino','receita'],financeiro:['pedido','cliente','insumo','ficha','custo'],cliente:['pedido','chamado']};
const STP={novo:['Novo','warn'],aceito:['Aceito','ar'],producao:['Em produção','ar'],carregado:['No caminhão','ar'],entregue:['Entregue','ok'],cancelado:['Cancelado','bad']};
const ORIG={portal:'Portal',vendedor:'Vendedor',escritorio:'Escritório'};
const CATS=['Pão francês','Integral','Pão doce','Baguete','Recheado','Massa','Outros'];
const TIPOS_EQ=['Forno turbo','Climatizadora','Freezer','Ultracongelador','Câmara fria','Expositor','Outro'];

/* ===== estado ===== */
let S=null;
function vazio(){return {empresa:'',codigo:'',cfg:{corte:'16:00',minimo:150,fabrica:'',kgMes:0,diesel:6.2},clientes:[],produtos:[],regioes:[],pedidos:[],lotes:[],temps:[],camaras:[],veiculos:[],viagens:[],abast:[],equips:[],chamados:[],receitas:[],treinos:[],insumos:[],fichas:[],custos:[]}}
const COLS={cliente:'clientes',produto:'produtos',regiao:'regioes',pedido:'pedidos',lote:'lotes',temp:'temps',camara:'camaras',veiculo:'veiculos',viagem:'viagens',abast:'abast',equip:'equips',chamado:'chamados',receita:'receitas',treino:'treinos',insumo:'insumos',ficha:'fichas',custo:'custos'};
const cliOf=id=>S.clientes.find(c=>c.id===id)||{id,nome:'Cliente removido',precos:{}};
const prodOf=id=>S.produtos.find(p=>p.id===id)||{id,nome:'Produto removido',preco:0,peso:0};
const regOf=id=>S.regioes.find(r=>r.id===id);
const veicOf=id=>S.veiculos.find(v=>v.id===id)||{nome:'—'};
const eqOf=id=>S.equips.find(e=>e.id===id)||{tipo:'Equipamento',id};
const precoCli=(c,p)=>{const v=c&&c.precos&&c.precos[p.id];return v!=null&&v!==''?num(v):num(p.preco)};
const totPed=p=>sum(p.itens||[],i=>num(i[1])*num(i[2]))-sum((p.entrega&&p.entrega.devol)||[],d=>{const it=(p.itens||[]).find(i=>i[0]===d[0]);return num(d[1])*num(it?it[2]:0)});
const kgPed=p=>sum(p.itens||[],i=>num(i[1])*num(prodOf(i[0]).peso));
const pctPed=p=>sum(p.itens||[],i=>num(i[1]));
const ativos=a=>a.filter(x=>x.ativo!==false);
/* ===== regras do negócio ===== */
/* Próxima entrega da região do cliente: primeiro dia da região cujo corte (véspera, no horário da região) ainda não passou */
function proxEntrega(cli,agora){agora=agora||new Date();const r=regOf(cli&&cli.reg);const dias=r&&r.dias&&r.dias.length?r.dias:[1,2,3,4,5,6];const corte=(r&&r.corte)||S.cfg.corte||'16:00';
  const [hh,mm]=corte.split(':').map(Number);
  for(let i=0;i<21;i++){const d=new Date(agora);d.setHours(12,0,0,0);d.setDate(d.getDate()+i);if(!dias.includes(d.getDay())||semEntrega(iso(d)))continue;
    const c=new Date(d);c.setDate(c.getDate()-1);c.setHours(hh||0,mm||0,0,0);if(agora<c)return {data:iso(d),corte:c}}
  return {data:addD(hoje(),1),corte:null}}
function semEntrega(ds){const f=String(S.cfg.feriados||'');return f.split(/[,;\s]+/).filter(Boolean).some(x=>{const [d,m]=x.split('/');return d&&m&&ds.slice(5)===pad(+m)+'-'+pad(+d)})}
const corteTxt=c=>c?`${DIAS[c.getDay()]} ${pad(c.getDate())}/${pad(c.getMonth()+1)} às ${pad(c.getHours())}:${pad(c.getMinutes())}`:'';
function ultimoPedido(cliId){return by(S.pedidos.filter(p=>p.cli===cliId&&p.st!=='cancelado'),p=>p.criado||'').pop()}
function saldoAberto(cliId){return sum(S.pedidos.filter(p=>p.cli===cliId&&p.st==='entregue'&&!p.pago),totPed)}
function vencPed(p){const c=cliOf(p.cli);const base=(p.entrega&&p.entrega.t)?iso(new Date(p.entrega.t)):p.data;return addD(base,num(c.prazo||0))}

/* ===== custos ===== */
const insOf=id=>S.insumos.find(i=>i.id===id)||{nome:'Insumo removido',preco:0,un:'kg'};
const fichaOf=pid=>S.fichas.find(f=>f.id===pid);
function custoKgDireto(pid){const f=fichaOf(pid);if(!f)return 0;if(num(f.kgDireto)>0)return num(f.kgDireto);
  const tot=sum(f.itens||[],i=>num(i[1])*num(insOf(i[0]).preco));return num(f.rend)>0?tot/num(f.rend):0}
function kgMes(){const m=mesDe(hoje());const k=sum(S.pedidos.filter(p=>p.st!=='cancelado'&&mesDe(p.data)===m),kgPed);return num(S.cfg.kgMes)>0?num(S.cfg.kgMes):k}
const fixosMes=()=>sum(S.custos.filter(c=>c.tipo==='fixo'),c=>c.valor);
const varPct=()=>sum(S.custos.filter(c=>c.tipo==='variavel'),c=>c.pct)/100;
const varKg=()=>sum(S.custos.filter(c=>c.tipo==='variavel'),c=>c.porKg);
function rateioKg(){const k=kgMes();return k>0?fixosMes()/k:0}
function custoKgTotal(pid){return custoKgDireto(pid)+rateioKg()+varKg()}
function custoPacote(pid){const p=prodOf(pid);const f=fichaOf(pid);return custoKgTotal(pid)*num(p.peso)+num(f&&f.emb)}
/* frota: R$ por km a partir dos abastecimentos de cada veículo (tanque cheio) */
function consumoVeic(vid){const a=by(S.abast.filter(x=>x.veic===vid&&num(x.km)>0),x=>num(x.km));const pts=[];
  for(let i=1;i<a.length;i++){const km=num(a[i].km)-num(a[i-1].km);if(km>0&&num(a[i].litros)>0)pts.push({data:a[i].data,km,l:num(a[i].litros),kml:km/num(a[i].litros),valor:num(a[i].valor),mot:a[i].mot,id:a[i].id})}
  const km=sum(pts,p=>p.km),l=sum(pts,p=>p.l),valor=sum(pts,p=>p.valor);
  return {pts,km,l,valor,kml:l>0?km/l:0,rkm:km>0?valor/km:0,ultimo:pts[pts.length-1]}}
function custoKmFrota(){let km=0,v=0;S.veiculos.forEach(x=>{const c=consumoVeic(x.id);km+=c.km;v+=c.valor});if(km>0)return v/km;const m=S.veiculos.find(x=>num(x.meta)>0);return m?num(S.cfg.diesel||6)/num(m.meta):1.2}
function freteCli(c){return num(c.km)*2*custoKmFrota()}
/* km previsto de uma viagem: ida e volta até o cliente mais longe + 2 km por parada (estimativa) */
function kmPrevisto(peds){if(!peds.length)return 0;const mx=Math.max(...peds.map(p=>num(cliOf(p.cli).km)));return Math.round(mx*2+2*Math.max(0,peds.length-1))}
function pedidosDoDia(data){return S.pedidos.filter(p=>p.data===data&&p.st!=='cancelado')}
function compraMes(cliId,m){m=m||mesDe(hoje());return sum(S.pedidos.filter(p=>p.cli===cliId&&p.st!=='cancelado'&&mesDe(p.data)===m),totPed)}
function margemCli(cliId,m){m=m||mesDe(hoje());const c=cliOf(cliId);const peds=S.pedidos.filter(p=>p.cli===cliId&&p.st!=='cancelado'&&mesDe(p.data)===m);
  const receita=sum(peds,totPed);const custo=sum(peds,p=>sum(p.itens,i=>num(i[1])*custoPacote(i[0])));const varv=receita*varPct();
  const entregas=new Set(peds.map(p=>p.data)).size;const frete=entregas*freteCli(c);const lucro=receita-custo-varv-frete;
  return {receita,custo,varv,frete,lucro,entregas,mg:receita>0?lucro/receita:0,peds:peds.length}}

/* ===== dados de exemplo (claramente marcados) ===== */
function demo(){const s=vazio();s.empresa='Fábrica Exemplo';s.cfg.fabrica='Mogi das Cruzes, SP';s.cfg.feriados='25/12, 01/01';s.cfg.kgMes=40000;s.cfg.rotulo='Fábrica Exemplo\nRazão social exemplo · CNPJ 00.000.000/0000-00\nEndereço exemplo · Mogi das Cruzes, SP';
 const P=(nome,cat,peso,un,preco,val,prep)=>({id:uid(),nome,cat,peso,un,preco,val,ativo:true,preparo:prep,ingr:'Exemplo: farinha de trigo, água, sal, fermento (troque pelo texto do rótulo da fábrica)',alerg:'Exemplo: contém glúten'});
 const prepF=h=>[{nome:'Climatizadora: fermentação '+h,min:0,temp:'',obs:'Programe a climatizadora na fermentação '+h+' indicada na embalagem (exemplo: ajuste com os tempos da sua fábrica)'},{nome:'Descanso fora do frio',min:20,temp:'ambiente',obs:'Deixe a assadeira em temperatura ambiente'},{nome:'Forno turbo com vapor',min:16,temp:'180 °C',obs:'Vapor nos 2 primeiros minutos (exemplo)'}];
 s.produtos=[P('Pão francês 4h','Pão francês',2,40,38,60,prepF('4h')),P('Pão francês 6h','Pão francês',2,40,38,60,prepF('6h')),P('Pão francês 12h','Pão francês',2,40,39,60,prepF('12h')),P('Pão francês 18h','Pão francês',2,40,39,60,prepF('18h')),
  P('Pão integral','Integral',2,40,44,60,prepF('6h')),P('Pão doce','Pão doce',1.5,30,36,45,prepF('6h')),P('Baguete','Baguete',2,10,40,60,prepF('6h')),P('Massa de esfiha','Massa',1,25,30,45,[{nome:'Descongelar na geladeira',min:120,temp:'4 °C',obs:'Exemplo'},{nome:'Abrir, rechear e assar',min:12,temp:'220 °C',obs:'Exemplo'}]),P('Massa de sonho','Massa',1,25,32,45,[{nome:'Descongelar',min:60,temp:'ambiente',obs:'Exemplo'},{nome:'Fritar',min:6,temp:'170 °C',obs:'Exemplo'}])];
 const [f4,f6,f12,f18,int,doce,bag,esf,son]=s.produtos.map(p=>p.id);
 const R=(nome,cidades,dias,corte)=>({id:uid(),nome,cidades,dias,corte});
 s.regioes=[R('Mogi das Cruzes','Mogi das Cruzes (todos os bairros)',[1,2,3,4,5,6],'16:00'),R('Alto Tietê Oeste','Suzano, Poá, Itaquaquecetuba',[1,3,5],'15:00'),R('Arujá e Guarulhos','Arujá, Guarulhos',[2,4],'14:00'),R('Serra e litoral','Biritiba Mirim, Salesópolis, Bertioga',[3],'12:00')];
 const [rm,rs,ra,rl]=s.regioes.map(r=>r.id);
 const C=(nome,cidade,bairro,reg,km,prazo,minimo,precos)=>({id:uid(),nome,cidade,bairro,end:'Endereço de exemplo, 100',reg,km,prazo,minimo,precos:precos||{},contato:'Contato exemplo',tel:'(11) 90000-0000',ativo:true,exemplo:true});
 s.clientes=[C('Padaria Exemplo Centro','Mogi das Cruzes','Centro',rm,4,7,200,{[f6]:36}),C('Panificadora Modelo','Mogi das Cruzes','Brás Cubas',rm,7,14,150),C('Mercado Teste','Mogi das Cruzes','César de Souza',rm,6,7,150),
  C('Padaria Demonstração','Suzano','Centro',rs,15,14,250),C('Empório Exemplo','Poá','Centro',rs,22,7,150),C('Lanchonete Amostra','Itaquaquecetuba','Vila Virgínia',rs,28,7,150),
  C('Padaria Fictícia','Arujá','Centro',ra,30,14,200),C('Panificadora Ilustrativa','Guarulhos','Bonsucesso',ra,42,21,300),C('Padaria Serra Exemplo','Salesópolis','Centro',rl,48,14,250),C('Mercado Litoral Exemplo','Bertioga','Centro',rl,85,21,400,{[f12]:42})];
 s.veiculos=[{id:uid(),nome:'Caminhão 1 (exemplo)',placa:'ABC1D23',meta:7.5,mot:'Motorista Exemplo'},{id:uid(),nome:'Caminhão 2 (exemplo)',placa:'XYZ9K87',meta:8,mot:'Entregador Teste'}];
 const [v1,v2]=s.veiculos.map(v=>v.id);s.regioes[0].veic=v1;s.regioes[1].veic=v2;s.regioes[2].veic=v2;s.regioes[3].veic=v1;
 const t=hoje();const cl=s.clientes;let n=1;
 const Pd=(c,data,itens,st,orig,extra)=>Object.assign({id:uid(),n:n++,cli:c.id,data,itens:itens.map(([pid,q])=>{const p=s.produtos.find(x=>x.id===pid);const pr=c.precos[pid]!=null?c.precos[pid]:p.preco;return [pid,q,pr]}),st,origem:orig,criado:new Date(dt(data).getTime()-864e5).toISOString()},extra||{});
 for(let d=-24;d<0;d++){const data=addD(t,d);const wd=dt(data).getDay();cl.forEach((c,ci)=>{const r=s.regioes.find(x=>x.id===c.reg);if(!r.dias.includes(wd))return;if((ci+d)%3===0)return;
   s.pedidos.push(Pd(c,data,[[f6,4+(ci%3)],[ci%2?int:f12,2],[ci%4===0?doce:bag,1]],'entregue',['portal','vendedor','escritorio'][ci%3],{entrega:{t:dt(data).toISOString(),receb:'Recebedor exemplo'},pago:d<-10||ci%2===0}))})}
 const wd=new Date().getDay();cl.forEach((c,ci)=>{const r=s.regioes.find(x=>x.id===c.reg);if(r.dias.includes(wd)&&ci<7)s.pedidos.push(Pd(c,t,[[f6,5],[f4,2],[ci%2?esf:son,1]],ci<5?'carregado':'aceito',['portal','vendedor','escritorio'][ci%3]))});
 cl.slice(0,4).forEach((c,ci)=>{const pe=proxEntregaS(s,c);s.pedidos.push(Pd(c,pe,[[f6,4],[f18,2],[int,1]],'novo',ci%2?'portal':'vendedor'))});
 /* frota */
 let km1=81200,km2=55300;for(let d=-28;d<=-1;d+=4){km1+=310+(d%3)*20;km2+=270;s.abast.push({id:uid(),data:addD(t,d),veic:v1,mot:'Motorista Exemplo',litros:42,valor:42*6.19,posto:'Posto exemplo',km:km1},{id:uid(),data:addD(t,d+1),veic:v2,mot:'Entregador Teste',litros:d===-12?45:34,valor:(d===-12?45:34)*6.19,posto:'Posto exemplo',km:km2})}
 s.veiculos[0].km=km1;s.veiculos[1].km=km2;
 s.viagens=[{id:uid(),data:addD(t,-1),veic:v1,mot:'Motorista Exemplo',regs:[rm],kmSai:km1-80,kmVolta:km1-38,prev:16},{id:uid(),data:addD(t,-1),veic:v2,mot:'Entregador Teste',regs:[rs],kmSai:km2-120,kmVolta:km2-58,prev:60}];
 /* produção */
 s.camaras=[1,2,3,4,5].map(n=>({id:uid(),nome:'Câmara '+n,tipo:'Estocagem',max:-18,min:'',cap:2500,ativo:true})).concat([{id:uid(),nome:'Túnel de congelamento',tipo:'Túnel de congelamento',max:-25,min:'',cap:600,ativo:true}]);
 [-2,-1].forEach((d,di)=>[f6,f12,int].forEach((pid,i)=>{const p=s.produtos.find(x=>x.id===pid);const c=s.camaras[(di*3+i)%5];s.lotes.push({id:uid(),prod:pid,data:addD(t,d),qtd:40+i*10,val:addD(t,d+p.val),cod:addD(t,d).replace(/-/g,'').slice(2)+'-'+(i+1),cam:c.id,local:c.nome,cams:{[c.id]:40+i*10}})}));
 for(let d=-6;d<=0;d++)['07:00','15:00'].forEach((h,i)=>s.camaras.forEach((c,ci)=>s.temps.push({id:uid(),data:addD(t,d),hora:h,cam:c.id,camara:c.nome,temp:ci===5?-32-Math.abs((d+i)%3):(d===-1&&i&&ci===2?-15.5:-19-Math.abs((d+i+ci)%3)),resp:'Responsável exemplo'})));
 /* comodato */
 const E=(tipo,marca,serie,c,valor,minimo,st)=>({id:uid(),tipo,marca,modelo:'Modelo exemplo',serie,cli:c?c.id:'',inst:addD(t,-120),valor,minimo,st:st||'instalado',exemplo:true});
 s.equips=[E('Forno turbo','Marca exemplo','FT-0001',cl[0],9500,1200),E('Climatizadora','Marca exemplo','CL-0002',cl[0],7800,0),E('Freezer','Marca exemplo','FZ-0003',cl[1],3200,600),E('Forno turbo','Marca exemplo','FT-0004',cl[3],9500,1500),E('Freezer','Marca exemplo','FZ-0005',cl[6],3200,700),E('Forno turbo','Marca exemplo','FT-0006',null,9500,0,'estoque')];
 s.equips[0].contrato={t:addD(t,-120),nome:'Responsável exemplo',doc:'000.000.000-00'};
 s.chamados=[{id:uid(),eq:s.equips[3].id,cli:cl[3].id,aberto:new Date(Date.now()-36e5*5).toISOString(),prob:'Forno não esquenta direito (exemplo)',st:'aberto',origem:'portal'},{id:uid(),eq:s.equips[2].id,cli:cl[1].id,aberto:new Date(Date.now()-864e5*9).toISOString(),prob:'Freezer fazendo barulho (exemplo)',st:'resolvido',tec:'Técnico exemplo',solucao:'Troca do ventilador (exemplo)',fechado:new Date(Date.now()-864e5*8).toISOString()}];
 /* treinamento */
 s.receitas=[{id:uid(),prod:f6,nome:'Pão com queijo derretido',ingr:'Pão francês já assado\nQueijo muçarela fatiado\nOrégano',passos:'Corte o pão ao meio\nCubra com queijo\nVolte ao forno até derreter (cerca de 4 min a 180 °C)',video:''},{id:uid(),prod:f12,nome:'Pão recheado de calabresa',ingr:'Massa de pão francês\nCalabresa picada\nCebola',passos:'Abra a massa\nRecheie e enrole\nSiga o guia de preparo do produto',video:''},{id:uid(),prod:doce,nome:'Pão doce com creme',ingr:'Pão doce\nCreme de confeiteiro\nAçúcar de confeiteiro',passos:'Asse o pão doce\nRecheie com creme frio\nPolvilhe açúcar',video:''}];
 s.treinos=[{id:uid(),cli:cl[0].id,pessoa:'Padeiro exemplo',prods:[f6,f12],data:addD(t,-30),instrutor:'Instrutor exemplo',check:['Climatizadora','Forno e vapor','Validade e armazenagem']}];
 /* custos */
 const I=(nome,un,preco)=>({id:uid(),nome,un,preco});
 s.insumos=[I('Farinha de trigo','kg',3.1),I('Fermento','kg',28),I('Sal','kg',1.6),I('Melhorador','kg',22),I('Açúcar','kg',4.2),I('Gordura','kg',11),I('Farinha integral','kg',4.9),I('Embalagem (saco)','un',0.35)];
 const [far,fer,sal,mel,acu,gor,fint]=s.insumos.map(i=>i.id);
 s.fichas=[{id:f6,rend:10.5,itens:[[far,6],[fer,.12],[sal,.12],[mel,.06],[gor,.12]],emb:.35},{id:int,rend:10.5,itens:[[fint,3.5],[far,2.5],[fer,.14],[sal,.12],[acu,.2]],emb:.35},{id:f12,kgDireto:2.4,emb:.35},{id:f4,kgDireto:2.35,emb:.35},{id:f18,kgDireto:2.45,emb:.35}];
 s.custos=[{id:uid(),nome:'Aluguel (exemplo)',tipo:'fixo',valor:6000},{id:uid(),nome:'Folha de pagamento (exemplo)',tipo:'fixo',valor:28000},{id:uid(),nome:'Energia da câmara e túnel (exemplo)',tipo:'fixo',valor:5200},{id:uid(),nome:'Comissão do vendedor (exemplo)',tipo:'variavel',pct:3},{id:uid(),nome:'Taxa de boleto/cartão (exemplo)',tipo:'variavel',pct:1.5}];
 s.exemplo=true;s.exemplo2=true;return s}
function proxEntregaS(s,c){const old=S;S=s;const r=proxEntrega(c).data;S=old;return r}

/* ===== câmaras frias: cada uma com nome, faixa de temperatura e estoque ===== */
const TIPOS_CAM=['Estocagem','Túnel de congelamento','Antecâmara','Expedição','Outra'];
const camOf=id=>S.camaras.find(c=>c.id===id);
const camMax=c=>c&&c.max!==''&&c.max!=null?num(c.max):-18;
const camMin=c=>c&&c.min!==''&&c.min!=null?num(c.min):null;
const camDe=x=>camOf(x.cam)||S.camaras.find(c=>c.nome===x.camara);
function tempFora(x){const c=camDe(x);const mn=camMin(c);return num(x.temp)>camMax(c)||(mn!=null&&num(x.temp)<mn)}
function cmsLote(l){if(l.cams)return l.cams;const c=camOf(l.cam)||S.camaras.find(c=>c.nome===l.local);return c?{[c.id]:num(l.qtd)}:{}}
const saldoLote=l=>sum(Object.values(cmsLote(l)),v=>v);
function estoqueCam(id){return S.lotes.map(l=>[l,num(cmsLote(l)[id])]).filter(x=>x[1]>0)}
function leiturasCam(id){const c=camOf(id);return S.temps.filter(x=>x.cam===id||(!x.cam&&c&&x.camara===c.nome))}
function ultTemp(id){return by(leiturasCam(id),x=>x.data+(x.hora||'')).pop()}
function faixaTxt(c){const mn=camMin(c);return mn!=null?`entre ${N(mn,0)} e ${N(camMax(c),0)} °C`:`até ${N(camMax(c),0)} °C`}
/* dados antigos: cria as câmaras a partir dos nomes já usados nas leituras e nos lotes */
function garanteCamaras(){if(S.camaras.length||!pode('camara'))return;const nomes=[...new Set([...S.temps.map(x=>x.camara),...S.lotes.map(x=>x.local)].filter(Boolean))];if(!nomes.length)return;
  nomes.forEach(n=>S.camaras.push({id:uid(),nome:n,tipo:'Estocagem',max:-18,min:'',cap:'',ativo:true}));save()}
/* ===== Nuvem: login Google, empresa, equipe e sincronização ao vivo (funciona sem internet) ===== */
const SBU='https://ibfghedgyxvyredykluq.supabase.co',SBK='sb_publishable_aYmNNwzu9n2yQLRIwsvbBg_QE56XdsK';
let SB=null,USER=null,EMP=null,PAPEL=null,CLIID=null,MEMBROS=[],CONVITES=[],MINHAS=[],MODO=null,GATE='carregando',CANAL=null,LAST={},PEND=false,ERRO_SYNC=false,OFF=false;
let VER=null; /* no modo teste: ver como vendedor, entregador ou cliente */
const papelAt=()=>MODO==='local'?(VER||'local'):PAPEL;
const pode=t=>{const p=PODE[papelAt()];return p==='*'||(p||[]).includes(t)};
const gestor=()=>MODO==='local'||PAPEL==='dono'||PAPEL==='gerente';
const cliAtual=()=>MODO==='local'?(VER==='cliente'?(S.verCli||(S.clientes[0]||{}).id):null):CLIID;
const sj=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,x)=>(a[x]=v[x],a),{}):v);
function rowCli(t,d){return t==='cliente'?d.id:(d.cli||null)}
function snap(){const m={};for(const[t,c] of Object.entries(COLS))(S[c]||[]).forEach(el=>{if(el&&el.id!=null)m[t+'|'+el.id]=sj(el)});if(pode('cfg')||gestor())m['cfg|main']=sj(S.cfg);return m}
function cacheKey(){return MODO==='nuvem'&&EMP?'fornada_'+EMP.id+'_'+(USER&&USER.id):KEY}
function salvarLocal(){try{if(MODO==='nuvem')localStorage.setItem(cacheKey(),JSON.stringify({S,LAST}));else localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function save(){salvarLocal();agendarPush();marcaSync()}
let pushT=null;
function agendarPush(){if(MODO!=='nuvem'||!EMP)return;PEND=true;clearTimeout(pushT);pushT=setTimeout(push,300)}
async function push(){if(MODO!=='nuvem'||!EMP||!SB)return;try{await subirFotos()}catch(e){}const now=snap(),rows=[],ts=new Date().toISOString();
  for(const[k,v] of Object.entries(now))if(LAST[k]!==v){const[t,id]=k.split(/\|(.+)/);if(t==='cfg'?gestor():pode(t)){const d=JSON.parse(v);rows.push({empresa_id:EMP.id,tipo:t,id,cliente_id:t==='cfg'?null:rowCli(t,d),dados:d,apagado:false,atualizado:ts})}}
  for(const k of Object.keys(LAST))if(!(k in now)){const[t,id]=k.split(/\|(.+)/);if(pode(t)&&PAPEL!=='cliente')rows.push({empresa_id:EMP.id,tipo:t,id,cliente_id:null,dados:{},apagado:true,atualizado:ts})}
  if(!rows.length){PEND=false;marcaSync();return}
  for(let i=0;i<rows.length;i+=300){const {error}=await SB.from('pao_registros').upsert(rows.slice(i,i+300),{onConflict:'empresa_id,tipo,id'});
    if(error){PEND=true;const rede=/fetch|network|Failed/i.test(error.message||'');if(!ERRO_SYNC){ERRO_SYNC=true;toast(rede?'Sem internet: o que você fizer fica guardado e vai quando o sinal voltar':'A nuvem recusou uma alteração: '+error.message)}clearTimeout(pushT);pushT=setTimeout(push,rede?6000:20000);marcaSync();return}}
  rows.forEach(r=>{const k=r.tipo+'|'+r.id;if(r.apagado)delete LAST[k];else LAST[k]=sj(r.dados)});
  PEND=false;if(ERRO_SYNC){ERRO_SYNC=false;toast('Tudo enviado para a nuvem')}salvarLocal();marcaSync()}
addEventListener('online',()=>{OFF=false;if(MODO==='nuvem'){push();ressincronizar()}marcaSync()});
addEventListener('offline',()=>{OFF=true;marcaSync()});
function syncInfo(){if(MODO!=='nuvem')return ['#94a3b8','Modo teste: dados só neste aparelho'];if(!navigator.onLine||OFF)return ['#F59F00','Sem internet: guardando e envia quando voltar'];if(ERRO_SYNC)return ['#E03131','Tentando enviar de novo'];if(PEND)return ['#F59F00','Enviando…'];return ['#40C057','Salvo na nuvem e ao vivo']}
function marcaSync(){const el=$('syncDot');if(!el)return;const [c,t]=syncInfo();el.style.background=c;const l=$('syncTxt');if(l)l.textContent=t}
function aplicaRow(r,aoVivo){const k=r.tipo+'|'+r.id;
  if(r.apagado){if(!(k in LAST)&&!aoVivo)return false;delete LAST[k];const c=COLS[r.tipo];if(c&&S[c])S[c]=S[c].filter(x=>String(x.id)!==String(r.id));return true}
  const v=sj(r.dados);if(LAST[k]===v)return false;LAST[k]=v;
  if(r.tipo==='cfg'){S.cfg=Object.assign(vazio().cfg,r.dados);return true}
  const c=COLS[r.tipo];if(!c)return false;S[c]=S[c]||[];const i=S[c].findIndex(x=>String(x.id)===String(r.id));
  if(aoVivo)avisos(r.tipo,i<0?null:S[c][i],r.dados);
  if(i<0)S[c].push(r.dados);else S[c][i]=r.dados;return true}
function avisos(t,old,n){if(t==='pedido'&&!old&&n.st==='novo'&&gestorOu(['comercial','logistica'])){bip();toast('Pedido novo: '+cliOf(n.cli).nome)}
  if(t==='chamado'&&!old&&gestorOu(['tecnico'])){bip(2);toast('Chamado de manutenção: '+cliOf(n.cli).nome)}
  if(t==='pedido'&&old&&old.st!==n.st&&PAPEL==='cliente'){toast('Seu pedido agora está: '+STP[n.st][0])}}
const gestorOu=l=>gestor()||l.includes(PAPEL);
let rT=null;function renderSuave(){clearTimeout(rT);rT=setTimeout(()=>{const a=document.activeElement;if(document.querySelector('.ov')||(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)&&a.value)){renderSuave();return}render()},150)}
async function carregarEmpresa(a){GATE='carregando';render();EMP=a;PAPEL=a.papel;CLIID=a.cliente_id||null;S=vazio();LAST={};
  let cache=null;try{cache=JSON.parse(localStorage.getItem(cacheKey()))}catch(e){}
  let rows=[],erro=null,de=0;
  while(true){const {data,error}=await SB.from('pao_registros').select('tipo,id,dados,apagado').eq('empresa_id',a.id).eq('apagado',false).range(de,de+999);if(error){erro=error;break}rows=rows.concat(data);if(data.length<1000)break;de+=1000}
  if(erro&&cache){S=Object.assign(vazio(),cache.S);LAST=cache.LAST||{};toast('Sem internet: abrindo o que está guardado neste aparelho');OFF=true}
  else{const pend=cache&&cache.S?cache:null;rows.forEach(r=>aplicaRow(r,false));
    /* reaplica o que ficou guardado sem internet (ainda não enviado) */
    if(pend){const old=pend.LAST||{};for(const[t,c] of Object.entries(COLS))(pend.S[c]||[]).forEach(el=>{const k=t+'|'+el.id;if(old[k]!==sj(el)&&pode(t)){const i=S[c].findIndex(x=>x.id===el.id);if(i<0)S[c].push(el);else S[c][i]=el}})}}
  S.empresa=a.nome;S.codigo=a.codigo;
  if(gestor()&&!rows.some(r=>r.tipo==='produto')&&!S.produtos.length)S.produtos=demo().produtos.map(p=>Object.assign(p,{preco:0}));
  await carregarEquipe();assinar();salvarLocal();agendarPush();
  try{localStorage.setItem('fornada_ultima',a.id)}catch(e){}
  ajustaNav();GATE='';render();abrirQR()}
async function carregarEquipe(){if(!EMP||!SB)return;try{const m=await SB.from('pao_membros').select('user_id,papel,cliente_id,nome,email').eq('empresa_id',EMP.id);if(!m.error)MEMBROS=m.data||[];
  if(gestor()){const c=await SB.from('pao_convites').select('email,papel,cliente_id').eq('empresa_id',EMP.id);CONVITES=c.data||[]}else CONVITES=[];
  const eu=MEMBROS.find(x=>x.user_id===USER.id);if(eu&&(eu.papel!==PAPEL||eu.cliente_id!==CLIID)){PAPEL=eu.papel;CLIID=eu.cliente_id;ajustaNav();if(PAPEL==='pendente'){GATE='pendente';render()}}}catch(e){}}
function assinar(){if(CANAL){SB.removeChannel(CANAL);CANAL=null}
  CANAL=SB.channel('pao_'+EMP.id).on('postgres_changes',{event:'*',schema:'public',table:'pao_registros',filter:'empresa_id=eq.'+EMP.id},p=>{if(p.new&&p.new.tipo&&aplicaRow(p.new,true)){salvarLocal();renderSuave()}})
   .on('postgres_changes',{event:'*',schema:'public',table:'pao_membros',filter:'empresa_id=eq.'+EMP.id},async()=>{const antes=PAPEL;await carregarEquipe();if(PAPEL!==antes&&PAPEL&&PAPEL!=='pendente')toast('Seu acesso mudou para '+PAPEIS[PAPEL]);renderSuave()})
   .subscribe(st=>{if(st==='SUBSCRIBED'){marcaSync();ressincronizar()}})}
async function ressincronizar(){if(!EMP||!SB)return;const {data,error}=await SB.from('pao_registros').select('tipo,id,dados,apagado').eq('empresa_id',EMP.id).gt('atualizado',new Date(Date.now()-36e5*24).toISOString());if(error)return;let mud=false;(data||[]).forEach(r=>{if(aplicaRow(r,false))mud=true});if(mud){salvarLocal();renderSuave()}if(PEND)push()}
async function listarEmpresas(){try{await SB.rpc('pao_aceitar_convites')}catch(e){}const {data,error}=await SB.from('pao_membros').select('papel,cliente_id,empresa_id,pao_empresas(id,nome,codigo,dono)').eq('user_id',USER.id);
  if(error){MINHAS=null;return}MINHAS=(data||[]).filter(x=>x.pao_empresas).map(x=>Object.assign({papel:x.papel,cliente_id:x.cliente_id},x.pao_empresas));try{localStorage.setItem('fornada_minhas_'+USER.id,JSON.stringify(MINHAS))}catch(e){}}
async function iniciarNuvem(){
  let lm=null;try{lm=localStorage.getItem('fornada_modo')}catch(e){}
  if(!window.supabase){if(lm==='local')return entrarLocal();GATE='login';render();return}
  SB=window.supabase.createClient(SBU,SBK,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'fornada-auth'}});
  let sess=null;try{const {data}=await SB.auth.getSession();sess=data.session}catch(e){}
  USER=sess&&sess.user;
  SB.auth.onAuthStateChange((ev,s)=>{const u=s&&s.user;if(ev==='SIGNED_OUT'){USER=null;MODO=null;EMP=null;GATE='login';render()}else if(u&&!USER){USER=u;posLogin()}});
  if(USER)return posLogin();
  if(lm==='local')return entrarLocal();GATE='login';render()}
async function posLogin(){MODO='nuvem';try{localStorage.removeItem('fornada_modo')}catch(e){}GATE='carregando';render();await listarEmpresas();
  if(MINHAS===null){try{MINHAS=JSON.parse(localStorage.getItem('fornada_minhas_'+USER.id))||[]}catch(e){MINHAS=[]}}
  let ult=null;try{ult=localStorage.getItem('fornada_ultima')}catch(e){}
  const ok=MINHAS.filter(a=>a.papel!=='pendente');const a=ok.find(x=>x.id===ult)||(ok.length===1?ok[0]:null);
  if(a)return carregarEmpresa(a);GATE=MINHAS.length&&!ok.length?'pendente':'empresas';render()}
function entrarLocal(){MODO='local';PAPEL='dono';try{localStorage.setItem('fornada_modo','local')}catch(e){}
  let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}/* exemplo antigo, de antes das câmaras frias: troca pelo exemplo novo (com 6 câmaras) */if(s&&s.exemplo&&!s.exemplo2)s=null;S=s?Object.assign(vazio(),s):demo();if(!s)salvarLocal();
  try{VER=localStorage.getItem('fornada_ver')||null}catch(e){}ajustaNav();GATE='';render();abrirQR()}
async function sair(){try{localStorage.removeItem('fornada_modo');localStorage.removeItem('fornada_ultima');localStorage.removeItem('fornada_ver')}catch(e){}VER=null;if(CANAL&&SB)SB.removeChannel(CANAL);CANAL=null;EMP=null;PAPEL=null;fecha();if(USER&&SB){try{await SB.auth.signOut()}catch(e){}}USER=null;MODO=null;GATE='login';render()}
async function entrarGoogle(){if(!SB)return toast('Sem conexão com o servidor de login');const {error}=await SB.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname+location.search}});if(error)toast('Erro no login: '+error.message)}
/* QR do equipamento: ?eq=EMPRESA:EQUIPAMENTO abre o chamado (cliente) ou a ficha (equipe) */
function abrirQR(){const qs=new URLSearchParams(location.search);const pr=qs.get('prep');if(pr){const [e,pid]=pr.split(':');if(MODO==='nuvem'&&EMP&&e!==EMP.id)return;history.replaceState(null,'',location.pathname);if(!S.produtos.some(x=>x.id===pid))return toast('Produto não encontrado nesta empresa');if(perfilAt()==='cliente'){PTAB='cpreparo'}else if(areasVis().some(a=>a.id==='treino')){AREA='treino';SUB='preparo'}render();return guiaPreparo(pid)}
 const q=qs.get('eq');if(!q)return;const [e,id]=q.split(':');if(MODO==='nuvem'&&EMP&&e!==EMP.id)return;
  history.replaceState(null,'',location.pathname);const eq=S.equips.find(x=>x.id===id);if(!eq)return toast('Equipamento não encontrado nesta empresa');
  if(papelAt()==='cliente')return abrirChamado(eq.id);return fichaEquip(eq.id)}

/* som e aviso */
let AC=null;function bip(n=1){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();for(let i=0;i<n;i++){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=880+i*220;o.connect(g);g.connect(AC.destination);const t=AC.currentTime+i*0.25;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.35,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+0.2);o.start(t);o.stop(t+0.22)}}catch(e){}}

/* instalar: só celular e tablet, some depois de instalado */
let DIP=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();DIP=e;document.querySelectorAll('.instbtn').forEach(b=>b.style.display=mob&&!isInst()?'':'none')});
addEventListener('appinstalled',()=>{DIP=null;try{localStorage.setItem('fornada_instalado','1')}catch(e){}document.querySelectorAll('.instbtn').forEach(b=>b.style.display='none')});
const mostraInst=()=>{let i=null;try{i=localStorage.getItem('fornada_instalado')}catch(e){}return mob&&!isInst()&&i!=='1'};
function instalar(){if(DIP){DIP.prompt();DIP.userChoice.then(r=>{if(r.outcome==='accepted'){try{localStorage.setItem('fornada_instalado','1')}catch(e){}document.querySelectorAll('.instbtn').forEach(b=>b.style.display='none')}}).finally(()=>DIP=null);return}
  sheet(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent))?`<h3>Instalar no iPhone ou iPad</h3><p>1. Abra este endereço no Safari.<br>2. Toque em Compartilhar, o quadrado com a seta para cima.<br>3. Escolha <b>Adicionar à Tela de Início</b> e toque em Adicionar.</p><button class="btn full" data-x>Entendi</button>`:`<h3>Instalar no Android</h3><p>No Chrome, toque nos três pontinhos do canto e escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</p><button class="btn full" data-x>Entendi</button>`)}

/* ===== fotos e assinaturas no Storage do Supabase (bucket privado pao-fotos) =====
   No aparelho a foto nasce como data:image; ao enviar, vai para o Storage e o registro guarda só "sb:caminho".
   Sem internet ou se o envio falhar, a foto continua guardada no registro e sobe na próxima tentativa. */
const BUCKET='pao-fotos',GIF0='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',FURL={};let SUBINDO=false;
function imgSrc(v){if(!v)return '';v=String(v);if(v.startsWith('sb:')){const p=v.slice(3),c=FURL[p];return `src="${c&&c.exp>Date.now()?esc(c.url):GIF0}" data-sb="${esc(p)}"`}return `src="${esc(v)}"`}
async function resolveFotos(raiz){if(!SB||MODO!=='nuvem')return;const els=[...(raiz||document).querySelectorAll('[data-sb]')];if(!els.length)return;
  const falta=[...new Set(els.map(e=>e.dataset.sb).filter(p=>!(FURL[p]&&FURL[p].exp>Date.now())))];
  if(falta.length){try{const {data}=await SB.storage.from(BUCKET).createSignedUrls(falta,3600);(data||[]).forEach(d=>{if(d&&d.signedUrl&&d.path)FURL[d.path]={url:d.signedUrl,exp:Date.now()+3300e3}})}catch(e){}}
  els.forEach(e=>{const c=FURL[e.dataset.sb];if(!c)return;if(e.tagName==='A')e.href=c.url;else if(e.src!==c.url)e.src=c.url})}
function temFoto(o){if(typeof o==='string')return o.startsWith('data:image/');if(o&&typeof o==='object')return Object.values(o).some(temFoto);return false}
async function subirUma(d,pasta){const blob=await (await fetch(d)).blob();const ext=blob.type==='image/png'?'png':'jpg';const p=EMP.id+'/'+(pasta||'geral')+'/'+uid()+'.'+ext;
  const {error}=await SB.storage.from(BUCKET).upload(p,blob,{contentType:blob.type,upsert:false});if(error)throw error;FURL[p]={url:d,exp:Date.now()+3300e3};return 'sb:'+p}
async function trocaFotos(o,pasta){for(const k of Object.keys(o)){const v=o[k];if(typeof v==='string'&&v.startsWith('data:image/'))o[k]=await subirUma(v,pasta);else if(v&&typeof v==='object')await trocaFotos(v,pasta)}}
async function subirFotos(){if(MODO!=='nuvem'||!EMP||!SB||SUBINDO||!navigator.onLine)return;SUBINDO=true;let n=0;
  try{for(const[t,c] of Object.entries(COLS)){if(!pode(t))continue;for(const el of (S[c]||[])){if(!el||!temFoto(el))continue;try{await trocaFotos(el,rowCli(t,el));n++}catch(e){console.warn('foto não subiu',e&&e.message)}}}}finally{SUBINDO=false}
  if(n)salvarLocal();return n}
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
/* ---------- Logística: rotas do dia ---------- */
function rotaDoDia(data){const peds=pedidosDoDia(data);const grupos=by(S.regioes,r=>r.nome).map(r=>({r,peds:by(peds.filter(p=>cliOf(p.cli).reg===r.id),p=>num(p.ordem!=null?p.ordem:cliOf(p.cli).km))})).filter(g=>g.peds.length);
  const sem=peds.filter(p=>!regOf(cliOf(p.cli).reg));if(sem.length)grupos.push({r:{id:'',nome:'Sem região'},peds:sem});return grupos}
function viagemDe(data,regId){return S.viagens.find(v=>v.data===data&&(v.regs||[]).includes(regId))}
VIEWS.logistica_rotas=()=>{const g=rotaDoDia(DATA);
  M().innerHTML=`<div class="toolbar"><input type="date" id="rdia" value="${DATA}" style="width:auto"><span class="muted">${fdl(DATA)}</span><div class="sp"></div><span class="small muted">A ordem segue a distância da fábrica. Use as setas para mudar.</span></div>
  ${g.length?g.map(({r,peds})=>{const v=viagemDe(DATA,r.id);const cls=peds.map(p=>cliOf(p.cli));const prev=kmPrevisto(peds);const ent=peds.filter(p=>p.st==='entregue').length;
   return `<div class="card" style="margin-bottom:14px;border-left:5px solid var(--c)"><h3>${ic('rota')} ${esc(r.nome)} <span class="tag ar">${peds.length} entrega(s)</span><span class="tag">${ent} feita(s)</span></h3>
   <div class="small muted" style="margin:-4px 0 8px">${esc(r.cidades||'')} · ${N(sum(peds,pctPed))} pacotes · ${N(sum(peds,kgPed))} kg · previsto ${N(prev)} km (estimativa)</div>
   ${peds.map((p,i)=>{const c=cliOf(p.cli);return `<div class="row"><div class="av">${i+1}</div><div class="grow"><div class="t">${esc(c.nome)}</div><div class="s">${esc([c.end,c.bairro,c.cidade].filter(Boolean).join(', '))} · ${N(c.km)} km · ${N(pctPed(p))} pct · ${R$(totPed(p))}</div></div>${tagSt(p.st)}
    <div class="hide-m" style="display:flex;gap:4px"><button class="btn ghost sm" data-up="${p.id}" aria-label="Subir">↑</button><button class="btn ghost sm" data-dn="${p.id}" aria-label="Descer">↓</button></div><a class="btn ghost sm" href="${mapsUrl(c)}" target="_blank" rel="noopener" aria-label="Abrir no mapa">${ic('pin',16)}</a></div>`}).join('')}
   <div class="btns"><a class="btn" href="${rotaUrl(cls)}" target="_blank" rel="noopener">${ic('mapa',18)} Abrir rota no mapa</a>${pode('pedido')?`<button class="btn soft" data-carregar="${r.id}">${ic('caixa',18)} Marcar como carregado</button>`:''}<button class="btn ghost" data-roman="${r.id}">${ic('lista',18)} Romaneio</button>
    <span class="tag ${v?(v.kmVolta?'ok':'ar'):''}" style="align-self:center">${v?(v.kmVolta?`Rodou ${N(num(v.kmVolta)-num(v.kmSai))} km`:`Saiu com ${N(v.kmSai)} km · ${esc(veicOf(v.veic).nome)}`):'Caminhão ainda não saiu'}</span></div></div>`}).join(''):empty('logistica','Nenhuma entrega para esse dia.')}`;
  $('rdia').onchange=e=>{DATA=e.target.value;render()};
  const mover=(id,d)=>{const gg=rotaDoDia(DATA).find(x=>x.peds.some(p=>p.id===id));const l=gg.peds;const i=l.findIndex(p=>p.id===id);const j=i+d;if(j<0||j>=l.length)return;[l[i],l[j]]=[l[j],l[i]];l.forEach((p,k)=>p.ordem=k);save();render()};
  M().querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>mover(b.dataset.up,-1));M().querySelectorAll('[data-dn]').forEach(b=>b.onclick=()=>mover(b.dataset.dn,1));
  M().querySelectorAll('[data-carregar]').forEach(b=>b.onclick=()=>{rotaDoDia(DATA).find(x=>x.r.id===b.dataset.carregar).peds.forEach(p=>{if(['novo','aceito','producao'].includes(p.st))p.st='carregado'});save();render();toast('Pedidos marcados como no caminhão')});
  M().querySelectorAll('[data-roman]').forEach(b=>b.onclick=()=>romaneio(b.dataset.roman))};
function romaneio(regId){const gg=rotaDoDia(DATA).find(x=>x.r.id===regId);const tot={};gg.peds.forEach(p=>p.itens.forEach(([pid,q])=>tot[pid]=(tot[pid]||0)+q));
  const html=`<h2>Romaneio · ${esc(gg.r.nome)} · ${fdl(DATA)}</h2><p>${esc(S.empresa)}</p><h3>Carga</h3><table class="tbl">${Object.entries(tot).map(([pid,q])=>`<tr><td>${esc(prodOf(pid).nome)}</td><td class="n">${N(q)} pct</td></tr>`).join('')}</table>
   <h3>Entregas</h3><table class="tbl">${gg.peds.map((p,i)=>{const c=cliOf(p.cli);return `<tr><td>${i+1}. <b>${esc(c.nome)}</b><br>${esc([c.end,c.bairro,c.cidade].filter(Boolean).join(', '))}<br>${p.itens.map(([pid,q])=>N(q)+'x '+esc(prodOf(pid).nome)).join(', ')}</td><td class="n">${R$(totPed(p))}</td><td style="width:140px">Assinatura:<br><br>______________</td></tr>`}).join('')}</table>`;
  const s=sheet(html+`<div class="btns"><button class="btn" id="imp">${ic('baixar',18)} Imprimir</button><button class="btn ghost" data-x>Fechar</button></div>`,1);s.querySelector('#imp').onclick=()=>{$('printArea').innerHTML=html;window.print()}}

/* ---------- Logística: regiões ---------- */
VIEWS.logistica_regioes=()=>{M().innerHTML=`<div class="toolbar"><div class="muted small">Cada região tem seus dias de entrega e o horário de corte na véspera. O pedido do cliente cai sozinho no próximo dia da região dele.</div><div class="sp"></div>${pode('regiao')?`<button class="btn" data-a="novaRegiao">${ic('plus',18)} Nova região</button>`:''}</div>
  <div class="grid g2">${by(S.regioes,r=>r.nome).map(r=>{const cls=S.clientes.filter(c=>c.reg===r.id);const km=cls.length?Math.max(...cls.map(c=>num(c.km))):0;return `<button class="card" style="text-align:left;cursor:pointer;border-top:4px solid var(--c)" data-reg="${r.id}"><h3>${ic('pin')} ${esc(r.nome)}<span class="tag ar">${cls.length} cliente(s)</span></h3>
   <div class="small muted">${esc(r.cidades||'')}</div><div class="days" style="margin-top:10px">${[0,1,2,3,4,5,6].map(d=>`<span class="tag ${(r.dias||[]).includes(d)?'ar':''}">${DIAS[d]}</span>`).join('')}</div>
   <div class="small" style="margin-top:10px">Corte: véspera às <b>${esc(r.corte||S.cfg.corte)}</b> · até ${N(km)} km · ${esc(veicOf(r.veic).nome)}</div></button>`}).join('')||empty('pin','Cadastre as regiões que o caminhão atende.')}</div>`;
  M().querySelectorAll('[data-reg]').forEach(b=>b.onclick=()=>formRegiao(b.dataset.reg))};
ACOES.novaRegiao=()=>formRegiao();
function formRegiao(id){const r=id?S.regioes.find(x=>x.id===id):{id:uid(),dias:[],corte:S.cfg.corte};const novo=!id;
  const s=sheet(`<h3>${novo?'Nova região':esc(r.nome)}</h3><form id="fr"><label>Nome da região</label><input name="nome" required value="${esc(r.nome||'')}" placeholder="Ex.: Alto Tietê">
   <label>Cidades e bairros atendidos</label><input name="cidades" value="${esc(r.cidades||'')}" placeholder="Ex.: Suzano, Poá, Itaquaquecetuba">
   <label>Dias de entrega</label><div class="days">${[1,2,3,4,5,6,0].map(d=>`<label><input type="checkbox" name="d${d}" ${(r.dias||[]).includes(d)?'checked':''}> ${DIASL[d]}</label>`).join('')}</div>
   <div class="two"><div><label>Corte na véspera</label><input type="time" name="corte" value="${esc(r.corte||'16:00')}"></div><div><label>Caminhão padrão</label><select name="veic">${opts(S.veiculos.map(v=>[v.id,v.nome]),r.veic,'—')}</select></div></div>
   <div class="btns">${pode('regiao')?`<button class="btn" type="submit" style="flex:1">${ic('check',18)} Salvar</button>`:''}${!novo&&pode('regiao')?`<button class="btn ghost" type="button" id="rdel">${ic('trash',18)}</button>`:''}<button class="btn ghost" type="button" data-x>Fechar</button></div></form>`);
  s.querySelector('#fr').onsubmit=e=>{e.preventDefault();const f=e.target;r.nome=fval(f,'nome');r.cidades=fval(f,'cidades');r.corte=fval(f,'corte');r.veic=fval(f,'veic');r.dias=[0,1,2,3,4,5,6].filter(d=>f.elements['d'+d].checked);if(!r.dias.length)return toast('Marque ao menos um dia de entrega');if(novo)S.regioes.push(r);save();fecha();render();toast('Região salva')};
  const d=s.querySelector('#rdel');if(d)d.onclick=()=>confirma('Apagar a região '+esc(r.nome)+'?',()=>{S.regioes=S.regioes.filter(x=>x.id!==r.id);save();render()},'Apagar',1)}

/* ---------- Logística: frota e km ---------- */
VIEWS.logistica_frota=()=>{const vs=S.viagens.slice().sort((a,b)=>b.data.localeCompare(a.data)).slice(0,60);
  M().innerHTML=`<div class="toolbar"><div class="sp"></div>${pode('veiculo')?`<button class="btn ghost" data-a="novoVeic">${ic('plus',18)} Caminhão</button>`:''}${pode('viagem')?`<button class="btn" data-a="novaViagem">${ic('logistica',18)} Registrar viagem</button>`:''}</div>
  <div class="grid g3">${S.veiculos.map(v=>{const c=consumoVeic(v.id);const kmMes=sum(S.viagens.filter(x=>x.veic===v.id&&mesDe(x.data)===mesDe(hoje())&&x.kmVolta),x=>num(x.kmVolta)-num(x.kmSai));return `<button class="card kpi" style="text-align:left;cursor:pointer" data-veic="${v.id}"><div class="bub">${ic('logistica',18)}</div><div class="l">${esc(v.placa||'')}</div><div style="font-weight:700;font-size:16px;margin-top:4px">${esc(v.nome)}</div>
   <div class="small muted" style="margin-top:6px">${N(kmMes)} km no mês · ${c.kml?N(c.kml,1)+' km/l':'sem consumo ainda'} · ${c.rkm?R$(c.rkm)+'/km':''}</div></button>`}).join('')||empty('logistica','Cadastre os caminhões.')}</div>
  <div class="card" style="margin-top:14px"><h3>${ic('rota')} Viagens: km do painel na saída e na volta</h3>${vs.length?`<div class="scroll tblwrap"><table class="tbl"><thead><tr><th>Dia</th><th>Caminhão</th><th>Motorista</th><th>Região</th><th class="n">Saída</th><th class="n">Volta</th><th class="n">Rodado</th><th class="n">Previsto</th><th>Diferença</th></tr></thead><tbody>
   ${vs.map(v=>{const rod=v.kmVolta?num(v.kmVolta)-num(v.kmSai):null;const dif=rod!=null&&num(v.prev)>0?(rod-num(v.prev))/num(v.prev):null;return `<tr><td>${fd(v.data)}</td><td>${esc(veicOf(v.veic).nome)}</td><td>${esc(v.mot||'')}</td><td>${esc((v.regs||[]).map(id=>(regOf(id)||{}).nome).filter(Boolean).join(', '))}</td><td class="n">${N(v.kmSai)}</td><td class="n">${v.kmVolta?N(v.kmVolta):'—'}</td><td class="n b">${rod!=null?N(rod)+' km':'na rua'}</td><td class="n">${N(v.prev)} km</td>
   <td>${dif==null?'':dif>0.2?`<span class="tag bad">+${N(dif*100)}%</span>`:dif<-0.2?`<span class="tag warn">${N(dif*100)}%</span>`:'<span class="tag ok">ok</span>'}</td></tr>`}).join('')}</tbody></table></div>
   <div class="mcards">${vs.map(v=>{const rod=v.kmVolta?num(v.kmVolta)-num(v.kmSai):null;const dif=rod!=null&&num(v.prev)>0?(rod-num(v.prev))/num(v.prev):null;return `<div class="mcard"><div class="top"><div class="grow"><div class="t">${esc(veicOf(v.veic).nome)} · ${fd(v.data)}</div><div class="s">${esc(v.mot||'')} · ${esc((v.regs||[]).map(id=>(regOf(id)||{}).nome).filter(Boolean).join(', '))}</div></div>${dif==null?'':dif>0.2?`<span class="tag bad">+${N(dif*100)}%</span>`:dif<-0.2?`<span class="tag warn">${N(dif*100)}%</span>`:'<span class="tag ok">ok</span>'}</div>
    <div class="meta"><span>Rodado <b>${rod!=null?N(rod)+' km':'na rua'}</b></span><span>Previsto <b>${N(v.prev)} km</b></span><span>Saída <b>${N(v.kmSai)}</b></span><span>Volta <b>${v.kmVolta?N(v.kmVolta):'—'}</b></span></div></div>`}).join('')}</div><p class="note">Previsto = ida e volta até o cliente mais longe da rota, mais 2 km por parada. Diferença acima de 20% fica em vermelho para conferir.</p>`:empty('rota','Nenhuma viagem registrada.')}</div>`;
  M().querySelectorAll('[data-veic]').forEach(b=>b.onclick=()=>formVeic(b.dataset.veic))};
ACOES.novoVeic=()=>formVeic();ACOES.novaViagem=()=>formViagem();
function formVeic(id){const v=id?S.veiculos.find(x=>x.id===id):{id:uid()};const novo=!id;
  const s=sheet(`<h3>${novo?'Novo caminhão':esc(v.nome)}</h3><form id="fv"><div class="two"><div><label>Nome</label><input name="nome" required value="${esc(v.nome||'')}" placeholder="Ex.: Caminhão 1"></div><div><label>Placa</label><input name="placa" value="${esc(v.placa||'')}"></div></div>
   <div class="two"><div><label>Meta de consumo (km/l)</label><input name="meta" inputmode="decimal" value="${esc(v.meta||'')}"></div><div><label>Motorista principal</label><input name="mot" value="${esc(v.mot||'')}"></div></div>
   <div class="btns">${pode('veiculo')?`<button class="btn" type="submit" style="flex:1">Salvar</button>`:''}<button class="btn ghost" type="button" data-x>Fechar</button></div></form>`);
  s.querySelector('#fv').onsubmit=e=>{e.preventDefault();const f=e.target;v.nome=fval(f,'nome');v.placa=fval(f,'placa').toUpperCase();v.meta=num(fval(f,'meta'));v.mot=fval(f,'mot');if(novo)S.veiculos.push(v);save();fecha();render()}}
function formViagem(id,dataPadrao){const v=id?S.viagens.find(x=>x.id===id):{id:uid(),data:dataPadrao||hoje(),regs:[]};const novo=!id;
  const s=sheet(`<h3>${novo?'Registrar viagem':'Viagem de '+fd(v.data)}</h3><form id="fvi"><div class="two"><div><label>Dia</label><input type="date" name="data" value="${v.data}"></div><div><label>Caminhão</label><select name="veic" required>${opts(S.veiculos.map(x=>[x.id,x.nome]),v.veic,'Escolha')}</select></div></div>
   <label>Regiões da viagem</label><div class="days">${S.regioes.map(r=>`<label><input type="checkbox" name="r_${r.id}" ${(v.regs||[]).includes(r.id)?'checked':''}> ${esc(r.nome)}</label>`).join('')}</div>
   <div class="three"><div><label>Motorista</label><input name="mot" value="${esc(v.mot||'')}"></div><div><label>Km na saída</label><input name="kmSai" inputmode="numeric" required value="${esc(v.kmSai||'')}"></div><div><label>Km na volta</label><input name="kmVolta" inputmode="numeric" value="${esc(v.kmVolta||'')}"></div></div>
   <div class="btns"><button class="btn" type="submit" style="flex:1">Salvar</button><button class="btn ghost" type="button" data-x>Fechar</button></div></form>`);
  s.querySelector('#fvi').onsubmit=e=>{e.preventDefault();const f=e.target;v.data=fval(f,'data');v.veic=fval(f,'veic');v.mot=fval(f,'mot');v.kmSai=num(fval(f,'kmSai'));v.kmVolta=fval(f,'kmVolta')?num(fval(f,'kmVolta')):'';v.regs=S.regioes.filter(r=>f.elements['r_'+r.id].checked).map(r=>r.id);
   if(v.kmVolta&&v.kmVolta<v.kmSai)return toast('O km da volta precisa ser maior que o da saída');
   v.prev=kmPrevisto(pedidosDoDia(v.data).filter(p=>v.regs.includes(cliOf(p.cli).reg)));if(novo)S.viagens.push(v);save();fecha();render();toast('Viagem salva')}}

/* ---------- Logística: combustível e consumo ---------- */
VIEWS.logistica_combustivel=()=>{const m=mesDe(hoje());const ab=S.abast.slice().sort((a,b)=>(b.data+b.km).localeCompare(a.data+a.km));
  const porMot={},porReg={};S.veiculos.forEach(v=>{const c=consumoVeic(v.id);c.pts.forEach(p=>{const k=p.mot||'Sem motorista';porMot[k]=porMot[k]||{km:0,v:0,l:0};porMot[k].km+=p.km;porMot[k].v+=p.valor;porMot[k].l+=p.l})});
  S.viagens.filter(v=>v.kmVolta).forEach(v=>{const rk=consumoVeic(v.veic).rkm||custoKmFrota();const km=num(v.kmVolta)-num(v.kmSai);const rs=(v.regs||[]).length?v.regs:[''];rs.forEach(r=>{const n=(regOf(r)||{}).nome||'Sem região';porReg[n]=porReg[n]||{km:0,v:0};porReg[n].km+=km/rs.length;porReg[n].v+=km/rs.length*rk})});
  M().innerHTML=`<div class="toolbar"><div class="muted small">Encha o tanque e registre o km do painel: o app calcula o consumo entre um abastecimento e outro.</div><div class="sp"></div>${pode('abast')?`<button class="btn" data-a="novoAbast">${ic('bomba',18)} Registrar abastecimento</button>`:''}</div>
  <div class="grid g3">${S.veiculos.map(v=>{const c=consumoVeic(v.id);const alerta=c.ultimo&&num(v.meta)>0&&c.ultimo.kml<num(v.meta)*0.85;const gm=sum(S.abast.filter(a=>a.veic===v.id&&mesDe(a.data)===m),a=>a.valor);
   return `<div class="card kpi" style="--k:${alerta?'#C92A2A':'var(--c)'}"><div class="bub">${ic('bomba',18)}</div><div class="l">${esc(v.nome)}</div><div class="v">${c.kml?N(c.kml,1)+' km/l':'—'}</div><div class="s">meta ${v.meta?N(v.meta,1):'—'} · último ${c.ultimo?N(c.ultimo.kml,1):'—'} km/l · ${R$(gm)} no mês</div>${alerta?'<div class="tag bad" style="margin-top:8px">Consumo baixo no último tanque</div>':''}</div>`}).join('')}</div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><h3>${ic('user')} Custo de combustível por motorista</h3>${Object.entries(porMot).map(([k,x])=>`<div class="row"><div class="grow"><div class="t">${esc(k)}</div><div class="s">${N(x.km)} km · ${N(x.l,1)} l · ${N(x.l?x.km/x.l:0,1)} km/l</div></div><b>${R$(x.v)}</b></div>`).join('')||empty('user','Sem dados ainda.')}</div>
   <div class="card"><h3>${ic('pin')} Custo de combustível por região</h3>${Object.entries(porReg).map(([k,x])=>`<div class="row"><div class="grow"><div class="t">${esc(k)}</div><div class="s">${N(x.km)} km rodados nas viagens</div></div><b>${R$(x.v)}</b></div>`).join('')||empty('pin','Registre viagens com km de volta.')}<p class="note">Km da viagem × custo por km do caminhão (dividido quando a viagem atende mais de uma região).</p></div></div>
  <div class="card" style="margin-top:14px"><h3>${ic('lista')} Abastecimentos</h3>${ab.length?`<div class="scroll tblwrap"><table class="tbl"><thead><tr><th>Dia</th><th>Caminhão</th><th>Motorista</th><th>Posto</th><th class="n">Km</th><th class="n">Litros</th><th class="n">Valor</th><th class="n">R$/l</th><th>Cupom</th></tr></thead><tbody>
   ${ab.slice(0,80).map(a=>`<tr><td>${fd(a.data)}</td><td>${esc(veicOf(a.veic).nome)}</td><td>${esc(a.mot||'')}</td><td>${esc(a.posto||'')}</td><td class="n">${N(a.km)}</td><td class="n">${N(a.litros,1)}</td><td class="n b">${R$(a.valor)}</td><td class="n">${a.litros?R$(a.valor/a.litros):''}</td><td>${a.foto?`<button class="btn ghost sm" data-cupom="${a.id}">${ic('foto',16)}</button>`:''}</td></tr>`).join('')}</tbody></table></div>
   <div class="mcards">${ab.slice(0,80).map(a=>`<div class="mcard"><div class="top"><div class="grow"><div class="t">${esc(veicOf(a.veic).nome)} · ${fd(a.data)}</div><div class="s">${esc(a.mot||'')} · ${esc(a.posto||'')} · km ${N(a.km)}</div></div><b>${R$(a.valor)}</b></div>
    <div class="meta"><span><b>${N(a.litros,1)} l</b></span><span>${a.litros?R$(a.valor/a.litros)+'/l':''}</span>${a.foto?`<span><button class="btn ghost sm" data-cupom="${a.id}">${ic('foto',14)} Cupom</button></span>`:''}</div></div>`).join('')}</div>`:empty('bomba','Nenhum abastecimento ainda.')}</div>`;
  M().querySelectorAll('[data-cupom]').forEach(b=>b.onclick=()=>{const a=S.abast.find(x=>x.id===b.dataset.cupom);sheet(`<h3>Cupom do posto</h3><img class="ph" style="max-height:70vh;object-fit:contain" ${imgSrc(a.foto)} alt="Cupom"><div class="btns"><button class="btn ghost" data-x>Fechar</button></div>`)})};
ACOES.novoAbast=()=>formAbast();
function formAbast(vid){let foto='';const nm=(USER&&USER.user_metadata&&USER.user_metadata.full_name)||'';
  const s=sheet(`<h3>${ic('bomba')} Abastecimento</h3><form id="fa"><div class="two"><div><label>Caminhão</label><select name="veic" required>${opts(S.veiculos.map(x=>[x.id,x.nome]),vid||(S.veiculos[0]||{}).id)}</select></div><div><label>Dia</label><input type="date" name="data" value="${hoje()}"></div></div>
   <div class="three"><div><label>Km do painel</label><input name="km" inputmode="numeric" required></div><div><label>Litros</label><input name="litros" inputmode="decimal" required></div><div><label>Valor pago (R$)</label><input name="valor" inputmode="decimal" required></div></div>
   <div class="two"><div><label>Posto</label><input name="posto"></div><div><label>Motorista</label><input name="mot" value="${esc(nm)}"></div></div>
   ${campoFoto('afoto','','Foto do cupom')}
   <div class="btns"><button class="btn" type="submit" style="flex:1">${ic('check',18)} Salvar</button><button class="btn ghost" type="button" data-x>Cancelar</button></div></form>`);
  ligaFoto('afoto',d=>foto=d);
  s.querySelector('#fa').onsubmit=e=>{e.preventDefault();const f=e.target;const a={id:uid(),veic:fval(f,'veic'),data:fval(f,'data'),km:num(fval(f,'km')),litros:num(fval(f,'litros')),valor:num(fval(f,'valor')),posto:fval(f,'posto'),mot:fval(f,'mot'),foto};
   const ant=by(S.abast.filter(x=>x.veic===a.veic),x=>num(x.km)).pop();if(ant&&a.km<=num(ant.km))return toast('O km precisa ser maior que o do último abastecimento ('+N(ant.km)+')');
   S.abast.push(a);save();fecha();render();const v=veicOf(a.veic);if(ant){const kml=(a.km-num(ant.km))/a.litros;toast(`Consumo deste tanque: ${N(kml,1)} km/l`+(num(v.meta)&&kml<num(v.meta)*0.85?' (abaixo da meta)':''))}else toast('Abastecimento salvo')}}

/* ---------- Produção ---------- */
VIEWS.producao_programa=()=>{const peds=pedidosDoDia(DATA);const tot={};peds.forEach(p=>p.itens.forEach(([pid,q])=>tot[pid]=(tot[pid]||0)+num(q)));
  const lotesDia=S.lotes.filter(l=>l.data===DATA);const linhas=by(Object.entries(tot),([pid])=>prodOf(pid).nome);
  M().innerHTML=`<div class="toolbar"><label style="margin:0">Entrega de</label><input type="date" id="pdia" value="${DATA}" style="width:auto"><span class="muted">${fdl(DATA)} · ${peds.length} pedido(s)</span><div class="sp"></div><button class="btn ghost" id="pimp">${ic('baixar',18)} Imprimir</button></div>
  <div class="grid g3">${kpi('Pacotes',N(sum(linhas,x=>x[1])),'somando todos os pedidos','caixa')}${kpi('Quilos de massa',N(sum(linhas,([pid,q])=>q*num(prodOf(pid).peso))),'peso dos pacotes','producao')}${kpi('Unidades',N(sum(linhas,([pid,q])=>q*num(prodOf(pid).un))),'pães e massas','trigo')}</div>
  <div class="card" style="margin-top:14px"><h3>${ic('lista')} Produção somada por produto</h3>${linhas.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Produto</th><th class="n">Pacotes</th><th class="n">Unidades</th><th class="n">Kg</th><th class="n">Já produzido</th><th></th></tr></thead><tbody>
   ${linhas.map(([pid,q])=>{const p=prodOf(pid);const feito=sum(lotesDia.filter(l=>l.prod===pid),l=>l.qtd);return `<tr><td><b>${esc(p.nome)}</b></td><td class="n">${N(q)}</td><td class="n">${N(q*num(p.un))}</td><td class="n">${N(q*num(p.peso),1)}</td><td class="n">${feito?`<span class="tag ${feito>=q?'ok':'warn'}">${N(feito)} pct</span>`:'—'}</td><td class="right">${pode('lote')?`<button class="btn sm" data-lote="${pid}" data-q="${Math.max(0,q-feito)}">Registrar lote</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:empty('producao','Nenhum pedido para esse dia.')}</div>
  <div class="card" style="margin-top:14px"><h3>${ic('pin')} Por região</h3>${rotaDoDia(DATA).map(g=>`<div class="row"><div class="grow"><div class="t">${esc(g.r.nome)}</div><div class="s">${g.peds.length} pedido(s)</div></div><b>${N(sum(g.peds,pctPed))} pct</b></div>`).join('')||'<div class="muted small">—</div>'}</div>`;
  $('pdia').onchange=e=>{DATA=e.target.value;render()};
  M().querySelectorAll('[data-lote]').forEach(b=>b.onclick=()=>formLote(null,b.dataset.lote,b.dataset.q));
  $('pimp').onclick=()=>{$('printArea').innerHTML=`<h2>Produção para entrega de ${fdl(DATA)}</h2><table class="tbl">${linhas.map(([pid,q])=>`<tr><td>${esc(prodOf(pid).nome)}</td><td class="n">${N(q)} pct</td><td class="n">${N(q*num(prodOf(pid).un))} un</td><td class="n">${N(q*num(prodOf(pid).peso),1)} kg</td></tr>`).join('')}</table>`;window.print()}};
VIEWS.producao_lotes=()=>{const t=hoje();const l=S.lotes.slice().sort((a,b)=>b.data.localeCompare(a.data)).slice(0,150);
  M().innerHTML=`<div class="toolbar"><div class="muted small">Cada fornada vira um lote com código e validade, para rastrear o que foi para cada cliente.</div><div class="sp"></div>${l.length?`<button class="btn soft" data-a="etiquetas">${ic('caixa',18)} Etiquetas</button>`:''}${pode('lote')?`<button class="btn" data-a="novoLote">${ic('plus',18)} Novo lote</button>`:''}</div>
  <div class="card">${l.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Lote</th><th>Produto</th><th>Produzido</th><th class="n">Pacotes</th><th>Câmara</th><th>Validade</th><th></th></tr></thead><tbody>
  ${l.map(x=>{const st=x.val<t?['bad','Vencido']:x.val<=addD(t,7)?['warn','Vence em breve']:['ok','No prazo'];return `<tr><td><b>${esc(x.cod)}</b></td><td>${esc(prodOf(x.prod).nome)}</td><td>${fd(x.data)}</td><td class="n">${N(x.qtd)}</td><td>${esc(Object.entries(cmsLote(x)).map(([k,v])=>(camOf(k)||{nome:x.local||'—'}).nome+(Object.keys(cmsLote(x)).length>1?' ('+N(v)+')':'')).join(', ')||(saldoLote(x)===0&&x.cams?'Saiu tudo':x.local||''))}</td><td>${fd(x.val)} <span class="tag ${st[0]}">${st[1]}</span></td><td><button class="btn ghost sm" data-etq="${x.id}">${ic('caixa',14)} Etiquetas</button></td></tr>`}).join('')}</tbody></table></div>`:empty('caixa','Nenhum lote registrado.')}</div>`;
  M().querySelectorAll('[data-etq]').forEach(b=>b.onclick=()=>formEtiquetas(b.dataset.etq))};
ACOES.novoLote=()=>formLote();
function formLote(id,pid,q){const p=pid?prodOf(pid):null;const s=sheet(`<h3>Registrar lote</h3><form id="fl"><div class="two"><div><label>Produto</label><select name="prod">${opts(S.produtos.map(x=>[x.id,x.nome]),pid)}</select></div><div><label>Dia da produção</label><input type="date" name="data" value="${hoje()}"></div></div>
   <div class="two"><div><label>Pacotes</label><input name="qtd" inputmode="numeric" value="${esc(q||'')}" required></div><div><label>Câmara</label>${ativos(S.camaras).length?`<select name="cam">${opts(ativos(S.camaras).filter(c=>c.tipo!=='Túnel de congelamento').concat(ativos(S.camaras).filter(c=>c.tipo==='Túnel de congelamento')).map(c=>[c.id,c.nome]))}</select>`:'<input name="local" value="" placeholder="Cadastre em Câmaras frias">'}</div></div>
   <div class="btns"><button class="btn" type="submit" style="flex:1">Salvar lote</button><button class="btn ghost" type="button" data-x>Cancelar</button></div></form>`);
  s.querySelector('#fl').onsubmit=e=>{e.preventDefault();const f=e.target;const pr=prodOf(fval(f,'prod'));const data=fval(f,'data');const n=S.lotes.filter(l=>l.data===data).length+1;
   const cid=fval(f,'cam');const cmr=camOf(cid);const qq=num(fval(f,'qtd'));const lt={id:uid(),prod:pr.id,data,qtd:qq,local:cmr?cmr.nome:fval(f,'local'),cam:cmr?cmr.id:'',cams:cmr?{[cmr.id]:qq}:undefined,val:addD(data,num(pr.val)||60),cod:data.replace(/-/g,'').slice(2)+'-'+n};S.lotes.push(lt);save();fecha();render();toast('Lote salvo com validade até '+fd(lt.val));setTimeout(()=>confirma('Imprimir as etiquetas deste lote agora?',()=>formEtiquetas(lt.id),'Fazer etiquetas'),400)}}
let CAMSEL=null;
VIEWS.producao_camara=()=>{garanteCamaras();const t=hoje();const cams=ativos(S.camaras);if(!cams.some(c=>c.id===CAMSEL))CAMSEL=(cams[0]||{}).id;
  const st=cams.map(c=>{const u=ultTemp(c.id);const est=estoqueCam(c.id);return {c,u,fora:u&&tempFora(u),hoje:u&&u.data===t,pct:sum(est,x=>x[1]),lotes:est.length,venc:est.filter(x=>x[0].val&&x[0].val<t).length}});
  const sel=camOf(CAMSEL);const dias=[];for(let i=6;i>=0;i--){const d=addD(t,-i);const xs=leiturasCam(CAMSEL).filter(x=>x.data===d).map(x=>num(x.temp));dias.push([d,xs.length?Math.max(...xs):null])}
  const mx=camMax(sel);const l=S.temps.slice().sort((a,b)=>(b.data+b.hora).localeCompare(a.data+a.hora));
  M().innerHTML=`<div class="toolbar"><div class="muted small">Cada câmara tem a sua faixa de temperatura e o seu estoque. Registre o termômetro de cada uma pelo menos duas vezes ao dia.</div><div class="sp"></div>${pode('camara')?`<button class="btn soft" data-a="novaCamara">${ic('plus',18)} Câmara</button>`:''}${pode('temp')&&cams.length?`<button class="btn" data-a="novaTemp">${ic('termo',18)} Registrar temperatura</button>`:''}</div>
  ${cams.length?`<div class="grid g4">${kpi('Câmaras',cams.length,ativos(S.camaras).filter(c=>c.tipo==='Estocagem').length+' de estocagem','neve')}${kpi('Fora da faixa agora',st.filter(x=>x.fora).length,'pela última leitura','alerta',st.some(x=>x.fora)?'#C92A2A':'')}${kpi('Sem leitura hoje',st.filter(x=>!x.hoje).length,'câmaras para conferir','relogio',st.some(x=>!x.hoje)?'#E8590C':'')}${kpi('Pacotes estocados',N(sum(st,x=>x.pct)),sum(st,x=>x.lotes)+' lote(s) nas câmaras','caixa')}</div>
  <div class="feat" style="margin-top:14px">${st.map(({c,u,fora,hoje:hj,pct,lotes,venc})=>`<div class="card" style="border-top:4px solid ${fora?'var(--bad)':'var(--c)'}">
    <div style="display:flex;gap:10px;align-items:center"><span class="av" style="${fora?'background:#FDECEC;color:var(--bad)':''}">${ic(c.tipo==='Túnel de congelamento'?'neve':'termo')}</span><div class="grow"><b>${esc(c.nome)}</b><div class="small muted">${esc(c.tipo||'Estocagem')} · ${faixaTxt(c)}</div></div>${fora?'<span class="tag bad">Fora da faixa</span>':hj?'<span class="tag ok">Ok</span>':'<span class="tag warn">Sem leitura hoje</span>'}</div>
    <div style="display:flex;align-items:baseline;gap:10px;margin:12px 0 4px"><span style="font-family:Sora;font-size:26px;font-weight:800;white-space:nowrap;color:${fora?'var(--bad)':'var(--c)'}">${u?N(u.temp,1)+' °C':'—'}</span><span class="small muted">${u?fd(u.data)+' às '+esc(u.hora||''):'nenhuma leitura'}</span></div>
    <div class="small"><b>${N(pct)}</b> pacote(s) em <b>${lotes}</b> lote(s)${venc?` · <span style="color:var(--bad)">${venc} lote(s) vencido(s)</span>`:''}</div>
    ${num(c.cap)>0?`<div class="bar" style="margin-top:6px;height:8px;border-radius:99px;background:var(--ct);overflow:hidden"><i style="display:block;height:100%;width:${Math.min(100,pct/num(c.cap)*100)}%;background:${pct>num(c.cap)?'var(--bad)':'var(--c)'}"></i></div><div class="small muted">${N(pct/num(c.cap)*100)}% de ${N(c.cap)} pacotes</div>`:''}
    <div class="btns">${pode('temp')?`<button class="btn sm" data-tcam="${c.id}">${ic('termo',14)} Temperatura</button>`:''}<button class="btn soft sm" data-ecam="${c.id}">${ic('caixa',14)} Estoque</button>${pode('camara')?`<button class="btn ghost sm" data-cam="${c.id}">${ic('edit',14)}</button>`:''}</div></div>`).join('')}</div>
  <div class="card" style="margin-top:14px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">${ic('grafico')} Temperatura mais alta de cada dia</h3><div class="sp"></div><select id="camsel" style="width:auto">${opts(cams.map(c=>[c.id,c.nome]),CAMSEL)}</select></div>
   <div style="display:flex;align-items:flex-end;gap:10px;height:140px;margin-top:10px">${dias.map(([d,v])=>{const ruim=v!=null&&v>mx;return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px"><span class="small ${ruim?'b':''}" style="color:${ruim?'var(--bad)':'var(--mut)'}">${v!=null?N(v,1):'—'}</span><div style="width:100%;max-width:40px;border-radius:8px;background:${ruim?'var(--bad)':'var(--c)'};height:${v!=null?Math.max(6,Math.min(90,(v-mx+14)*5)):4}px;opacity:${v!=null?1:.2}"></div><span class="small muted">${DIAS[dt(d).getDay()]}</span></div>`}).join('')}</div><p class="note">Limite desta câmara: ${faixaTxt(sel)}.</p></div>
  <div class="card" style="margin-top:14px"><h3>${ic('lista')} Leituras</h3>${l.length?`<div class="scroll tblwrap"><table class="tbl"><thead><tr><th>Dia</th><th>Hora</th><th>Câmara</th><th class="n">Temperatura</th><th>Responsável</th></tr></thead><tbody>${l.slice(0,60).map(x=>`<tr><td>${fd(x.data)}</td><td>${esc(x.hora)}</td><td>${esc((camDe(x)||{}).nome||x.camara||'')}</td><td class="n"><span class="tag ${tempFora(x)?'bad':'ok'}">${N(x.temp,1)} °C</span></td><td>${esc(x.resp||'')}</td></tr>`).join('')}</tbody></table></div>
  <div class="mcards">${l.slice(0,40).map(x=>`<div class="mcard"><div class="top"><div class="grow"><div class="t">${esc((camDe(x)||{}).nome||x.camara||'')} · ${fd(x.data)} ${esc(x.hora)}</div><div class="s">${esc(x.resp||'')}</div></div><span class="tag ${tempFora(x)?'bad':'ok'}">${N(x.temp,1)} °C</span></div></div>`).join('')}</div>`:empty('termo','Nenhuma leitura registrada.')}</div>`
  :empty('neve','Nenhuma câmara cadastrada. Cadastre cada câmara fria da fábrica pelo nome, com a faixa de temperatura.',pode('camara')?`<button class="btn" data-a="novaCamara">${ic('plus',18)} Cadastrar câmara</button>`:'')}`;
  const cs=$('camsel');if(cs)cs.onchange=()=>{CAMSEL=cs.value;render()};
  M().querySelectorAll('[data-tcam]').forEach(b=>b.onclick=()=>formTemp(b.dataset.tcam));M().querySelectorAll('[data-ecam]').forEach(b=>b.onclick=()=>verEstoqueCam(b.dataset.ecam));M().querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>formCamara(b.dataset.cam))};
ACOES.novaCamara=()=>formCamara();
function formCamara(id){const c=id?camOf(id):{id:uid(),tipo:'Estocagem',max:-18,min:'',cap:'',ativo:true};const novo=!id;const est=id?estoqueCam(id):[];
  const s=sheet(`<h3>${novo?'Nova câmara':esc(c.nome)}</h3><form id="fcam"><div class="two"><div><label>Nome</label><input name="nome" required value="${esc(c.nome||'')}" placeholder="Ex.: Câmara 3"></div><div><label>Tipo</label><select name="tipo">${opts(TIPOS_CAM.map(x=>[x,x]),c.tipo)}</select></div></div>
   <div class="three"><div><label>Temperatura máxima (°C)</label><input name="max" inputmode="decimal" value="${esc(c.max)}" placeholder="-18"></div><div><label>Mínima (°C, opcional)</label><input name="min" inputmode="decimal" value="${esc(c.min)}" placeholder="Em branco: sem mínimo"></div><div><label>Capacidade (pacotes)</label><input name="cap" inputmode="numeric" value="${esc(c.cap)}" placeholder="Opcional"></div></div>
   <p class="note">Leitura acima da máxima (ou abaixo da mínima) acende o alerta no Início. Para congelado, a referência comum é -18 °C ou mais frio.</p>
   <div class="btns"><button class="btn" type="submit" style="flex:1">${ic('check',18)} Salvar</button>${novo?'':`<button class="btn ghost" type="button" id="camdel">${ic('trash',16)} Tirar</button>`}<button class="btn ghost" type="button" data-x>Cancelar</button></div></form>`);
  s.querySelector('#fcam').onsubmit=e=>{e.preventDefault();const f=e.target;const neg=v=>{let n=num(v);if(String(v).trim()==='')return '';if(n>0&&!/^\+/.test(String(v).trim()))n=-n;return n};
   c.nome=fval(f,'nome');c.tipo=fval(f,'tipo');c.max=neg(fval(f,'max'));if(c.max==='')c.max=-18;c.min=neg(fval(f,'min'));c.cap=fval(f,'cap')?num(fval(f,'cap')):'';c.ativo=true;if(novo)S.camaras.push(c);save();fecha();render();toast('Câmara salva')};
  const d=s.querySelector('#camdel');if(d)d.onclick=()=>{if(est.length)return toast('Mova ou dê saída nos '+est.length+' lote(s) desta câmara antes de tirar');confirma(`Tirar a ${esc(c.nome)} da lista? As leituras antigas continuam guardadas.`,()=>{c.ativo=false;save();render();toast('Câmara tirada da lista')},'Tirar',1)}}
ACOES.novaTemp=()=>formTemp(CAMSEL);
function formTemp(camId){const d=new Date();const cams=ativos(S.camaras);const s=sheet(`<h3>${ic('termo')} Temperatura da câmara</h3><form id="ft"><div class="three"><div><label>Câmara</label><select name="cam">${opts(cams.map(c=>[c.id,c.nome]),camId)}</select></div><div><label>Hora</label><input type="time" name="hora" value="${pad(d.getHours())}:${pad(d.getMinutes())}"></div><div><label>Temperatura (°C)</label><input name="temp" inputmode="decimal" required placeholder="-20"></div></div>
  <p class="note" id="ftfx"></p><label>Responsável</label><input name="resp" value="${esc((USER&&USER.user_metadata&&USER.user_metadata.full_name)||'')}"><div class="btns"><button class="btn" type="submit" style="flex:1">Salvar</button><button class="btn" type="button" id="ftnext" style="flex:1;background:var(--ct);color:var(--c)">Salvar e próxima câmara</button><button class="btn ghost" type="button" data-x>Cancelar</button></div></form>`);
  const f=s.querySelector('#ft');const fx=()=>{$('ftfx').textContent='Faixa desta câmara: '+faixaTxt(camOf(f.elements.cam.value))+'. O número é lido como negativo se você não puser o sinal.'};f.elements.cam.onchange=fx;fx();
  const grava=prox=>{if(!f.reportValidity())return;let t=num(fval(f,'temp'));if(t>0&&!/^\+/.test(fval(f,'temp')))t=-t;const c=camOf(f.elements.cam.value);const r={id:uid(),data:hoje(),hora:fval(f,'hora'),cam:c.id,camara:c.nome,temp:t,resp:fval(f,'resp')};S.temps.push(r);save();
   const fora=tempFora(r);if(fora)bip(2);toast(fora?`Atenção: ${c.nome} fora da faixa (${N(t,1)} °C)`:`${c.nome}: ${N(t,1)} °C registrado`);
   const i=cams.findIndex(x=>x.id===c.id);if(prox&&i<cams.length-1){f.elements.cam.value=cams[i+1].id;f.elements.temp.value='';fx();f.elements.temp.focus()}else{fecha();render()}};
  f.onsubmit=e=>{e.preventDefault();grava(false)};s.querySelector('#ftnext').onclick=()=>grava(true)}
function verEstoqueCam(id){const c=camOf(id);const t=hoje();const est=by(estoqueCam(id),x=>x[0].val||'');const ed=pode('lote');
  const s=sheet(`<h3>${ic('caixa')} Estoque · ${esc(c.nome)}</h3><p class="small muted">${N(sum(est,x=>x[1]))} pacote(s) em ${est.length} lote(s) · validade mais curta primeiro</p>
   ${est.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Lote</th><th>Produto</th><th>Validade</th><th class="n">Pacotes</th><th></th></tr></thead><tbody>${est.map(([l,q])=>{const v=l.val<t?['bad','Vencido']:l.val<=addD(t,7)?['warn','Vence logo']:['ok','No prazo'];return `<tr><td><b>${esc(l.cod)}</b></td><td>${esc(prodOf(l.prod).nome)}</td><td>${fd(l.val)} <span class="tag ${v[0]}">${v[1]}</span></td><td class="n">${N(q)}</td><td class="right">${ed?`<button class="btn ghost sm" data-mv="${l.id}">Mover</button><button class="btn ghost sm" data-sd="${l.id}">Saída</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:empty('caixa','Nenhum lote nesta câmara.')}
   <div class="btns"><button class="btn ghost full" data-x>Fechar</button></div>`,1);
  s.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>moverLote(b.dataset.mv,id));s.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>saidaLote(b.dataset.sd,id))}
function moverLote(lid,de){const l=S.lotes.find(x=>x.id===lid);const cm=Object.assign({},cmsLote(l));const tem=num(cm[de]);const outras=ativos(S.camaras).filter(c=>c.id!==de);
  if(!outras.length)return toast('Cadastre outra câmara para mover');
  const s=sheet(`<h3>Mover lote ${esc(l.cod)}</h3><p class="small muted">${esc(prodOf(l.prod).nome)} · ${N(tem)} pacote(s) na ${esc(camOf(de).nome)}</p><form id="fmv"><div class="two"><div><label>Para a câmara</label><select name="para">${opts(outras.map(c=>[c.id,c.nome]))}</select></div><div><label>Pacotes</label><input name="q" inputmode="numeric" value="${tem}" required></div></div>
   <div class="btns"><button class="btn" type="submit" style="flex:1">Mover</button><button class="btn ghost" type="button" data-x>Cancelar</button></div></form>`);
  s.querySelector('#fmv').onsubmit=e=>{e.preventDefault();const f=e.target;const q=Math.min(tem,Math.round(num(fval(f,'q'))));if(q<=0)return toast('Informe quantos pacotes');const para=fval(f,'para');
   cm[de]=tem-q;if(!cm[de])delete cm[de];cm[para]=num(cm[para])+q;l.cams=cm;const k=Object.keys(cm);l.cam=k.length===1?k[0]:(l.cam&&cm[l.cam]?l.cam:k[0]);l.local=k.map(x=>(camOf(x)||{}).nome).join(', ');
   (l.movs=l.movs||[]).push({t:new Date().toISOString(),de,para,q,resp:(USER&&USER.email)||''});save();fecha();render();toast(`${q} pacote(s) movidos para ${camOf(para).nome}`)}}
function saidaLote(lid,de){const l=S.lotes.find(x=>x.id===lid);const cm=Object.assign({},cmsLote(l));const tem=num(cm[de]);
  const s=sheet(`<h3>Saída do lote ${esc(l.cod)}</h3><p class="small muted">${esc(prodOf(l.prod).nome)} · ${N(tem)} pacote(s) na ${esc(camOf(de).nome)}</p><form id="fsd"><div class="two"><div><label>Pacotes</label><input name="q" inputmode="numeric" value="${tem}" required></div><div><label>Motivo</label><select name="mot">${opts([['expedicao','Expedição (carregado)'],['perda','Perda ou avaria'],['vencido','Vencido, descartado']])}</select></div></div>
   <div class="btns"><button class="btn" type="submit" style="flex:1">Dar saída</button><button class="btn ghost" type="button" data-x>Cancelar</button></div></form>`);
  s.querySelector('#fsd').onsubmit=e=>{e.preventDefault();const f=e.target;const q=Math.min(tem,Math.round(num(fval(f,'q'))));if(q<=0)return toast('Informe quantos pacotes');
   cm[de]=tem-q;if(!cm[de])delete cm[de];l.cams=cm;l.local=Object.keys(cm).map(x=>(camOf(x)||{}).nome).join(', ');(l.movs=l.movs||[]).push({t:new Date().toISOString(),de,para:null,q,mot:fval(f,'mot'),resp:(USER&&USER.email)||''});save();fecha();render();toast(`Saída de ${q} pacote(s) registrada`)}}

/* ===== etiquetas dos pacotes (por lote) ===== */
const FMT_ETQ={t100:{nome:'Rolo térmico 100 × 60 mm',w:100,h:60,pag:'100mm 60mm',cols:1},t60:{nome:'Rolo térmico 60 × 40 mm',w:60,h:40,pag:'60mm 40mm',cols:1},a4:{nome:'Folha A4, 21 por folha (3 × 7)',w:70,h:42.4,pag:'A4',cols:3}};
const dbr=s=>s?s.split('-').reverse().join('/'):'';
function urlPrep(pid){return location.origin+location.pathname+'?prep='+(MODO==='nuvem'&&EMP?EMP.id:'teste')+':'+pid}
ACOES.etiquetas=()=>{const l=S.lotes.slice().sort((a,b)=>b.data.localeCompare(a.data));if(l.length)formEtiquetas(l[0].id)};
function etiquetaHTML(lt,f,o){const p=prodOf(lt.prod),F=FMT_ETQ[f],pq=F.h<45;const emp=S.cfg.rotulo||S.empresa||'';const cons=S.cfg.conserva||'Conservar congelado a -18 °C ou mais frio.';
  const peso=num(p.peso)?`${N(p.peso,num(p.peso)%1?1:0)} kg`:'';const un=num(p.un)?`${N(p.un)} un`:'';const L=String(emp).split('\n');
  return `<div class="etq ${pq?'et-p':'et-g'}" style="width:${F.w}mm;height:${F.h}mm"><div class="et-tx">
   <div><div class="et-emp">${esc(L[0])}</div><div class="et-pn">${esc(p.nome)}</div><div class="et-ln">${[peso&&'Peso líquido <b>'+peso+'</b>',un&&'<b>'+un+'</b>'].filter(Boolean).join(' · ')}</div></div>
   <div class="et-dt"><span>FAB<b>${dbr(lt.data)}</b></span><span>VAL<b>${dbr(lt.val)}</b></span><span>LOTE<b>${esc(lt.cod)}</b></span></div>
   <div>${!pq&&o.ingr&&p.ingr?`<div class="et-sm">Ingredientes: ${esc(p.ingr)}</div>`:''}${p.alerg?`<div class="et-al">${esc(p.alerg)}</div>`:''}
   <div class="et-sm"><b>${esc(cons)}</b></div>${!pq&&L.length>1?`<div class="et-xs">${esc(L.slice(1).join(' · '))}</div>`:''}</div>
  </div>${o.qr?`<div class="et-qr">${qrSvg(urlPrep(p.id))}<div class="et-xs">Modo de preparo</div></div>`:''}</div>`}
function formEtiquetas(lid){const lt=S.lotes.find(x=>x.id===lid);if(!lt)return;const p=prodOf(lt.prod);
  const s=sheet(`<h3>Etiquetas · ${esc(p.nome)}</h3><p class="small muted">Lote ${esc(lt.cod)} · fabricado ${fd(lt.data)} · validade ${fd(lt.val)}</p>
   <form id="fet"><div class="two"><div><label>Lote</label><select name="lote">${opts(S.lotes.slice().sort((a,b)=>b.data.localeCompare(a.data)).slice(0,60).map(x=>[x.id,x.cod+' · '+prodOf(x.prod).nome]),lid)}</select></div><div><label>Quantas etiquetas</label><input name="qtd" inputmode="numeric" value="${num(lt.qtd)||1}"></div></div>
   <label>Tamanho</label><select name="fmt">${opts(Object.entries(FMT_ETQ).map(([k,v])=>[k,v.nome]),localStorage.getItem('fornada_etq')||'t100')}</select>
   <label style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" name="qr" style="width:auto;min-height:0" checked> QR que abre o guia de preparo no app</label>
   <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="ingr" style="width:auto;min-height:0" checked> Ingredientes (nas etiquetas maiores)</label>
   <div id="etqprev" style="margin-top:12px;overflow:auto;background:#F4F5F8;border-radius:12px;padding:12px;display:flex;justify-content:center"></div>
   <p class="note">Para saco congelado: etiqueta sintética (BOPP ou PP) com adesivo para freezer e fita de resina, aplicada no saco seco. O texto legal do rótulo é da fábrica: ingredientes, alergênicos e dados da empresa saem do cadastro do produto e de Empresa e equipe.</p>
   <div class="btns"><button class="btn" type="submit" style="flex:1">${ic('baixar',18)} Imprimir</button><button class="btn ghost" type="button" data-x>Fechar</button></div></form>`,1);
  const f=s.querySelector('#fet');const op=()=>({lote:f.elements.lote.value,fmt:f.elements.fmt.value,qr:f.elements.qr.checked,ingr:f.elements.ingr.checked,qtd:Math.max(1,Math.min(2000,Math.round(num(f.elements.qtd.value))||1))});
  const prev=()=>{const o=op();const l2=S.lotes.find(x=>x.id===o.lote)||lt;const F=FMT_ETQ[o.fmt];const disp=Math.min($('etqprev').clientWidth-24,560);const mmPx=96/25.4;const esc2=Math.min(1,disp/(F.w*mmPx));
   $('etqprev').innerHTML=`<div style="width:${F.w*mmPx*esc2}px;height:${F.h*mmPx*esc2}px;overflow:hidden;flex:none"><div class="etqprev-in" style="background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.12);transform:scale(${esc2});transform-origin:top left;width:${F.w}mm">${etiquetaHTML(l2,o.fmt,o)}</div></div><style>${CSS_ETQ}</style>`};
  f.elements.lote.onchange=()=>{const l2=S.lotes.find(x=>x.id===f.elements.lote.value);if(l2)f.elements.qtd.value=num(l2.qtd)||1;prev()};['fmt','qr','ingr'].forEach(k=>f.elements[k].onchange=prev);prev();
  f.onsubmit=e=>{e.preventDefault();const o=op();try{localStorage.setItem('fornada_etq',o.fmt)}catch(x){}const l2=S.lotes.find(x=>x.id===o.lote)||lt;imprimirEtiquetas(l2,o)}}
const CSS_ETQ=`.etq{box-sizing:border-box;display:flex;gap:2.5mm;padding:2.5mm 3mm;font-family:Arial,Helvetica,sans-serif;color:#000;background:#fff;overflow:hidden;page-break-inside:avoid;break-inside:avoid;text-align:left;line-height:1.15}
.etq .et-tx{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:space-between;gap:1mm}.etq .et-emp{font-weight:700;text-transform:uppercase;letter-spacing:.4px}
.etq .et-pn{font-weight:800;line-height:1.02;margin:.6mm 0}.etq .et-dt{display:flex;gap:3mm;flex-wrap:wrap;border-top:.3mm solid #000;border-bottom:.3mm solid #000;padding:1mm 0}
.etq .et-dt span{display:flex;flex-direction:column;font-size:.72em}.etq .et-dt b{font-size:1.38em}.etq .et-al{font-weight:800;text-transform:uppercase}
.etq .et-qr{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.8mm;text-align:center}.etq .et-qr svg{display:block;width:100%;height:auto}
.et-g{font-size:10pt}.et-g .et-emp{font-size:7.5pt}.et-g .et-pn{font-size:17pt}.et-g .et-sm{font-size:6.8pt}.et-g .et-xs{font-size:5.6pt}.et-g .et-al{font-size:8pt}.et-g .et-qr{width:25mm}
.et-p{font-size:7.2pt;padding:1.8mm 2.2mm;gap:1.8mm}.et-p .et-emp{font-size:5.6pt}.et-p .et-pn{font-size:11pt}.et-p .et-sm{font-size:5.2pt}.et-p .et-xs{font-size:4.6pt}.et-p .et-al{font-size:5.8pt}.et-p .et-qr{width:16mm}.et-p .et-dt{gap:2mm;padding:.6mm 0}`;
function imprimirEtiquetas(lt,o){const F=FMT_ETQ[o.fmt];const um=etiquetaHTML(lt,o.fmt,o);const todas=Array.from({length:o.qtd},()=>um).join('');
  const corpo=F.cols>1?`<div style="display:grid;grid-template-columns:repeat(${F.cols},${F.w}mm);grid-auto-rows:${F.h}mm;justify-content:center;padding-top:${(297-7*F.h)/2}mm">${todas}</div>`:todas;
  const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Etiquetas ${esc(lt.cod)}</title><style>@page{size:${F.pag};margin:0}body{margin:0}${CSS_ETQ}${F.cols>1?'':'.etq{page-break-after:always;break-after:page}'}</style></head><body>${corpo}<script>onload=()=>setTimeout(()=>print(),300)<\/script></body></html>`;
  const w=window.open('','_blank');if(!w){toast('Libere as janelas do navegador para imprimir');return}w.document.open();w.document.write(html);w.document.close()}
/* ---------- Comodato e Técnico ---------- */
VIEWS.comodato_equips=()=>{const l=by(S.equips,e=>(e.cli?cliOf(e.cli).nome:'zz')+e.tipo).filter(e=>bateBusca('equips',e.tipo+' '+(e.marca||'')+' '+(e.modelo||'')+' '+(e.serie||'')+' '+(e.cli?cliOf(e.cli).nome:'estoque')));
  M().innerHTML=`<div class="toolbar">${campoBusca('equips','Buscar equipamento, série ou cliente')}<div class="muted small">Cada equipamento cedido tem ficha, QR e contrato.</div><div class="sp"></div>${pode('equip')?`<button class="btn" data-a="novoEquip">${ic('plus',18)} Novo equipamento</button>`:''}</div>
  <div class="grid g4" style="margin-bottom:14px">${kpi('Cedidos',S.equips.filter(e=>e.cli).length,'em clientes','comodato')}${kpi('Em estoque',S.equips.filter(e=>!e.cli).length,'na fábrica','caixa')}${kpi('Valor cedido',R$(sum(S.equips.filter(e=>e.cli),e=>e.valor)),'patrimônio na rua','financeiro')}${kpi('Sem contrato assinado',S.equips.filter(e=>e.cli&&!(e.contrato&&e.contrato.t)).length,'precisam de assinatura','ass',S.equips.some(e=>e.cli&&!(e.contrato&&e.contrato.t))?'#A85E00':null)}</div>
  <div class="card">${l.length?`<div class="scroll tblwrap"><table class="tbl"><thead><tr><th>Equipamento</th><th>Série</th><th>Onde está</th><th>Contrato</th><th class="n">Mínimo/mês</th><th></th></tr></thead><tbody>
  ${l.map(e=>`<tr><td><b>${esc(e.tipo)}</b>${e.exemplo?' <span class="tag">exemplo</span>':''}<div class="small muted">${esc([e.marca,e.modelo].filter(Boolean).join(' · '))}</div></td><td>${esc(e.serie||'')}</td><td>${e.cli?esc(cliOf(e.cli).nome):'<span class="tag">Estoque</span>'}</td><td>${e.contrato&&e.contrato.t?`<span class="tag ok">Assinado ${fd(e.contrato.t)}</span>`:e.cli?'<span class="tag warn">Pendente</span>':'—'}</td><td class="n">${e.minimo?R$(e.minimo):'—'}</td><td class="right"><button class="btn ghost sm" data-eq="${e.id}">Ficha</button></td></tr>`).join('')}</tbody></table></div>
  <div class="mcards">${l.map(e=>`<div class="mcard"><div class="top"><div class="grow"><div class="t">${esc(e.tipo)}${e.exemplo?' <span class="tag">exemplo</span>':''}</div><div class="s">${esc([e.marca,e.modelo,e.serie].filter(Boolean).join(' · '))}</div></div><button class="btn ghost sm" data-eq="${e.id}">Ficha</button></div>
   <div class="meta"><span>${e.cli?esc(cliOf(e.cli).nome):'Estoque'}</span>${e.contrato&&e.contrato.t?`<span class="tag ok">Assinado ${fd(e.contrato.t)}</span>`:e.cli?'<span class="tag warn">Contrato pendente</span>':''}${e.minimo?`<span>Mínimo <b>${R$(e.minimo)}/mês</b></span>`:''}</div></div>`).join('')}</div>`:empty('comodato','Nenhum equipamento encontrado.')}</div>`;
  ligaBusca('equips');
  M().querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>fichaEquip(b.dataset.eq))};
ACOES.novoEquip=()=>formEquip();
function qrSvg(txt){try{const q=qrcode(0,'M');q.addData(txt);q.make();return q.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){return '<div class="small muted">QR indisponível sem internet</div>'}}
function urlEquip(e){return location.origin+location.pathname+'?eq='+(MODO==='nuvem'&&EMP?EMP.id:'teste')+':'+e.id}
function fichaEquip(id){const e=S.equips.find(x=>x.id===id);if(!e)return;const chs=by(S.chamados.filter(c=>c.eq===id),c=>c.aberto).reverse();const ct=e.contrato||{};
  const s=sheet(`<h3>${esc(e.tipo)} · ${esc(e.serie||'')}</h3><p class="muted small">${esc([e.marca,e.modelo].filter(Boolean).join(' · '))} · ${e.cli?'em '+esc(cliOf(e.cli).nome):'no estoque'}${e.inst?' desde '+fd(e.inst):''}</p>
   <div class="grid g2"><div>${e.foto?`<img class="ph" ${imgSrc(e.foto)} alt="Foto do equipamento">`:''}
    <div class="card" style="margin-top:10px"><b>Contrato de comodato</b>${ct.t?`<p class="small">Assinado em ${fd(ct.t)} por <b>${esc(ct.nome)}</b>${ct.doc?' ('+esc(ct.doc)+')':''}</p>${ct.ass?`<img class="ph" style="object-fit:contain;background:#fff;max-height:110px" ${imgSrc(ct.ass)} alt="Assinatura">`:''}`:`<p class="small muted">Ainda não assinado.</p>${e.cli&&pode('equip')?`<button class="btn sm" id="eass">${ic('ass',16)} Colher assinatura no celular</button>`:''}`}</div>
    <div class="card" style="margin-top:10px"><b>Mínimo combinado</b><p class="small">${e.minimo?R$(e.minimo)+' por mês':'Sem mínimo'}${e.cli&&e.minimo?` · comprou ${R$(compraMes(e.cli))} este mês`:''}</p></div></div>
   <div><div class="qr" id="eqr">${qrSvg(urlEquip(e))}</div><p class="note" style="text-align:center">Cole este QR no equipamento. A padaria aponta a câmera e abre o chamado já com o equipamento certo.</p><button class="btn ghost full" id="eqimp">${ic('qr',18)} Imprimir etiqueta</button></div></div>
   <h3 style="font-size:15px;margin-top:16px">Histórico de chamados</h3>${chs.map(c=>`<div class="row"><div class="grow"><div class="t">${esc(c.prob)}</div><div class="s">${fdt(c.aberto)}${c.solucao?' · '+esc(c.solucao):''}</div></div><span class="tag ${c.st==='resolvido'?'ok':'warn'}">${c.st==='resolvido'?'Resolvido':c.st==='atendimento'?'Em atendimento':'Aberto'}</span></div>`).join('')||'<div class="small muted">Nenhum chamado.</div>'}
   <div class="btns">${pode('equip')?`<button class="btn" id="eed">${ic('edit',18)} Editar</button>`:''}${pode('chamado')?`<button class="btn soft" id="ech">${ic('ferramenta',18)} Abrir chamado</button>`:''}<button class="btn ghost" data-x>Fechar</button></div>`,1);
  const g=x=>s.querySelector(x);if(g('#eed'))g('#eed').onclick=()=>formEquip(id);if(g('#ech'))g('#ech').onclick=()=>abrirChamado(id);
  g('#eqimp').onclick=()=>{$('printArea').innerHTML=`<div style="width:62mm;text-align:center;font-family:sans-serif;border:1px solid #000;padding:6px"><b>${esc(S.empresa)}</b><div style="width:50mm;margin:0 auto">${qrSvg(urlEquip(e))}</div><div>${esc(e.tipo)} · ${esc(e.serie||'')}</div><small>Problema? Aponte a câmera e abra um chamado.</small></div>`;window.print()};
  if(g('#eass'))g('#eass').onclick=()=>{const s2=sheet(`<h3>Contrato de comodato</h3><p class="small">${esc(S.empresa)} cede em comodato a <b>${esc(cliOf(e.cli).nome)}</b> o equipamento <b>${esc(e.tipo)} ${esc(e.serie||'')}</b>${e.valor?`, avaliado em ${R$(e.valor)}`:''}${e.minimo?`, com compra mínima combinada de ${R$(e.minimo)} por mês`:''}. O cliente cuida do equipamento e avisa a fábrica de qualquer defeito.</p><p class="note">Texto-modelo. O contrato completo da fábrica pode ser anexado depois.</p>
    <div class="two"><div><label>Nome de quem assina</label><input id="an"></div><div><label>CPF</label><input id="ad"></div></div><label>Assinatura</label><canvas class="sig" id="asig"></canvas>
    <div class="btns"><button class="btn" id="aok" style="flex:1">${ic('check',18)} Concluir</button><button class="btn ghost" id="alimpa">Limpar</button><button class="btn ghost" data-x>Cancelar</button></div>`);
   const a=assinatura(s2.querySelector('#asig'));s2.querySelector('#alimpa').onclick=()=>a.limpa();
   s2.querySelector('#aok').onclick=()=>{const nome=s2.querySelector('#an').value.trim();if(!nome||a.vazio())return toast('Escreva o nome e peça a assinatura');e.contrato={t:hoje(),nome,doc:s2.querySelector('#ad').value.trim(),ass:a.dado()};delete e.exemplo;save();fecha();render();toast('Contrato assinado')}}}
function formEquip(id){const e=id?S.equips.find(x=>x.id===id):{id:uid(),st:'instalado'};const novo=!id;let foto=e.foto||'';
  const s=sheet(`<h3>${novo?'Novo equipamento':'Editar equipamento'}</h3><form id="fe"><div class="two"><div><label>Tipo</label><select name="tipo">${opts(TIPOS_EQ.map(t=>[t,t]),e.tipo)}</select></div><div><label>Número de série</label><input name="serie" value="${esc(e.serie||'')}"></div></div>
   <div class="two"><div><label>Marca</label><input name="marca" value="${esc(e.marca||'')}"></div><div><label>Modelo</label><input name="modelo" value="${esc(e.modelo||'')}"></div></div>
   <div class="three"><div><label>Cliente onde está</label><select name="cli">${opts(by(S.clientes,c=>c.nome).map(c=>[c.id,c.nome]),e.cli,'No estoque da fábrica')}</select></div><div><label>Instalado em</label><input type="date" name="inst" value="${esc(e.inst||'')}"></div><div><label>Valor (R$)</label><input name="valor" inputmode="decimal" value="${esc(e.valor||'')}"></div></div>
   <label>Compra mínima combinada por mês (R$)</label><input name="minimo" inputmode="decimal" value="${esc(e.minimo||'')}">
   ${campoFoto('efoto',foto,'Foto do equipamento')}
   <div class="btns"><button class="btn" type="submit" style="flex:1">Salvar</button>${!novo?`<button class="btn ghost" type="button" id="edel">${ic('trash',18)}</button>`:''}<button class="btn ghost" type="button" data-x>Cancelar</button></div></form>`);
  ligaFoto('efoto',d=>foto=d);
  s.querySelector('#fe').onsubmit=ev=>{ev.preventDefault();const f=ev.target;const cliAnt=e.cli;['tipo','serie','marca','modelo','cli','inst'].forEach(k=>e[k]=fval(f,k));e.valor=num(fval(f,'valor'));e.minimo=num(fval(f,'minimo'));e.foto=foto;if(cliAnt!==e.cli)e.contrato=null;delete e.exemplo;if(novo)S.equips.push(e);save();fecha();render();toast(cliAnt!==e.cli&&e.cli?'Salvo. Colha a assinatura do contrato na ficha.':'Equipamento salvo')};
  const d=s.querySelector('#edel');if(d)d.onclick=()=>confirma('Apagar este equipamento?',()=>{S.equips=S.equips.filter(x=>x.id!==e.id);save();render()},'Apagar',1)}
VIEWS.comodato_minimo=()=>{const m=mesDe(hoje());const dia=new Date().getDate(),dm=new Date(new Date().getFullYear(),new Date().getMonth()+1,0).getDate();
  const cls=[...new Set(S.equips.filter(e=>e.cli).map(e=>e.cli))].map(cid=>{const eqs=S.equips.filter(e=>e.cli===cid);const min=sum(eqs,e=>e.minimo);const comp=compraMes(cid,m);const proj=comp/dia*dm;return {c:cliOf(cid),eqs,min,comp,proj,val:sum(eqs,e=>e.valor)}});
  const l=by(cls,x=>x.min?x.proj/x.min:9);
  M().innerHTML=`<div class="alert info">${ic('grafico')}<div>Compra do mês até hoje contra o mínimo combinado no comodato. A projeção estica o ritmo atual até o fim do mês (dia ${dia} de ${dm}).</div></div>
  <div class="card">${l.length?l.map(x=>{const pct=x.min?x.comp/x.min:1;const pj=x.min?x.proj/x.min:1;const k=!x.min?'ok':pj>=1?'ok':pj>=0.8?'warn':'bad';return `<div class="row" style="align-items:flex-start"><div class="av">${ini(x.c.nome)}</div><div class="grow"><div class="t">${esc(x.c.nome)}</div><div class="s">${x.eqs.map(e=>esc(e.tipo)).join(', ')} · patrimônio ${R$(x.val)}</div>
   <div class="bar" style="margin-top:8px"><i style="width:${Math.min(100,pct*100)}%;background:${k==='bad'?'var(--bad)':k==='warn'?'var(--warn)':'var(--ok)'}"></i></div><div class="small muted" style="margin-top:4px">Comprou ${R$(x.comp)} de ${x.min?R$(x.min):'sem mínimo'} · projeção ${R$(x.proj)}</div></div>
   <span class="tag ${k}">${!x.min?'Sem mínimo':k==='ok'?'Vai bater':k==='warn'?'Perto do mínimo':'Não se paga'}</span></div>`}).join(''):empty('comodato','Nenhum equipamento cedido ainda.')}</div>`};
VIEWS.comodato_chamados=()=>{const l=by(S.chamados,c=>(c.st==='resolvido'?'1':'0')+c.aberto).reverse().sort((a,b)=>(a.st==='resolvido')-(b.st==='resolvido')).filter(c=>bateBusca('chamados',cliOf(c.cli).nome+' '+eqOf(c.eq).tipo+' '+(eqOf(c.eq).serie||'')+' '+c.prob));
  M().innerHTML=`<div class="toolbar">${campoBusca('chamados','Buscar cliente, equipamento ou problema')}<div class="sp"></div>${pode('chamado')?`<button class="btn" data-a="novoChamado">${ic('plus',18)} Abrir chamado</button>`:''}</div>
  <div class="card">${l.length?l.map(c=>`<button class="row" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:left;cursor:pointer" data-ch="${c.id}"><div class="av">${ic('ferramenta',18)}</div><div class="grow"><div class="t">${esc(cliOf(c.cli).nome)} · ${esc(eqOf(c.eq).tipo)} ${esc(eqOf(c.eq).serie||'')}</div><div class="s">${esc(c.prob)} · ${fdt(c.aberto)}${c.origem==='portal'?' · aberto pela padaria':''}</div></div><span class="tag ${c.st==='resolvido'?'ok':c.st==='atendimento'?'ar':'warn'}">${c.st==='resolvido'?'Resolvido':c.st==='atendimento'?'Em atendimento':'Aberto'}</span></button>`).join(''):empty('ferramenta','Nenhum chamado encontrado.')}</div>`;
  ligaBusca('chamados');
  M().querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>verChamado(b.dataset.ch))};
ACOES.novoChamado=()=>abrirChamado();
function abrirChamado(eqId){const cli=papelAt()==='cliente'?cliAtual():null;const eqs=S.equips.filter(e=>e.cli&&(!cli||e.cli===cli));let foto='';
  const s=sheet(`<h3>${ic('ferramenta')} Chamado de manutenção</h3><form id="fch"><label>Equipamento</label><select name="eq" required>${opts(eqs.map(e=>[e.id,e.tipo+' '+(e.serie||'')+(cli?'':' · '+cliOf(e.cli).nome)]),eqId,'Escolha')}</select>
   <label>O que está acontecendo?</label><textarea name="prob" required placeholder="Ex.: o forno não chega na temperatura"></textarea>${campoFoto('chf','','Foto (opcional)')}
   <div class="btns"><button class="btn" type="submit" style="flex:1">${ic('check',18)} Enviar chamado</button><button class="btn ghost" type="button" data-x>Cancelar</button></div></form>`);
  ligaFoto('chf',d=>foto=d);
  s.querySelector('#fch').onsubmit=e=>{e.preventDefault();const f=e.target;const eq=eqOf(fval(f,'eq'));S.chamados.push({id:uid(),eq:eq.id,cli:eq.cli,prob:fval(f,'prob'),foto,st:'aberto',aberto:new Date().toISOString(),origem:cli?'portal':'escritorio'});save();fecha();render();toast(cli?'Chamado enviado. A fábrica já foi avisada.':'Chamado aberto')}}
function verChamado(id){const c=S.chamados.find(x=>x.id===id);const ed=pode('chamado')&&papelAt()!=='cliente';
  const s=sheet(`<h3>${esc(eqOf(c.eq).tipo)} · ${esc(cliOf(c.cli).nome)}</h3><p class="small muted">Aberto em ${fdt(c.aberto)}${c.origem==='portal'?' pela padaria':''}</p><p>${esc(c.prob)}</p>${c.foto?`<img class="ph" ${imgSrc(c.foto)} alt="Foto do problema">`:''}
   ${ed?`<form id="fcv"><div class="two"><div><label>Situação</label><select name="st">${opts([['aberto','Aberto'],['atendimento','Em atendimento'],['resolvido','Resolvido']],c.st)}</select></div><div><label>Técnico</label><input name="tec" value="${esc(c.tec||'')}"></div></div><label>O que foi feito e peças trocadas</label><textarea name="solucao">${esc(c.solucao||'')}</textarea>
   <div class="btns"><button class="btn" type="submit" style="flex:1">Salvar</button><button class="btn ghost" type="button" data-x>Fechar</button></div></form>`:`${c.solucao?`<p class="small"><b>Solução:</b> ${esc(c.solucao)}</p>`:''}<div class="btns"><button class="btn ghost" data-x>Fechar</button></div>`}`);
  const f=s.querySelector('#fcv');if(f)f.onsubmit=e=>{e.preventDefault();const st=fval(f,'st');if(st==='resolvido'&&c.st!=='resolvido')c.fechado=new Date().toISOString();c.st=st;c.tec=fval(f,'tec');c.solucao=fval(f,'solucao');save();fecha();render();toast('Chamado atualizado')}}

/* ---------- Treinamento ---------- */
const ytId=u=>{const m=String(u||'').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);return m?m[1]:''};
function cardReceita(r){return `<button class="card" style="text-align:left;cursor:pointer;padding:0;overflow:hidden" data-rec="${r.id}"><div class="pic" style="border-radius:0">${r.foto?`<img ${imgSrc(r.foto)} alt="">`:ic('cozinha',40)}</div><div style="padding:12px 14px"><b>${esc(r.nome)}</b><div class="small muted">${esc(prodOf(r.prod).nome)}${ytId(r.video)?' · com vídeo':''}</div></div></button>`}
VIEWS.treino_receitas=()=>{M().innerHTML=`<div class="toolbar"><div class="muted small">Receitas de finalização por variação: recheado, queijo derretido, creme. A padaria vê tudo no portal.</div><div class="sp"></div>${pode('receita')?`<button class="btn" data-a="novaReceita">${ic('plus',18)} Nova receita</button>`:''}</div>
  <div class="feat">${S.receitas.map(cardReceita).join('')||empty('cozinha','Nenhuma receita ainda.')}</div>`;M().querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>verReceita(b.dataset.rec))};
ACOES.novaReceita=()=>formReceita();
function verReceita(id){const r=S.receitas.find(x=>x.id===id);const y=ytId(r.video);
  const s=sheet(`<h3>${esc(r.nome)}</h3><p class="small muted">Base: ${esc(prodOf(r.prod).nome)}</p>${r.foto?`<img class="ph" ${imgSrc(r.foto)} alt="">`:''}
   ${y?`<div style="position:relative;padding-top:56.25%;margin-top:10px;border-radius:12px;overflow:hidden"><iframe src="https://www.youtube-nocookie.com/embed/${y}" title="Vídeo da receita" style="position:absolute;inset:0;width:100%;height:100%;border:0" allowfullscreen></iframe></div>`:r.video?`<p><a href="${esc(r.video)}" target="_blank" rel="noopener">${ic('video',16)} Ver vídeo</a></p>`:''}
   <div class="grid g2" style="margin-top:12px"><div><b>Ingredientes</b><ul class="small">${String(r.ingr||'').split('\n').filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><b>Passo a passo</b><ol class="small">${String(r.passos||'').split('\n').filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div></div>
   <div class="btns"><button class="btn soft" id="rguia">${ic('relogio',18)} Guia de preparo do produto</button>${pode('receita')&&papelAt()!=='cliente'?`<button class="btn ghost" id="red">${ic('edit',18)} Editar</button>`:''}<button class="btn ghost" data-x>Fechar</button></div>`,1);
  s.querySelector('#rguia').onclick=()=>guiaPreparo(r.prod);const e=s.querySelector('#red');if(e)e.onclick=()=>formReceita(id)}
function formReceita(id){const r=id?S.receitas.find(x=>x.id===id):{id:uid()};const novo=!id;let foto=r.foto||'';
  const s=sheet(`<h3>${novo?'Nova receita':'Editar receita'}</h3><form id="frc"><div class="two"><div><label>Nome</label><input name="nome" required value="${esc(r.nome||'')}" placeholder="Ex.: Pão com queijo torrado"></div><div><label>Produto base</label><select name="prod">${opts(S.produtos.map(p=>[p.id,p.nome]),r.prod)}</select></div></div>
   <label>Ingredientes (um por linha)</label><textarea name="ingr">${esc(r.ingr||'')}</textarea><label>Passo a passo (um por linha)</label><textarea name="passos">${esc(r.passos||'')}</textarea>
   <label>Link do vídeo (YouTube)</label><input name="video" value="${esc(r.video||'')}" placeholder="https://youtu.be/...">${campoFoto('rfoto',foto,'Foto do pão pronto')}
   <div class="btns"><button class="btn" type="submit" style="flex:1">Salvar</button>${!novo?`<button class="btn ghost" type="button" id="rdel">${ic('trash',18)}</button>`:''}<button class="btn ghost" type="button" data-x>Cancelar</button></div></form>`,1);
  ligaFoto('rfoto',d=>foto=d);s.querySelector('#frc').onsubmit=e=>{e.preventDefault();const f=e.target;['nome','prod','ingr','passos','video'].forEach(k=>r[k]=fval(f,k));r.foto=foto;if(novo)S.receitas.push(r);save();fecha();render();toast('Receita salva')};
  const d=s.querySelector('#rdel');if(d)d.onclick=()=>confirma('Apagar esta receita?',()=>{S.receitas=S.receitas.filter(x=>x.id!==r.id);save();render()},'Apagar',1)}
VIEWS.treino_preparo=()=>{M().innerHTML=`<div class="alert info">${ic('relogio')}<div>Cada produto tem as etapas com tempo e temperatura: climatizadora, descanso, forno e vapor. O padeiro segue com cronômetro e o celular avisa no fim de cada etapa. Os tempos de exemplo devem ser trocados pelos da fábrica.</div></div>
  <div class="feat">${ativos(S.produtos).map(p=>`<div class="card"><div style="display:flex;gap:10px;align-items:center"><span class="av">${ic('relogio')}</span><div class="grow"><b>${esc(p.nome)}</b><div class="small muted">${(p.preparo||[]).length} etapa(s)</div></div></div>
   <div class="btns"><button class="btn sm" data-guia="${p.id}">${ic('play',14)} Abrir guia</button>${pode('receita')?`<button class="btn ghost sm" data-eguia="${p.id}">${ic('edit',14)} Etapas</button>`:''}</div></div>`).join('')}</div>`;
  M().querySelectorAll('[data-guia]').forEach(b=>b.onclick=()=>guiaPreparo(b.dataset.guia));M().querySelectorAll('[data-eguia]').forEach(b=>b.onclick=()=>formEtapas(b.dataset.eguia))};
function formEtapas(pid){const p=prodOf(pid);let et=(p.preparo||[]).map(x=>Object.assign({},x));
  const draw=()=>{const s=sheet(`<h3>Etapas de preparo · ${esc(p.nome)}</h3><p class="note">Tempo em minutos. Use 0 quando a etapa não tiver cronômetro, como programar a climatizadora.</p>
   ${et.map((x,i)=>`<div class="card" style="margin-top:8px"><div class="two"><div><label>Etapa ${i+1}</label><input data-k="nome" data-i="${i}" value="${esc(x.nome)}"></div><div class="two"><div><label>Minutos</label><input data-k="min" data-i="${i}" inputmode="numeric" value="${esc(x.min)}"></div><div><label>Temperatura</label><input data-k="temp" data-i="${i}" value="${esc(x.temp||'')}"></div></div></div><label>Detalhes</label><input data-k="obs" data-i="${i}" value="${esc(x.obs||'')}"><button class="btn ghost sm" style="margin-top:8px" data-del="${i}">${ic('trash',14)} Tirar etapa</button></div>`).join('')}
   <div class="btns"><button class="btn soft" id="eadd">${ic('plus',16)} Etapa</button><button class="btn" id="eok" style="flex:1">Salvar</button><button class="btn ghost" data-x>Cancelar</button></div>`,1);
   s.querySelectorAll('[data-k]').forEach(i=>i.oninput=()=>{et[i.dataset.i][i.dataset.k]=i.dataset.k==='min'?num(i.value):i.value});
   s.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{et.splice(+b.dataset.del,1);draw()});s.querySelector('#eadd').onclick=()=>{et.push({nome:'',min:0,temp:'',obs:''});draw()};
   s.querySelector('#eok').onclick=()=>{p.preparo=et.filter(x=>x.nome);save();fecha();render();toast('Etapas salvas')}};draw()}
/* cronômetro de preparo (continua contando se o app fechar) */
let TIMER=null;
function guiaPreparo(pid){const p=prodOf(pid);const et=p.preparo||[];if(!et.length)return toast('Este produto ainda não tem etapas de preparo');
  let st=null;try{st=JSON.parse(localStorage.getItem('fornada_guia'))}catch(e){}if(!st||st.pid!==pid)st={pid,i:0,fim:null,pausa:null};
  const salva=()=>{try{localStorage.setItem('fornada_guia',JSON.stringify(st))}catch(e){}};
  if('Notification' in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});
  const s=sheet(`<h3>${ic('relogio')} ${esc(p.nome)}</h3><div id="gsteps"></div><div class="timer" id="gt">--:--</div><div class="small muted" style="text-align:center" id="gi"></div>
   <div class="btns" style="justify-content:center"><button class="btn" id="gplay">${ic('play',18)} Iniciar etapa</button><button class="btn ghost" id="gprox">Próxima etapa</button><button class="btn ghost" id="gzera">Recomeçar</button></div><div class="btns"><button class="btn ghost full" data-x>Fechar (o cronômetro continua)</button></div>`);
  const tick=()=>{if(!document.body.contains(s)){clearInterval(TIMER);return}const e=et[st.i]||{};
   s.querySelector('#gsteps').innerHTML=et.map((x,i)=>`<div class="step ${i===st.i?'on':i<st.i?'done':''}"><span class="nb">${i<st.i?'✓':i+1}</span><div class="grow"><b>${esc(x.nome)}</b><div class="small muted">${x.min?N(x.min)+' min':'sem cronômetro'}${x.temp?' · '+esc(x.temp):''}${x.obs?' · '+esc(x.obs):''}</div></div></div>`).join('');
   let rest=st.fim?Math.max(0,st.fim-Date.now()):st.pausa!=null?st.pausa:num(e.min)*60000;
   const h=Math.floor(rest/3600000),m=Math.floor(rest/60000)%60,sg=Math.floor(rest/1000)%60;s.querySelector('#gt').textContent=(h?h+':'+pad(m):pad(m))+':'+pad(sg);
   s.querySelector('#gi').textContent=st.i>=et.length?'Preparo concluído':e.min?(st.fim?'Contando…':'Toque em iniciar quando começar esta etapa'):'Faça esta etapa e toque em Próxima etapa';
   s.querySelector('#gplay').innerHTML=st.fim?ic('pause',18)+' Pausar':ic('play',18)+(st.pausa!=null?' Continuar':' Iniciar etapa');s.querySelector('#gplay').disabled=!e.min;
   if(st.fim&&rest<=0){st.fim=null;st.pausa=null;bip(3);if(navigator.vibrate)navigator.vibrate([300,150,300]);try{if('Notification' in window&&Notification.permission==='granted')new Notification('Fornada: etapa concluída',{body:(e.nome||'')+' · '+p.nome,icon:'icon-192.png'})}catch(x){}toast('Etapa concluída: '+e.nome);st.i++;salva()}};
  s.querySelector('#gplay').onclick=()=>{const e=et[st.i];if(!e||!num(e.min))return;if(st.fim){st.pausa=st.fim-Date.now();st.fim=null}else{st.fim=Date.now()+(st.pausa!=null?st.pausa:num(e.min)*60000);st.pausa=null}salva();tick()};
  s.querySelector('#gprox').onclick=()=>{st.i=Math.min(et.length,st.i+1);st.fim=null;st.pausa=null;salva();tick()};s.querySelector('#gzera').onclick=()=>{st={pid,i:0,fim:null,pausa:null};salva();tick()};
  clearInterval(TIMER);TIMER=setInterval(tick,500);tick()}
VIEWS.treino_treinados=()=>{const l=by(S.treinos,t=>t.data).reverse();
  M().innerHTML=`<div class="toolbar"><div class="muted small">Quem foi treinado, em qual produto e quando. Quando o padeiro troca, dá para ver quem precisa de reciclagem.</div><div class="sp"></div>${pode('treino')?`<button class="btn" data-a="novoTreino">${ic('plus',18)} Registrar treinamento</button>`:''}</div>
  <div class="card">${l.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Dia</th><th>Cliente</th><th>Pessoa</th><th>Produtos</th><th>Instrutor</th><th>Reciclagem</th></tr></thead><tbody>${l.map(t=>{const rec=addD(t.data,180);return `<tr><td>${fd(t.data)}</td><td>${esc(cliOf(t.cli).nome)}</td><td><b>${esc(t.pessoa)}</b>${t.ass?' <span class="tag ok">assinado</span>':''}</td><td class="small">${(t.prods||[]).map(id=>esc(prodOf(id).nome)).join(', ')}</td><td>${esc(t.instrutor||'')}</td><td><span class="tag ${rec<hoje()?'warn':''}">${fd(rec)}</span></td></tr>`}).join('')}</tbody></table></div>`:empty('treino','Nenhum treinamento registrado.')}</div>
  <div class="card" style="margin-top:14px"><h3>${ic('users')} Clientes sem treinamento registrado</h3>${ativos(S.clientes).filter(c=>!S.treinos.some(t=>t.cli===c.id)).map(c=>`<span class="tag" style="margin:3px">${esc(c.nome)}</span>`).join('')||'<span class="small muted">Todos têm pelo menos um treinamento.</span>'}</div>`};
ACOES.novoTreino=()=>{const CHK=['Climatizadora e fermentações','Descanso e manuseio','Forno, temperatura e vapor','Armazenagem e validade','Receitas de finalização'];
  const s=sheet(`<h3>Registrar treinamento</h3><form id="ftr"><div class="two"><div><label>Cliente</label><select name="cli" required>${opts(by(S.clientes,c=>c.nome).map(c=>[c.id,c.nome]),'','Escolha')}</select></div><div><label>Dia</label><input type="date" name="data" value="${hoje()}"></div></div>
   <div class="two"><div><label>Pessoa treinada</label><input name="pessoa" required></div><div><label>Instrutor</label><input name="instrutor" value="${esc((USER&&USER.user_metadata&&USER.user_metadata.full_name)||'')}"></div></div>
   <label>Produtos</label><div class="days">${ativos(S.produtos).map(p=>`<label><input type="checkbox" name="p_${p.id}"> ${esc(p.nome)}</label>`).join('')}</div>
   <label>O que foi visto</label><div class="days">${CHK.map((c,i)=>`<label><input type="checkbox" name="c${i}" checked> ${c}</label>`).join('')}</div>
   <label>Assinatura de quem foi treinado</label><canvas class="sig" id="tsig"></canvas>
   <div class="btns"><button class="btn" type="submit" style="flex:1">Salvar</button><button class="btn ghost" type="button" id="tlimpa">Limpar</button><button class="btn ghost" type="button" data-x>Cancelar</button></div></form>`,1);
  const a=assinatura(s.querySelector('#tsig'));s.querySelector('#tlimpa').onclick=()=>a.limpa();
  s.querySelector('#ftr').onsubmit=e=>{e.preventDefault();const f=e.target;S.treinos.push({id:uid(),cli:fval(f,'cli'),data:fval(f,'data'),pessoa:fval(f,'pessoa'),instrutor:fval(f,'instrutor'),prods:ativos(S.produtos).filter(p=>f.elements['p_'+p.id].checked).map(p=>p.id),check:CHK.filter((c,i)=>f.elements['c'+i].checked),ass:a.dado()});save();fecha();render();toast('Treinamento registrado')}};
VIEWS.treino_cardapio=()=>{M().innerHTML=`<div class="alert info">${ic('foto')}<div>Fotos dos pães prontos para a padaria mostrar ao consumidor e usar nas redes. Elas vêm das fotos das receitas.</div></div>
  <div class="feat">${S.receitas.map(r=>`<div class="card" style="padding:0;overflow:hidden"><div class="pic" style="border-radius:0">${r.foto?`<img ${imgSrc(r.foto)} alt="${esc(r.nome)}">`:ic('foto',40)}</div><div style="padding:12px 14px"><b>${esc(r.nome)}</b>${r.foto?`<div style="margin-top:8px"><a class="btn ghost sm" ${imgSrc(r.foto).replace('src=','href=')} target="_blank" rel="noopener" download="${esc(r.nome)}.jpg">${ic('baixar',14)} Baixar foto</a></div>`:'<div class="small muted">Sem foto ainda: adicione em Receitas.</div>'}</div></div>`).join('')||empty('foto','Cadastre receitas com foto.')}</div>`};
/* ---------- Custos e Financeiro ---------- */
VIEWS.financeiro_receber=()=>{const t=hoje();const l=by(S.pedidos.filter(p=>p.st==='entregue'&&!p.pago),vencPed);const venc=l.filter(p=>vencPed(p)<t),sem=l.filter(p=>vencPed(p)>=t&&vencPed(p)<=addD(t,7));
  const pagosMes=S.pedidos.filter(p=>p.pago&&mesDe(p.pagoEm||p.data)===mesDe(t));
  M().innerHTML=`<div class="grid g4">${kpi('Em aberto',R$(sum(l,totPed)),l.length+' entrega(s)','financeiro')}${kpi('Vencido',R$(sum(venc,totPed)),venc.length+' título(s)','alerta',venc.length?'#C92A2A':null)}${kpi('Vence em 7 dias',R$(sum(sem,totPed)),sem.length+' título(s)','relogio','#A85E00')}${kpi('Recebido no mês',R$(sum(pagosMes,totPed)),pagosMes.length+' título(s)','check')}</div>
  <div class="card" style="margin-top:14px"><h3>${ic('lista')} Contas a receber</h3><p class="note" style="margin-top:-6px">Cada entrega confirmada vira uma conta, com vencimento pelo prazo do cliente. Boleto e PIX automáticos entram numa próxima etapa.</p>
  ${l.length?`<div class="scroll tblwrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Entrega</th><th>Vencimento</th><th class="n">Valor</th><th></th></tr></thead><tbody>${l.map(p=>{const v=vencPed(p);return `<tr><td><b>${esc(cliOf(p.cli).nome)}</b><div class="small muted">Pedido #${p.n||''}</div></td><td>${fd(p.data)}</td><td><span class="tag ${v<t?'bad':v<=addD(t,7)?'warn':''}">${fd(v)}</span></td><td class="n b">${R$(totPed(p))}</td><td class="right">${pode('pedido')?`<button class="btn sm" data-pago="${p.id}">${ic('check',14)} Recebido</button>`:''}</td></tr>`}).join('')}</tbody></table></div>
  <div class="mcards">${l.map(p=>{const v=vencPed(p);return `<div class="mcard"><div class="top"><div class="grow"><div class="t">${esc(cliOf(p.cli).nome)}</div><div class="s">Pedido #${p.n||''} · entrega ${fd(p.data)}</div></div><b>${R$(totPed(p))}</b></div>
   <div class="meta"><span>Vence <span class="tag ${v<t?'bad':v<=addD(t,7)?'warn':''}">${fd(v)}</span></span></div>${pode('pedido')?`<div class="acts"><button class="btn sm" data-pago="${p.id}">${ic('check',14)} Recebido</button></div>`:''}</div>`}).join('')}</div>`:empty('check','Nada em aberto.')}</div>`;
  M().querySelectorAll('[data-pago]').forEach(b=>b.onclick=()=>{const p=S.pedidos.find(x=>x.id===b.dataset.pago);p.pago=true;p.pagoEm=hoje();save();render();toast('Marcado como recebido')})};
VIEWS.financeiro_margem=()=>{const m=mesDe(hoje());const l=by(S.clientes.map(c=>({c,x:margemCli(c.id,m)})).filter(o=>o.x.peds),o=>o.x.lucro);
  const T={receita:sum(l,o=>o.x.receita),custo:sum(l,o=>o.x.custo),varv:sum(l,o=>o.x.varv),frete:sum(l,o=>o.x.frete)};T.lucro=T.receita-T.custo-T.varv-T.frete;
  const semFicha=ativos(S.produtos).filter(p=>!fichaOf(p.id));
  M().innerHTML=`${semFicha.length?`<div class="alert">${ic('alerta')}<div>${semFicha.length} produto(s) sem custo cadastrado (${semFicha.map(p=>esc(p.nome)).join(', ')}). Sem o custo por kg, a margem desses produtos aparece maior do que é. Cadastre em Custo por kg.</div></div>`:''}
  <div class="grid g4">${kpi('Receita do mês',R$(T.receita),'pedidos não cancelados','grafico')}${kpi('Custo dos produtos',R$(T.custo),'custo por kg + fixo rateado + embalagem','producao','#495057')}${kpi('Frete estimado',R$(T.frete),'ida e volta × custo por km','logistica','#B23A0B')}${kpi('Lucro estimado',R$(T.lucro),T.receita?N(T.lucro/T.receita*100,1)+'% da receita':'','financeiro',T.lucro<0?'#C92A2A':null)}</div>
  <div class="card" style="margin-top:14px"><h3>${ic('users')} Margem e lucro por cliente no mês</h3>${l.length?`<div class="scroll tblwrap"><table class="tbl"><thead><tr><th>Cliente</th><th class="n">Receita</th><th class="n">Custo</th><th class="n">Custos variáveis</th><th class="n">Frete</th><th class="n">Lucro</th><th class="n">Margem</th></tr></thead><tbody>
  ${l.map(({c,x})=>`<tr><td><b>${esc(c.nome)}</b><div class="small muted">${esc((regOf(c.reg)||{}).nome||'')} · ${N(c.km)} km · ${x.entregas} entrega(s)</div></td><td class="n">${R$(x.receita)}</td><td class="n">${R$(x.custo)}</td><td class="n">${R$(x.varv)}</td><td class="n">${R$(x.frete)}</td><td class="n b" style="color:${x.lucro<0?'var(--bad)':'var(--ok)'}">${R$(x.lucro)}</td><td class="n"><span class="tag ${x.mg<0?'bad':x.mg<0.1?'warn':'ok'}">${N(x.mg*100,1)}%</span></td></tr>`).join('')}</tbody></table></div>
  <div class="mcards">${l.map(({c,x})=>`<div class="mcard"><div class="top"><div class="grow"><div class="t">${esc(c.nome)}</div><div class="s">${esc((regOf(c.reg)||{}).nome||'')} · ${N(c.km)} km · ${x.entregas} entrega(s)</div></div><span class="tag ${x.mg<0?'bad':x.mg<0.1?'warn':'ok'}">${N(x.mg*100,1)}%</span></div>
   <div class="meta"><span>Receita <b>${R$(x.receita)}</b></span><span>Lucro <b style="color:${x.lucro<0?'var(--bad)':'var(--ok)'}">${R$(x.lucro)}</b></span><span>Custo <b>${R$(x.custo)}</b></span><span>Frete <b>${R$(x.frete)}</b></span></div></div>`).join('')}</div>
  <p class="note">Frete = número de entregas × distância de ida e volta × ${R$(custoKmFrota())} por km (média dos abastecimentos). É uma estimativa: na rota o caminhão divide o caminho entre vários clientes.</p>`:empty('grafico','Sem pedidos neste mês.')}</div>`};
VIEWS.financeiro_custokg=()=>{const rk=rateioKg(),vk=varKg();
  M().innerHTML=`<div class="alert info">${ic('financeiro')}<div>Custo por kg de cada pão: informe direto, se já souber, ou monte pela receita de insumos. O app soma o custo fixo rateado por kg (${R$(rk)}/kg${num(S.cfg.kgMes)?', pela produção mensal informada':', pela produção do mês'}) e a embalagem para chegar ao custo do pacote.</div></div>
  <div class="card"><div class="scroll tblwrap"><table class="tbl"><thead><tr><th>Produto</th><th class="n">Custo direto/kg</th><th class="n">Fixo rateado/kg</th><th class="n">Custo total/kg</th><th class="n">Custo do pacote</th><th class="n">Preço padrão</th><th class="n">Margem</th><th></th></tr></thead><tbody>
  ${ativos(S.produtos).map(p=>{const f=fichaOf(p.id);const cd=custoKgDireto(p.id);const cp=custoPacote(p.id);const mg=num(p.preco)?(num(p.preco)-cp-num(p.preco)*varPct())/num(p.preco):0;return `<tr><td><b>${esc(p.nome)}</b><div class="small muted">${f?(num(f.kgDireto)?'informado direto':'pela receita'):'<span style="color:var(--warn)">sem custo</span>'} · ${N(p.peso,1)} kg/pct</div></td><td class="n">${f?R$(cd):'—'}</td><td class="n">${R$(rk+vk)}</td><td class="n b">${f?R$(cd+rk+vk):'—'}</td><td class="n">${f?R$(cp):'—'}</td><td class="n">${R$(p.preco)}</td><td class="n">${f&&num(p.preco)?`<span class="tag ${mg<0?'bad':mg<0.15?'warn':'ok'}">${N(mg*100,1)}%</span>`:'—'}</td><td class="right">${pode('ficha')?`<button class="btn ghost sm" data-ficha="${p.id}">${f?'Editar':'Cadastrar'}</button>`:''}</td></tr>`}).join('')}</tbody></table></div>
  <div class="mcards">${ativos(S.produtos).map(p=>{const f=fichaOf(p.id);const cd=custoKgDireto(p.id);const cp=custoPacote(p.id);const mg=num(p.preco)?(num(p.preco)-cp-num(p.preco)*varPct())/num(p.preco):0;return `<div class="mcard"><div class="top"><div class="grow"><div class="t">${esc(p.nome)}</div><div class="s">${f?(num(f.kgDireto)?'informado direto':'pela receita'):'sem custo'} · ${N(p.peso,1)} kg/pct</div></div>${f&&num(p.preco)?`<span class="tag ${mg<0?'bad':mg<0.15?'warn':'ok'}">${N(mg*100,1)}%</span>`:''}</div>
   <div class="meta"><span>Custo/kg <b>${f?R$(cd+rk+vk):'—'}</b></span><span>Pacote <b>${f?R$(cp):'—'}</b></span><span>Preço <b>${R$(p.preco)}</b></span></div>${pode('ficha')?`<div class="acts"><button class="btn ghost sm" data-ficha="${p.id}">${f?'Editar custo':'Cadastrar custo'}</button></div>`:''}</div>`}).join('')}</div>
  <div class="two" style="margin-top:12px;align-items:end"><div><label for="kgm">Produção mensal para o rateio (kg)</label><input id="kgm" inputmode="numeric" value="${esc(S.cfg.kgMes||'')}" placeholder="Em branco: usa os pedidos do mês (${N(kgMes())} kg)"></div><div>${gestor()?'<button class="btn soft" id="kgok">Salvar</button>':''}</div></div></div>`;
  M().querySelectorAll('[data-ficha]').forEach(b=>b.onclick=()=>formFicha(b.dataset.ficha));const k=$('kgok');if(k)k.onclick=()=>{S.cfg.kgMes=num($('kgm').value);save();render();toast('Produção mensal salva')}};
function formFicha(pid){const p=prodOf(pid);const f=fichaOf(pid)||{id:pid,itens:[],emb:0};const novo=!fichaOf(pid);let itens=(f.itens||[]).map(x=>x.slice());let modo=num(f.kgDireto)>0?'direto':'receita';
  const draw=()=>{const tot=sum(itens,i=>num(i[1])*num(insOf(i[0]).preco));const s=sheet(`<h3>Custo · ${esc(p.nome)}</h3><div class="seg" style="margin:6px 0 4px"><button class="${modo==='direto'?'on':''}" data-md="direto">Já sei o custo por kg</button><button class="${modo==='receita'?'on':''}" data-md="receita">Montar pela receita</button></div>
   ${modo==='direto'?`<label>Custo por kg (R$)</label><input id="fkg" inputmode="decimal" value="${esc(f.kgDireto||'')}" placeholder="Ex.: 2,40">`:`<label>A receita rende quantos kg de massa?</label><input id="frend" inputmode="decimal" value="${esc(f.rend||'')}">
    ${itens.map((it,i)=>`<div style="display:flex;gap:8px;margin-top:8px;align-items:center"><select data-ii="${i}" style="flex:2">${opts(S.insumos.map(x=>[x.id,x.nome+' ('+x.un+')']),it[0])}</select><input data-iq="${i}" inputmode="decimal" value="${esc(it[1])}" style="flex:1" aria-label="Quantidade"><button class="btn ghost sm" data-idel="${i}">${ic('x',14)}</button></div>`).join('')}
    <button class="btn soft sm" style="margin-top:8px" id="fadd">${ic('plus',14)} Insumo</button><p class="small">Custo da receita: <b>${R$(tot)}</b>${num(f.rend)?` · <b>${R$(tot/num(f.rend))}</b> por kg`:''}</p>`}
   <label>Embalagem por pacote (R$)</label><input id="femb" inputmode="decimal" value="${esc(f.emb||'')}">
   <div class="btns"><button class="btn" id="fok" style="flex:1">Salvar</button><button class="btn ghost" data-x>Cancelar</button></div>`,1);
   const g=x=>s.querySelector(x);const keep=()=>{if(g('#fkg'))f.kgDireto=g('#fkg').value;if(g('#frend'))f.rend=num(g('#frend').value);f.emb=g('#femb').value};
   s.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{keep();modo=b.dataset.md;draw()});
   s.querySelectorAll('[data-ii]').forEach(x=>x.onchange=()=>{itens[x.dataset.ii][0]=x.value;keep();draw()});s.querySelectorAll('[data-iq]').forEach(x=>x.onchange=()=>{itens[x.dataset.iq][1]=num(x.value);keep();draw()});
   s.querySelectorAll('[data-idel]').forEach(x=>x.onclick=()=>{itens.splice(+x.dataset.idel,1);keep();draw()});if(g('#fadd'))g('#fadd').onclick=()=>{if(!S.insumos.length)return toast('Cadastre os insumos primeiro');itens.push([S.insumos[0].id,0]);keep();draw()};
   g('#fok').onclick=()=>{keep();const o={id:pid,emb:num(f.emb)};if(modo==='direto'){o.kgDireto=num(f.kgDireto);if(!o.kgDireto)return toast('Informe o custo por kg')}else{o.rend=num(f.rend);o.itens=itens.filter(i=>num(i[1])>0);if(!o.rend)return toast('Informe quantos kg a receita rende')}
    S.fichas=S.fichas.filter(x=>x.id!==pid);S.fichas.push(o);save();fecha();render();toast('Custo salvo')}};draw()}
VIEWS.financeiro_insumos=()=>{M().innerHTML=`<div class="toolbar"><div class="muted small">Matéria-prima e insumos com o preço atual. Mudou o preço da farinha? Atualize aqui e o custo de todos os pães muda junto.</div><div class="sp"></div>${pode('insumo')?`<button class="btn" data-a="novoInsumo">${ic('plus',18)} Novo insumo</button>`:''}</div>
  <div class="card">${S.insumos.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Insumo</th><th>Unidade</th><th class="n">Preço</th><th class="n">Usado em</th><th></th></tr></thead><tbody>${by(S.insumos,i=>i.nome).map(i=>`<tr><td><b>${esc(i.nome)}</b></td><td>${esc(i.un)}</td><td class="n">${R$(i.preco)}</td><td class="n">${S.fichas.filter(f=>(f.itens||[]).some(x=>x[0]===i.id)).length} receita(s)</td><td class="right">${pode('insumo')?`<button class="btn ghost sm" data-ins="${i.id}">Editar</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:empty('caixa','Cadastre farinha, fermento, sal, embalagens…')}</div>`;
  M().querySelectorAll('[data-ins]').forEach(b=>b.onclick=()=>formInsumo(b.dataset.ins))};
ACOES.novoInsumo=()=>formInsumo();
function formInsumo(id){const i=id?S.insumos.find(x=>x.id===id):{id:uid(),un:'kg'};const novo=!id;
  const s=sheet(`<h3>${novo?'Novo insumo':esc(i.nome)}</h3><form id="fi"><label>Nome</label><input name="nome" required value="${esc(i.nome||'')}"><div class="two"><div><label>Unidade</label><select name="un">${opts([['kg','kg'],['L','litro'],['un','unidade'],['g','grama']],i.un)}</select></div><div><label>Preço por unidade (R$)</label><input name="preco" inputmode="decimal" required value="${esc(i.preco||'')}"></div></div>
   <div class="btns"><button class="btn" type="submit" style="flex:1">Salvar</button>${!novo?`<button class="btn ghost" type="button" id="idel">${ic('trash',18)}</button>`:''}<button class="btn ghost" type="button" data-x>Cancelar</button></div></form>`);
  s.querySelector('#fi').onsubmit=e=>{e.preventDefault();const f=e.target;i.nome=fval(f,'nome');i.un=fval(f,'un');i.preco=num(fval(f,'preco'));if(novo)S.insumos.push(i);save();fecha();render();toast('Insumo salvo')};
  const d=s.querySelector('#idel');if(d)d.onclick=()=>confirma('Apagar este insumo?',()=>{S.insumos=S.insumos.filter(x=>x.id!==i.id);save();render()},'Apagar',1)}
VIEWS.financeiro_custos=()=>{const fx=S.custos.filter(c=>c.tipo==='fixo'),vr=S.custos.filter(c=>c.tipo==='variavel');
  const lst=(l,t)=>l.map(c=>`<div class="row"><div class="grow"><div class="t">${esc(c.nome)}</div></div><b>${t==='fixo'?R$(c.valor)+'/mês':(num(c.pct)?N(c.pct,2)+'% da venda':'')+(num(c.porKg)?' '+R$(c.porKg)+'/kg':'')}</b>${pode('custo')?`<button class="btn ghost sm" data-cus="${c.id}">${ic('edit',14)}</button>`:''}</div>`).join('');
  M().innerHTML=`<div class="toolbar"><div class="sp"></div>${pode('custo')?`<button class="btn" data-a="novoCusto">${ic('plus',18)} Novo custo</button>`:''}</div>
  <div class="grid g2"><div class="card"><h3>${ic('caixa')} Custos fixos <span class="tag ar">${R$(fixosMes())}/mês</span></h3><p class="note" style="margin-top:-6px">Aluguel, folha, energia, manutenção, contador: não mudam com a produção. Rateados por kg produzido.</p>${lst(fx,'fixo')||empty('caixa','Nenhum custo fixo.')}</div>
   <div class="card"><h3>${ic('grafico')} Custos variáveis <span class="tag ar">${N(varPct()*100,2)}% da venda</span></h3><p class="note" style="margin-top:-6px">Comissão, taxa de boleto ou cartão, embalagem extra: crescem com a venda ou com o kg.</p>${lst(vr,'var')||empty('grafico','Nenhum custo variável.')}</div></div>
  <div class="card" style="margin-top:14px"><h3>${ic('fiscal')} E os impostos?</h3><p class="small muted" style="margin:0">Ficam de fora destes cálculos de propósito, porque dependem do regime da empresa. Estão separados na área Fiscal.</p></div>`;
  M().querySelectorAll('[data-cus]').forEach(b=>b.onclick=()=>formCusto(b.dataset.cus))};
ACOES.novoCusto=()=>formCusto();
function formCusto(id){const c=id?S.custos.find(x=>x.id===id):{id:uid(),tipo:'fixo'};const novo=!id;
  const s=sheet(`<h3>${novo?'Novo custo':esc(c.nome)}</h3><form id="fcu"><label>Nome</label><input name="nome" required value="${esc(c.nome||'')}"><label>Tipo</label><select name="tipo">${opts([['fixo','Fixo (valor por mês)'],['variavel','Variável (% da venda ou R$ por kg)']],c.tipo)}</select>
   <div class="three"><div><label>Valor por mês (R$)</label><input name="valor" inputmode="decimal" value="${esc(c.valor||'')}"></div><div><label>% da venda</label><input name="pct" inputmode="decimal" value="${esc(c.pct||'')}"></div><div><label>R$ por kg</label><input name="porKg" inputmode="decimal" value="${esc(c.porKg||'')}"></div></div><p class="note">Fixo usa o valor por mês. Variável usa a % da venda e/ou o R$ por kg.</p>
   <div class="btns"><button class="btn" type="submit" style="flex:1">Salvar</button>${!novo?`<button class="btn ghost" type="button" id="cudel">${ic('trash',18)}</button>`:''}<button class="btn ghost" type="button" data-x>Cancelar</button></div></form>`);
  s.querySelector('#fcu').onsubmit=e=>{e.preventDefault();const f=e.target;c.nome=fval(f,'nome');c.tipo=fval(f,'tipo');c.valor=c.tipo==='fixo'?num(fval(f,'valor')):0;c.pct=c.tipo==='variavel'?num(fval(f,'pct')):0;c.porKg=c.tipo==='variavel'?num(fval(f,'porKg')):0;if(novo)S.custos.push(c);save();fecha();render();toast('Custo salvo')};
  const d=s.querySelector('#cudel');if(d)d.onclick=()=>confirma('Apagar este custo?',()=>{S.custos=S.custos.filter(x=>x.id!==c.id);save();render()},'Apagar',1)}

/* ---------- Fiscal (à parte, próxima etapa) ---------- */
VIEWS.fiscal_fiscal=()=>{M().innerHTML=`<div class="alert info">${ic('fiscal')}<div><b>Impostos ficam para uma etapa separada.</b> Nada aqui é calculado ainda, para não mostrar número errado. Os custos e a margem do app são sem impostos.</div></div>
  <div class="grid g2"><div class="card"><h3>${ic('lista')} O que vamos levantar com o contador</h3>${['Regime tributário da empresa (Simples Nacional, Lucro Presumido ou Real)','Classificação fiscal (NCM) de cada produto','Tributação de cada tipo de venda (CFOP) e se há substituição tributária','Alíquotas que entram no preço e na margem','Como o comodato aparece nas notas (remessa e retorno)'].map(t=>`<div class="row"><span class="av" style="width:28px;height:28px">${ic('check',14)}</span><div class="grow small">${t}</div></div>`).join('')}</div>
   <div class="card"><h3>${ic('nuvem')} O que entra depois</h3>${['Emissão de nota fiscal ligada a um serviço de emissão','Imposto estimado em cada pedido e na margem por cliente','Relatório mensal para o contador','Boleto e PIX automáticos nas contas a receber'].map(t=>`<div class="row"><span class="tag">em breve</span><div class="grow small">${t}</div></div>`).join('')}</div></div>`};

/* ---------- Empresa e equipe ---------- */
ACOES.config=()=>{fecha();const ops=['gerente','comercial','vendedor','logistica','motorista','producao','tecnico','financeiro'];
  const draw=()=>{const s=sheet(`<h3>${ic('cfg')} Empresa e equipe</h3>
   ${gestor()?`<form id="fcfg"><div class="two"><div><label>Nome da fábrica</label><input name="emp" value="${esc(S.empresa)}"></div><div><label>Endereço da fábrica (saída das rotas)</label><input name="fab" value="${esc(S.cfg.fabrica||'')}"></div></div>
   <div class="three"><div><label>Corte padrão (véspera)</label><input type="time" name="corte" value="${esc(S.cfg.corte||'16:00')}"></div><div><label>Pedido mínimo padrão (R$)</label><input name="min" inputmode="decimal" value="${esc(S.cfg.minimo||'')}"></div><div><label>Preço do diesel (R$/l)</label><input name="diesel" inputmode="decimal" value="${esc(S.cfg.diesel||'')}"></div></div>
   <label>Dias sem entrega (feriados), no formato dia/mês</label><input name="fer" value="${esc(S.cfg.feriados||'')}" placeholder="Ex.: 25/12, 01/01, 21/04"><p class="note">Nesses dias o pedido pula para a próxima entrega da região.</p>
   <label>Dados da empresa na etiqueta (1ª linha em destaque; depois razão social, CNPJ, endereço)</label><textarea name="rotulo" rows="3" placeholder="Nome da marca&#10;Razão social · CNPJ&#10;Endereço · cidade">${esc(S.cfg.rotulo||'')}</textarea>
   <label>Frase de conservação na etiqueta</label><input name="conserva" value="${esc(S.cfg.conserva||'')}" placeholder="Conservar congelado a -18 °C ou mais frio.">
   <button class="btn soft" type="submit" style="margin-top:10px">Salvar dados da empresa</button></form>`:`<p><b>${esc(S.empresa)}</b></p>`}
   <h3 style="margin-top:18px;font-size:16px">Equipe</h3>
   ${MODO!=='nuvem'?`<p class="small muted">No modo teste não há equipe. Entre com Google para convidar vendedor, entregador, produção, técnico, financeiro e as padarias, cada um vendo só a parte dele.</p>`:`
    <p class="small muted">Cada pessoa entra com a conta Google. Quem recebe o convite já cai na fábrica com o papel escolhido. As padarias recebem acesso em Clientes e preços.</p>
    ${MEMBROS.map(p=>`<div class="row"><div class="av">${ini(p.nome||p.email)}</div><div class="grow"><div class="t">${esc(p.nome||p.email)}</div><div class="s">${esc(p.email)}${p.papel==='cliente'?' · '+esc(cliOf(p.cliente_id).nome):''}</div></div>
     ${gestor()&&p.papel!=='dono'&&p.user_id!==USER.id?`<select data-papel="${p.user_id}" style="width:auto;padding:6px 8px;font-size:13px">${(p.papel==='pendente'?['pendente',...ops,'cliente']:[...ops,'cliente']).map(o=>`<option value="${o}" ${o===p.papel?'selected':''}>${PAPEIS[o]}</option>`).join('')}</select><button class="btn ghost sm" data-tirar="${p.user_id}" aria-label="Tirar">${ic('x',14)}</button>`:`<span class="tag">${PAPEIS[p.papel]}</span>`}</div>`).join('')}
    ${CONVITES.map(c=>`<div class="row"><div class="av">@</div><div class="grow"><div class="t">${esc(c.email)}</div><div class="s">Convite: ${PAPEIS[c.papel]}${c.cliente_id?' · '+esc(cliOf(c.cliente_id).nome):''}</div></div><button class="btn ghost sm" data-desconv="${esc(c.email)}">Cancelar</button></div>`).join('')}
    ${gestor()?`<form id="feq" style="margin-top:8px"><div class="two"><div><label>E-mail Google</label><input id="ee" type="email" required placeholder="nome@gmail.com"></div><div><label>Papel</label><select id="ep">${ops.map(o=>`<option value="${o}">${PAPEIS[o]}</option>`).join('')}</select></div></div><button class="btn full" style="margin-top:10px" type="submit">Convidar</button></form>
    <div class="card" style="margin-top:12px;text-align:center"><div class="small muted">Ou passe o código da fábrica</div><div class="ttl" style="font-size:26px;letter-spacing:4px;font-weight:800">${esc(EMP.codigo)}</div><div class="small muted">A pessoa entra com Google, digita o código e você escolhe o papel dela aqui.</div></div>`:''}`}
   ${MODO==='nuvem'?`<div class="btns"><button class="btn ghost" data-a="trocarEmp">Trocar de fábrica</button><button class="btn ghost" data-a="excluirConta">Excluir minha conta</button></div>`:`<div class="btns"><button class="btn ghost" id="zerar">Apagar os dados de exemplo e começar do zero</button></div>`}
   <p class="note"><a href="privacidade.html" target="_blank">Privacidade</a> · <a href="termos.html" target="_blank">Termos</a> · <a href="excluir-conta.html" target="_blank">Excluir conta</a></p>
   <div class="btns"><button class="btn full" data-x>Pronto</button></div>`,1);
   const fc=s.querySelector('#fcfg');if(fc)fc.onsubmit=async e=>{e.preventDefault();const f=e.target;S.cfg.fabrica=fval(f,'fab');S.cfg.corte=fval(f,'corte');S.cfg.minimo=num(fval(f,'min'));S.cfg.diesel=num(fval(f,'diesel'));S.cfg.feriados=fval(f,'fer');S.cfg.rotulo=fval(f,'rotulo');S.cfg.conserva=fval(f,'conserva');const nome=fval(f,'emp');
    if(MODO==='nuvem'&&nome&&nome!==EMP.nome){const {error}=await SB.from('pao_empresas').update({nome}).eq('id',EMP.id);if(error)return toast('Erro: '+error.message);EMP.nome=nome}S.empresa=nome||S.empresa;save();render();toast('Dados salvos');draw()};
   const z=s.querySelector('#zerar');if(z)z.onclick=()=>confirma('Apagar todos os dados de exemplo deste aparelho?',()=>{const p=demo().produtos.map(x=>Object.assign(x,{preco:0}));S=vazio();S.empresa='Minha fábrica';S.produtos=p;salvarLocal();render();toast('Pronto: cadastre seus clientes, regiões e preços')},'Apagar',1);
   const fe=s.querySelector('#feq');if(fe)fe.onsubmit=async e=>{e.preventDefault();const em=s.querySelector('#ee').value.trim().toLowerCase();const {error}=await SB.from('pao_convites').upsert({empresa_id:EMP.id,email:em,papel:s.querySelector('#ep').value,cliente_id:null});if(error)return toast('Erro: '+error.message);await carregarEquipe();toast('Convite criado para '+em);draw()};
   s.querySelectorAll('[data-papel]').forEach(x=>x.onchange=async()=>{const aplicar=async cid=>{const {error}=await SB.from('pao_membros').update({papel:x.value,cliente_id:cid}).eq('empresa_id',EMP.id).eq('user_id',x.dataset.papel);if(error)return toast('Erro: '+error.message);await carregarEquipe();toast('Papel atualizado');draw()};
    if(x.value==='cliente'){const s2=sheet(`<h3>Qual cliente é este acesso?</h3><label for="pcli2">Cliente do portal</label><select id="pcli2">${opts(by(S.clientes,c=>c.nome).map(c=>[c.id,c.nome+(c.cidade?' · '+c.cidade:'')]),'','Escolha o cliente')}</select><div class="btns"><button class="btn" id="pcliok" style="flex:1">Confirmar</button><button class="btn ghost" id="pclicanc">Cancelar</button></div>`);
     s2.querySelector('#pclicanc').onclick=()=>draw();s2.querySelector('#pcliok').onclick=()=>{const cid=s2.querySelector('#pcli2').value;if(!cid)return toast('Escolha o cliente');aplicar(cid)};return}
    aplicar(null)});
   s.querySelectorAll('[data-tirar]').forEach(x=>x.onclick=async()=>{const {error}=await SB.from('pao_membros').delete().eq('empresa_id',EMP.id).eq('user_id',x.dataset.tirar);if(error)return toast('Erro: '+error.message);await carregarEquipe();draw()});
   s.querySelectorAll('[data-desconv]').forEach(x=>x.onclick=async()=>{await SB.from('pao_convites').delete().eq('empresa_id',EMP.id).eq('email',x.dataset.desconv);await carregarEquipe();draw()})};draw()};
ACOES.trocarEmp=async()=>{fecha();if(CANAL)SB.removeChannel(CANAL);CANAL=null;EMP=null;try{localStorage.removeItem('fornada_ultima')}catch(e){}GATE='carregando';render();await listarEmpresas();GATE='empresas';render()};
ACOES.excluirConta=()=>sheet(`<h3>Excluir sua conta do Fornada?</h3><p>Apagamos as fábricas em que você é dono, com tudo o que está nelas, e tiramos você das outras equipes. Não dá para desfazer.</p><div class="btns"><button class="btn danger" style="flex:1" data-a="excluirOk">Excluir tudo</button><button class="btn ghost" data-x>Cancelar</button></div>`);
ACOES.excluirOk=async()=>{const {error}=await SB.rpc('pao_apagar_minha_conta');if(error)return toast('Não consegui excluir agora. Escreva para contato@wprepresenta-apps.com.br');try{Object.keys(localStorage).filter(k=>k.startsWith('fornada')).forEach(k=>localStorage.removeItem(k))}catch(e){}toast('Conta do Fornada excluída');sair()};

/* ===== Perfil: Vendedor (funciona sem internet) ===== */
VIEWS.vpedido=()=>{const fila=S.pedidos.filter(p=>p.origem==='vendedor'&&!LAST['pedido|'+p.id]&&MODO==='nuvem');
  M().innerHTML=`${!navigator.onLine||OFF?`<div class="alert">${ic('nuvem')}<div><b>Sem internet.</b> Pode tirar pedido normalmente: ele fica guardado no celular e vai para a fábrica quando o sinal voltar.</div></div>`:''}
  ${fila.length?`<div class="alert info">${ic('relogio')}<div>${fila.length} pedido(s) guardado(s) esperando sinal para enviar.</div></div>`:''}
  <button class="btn full" style="padding:16px;font-size:16px" data-a="vNovo">${ic('plus',20)} Tirar pedido de um cliente</button>
  <div class="card" style="margin-top:14px"><h3>${ic('relogio')} Últimos pedidos que você tirou</h3>${by(S.pedidos.filter(p=>p.origem==='vendedor'),p=>p.criado||'').reverse().slice(0,8).map(p=>`<div class="row"><div class="grow"><div class="t">${esc(cliOf(p.cli).nome)}</div><div class="s">Entrega ${fd(p.data)} · ${R$(totPed(p))}</div></div>${MODO==='nuvem'&&!LAST['pedido|'+p.id]?'<span class="tag warn">Guardado</span>':tagSt(p.st)}</div>`).join('')||'<div class="small muted">Nenhum ainda.</div>'}</div>`};
ACOES.vNovo=()=>formPedido({origem:'vendedor'});
VIEWS.vclientes=()=>{const q=BUSCA.toLowerCase();const l=by(ativos(S.clientes).filter(c=>!q||(c.nome+' '+c.cidade).toLowerCase().includes(q)),c=>c.nome);
  M().innerHTML=`<input id="busca" placeholder="Buscar cliente" value="${esc(BUSCA)}"><div class="card" style="margin-top:12px">${l.map(c=>{const u=ultimoPedido(c.id);const sa=saldoAberto(c.id);return `<div class="row"><div class="av">${ini(c.nome)}</div><div class="grow"><div class="t">${esc(c.nome)}</div><div class="s">${esc(c.cidade||'')} · último ${u?fd(u.data):'—'} · próxima entrega ${fd(proxEntrega(c).data)}${sa?' · em aberto '+R$(sa):''}</div></div><button class="btn sm" data-vped="${c.id}">Pedido</button>${c.tel?`<a class="btn ghost sm" href="https://wa.me/55${String(c.tel).replace(/\D/g,'')}" target="_blank" rel="noopener" aria-label="WhatsApp" style="color:#128C4B">${ic('whats',17)}</a>`:''}</div>`}).join('')||empty('users','Nenhum cliente.')}</div>`;
  const b=$('busca');b.oninput=()=>{BUSCA=b.value;const p=b.selectionStart;render();const n=$('busca');n.focus();n.setSelectionRange(p,p)};M().querySelectorAll('[data-vped]').forEach(x=>x.onclick=()=>formPedido({origem:'vendedor',cli:x.dataset.vped}))};
VIEWS.vfila=()=>{const l=by(S.pedidos.filter(p=>p.origem==='vendedor'),p=>p.criado||'').reverse().slice(0,60);
  M().innerHTML=`<div class="card">${l.map(p=>`<div class="row"><div class="grow"><div class="t">${esc(cliOf(p.cli).nome)}</div><div class="s">Entrega ${fd(p.data)} · ${N(pctPed(p))} pct · ${R$(totPed(p))}</div></div>${MODO==='nuvem'&&!LAST['pedido|'+p.id]?'<span class="tag warn">Guardado no celular</span>':tagSt(p.st)}</div>`).join('')||empty('lista','Nenhum pedido.')}</div>`};

/* ===== Perfil: Entregador ===== */
const nomeEu=()=>(USER&&USER.user_metadata&&USER.user_metadata.full_name)||(MODO==='local'?'Motorista Exemplo':'');
function minhaViagem(){return S.viagens.find(v=>v.data===hoje()&&!v.kmVolta&&(MODO==='local'||v.por===(USER&&USER.id)||v.mot===nomeEu()))||S.viagens.find(v=>v.data===hoje()&&!v.kmVolta)}
VIEWS.mrota=()=>{const v=minhaViagem();const g=rotaDoDia(hoje());const meus=v?g.filter(x=>(v.regs||[]).includes(x.r.id)):g;const peds=meus.flatMap(x=>x.peds);const fal=peds.filter(p=>p.st!=='entregue');
  M().innerHTML=`${!v?`<div class="alert">${ic('logistica')}<div>Antes de sair, registre o km do painel em <b>Km e viagem</b>. Assim a fábrica compara o rodado com o previsto.</div></div>`:''}
  <div class="grid g2">${kpi('Faltam',fal.length,'de '+peds.length+' entregas hoje','rota')}${kpi('A cobrar na rota',R$(sum([...new Set(peds.map(p=>p.cli))],c=>saldoAberto(c))),'saldo em aberto desses clientes','financeiro')}</div>
  ${peds.length?`<a class="btn full" style="margin-top:12px" href="${rotaUrl(fal.map(p=>cliOf(p.cli)))}" target="_blank" rel="noopener">${ic('mapa',18)} Abrir a rota no mapa</a>`:''}
  ${meus.map(({r,peds})=>`<div class="card" style="margin-top:12px"><h3>${ic('pin')} ${esc(r.nome)}</h3>${peds.map((p,i)=>{const c=cliOf(p.cli);return `<div class="row" style="${p.st==='entregue'?'opacity:.55':''}"><div class="av">${p.st==='entregue'?'✓':i+1}</div><div class="grow"><div class="t">${esc(c.nome)}</div><div class="s">${esc([c.end,c.bairro,c.cidade].filter(Boolean).join(', '))}</div><div class="s">${p.itens.map(([pid,q])=>N(q)+'x '+esc(prodOf(pid).nome)).join(' · ')}</div></div>
   ${p.st!=='entregue'?`<div style="display:flex;flex-direction:column;gap:6px"><button class="btn sm" data-ent="${p.id}">Entregar</button><a class="btn ghost sm" href="${mapsUrl(c)}" target="_blank" rel="noopener">${ic('pin',14)} Mapa</a></div>`:'<span class="tag ok">Entregue</span>'}</div>`}).join('')}</div>`).join('')||empty('rota','Nenhuma entrega para hoje.')}`;
  M().querySelectorAll('[data-ent]').forEach(b=>b.onclick=()=>confirmarEntrega(b.dataset.ent))};
function confirmarEntrega(id){const p=S.pedidos.find(x=>x.id===id);const c=cliOf(p.cli);let foto='';let devol=[];const sa=saldoAberto(c.id);
  const s=sheet(`<h3>Entregar em ${esc(c.nome)}</h3><p class="small muted">${p.itens.map(([pid,q])=>N(q)+'x '+esc(prodOf(pid).nome)).join(' · ')} · ${R$(totPed(p))}</p>
   ${sa?`<div class="alert">${ic('financeiro')}<div>Este cliente tem <b>${R$(sa)}</b> em aberto de entregas anteriores.</div></div>`:''}
   ${campoFoto('enf','','Foto da entrega (produto no freezer do cliente)')}
   <label>Nome de quem recebeu</label><input id="erec"><label>Assinatura</label><canvas class="sig" id="esig"></canvas><button class="btn ghost sm" style="margin-top:6px" id="elimpa">Limpar assinatura</button>
   <details style="margin-top:12px"><summary class="b" style="cursor:pointer">Teve devolução ou troca?</summary><div id="edev"></div><button class="btn soft sm" style="margin-top:8px" id="eadd">${ic('plus',14)} Adicionar devolução</button></details>
   <label>Observação</label><input id="eobs">
   <div class="btns"><button class="btn" id="eok" style="flex:1">${ic('check',18)} Confirmar entrega</button><button class="btn ghost" data-x>Cancelar</button></div>`);
  ligaFoto('enf',d=>foto=d);const a=assinatura(s.querySelector('#esig'));s.querySelector('#elimpa').onclick=()=>a.limpa();
  const dd=()=>{s.querySelector('#edev').innerHTML=devol.map((d,i)=>`<div style="display:flex;gap:6px;margin-top:8px"><select data-dp="${i}" style="flex:2">${opts(p.itens.map(([pid])=>[pid,prodOf(pid).nome]),d[0])}</select><input data-dq="${i}" inputmode="numeric" value="${d[1]}" style="flex:1" aria-label="Pacotes"><select data-dm="${i}" style="flex:2">${opts([['Avariado','Avariado'],['Vencido','Vencido'],['Troca','Troca'],['Recusado','Recusado']],d[2])}</select></div>`).join('');
   s.querySelectorAll('[data-dp]').forEach(x=>x.onchange=()=>devol[x.dataset.dp][0]=x.value);s.querySelectorAll('[data-dq]').forEach(x=>x.oninput=()=>devol[x.dataset.dq][1]=num(x.value));s.querySelectorAll('[data-dm]').forEach(x=>x.onchange=()=>devol[x.dataset.dm][2]=x.value)};
  s.querySelector('#eadd').onclick=()=>{devol.push([p.itens[0][0],1,'Avariado']);dd()};
  s.querySelector('#eok').onclick=()=>{const rec=s.querySelector('#erec').value.trim();if(!rec)return toast('Escreva o nome de quem recebeu');if(a.vazio())return toast('Peça a assinatura de quem recebeu');
   p.st='entregue';p.entrega={t:new Date().toISOString(),receb:rec,ass:a.dado(),foto,obs:s.querySelector('#eobs').value.trim(),mot:nomeEu(),devol:devol.filter(d=>d[1]>0)};save();fecha();render();toast(navigator.onLine?'Entrega confirmada':'Entrega guardada: vai quando o sinal voltar')}}
VIEWS.mviagem=()=>{const v=minhaViagem();const hojeV=S.viagens.filter(x=>x.data===hoje());
  M().innerHTML=(v?`<div class="card"><h3>${ic('logistica')} Viagem de hoje · ${esc(veicOf(v.veic).nome)}</h3><p class="small muted">Saiu com <b>${N(v.kmSai)} km</b> · previsto ${N(v.prev)} km · ${esc((v.regs||[]).map(id=>(regOf(id)||{}).nome).join(', '))}</p>
   <label for="kv">Km do painel na volta</label><input id="kv" inputmode="numeric" placeholder="Ex.: ${N(num(v.kmSai)+num(v.prev))}"><button class="btn full" style="margin-top:12px" id="kvok">${ic('check',18)} Fechar a viagem</button></div>`
  :`<div class="card"><h3>${ic('logistica')} Sair para a rota</h3><form id="fsai"><label>Caminhão</label><select name="veic" required>${opts(S.veiculos.map(x=>[x.id,x.nome]),(S.veiculos.find(x=>x.mot===nomeEu())||S.veiculos[0]||{}).id)}</select>
   <label>Regiões de hoje</label><div class="days">${S.regioes.filter(r=>(r.dias||[]).includes(new Date().getDay())).map(r=>`<label><input type="checkbox" name="r_${r.id}" checked> ${esc(r.nome)}</label>`).join('')||'<span class="small muted">Nenhuma região tem entrega hoje.</span>'}</div>
   <label>Km do painel na saída</label><input name="km" inputmode="numeric" required><button class="btn full" style="margin-top:12px" type="submit">${ic('play',18)} Registrar saída</button></form></div>`)+`
  ${hojeV.filter(x=>x.kmVolta).map(x=>`<div class="card" style="margin-top:12px"><b>${esc(veicOf(x.veic).nome)}</b><div class="small">Rodou ${N(num(x.kmVolta)-num(x.kmSai))} km · previsto ${N(x.prev)} km</div></div>`).join('')}`;
  const f=$('fsai');if(f)f.onsubmit=e=>{e.preventDefault();const regs=S.regioes.filter(r=>f.elements['r_'+r.id]&&f.elements['r_'+r.id].checked).map(r=>r.id);const vv={id:uid(),data:hoje(),veic:fval(f,'veic'),mot:nomeEu(),por:USER&&USER.id,regs,kmSai:num(fval(f,'km'))};
   const ult=by(S.viagens.filter(x=>x.veic===vv.veic&&x.kmVolta),x=>num(x.kmVolta)).pop();if(ult&&vv.kmSai<num(ult.kmVolta))return toast('O km está menor que a última volta deste caminhão ('+N(ult.kmVolta)+')');
   vv.prev=kmPrevisto(pedidosDoDia(hoje()).filter(p=>regs.includes(cliOf(p.cli).reg)));S.viagens.push(vv);save();render();toast('Saída registrada. Boa rota!')};
  const k=$('kvok');if(k)k.onclick=()=>{const km=num($('kv').value);if(km<=num(v.kmSai))return toast('O km da volta precisa ser maior que o da saída');v.kmVolta=km;save();render();const rod=km-num(v.kmSai);toast(`Rodou ${N(rod)} km`+(num(v.prev)&&rod>num(v.prev)*1.2?' (acima do previsto)':''))}};
VIEWS.mabast=()=>{M().innerHTML=`<div class="card"><h3>${ic('bomba')} Registrar abastecimento</h3><p class="small muted">Encha o tanque, tire foto do cupom e anote o km do painel.</p><button class="btn full" data-a="novoAbast">${ic('bomba',18)} Novo abastecimento</button></div>
  <div class="card" style="margin-top:12px"><h3>${ic('lista')} Últimos</h3>${by(S.abast,a=>a.data+a.km).reverse().slice(0,8).map(a=>`<div class="row"><div class="grow"><div class="t">${esc(veicOf(a.veic).nome)}</div><div class="s">${fd(a.data)} · ${N(a.litros,1)} l · ${N(a.km)} km</div></div><b>${R$(a.valor)}</b></div>`).join('')||'<div class="small muted">Nenhum.</div>'}</div>`};

/* ===== Perfil: Portal do cliente ===== */
VIEWS.cpedir=()=>{const cid=cliAtual();const c=cliOf(cid);if(!cid||!S.clientes.find(x=>x.id===cid)){M().innerHTML=empty('user','Seu acesso ainda não foi ligado a um cliente. Fale com a fábrica.');return}
  const pe=proxEntrega(c);const u=ultimoPedido(cid);const aberto=S.pedidos.find(p=>p.cli===cid&&p.st==='novo');
  M().innerHTML=`<div class="card" style="background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 65%,#000));color:#fff;border:0"><div class="small" style="opacity:.95">Próxima entrega</div><div class="ttl" style="font-size:26px;font-weight:800;margin:2px 0">${fdl(pe.data)}</div><div class="small" style="opacity:.95">${pe.corte?'Faça o pedido até '+corteTxt(pe.corte):''}${c.minimo||S.cfg.minimo?' · pedido mínimo '+R$(c.minimo||S.cfg.minimo):''}</div></div>
  ${aberto?`<div class="alert info" style="margin-top:12px">${ic('relogio')}<div>Você já tem um pedido para ${fd(aberto.data)} esperando a fábrica aceitar. Ainda dá para mudar.</div></div>`:''}
  <div class="grid g2" style="margin-top:12px">${u?`<button class="btn soft full" style="padding:16px" data-a="cRepetir">${ic('repetir',20)} Repetir o último pedido</button>`:''}<button class="btn full" style="padding:16px" data-a="cNovo">${ic('plus',20)} Montar um pedido</button></div>
  ${aberto?`<button class="btn ghost full" style="margin-top:10px" data-cped="${aberto.id}">${ic('edit',18)} Mudar o pedido de ${fd(aberto.data)}</button>`:''}
  ${u?`<div class="card" style="margin-top:12px"><h3>${ic('lista')} Seu último pedido (${fd(u.data)})</h3>${u.itens.map(([pid,q])=>`<div class="row"><div class="grow">${esc(prodOf(pid).nome)}</div><b>${N(q)} pct</b></div>`).join('')}</div>`:''}`;
  const b=M().querySelector('[data-cped]');if(b)b.onclick=()=>formPedido({ped:aberto,origem:'portal',cli:cid})};
ACOES.cNovo=()=>formPedido({origem:'portal',cli:cliAtual()});ACOES.cRepetir=()=>formPedido({origem:'portal',cli:cliAtual(),repetir:1});
VIEWS.cpedidos=()=>{const cid=cliAtual();const l=by(S.pedidos.filter(p=>p.cli===cid),p=>p.data).reverse().slice(0,40);const sa=saldoAberto(cid);
  M().innerHTML=`${sa?`<div class="alert">${ic('financeiro')}<div>Em aberto: <b>${R$(sa)}</b> de entregas já feitas.</div></div>`:''}<div class="card">${l.map(p=>`<div class="row"><div class="grow"><div class="t">Entrega ${fd(p.data)}</div><div class="s">${N(pctPed(p))} pacotes · ${R$(totPed(p))}${p.st==='entregue'?' · vence '+fd(vencPed(p))+(p.pago?' · pago':''):''}</div></div>${tagSt(p.st)}${p.st==='novo'?`<button class="btn ghost sm" data-ccanc="${p.id}">Cancelar</button>`:''}</div>`).join('')||empty('lista','Nenhum pedido ainda.')}</div>`;
  M().querySelectorAll('[data-ccanc]').forEach(b=>b.onclick=()=>confirma('Cancelar este pedido?',()=>{S.pedidos.find(x=>x.id===b.dataset.ccanc).st='cancelado';save();render();toast('Pedido cancelado')},'Cancelar pedido',1))};
VIEWS.cpreparo=()=>{const cid=cliAtual();const meus=new Set(S.pedidos.filter(p=>p.cli===cid).flatMap(p=>p.itens.map(i=>i[0])));const ps=ativos(S.produtos).filter(p=>(p.preparo||[]).length).sort((a,b)=>meus.has(b.id)-meus.has(a.id));
  M().innerHTML=`<div class="card"><h3>${ic('relogio')} Guia de preparo com cronômetro</h3>${ps.map(p=>`<div class="row"><div class="grow"><div class="t">${esc(p.nome)}</div><div class="s">${(p.preparo||[]).map(e=>esc(e.nome)).join(' › ')}</div></div><button class="btn sm" data-guia="${p.id}">${ic('play',14)} Abrir</button></div>`).join('')||'<div class="small muted">A fábrica ainda não cadastrou os guias.</div>'}</div>
  <h3 style="margin:18px 0 10px">${ic('cozinha')} Receitas de finalização</h3><div class="feat">${S.receitas.map(cardReceita).join('')||'<div class="small muted">Nenhuma receita ainda.</div>'}</div>`;
  M().querySelectorAll('[data-guia]').forEach(b=>b.onclick=()=>guiaPreparo(b.dataset.guia));M().querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>verReceita(b.dataset.rec))};
VIEWS.cequip=()=>{const cid=cliAtual();const eqs=S.equips.filter(e=>e.cli===cid);const chs=by(S.chamados.filter(c=>c.cli===cid),c=>c.aberto).reverse();
  M().innerHTML=`<div class="card"><h3>${ic('comodato')} Equipamentos da fábrica na sua padaria</h3>${eqs.map(e=>`<div class="row"><div class="av">${ic('comodato',18)}</div><div class="grow"><div class="t">${esc(e.tipo)}</div><div class="s">${esc([e.marca,e.serie].filter(Boolean).join(' · '))}${e.minimo?' · mínimo combinado '+R$(e.minimo)+'/mês':''}</div></div><button class="btn sm" data-cch="${e.id}">${ic('ferramenta',14)} Chamado</button></div>`).join('')||'<div class="small muted">Nenhum equipamento cedido.</div>'}
   ${eqs.some(e=>e.minimo)?`<p class="small" style="margin-top:10px">Compras deste mês: <b>${R$(compraMes(cid))}</b></p>`:''}</div>
  <div class="card" style="margin-top:12px"><h3>${ic('lista')} Seus chamados</h3>${chs.map(c=>`<div class="row"><div class="grow"><div class="t">${esc(eqOf(c.eq).tipo)}: ${esc(c.prob)}</div><div class="s">${fdt(c.aberto)}${c.solucao?' · '+esc(c.solucao):''}</div></div><span class="tag ${c.st==='resolvido'?'ok':'warn'}">${c.st==='resolvido'?'Resolvido':c.st==='atendimento'?'Em atendimento':'Aberto'}</span></div>`).join('')||'<div class="small muted">Nenhum chamado.</div>'}</div>`;
  M().querySelectorAll('[data-cch]').forEach(b=>b.onclick=()=>abrirChamado(b.dataset.cch))};

/* ===== início ===== */
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
render();iniciarNuvem();

ACOES.olho=()=>{OCULTO=!OCULTO;render();toast(OCULTO?'Valores escondidos':'Valores à mostra')};
