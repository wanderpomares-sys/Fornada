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
