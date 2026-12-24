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
