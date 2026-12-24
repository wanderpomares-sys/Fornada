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
  let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}/* exemplo antigo, de antes das câmaras frias: troca pelo exemplo novo (com 6 câmaras) */if(s&&s.exemplo&&!(s.temps||[]).some(x=>x.cam))s=null;S=s?Object.assign(vazio(),s):demo();if(!s)salvarLocal();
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
