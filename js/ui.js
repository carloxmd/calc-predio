{
const $=i=>document.getElementById(i);
const fx=(x,d=2)=>x==null||!isFinite(x)?'—':x.toLocaleString('es-PE',{minimumFractionDigits:d,maximumFractionDigits:d});
const f0=x=>fx(x,0),f1=x=>fx(x,1),f2=x=>fx(x,2);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ST={ok:'Cumple',lim:'Al límite',exc:'Excede',nc:'No cumple',sub:'Subutiliza',sn:'Sin norma'};
const DEF={limite:95,sub:50,m2bajo:20,m2alto:60,entrepiso:3,circ:15,bandMin:78,bandMax:88,o1:2,o2:3,o3:5,azoPct:50,desnivel:1.5,libreCom:20,hCom:4,pisosCom:1,circCom:10,e1:1,e2:2,e3:2,visitas:10,mEst:100,m2Plaza:30,sotPct:100};
const EJ={zona:'RDM',ordenanza:'Ord. 912 / DA 004',area:600,frente:15,libre:35,pisos:5,entrepiso:3,retiro:5,a1:45,a2:70,a3:100,circ:15,m1:15,m2:35,m3:50};
let base={1:2,2:3,3:5};
const R=(v,t,c='')=>`<div class="${c}" style="display:contents"><b>${v}</b><span>${t}</span></div>`;
const HR='<div class="hr"></div>';
const num=i=>{const v=$(i).value;return v===''||isNaN(+v)?null:+v};

function occSync(){
  const a=$('a020').checked;
  for(const k of [1,2,3]){const e=$('o'+k);if(a){if(!e.disabled)base[k]=+e.value||base[k];e.value=Motor.OCUP.a020[k];e.disabled=true}else{e.disabled=false;e.value=base[k]}}
}
function render(){
  const g=i=>$(i).value,chk=i=>$(i).checked;
  const uso=g('uso');
  const occ={},a020=chk('a020');
  for(const k of [1,2,3])occ[k]=num('o'+k)||Motor.OCUP.base[k];
  if(!a020){occ[4]=occ[5]=occ[3]}
  // visibilidad por uso
  $('secCom').hidden=uso==='res';$('wPc').hidden=uso!=='mix';
  $('secCab').hidden=$('dCB').hidden=uso==='com';
  document.querySelectorAll('.resOnly').forEach(e=>e.hidden=uso==='com');
  $('tEstR').hidden=$('wVis').hidden=uso==='com';$('wUC').hidden=$('wMEst').hidden=uso==='res';
  const pc=(i,def)=>{const v=num(i);return v==null?def:v};
  const d={modo:'validar',uso,area:g('area'),frente:g('frente'),fondo:g('fondo'),dmax:g('dmax'),ce:g('ce'),libre:g('libre'),altModo:chk('useF')?'formula':'pisos',factor:g('factor'),pisos:g('pisos'),anchoVia:g('anchoVia'),retiroAlt:g('retiroAlt'),retiro:g('retiro'),loteMin:g('loteMin'),frenteMin:g('frenteMin'),bonoPisos:chk('useB')?g('bonoPisos'):'',bonoCE:chk('useB')?g('bonoCE'):'',a020,occ:a020?{}:occ,entrepiso:Math.max(2.55,num('entrepiso')||3),hRes:g('hRes'),hCom:g('hCom'),libreCom:pc('libreCom',0),pisosCom:g('pisosCom'),useAzo:chk('useAzo'),azoPct:g('azoPct'),useDesn:chk('useDesn'),desnivel:g('desnivel'),pPisos:g('pPisos'),pHuella:g('pHuella'),pAtt:g('pAtt'),colectDorm:g('colectDorm'),pEst:g('pEst'),viv:{}};
  for(const k of [1,2,3,4,5])d.viv[k]=g('v'+k);
  d.limite=pc('limite',95)/100;d.sub=pc('sub',50)/100;d.m2bajo=pc('m2bajo',20);d.m2alto=pc('m2alto',60);
  let r=Motor.calcular(d);
  if(r.error){$('rA').innerHTML=R('—',esc(r.error),'hl');for(const x of ['rB','rD','rCom','rEst','rE','rVen','barVen','barUso'])$(x).innerHTML='';LAST=null;return}
  let n=r.norma;const AL=n.AL;
  const lib=num('libre');
  // A
  let a=R(f2(AL),'m² de terreno');
  if(n.fondo)a+=R(f2(n.fondo),'ml de fondo'+(num('fondo')==null?' (área ÷ frente)':''));
  for(const [k,t] of [['area','lote mínimo'],['frente','frente mínimo']]){const e=r.lote[k];if(e.e!=='sn')a+=R(`<span class="st ${e.e}">${ST[e.e]}</span>`,t)}
  if(n.Dmax!=null&&uso!=='com')a+=HR+R(n.habMax,'habitantes máximos por densidad','k');
  $('rA').innerHTML=a;
  // B
  let b='';
  if(uso!=='com'){
    if(lib!=null)b+=R(f2(AL*lib/100),'m² de área libre');
    b+=R(f2(n.huella),'m² de huella residencial'+(n.limHuella==='retiro'?' (limita el retiro)':''));
  }
  if(uso!=='res')b+=R(f2(n.huellaC),'m² de huella comercial'+(n.limHuellaC==='retiro'?' <span class="st lim">(el retiro supera el área libre comercial)</span>':''));
  if(n.azotea)b+=R(f2(n.azotea),`m² de azotea (${f0(n.azoPct*100)} % de la huella)`);
  if(n.attEnv!=null)b+=R(f2(n.attEnv),'m² edificables por envolvente'+(uso==='mix'?` (${f2(n.envC)} com. + ${f2(n.envR)} res.)`:''));
  if(n.attCE!=null)b+=R(f2(n.attCE),'m² edificables por coeficiente');
  b+=R(f2(n.attMax),'m² edificables máximos','k');
  if(n.limita)b+=R('',n.limita==='ce'?'Limita el coeficiente de edificación':'Limita la envolvente (área libre × altura)');
  b+=HR;
  if(n.Hmax!=null)b+=R(f2(n.Hmax),`ml de altura máxima teórica${n.desn?` (incluye desnivel de ${f2(n.desn)} ml)`:''}`,'k');
  if(n.pisosNorma!=null)b+=R(n.Pc+n.Pr,`pisos que caben${uso==='mix'?`: ${n.Pc} comercial(es) + ${n.Pr} residencial(es)`:''}${n.Pc+n.Pr<n.pisosNorma?` (norma: ${n.pisosNorma})`:''}`);
  if(n.alturaM!=null)b+=R('',n.altLimita==='formula'?`Rige la fórmula ${n.factor} × (a + r) = ${f2(n.alturaM)} ml`:`La fórmula ${n.factor} × (a + r) permite ${f2(n.alturaM)} ml (${n.pisosFormula} pisos); rige la altura en pisos`);
  if(chk('useB')&&(num('bonoPisos')||num('bonoCE')))b+=R('',`Incluye bonificación${g('bonoTxt')?': '+esc(g('bonoTxt')):''}`);
  if(n.retiroM2)b+=R(f2(n.retiroM2),`m² de retiro (${f1(n.retiroM2/AL*100)} % del terreno)`);
  b+=R(f2(n.CE),n.ceImplicito?'CE resultante (implícito)':'CE normativo','k hl');
  if(n.m2habNorm!=null)b+=R(f1(n.m2habNorm),'m² residenciales por habitante máximo · '+(n.coherencia==='bajo'?'<span class="st exc">densidad no alcanzable con viviendas razonables</span>':n.coherencia==='alto'?'<span class="st lim">la densidad limita antes que la edificabilidad</span>':'<span class="st ok">CE y densidad coherentes</span>'));
  $('rB').innerHTML=b;
  // Comercial
  const circC=pc('circCom',0)/100,comC=n.attC*(1-circC);
  if(uso!=='res'){
    let h=R(f2(n.attC),'m² comerciales edificables','k');
    h+=R(f2(n.attC*circC),`m² de circulación y servicios (${f1(circC*100)} %)`);
    h+=R(f2(comC),'m² comerciales comercializables','k hl');
    h+=R(n.Pc,`pisos comerciales de ${f2(n.hc)} ml`);
    h+=R(f2(n.attC/AL),'CE comercial');
    if(uso==='mix'&&n.attMax)h+=R(f1(n.attC/n.attMax*100)+' %','del edificable destinado a comercio');
    $('rCom').innerHTML=h;
  }
  // Cabida
  const areas={1:num('a1'),2:num('a2'),3:num('a3')},circ=pc('circ',0)/100;
  const att=n.attR||0;
  const mix={1:(num('m1')||0)/100,2:(num('m2')||0)/100,3:(num('m3')||0)/100};
  const man={};let hasMan=false;for(const k of [1,2,3]){const v=num('n'+k);man[k]=v;if(v!=null)hasMan=true}
  const metodo=g('metodo');
  const c=Motor.cabida({att,circ,mix,areas,occ:{1:occ[1],2:occ[2],3:occ[3]},AL,habMax:n.habMax,habMaxExact:n.habMaxExact,metodo,manual:hasMan?man:null});
  for(const t of c.tipos){$('n'+t.dorm).placeholder=t.auto;$('d'+t.dorm).textContent=f2(Math.floor(t.dec*100)/100);$('h'+t.dorm).textContent=f0(t.hab);$('q'+t.dorm).textContent=f2(t.m2)}
  if(uso!=='com'){
    const mixOk=Math.abs(c.mixSum-1)<1e-6;
    let dd=R(f2(c.com),'m² residenciales comercializables','k hl')+R(f2(c.circM),`m² circulación y áreas comunes (${f1(circ*100)} %)`)+R('',(metodo==='dens'?'Cabida por densidad máxima · ':'Cabida por área · ')+(a020?'ocupación A.020, art. 7':'ocupación tabla base'))+HR;
    if(metodo==='dens'&&n.habMax==null)dd+=R('','<span class="st exc">Ingresa la densidad neta máxima para usar este método</span>');
    dd+=R(`<span class="${mixOk?'ok-bg':'bad-bg'}">${f0(c.mixSum*100)} %</span>`,'<span class="vf">verificador del mix</span>');
    dd+=R(c.dptos,'dptos','k hl')+R(c.hab,'hab en total','k hl');
    dd+=R(f2(c.aprov),'m² comercializables aprovechados');
    dd+=R(`<span class="${c.cabe?'ok-bg':'bad-bg'}">${c.cabe?'Correcto':'Excede'}</span>`,'<span class="vf">verificador de área</span>');
    dd+=R(f2(c.sinCom),'m² sin comercializar');
    dd+=R(f2(c.total),'m² residenciales edificados','k');
    const de=n.Dmax!=null?Motor.estadoMax(c.dens,n.Dmax,{limite:d.limite,sub:d.sub}):null;
    dd+=R(f2(c.dens),'hab/ha, densidad neta alcanzada'+(de?` · <span class="st ${de.e}">${ST[de.e]}</span> (máx. ${f0(n.Dmax)})`:''),'k hl');
    const totalEd=c.total+(uso==='mix'?n.attC:0);
    dd+=R(f2(totalEd/AL),'CE utilizado'+(uso==='mix'?' (comercio + vivienda)':''));
    if(c.hab)dd+=R(f1(c.total/c.hab),'m² residenciales por habitante'+(c.total/c.hab<d.m2bajo?' · <span class="st lim">alerta de habitabilidad</span>':''));
    if(c.excedeHab)dd+=R('',`<span class="st exc">Excede la densidad: reducir ${c.hab-n.habMax} habitante(s)</span>`);
    // altura aprovechada
    if(n.huella>0&&c.total>0&&n.Hmax!=null){
      const pDec=(c.total-n.azotea)/n.huella,pAlc=Math.ceil(pDec-1e-9);
      const hC=n.Pc*n.hc+pAlc*n.hr+n.desn,sobra=n.Hmax-hC;
      dd+=HR+R(pAlc,`pisos residenciales alcanzados (${f2(pDec)} sin redondeo)`);
      dd+=R(f2(hC),'ml de altura construida');
      dd+=R(f2(sobra),'ml de altura sin construir');
      dd+=R(`<span class="${sobra>=-1e-9?'ok-bg':'bad-bg'}">${sobra>=-1e-9?'Correcto':'Excede'}</span>`,'<span class="vf">verificador de altura máxima</span>');
    }
    $('rD').innerHTML=dd;
  }
  // Estacionamientos
  const nDp=uso==='com'?{}:{1:c.tipos[0].n,2:c.tipos[1].n,3:c.tipos[2].n};
  const es=Motor.estacionamientos({n:nDp,ratio:{1:pc('e1',0),2:pc('e2',0),3:pc('e3',0)},visitas:pc('visitas',0)/100,m2Com:uso==='res'?0:comC,m2PorEst:pc('mEst',0),m2Plaza:pc('m2Plaza',30),areaSot:AL*pc('sotPct',100)/100});
  let eh='';
  if(uso!=='com'){eh+=R(es.res,`residentes (${f2(es.resDec)} sin redondeo)`);eh+=R(es.vis,`visitas (${f2(es.visDec)} sin redondeo)`)}
  if(uso!=='res')eh+=R(es.com,`comerciales (${f2(es.comDec)} sin redondeo)`);
  eh+=R(es.total,'estacionamientos requeridos en total','k hl');
  eh+=HR+R(f2(es.m2Sot),'m² de sótano estimados');
  if(es.sot!=null)eh+=R(es.sot,`sótanos estimados (${f2(es.sotDec)} sin redondeo)`,'k');
  $('rEst').innerHTML=eh;
  // Área vendible y eficiencia
  const ef=Motor.eficiencia({vRes:uso==='com'?0:c.aprov,sRes:uso==='com'?0:c.total,vCom:uso==='res'?0:comC,sCom:uso==='res'?0:n.attC,m2Sot:es.m2Sot,AL,min:pc('bandMin',78)/100,max:pc('bandMax',88)/100});
  const band={min:pc('bandMin',78),max:pc('bandMax',88)};
  const pr=x=>x==null?'—':f1(x*100)+' %';
  const EF={baja:['lim','Baja: hay mucha área común'],ok:['ok','Esperable'],opt:['lim','Optimista: revisa la circulación']};
  const main=uso==='com'?ef.com:ef.res;
  // 1) áreas
  let va=R(f2(ef.V),'m² vendibles','k')+R(f2(ef.S-ef.V),'m² de circulación y áreas comunes')+R(f2(ef.S),'m² techados sin sótanos (vendibles + comunes)');
  va+=R(f2(es.m2Sot),`m² de sótanos (${es.total} estacionamientos × ${f1(pc('m2Plaza',30)).replace(/[.,]0$/,'')} m²)`)+R(f2(ef.St),'m² construidos con sótanos (techados + sótanos)')+HR;
  // 2) ratios e indicadores
  va+=R(pr(main),(uso==='com'?'ratio vendible / techada del comercio':'ratio vendible / techada'+(uso==='mix'?' de la vivienda':''))+(ef.estado?` · <span class="st ${EF[ef.estado][0]}">${EF[ef.estado][1]}</span>`:''),'k');
  if(uso==='mix')va+=R(pr(ef.com),'ratio del comercio')+R(pr(ef.total),'ratio del edificio completo');
  va+=R(pr(ef.conSot),'ratio con sótanos');
  va+=R(f2(ef.inv),'m² construidos (con sótanos) por m² vendible')+R(f2(ef.intensidad),'m² vendibles por m² de terreno');
  const sinUso=uso==='com'?0:c.sinCom;
  if(sinUso>0.005){
    const menor=Math.min(...c.tipos.filter(t=>t.mix>0&&t.area>0).map(t=>t.area));
    va+=HR+R(f2(sinUso),'m² que la norma permite techar y la cabida no usa'+(sinUso<menor?' (no alcanzan para otro dpto)':''));
  }
  $('rVen').innerHTML=va;
  const parts=[];
  if(uso!=='com')for(const t of c.tipos)parts.push([t.dorm+'D',t.m2,['#9db8dc','#4f7dba','#2a5c9e'][t.dorm-1],t.dorm===1?'#1f1f1f':'#fff']);
  if(uso!=='res')parts.push(['Comercio',comC,'#c98b3a','#1f1f1f']);
  parts.push(['Común',(uso==='com'?0:c.circM)+(uso==='res'?0:n.attC-comC),'#c9c9c6','#1f1f1f']);
  const barra={parts:parts.filter(p=>p[1]>0.005),band:uso==='res'?band:null};
  $('barVen').innerHTML=ef.S>0?barraVen(barra):'';
  // Edificabilidad alcanzada con los m² techados sin sótanos
  const libre=Math.max(0,n.attMax-ef.S),uUso=n.attMax>0?ef.S/n.attMax:null;
  const barUso={parts:[['Vendibles',ef.V,'#2a5c9e','#fff'],['Comunes',ef.S-ef.V,'#c9c9c6','#1f1f1f'],['Sin usar',libre,'#d8ee82','#1f1f1f']].filter(p=>p[1]>0.005),band:null};
  let nota='';
  if(uso!=='com'&&c.sinCom>0.005){
    const menor=Math.min(...c.tipos.filter(t=>t.mix>0&&t.area>0).map(t=>t.area));
    nota=`Los ${f2(c.sinCom)} m² sin usar ${c.sinCom<menor?'':'podrían dar para otro dpto o '}podrían destinarse a un área común o amenidad, si el diseño permite ubicarlos. Al ser área techada, el ratio vendible / techada${uso==='mix'?' de la vivienda':''} bajaría de ${f1(ef.res*100)} % a ${f1(c.aprov/(c.total+c.sinCom)*100)} %.`;
  }
  $('barUso').innerHTML=ef.S>0&&n.attMax>0?`<p class="vt">Edificabilidad máxima alcanzada: <b>${f1(uUso*100)} %</b> (${f2(ef.S)} de ${f2(n.attMax)} m²)${uUso>1+1e-9?' · <span class="st exc">Excede</span>':''}</p>${barraVen(barUso)}${nota?`<p class="nota">${nota}</p>`:''}`:'';
  // recalcular validación con el requerimiento de estacionamientos
  d.estReq=es.total;r=Motor.calcular(d);n=r.norma;
  // Contraste
  const hasP=r.proy.att!=null||r.proy.hab>0||r.proy.pisos!=null||num('pEst')!=null;
  if(hasP){
    const fm=(x,k)=>k==='ce'?f2(x):(k==='libre'?f1(x):f0(x));
    const row=(t,v)=>{if(v==null)return `<div><span>${t}</span><span class="trk"></span><em>—</em></div>`;return `<div><span>${t}</span><span class="trk"><i class="${v>100.0001?'x':''}" style="width:${Math.min(150,v)/1.5}%"></i><s></s></span><em>${f0(v)} %</em></div>`};
    const filas=r.filas.filter(x=>!(uso==='com'&&(x.k==='hab'||x.k==='dens')));
    $('rE').innerHTML=`<p class="sub" style="margin-top:0">Resultado: <span class="st ${r.excede?'exc':'ok'}">${r.excede?'No cumple':'Cumple'}</span>${r.remanente!=null?` · potencial remanente ${f0(r.remanente)} m²`:''}</p>
<table class="val"><thead><tr><th>Parámetro</th><th class="n">Norma</th><th class="n">Real</th><th>Estado</th></tr></thead><tbody>${filas.map(x=>`<tr><td>${x.t}</td><td class="n">${x.min?'≥ ':''}${fm(x.norm,x.k)}</td><td class="n">${fm(x.res,x.k)}</td><td><span class="st ${x.e}">${ST[x.e]}</span></td></tr>`).join('')}</tbody></table>
<p class="sub">Índice de consolidación edificatoria (línea roja = 100 % de la norma)</p><div class="ice">${row('Área techada',r.ice.area)}${row('Altura',r.ice.altura)}${uso==='com'?'':row('Densidad',r.ice.dens)}</div>`;
  }else $('rE').innerHTML='<p class="sub">Ingresa los datos del proyecto o de la edificación existente para ver el semáforo y el índice de consolidación.</p>';
  LAST={uso,n,c,es,ef,barra,band,uUso,nota,comC,circ,circC,a020,occ,metodo,u:{limite:d.limite,sub:d.sub},inp:{zona:g('zona'),ordenanza:g('ordenanza'),frente:num('frente'),libre:lib,libreCom:d.libreCom,e:[pc('e1',0),pc('e2',0),pc('e3',0)].map(x=>f0(x)),visitas:pc('visitas',0),mEst:pc('mEst',0),m2Plaza:pc('m2Plaza',30),sotPct:pc('sotPct',100),bono:chk('useB')&&(num('bonoPisos')||num('bonoCE'))?[num('bonoPisos')?`+${f0(num('bonoPisos'))} pisos`:'',num('bonoCE')?`+${f1(num('bonoCE'))} % CE`:'',g('bonoTxt')].filter(Boolean).map(esc).join(' · '):''}};
  if(!$('pv').hidden)showPv();
}
// Barra al 100 % del área techada sin sótanos
function barraVen({parts,band}){
  const T=parts.reduce((a,p)=>a+p[1],0);if(!T)return '';
  const marks=band?[band.min,band.max].map(v=>`<s style="left:${v}%"></s>`).join(''):'';
  return `<div class="vbar" role="img" aria-label="Reparto del área techada sin sótanos: ${parts.map(p=>`${p[0]} ${f0(p[1]/T*100)} %`).join(', ')}">${parts.map(p=>`<div style="width:${p[1]/T*100}%;background:${p[2]};color:${p[3]}" title="${p[0]}: ${f2(p[1])} m²">${p[1]/T>=.07?f0(p[1]/T*100)+' %':''}</div>`).join('')}${marks}</div><div class="vleg">${parts.map(p=>`<span><i style="background:${p[2]}"></i>${p[0]} ${f0(p[1])} m²</span>`).join('')}</div>${band?`<p class="sub">Líneas punteadas: banda referencial de ${f0(band.min)} % a ${f0(band.max)} % vendible (criterio propio, no es norma).</p>`:''}`;
}
// Ficha PDF
let LAST=null;
function fitPv(){const W=794,k=Math.min(1,($('pvScroll').clientWidth-24)/W),p=$('pvWrap'),b=$('pvBox');p.style.transform=`scale(${k})`;b.style.width=W*k+'px';b.style.height=p.offsetHeight*k+'px'}
function showPv(){if(!LAST){$('pvWrap').innerHTML='';$('pvMsg').textContent='Completa los datos del predio para generar la ficha.';return}$('pvWrap').innerHTML=Ficha.html(LAST);fitPv()}
$('bPdf').onclick=()=>{$('pv').hidden=false;$('pvMsg').textContent='';showPv();$('bPvX').focus()};
$('bPvX').onclick=()=>{$('pv').hidden=true;$('bPdf').focus()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('pv').hidden)$('bPvX').click()});
addEventListener('resize',()=>{if(!$('pv').hidden)fitPv()});
let dl=null;(async()=>{try{dl=await window.claude?.use?.('downloads')}catch(e){dl=null}})();
$('bDl').onclick=async()=>{
  const msg=$('pvMsg'),btn=$('bDl');
  if(!LAST)return;
  btn.disabled=true;msg.textContent='Generando PDF…';
  try{
    const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:'mm',format:'a4',compress:true});
    const pages=[...$('pvWrap').querySelectorAll('.page')];
    for(let i=0;i<pages.length;i++){
      const cv=await html2canvas(pages[i],{scale:2.5,backgroundColor:'#ffffff',logging:false,onclone:doc=>{const w=doc.getElementById('pvWrap');w.style.transform='none'}});
      if(i)pdf.addPage();
      pdf.addImage(cv.toDataURL('image/jpeg',.92),'JPEG',0,0,210,297);
    }
    const blob=pdf.output('blob');
    const nm='ficha-predio'+(LAST.inp.zona?'-'+LAST.inp.zona.trim().replace(/[^\w-]+/g,'-'):'')+'-'+new Date().toISOString().slice(0,10)+'.pdf';
    if(dl){try{await dl.save({filename:nm,data:blob});msg.textContent='PDF listo.'}catch(e){msg.textContent=e&&e.code==='declined'?'Descarga cancelada.':e&&e.code==='rate_limited'?'Hay una descarga pendiente; intenta de nuevo en unos segundos.':'No se pudo guardar el PDF en esta vista ('+(e&&e.code||'error')+').'}}
    else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nm;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);msg.textContent='PDF generado.'}
  }catch(e){msg.textContent='No se pudo generar el PDF: '+(e&&e.message||e)}
  finally{btn.disabled=false}
};

const TIPS={
uso:'Residencial: solo vivienda. Comercial: todos los pisos comerciales, sin densidad. Mixto: comercio en los pisos inferiores y vivienda encima.',
fondo:'Profundidad del lote. En blanco se calcula como área ÷ frente (supone lote rectangular).',
useAzo:'Suma al edificable un porcentaje de la huella como piso de azotea, si la norma aplicable lo permite.',
azoPct:'Porcentaje de la huella residencial que se techa en la azotea (p. ej. 50 %).',
useDesn:'Agrega a la altura máxima un desnivel por semisótano o piso elevado. Aplica a uso residencial y mixto.',
desnivel:'Altura del desnivel que se suma a la altura máxima teórica (p. ej. 1.50 ml).',
libreCom:'Área libre exigida en los pisos comerciales; suele ser menor que la residencial. Si el retiro frontal ocupa más, manda el retiro.',
hCom:'Altura de piso a piso en los niveles comerciales. Mínimo 3.00 ml.',
pisosCom:'Número de pisos comerciales en la base del edificio mixto. La vivienda ocupa la altura que queda.',
circCom:'Porcentaje del área comercial destinado a circulación y servicios comunes, que no se vende.',
metodo:'Por área: reparte el área comercializable según el mix. Por densidad: reparte los habitantes máximos según el mix y los convierte en dptos.',
d1:'Resultado sin redondear. La app redondea hacia abajo para que los dptos quepan.',
e1:'Estacionamientos exigidos por cada dpto de este tipo. Valores referenciales: 1 para 1D y 2 para 2D y 3D.',
visitas:'Estacionamientos de visita como porcentaje de los de residentes.',
usoCom:'Uso que define el ratio de estacionamientos comerciales. Valores referenciales; elige Personalizado para usar el tuyo.',
mEst:'Área comercial comercializable que genera la exigencia de un estacionamiento.',
m2Plaza:'Área de sótano por estacionamiento, incluida la circulación vehicular. Sirve para estimar el número de sótanos.',
sotPct:'Porcentaje del lote que ocupa cada nivel de sótano.',
pEst:'Estacionamientos del proyecto o de la edificación existente.',
hRes:'Altura de piso a piso que usará el proyecto. En blanco se usa la altura normativa. Si es menor, puede caber más vivienda dentro de la altura máxima.',
zona:'Zonificación asignada al lote en el plano de zonificación vigente (p. ej. RDB, RDM, RDA, CZ). Solo es una etiqueta para la ficha.',
ordenanza:'Ordenanza, plan de desarrollo urbano o certificado de parámetros del que se toman los valores. Solo es una referencia para la ficha.',
area:'Área del lote según título, partida registral o levantamiento. Es la base de todos los cálculos (área neta del lote).',
frente:'Longitud del lindero del lote que da a la vía. Se usa para el área de retiro y para verificar el frente mínimo.',
loteMin:'Área mínima de lote que exige la zonificación. Se compara con el área del terreno.',
frenteMin:'Frente mínimo que exige la zonificación. Se compara con el frente del lote.',
libre:'Porcentaje mínimo del lote que debe quedar sin techar. Huella edificable = terreno × (1 − área libre).',
pisos:'Número máximo de pisos que permite la norma. Multiplicado por la huella da el área edificable por envolvente.',
entrepiso:'Altura de piso a piso en metros; mínimo 2.55 ml. Convierte pisos en metros de altura y la altura por fórmula en número de pisos.',
retiro:'Distancia mínima entre el límite de propiedad frontal y la edificación. Área de retiro = frente × retiro; si es mayor que el área libre exigida, reduce la huella.',
ce:'Coeficiente de edificación: veces el área del lote que se puede techar. Área edificable = terreno × CE. Deja 0 o en blanco si la norma no lo fija.',
dmax:'Densidad neta máxima en habitantes por hectárea de lote. Habitantes máximos = densidad × terreno / 10 000. Deja 0 o en blanco si la norma no la fija.',
useF:'Marca si la altura máxima depende del ancho de la vía, como en varios PDU de Lima. Si también hay altura en pisos, rige la más restrictiva.',
factor:'Coeficiente que multiplica (a + r). Varía según el plan: 1.0, 1.2, 1.5 o 1.7 en los PDU Lima Norte, Lima Este y Lima Balnearios del Sur.',
anchoVia:'Ancho total de la vía frente al lote, de límite de propiedad a límite de propiedad.',
retiroAlt:'Suma de los retiros frontales que la fórmula de altura permite añadir al ancho de vía.',
useB:'Marca si el proyecto accede a una bonificación normativa de altura o de edificabilidad. Solo se aplica con la casilla marcada.',
bonoPisos:'Pisos adicionales que otorga la bonificación (p. ej. vivienda de interés social o edificación sostenible).',
bonoCE:'Incremento porcentual sobre el coeficiente de edificación que otorga la bonificación.',
bonoTxt:'Norma o condición que sustenta la bonificación. Aparece en la ficha.',
m1:'Porcentaje del área comercializable asignado a departamentos de este tipo. La suma de los tres debe dar 100 %.',
n1:'Número de departamentos de este tipo. En blanco, la app lo calcula; si escribes un valor, se usa el tuyo y el verificador de área te dice si cabe.',
pPisos:'Pisos del proyecto o de la edificación existente.',
pHuella:'Área ocupada por la edificación en el primer piso. Sirve para calcular el área libre real.',
pAtt:'Área techada total del proyecto o de la edificación existente. En blanco se estima como pisos × huella.',
v1:'Cantidad de viviendas de este número de dormitorios en el proyecto o la edificación existente.',
colectDorm:'Dormitorios en vivienda de uso colectivo; cada uno cuenta 1 persona según la A.020.',
a020:'Usa el Cuadro N° 02 del art. 7 de la Norma A.020: 2, 3 y 4 hab para 1, 2 y 3 dormitorios, y 1 persona más por cada dormitorio adicional. Sin marcar, se usa la tabla base editable.',
o1:'Habitantes que se asignan a cada vivienda de este tipo para calcular población y densidad.',
a1:'Área comercializable de cada departamento de este tipo (sin circulación común).',
circ:'Porcentaje del área edificable destinado a escaleras, pasillos, ascensor, vestíbulo, cuartos técnicos y áreas comunes techadas, que no se vende. En multifamiliares de Lima revisados resulta entre 12 % y 19 %.',
bandMin:'Por debajo de este ratio vendible / techada (sin sótanos) la eficiencia de vivienda se marca como baja. Referencia propia, no es norma.',
bandMax:'Por encima de este ratio la eficiencia de vivienda se marca como optimista. Referencia propia, no es norma.',
limite:'Desde qué porcentaje del tope normativo un parámetro se marca como “al límite”.',
sub:'Por debajo de qué porcentaje del tope normativo un parámetro se marca como “subutiliza”.',
m2bajo:'Si el área edificada por habitante cae por debajo de este valor, se emite una alerta de habitabilidad.',
m2alto:'Si el área edificable por habitante máximo supera este valor, la densidad limita antes que la edificabilidad.'
};
for(const k of [2,3]){TIPS['d'+k]=TIPS.d1;TIPS['e'+k]=TIPS.e1;TIPS['m'+k]=TIPS.m1;TIPS['n'+k]=TIPS.n1;TIPS['o'+k]=TIPS.o1;TIPS['a'+k]=TIPS.a1}
for(const k of [2,3,4,5])TIPS['v'+k]=TIPS.v1;
const mkQ=t=>{const q=document.createElement('span');q.className='q';q.tabIndex=0;q.textContent='?';q.dataset.tip=t;q.setAttribute('role','note');q.setAttribute('aria-label',t);return q};
for(const [id,t] of Object.entries(TIPS)){
  const e=$(id);if(!e)continue;
  if(e.type==='checkbox'){e.parentElement.appendChild(mkQ(t));continue}
  const row=e.closest('.row');
  if(row){row.firstElementChild.appendChild(mkQ(t));continue}
  const tr=e.closest('tr');
  if(tr&&!tr.dataset.q){tr.dataset.q=1;tr.cells[0].appendChild(mkQ(t))}
}
$('a020').onchange=()=>{occSync();render()};
$('useF').onchange=()=>{$('boxF').hidden=!$('useF').checked;render()};
$('useB').onchange=()=>{$('boxB').hidden=!$('useB').checked;render()};
$('factor').onchange=render;
$('useAzo').onchange=()=>{$('boxAzo').hidden=!$('useAzo').checked;render()};
$('useDesn').onchange=()=>{$('boxDesn').hidden=!$('useDesn').checked;render()};
$('usoCom').onchange=()=>{if($('usoCom').value)$('mEst').value=$('usoCom').value;render()};
$('mEst').addEventListener('input',()=>{const o=[...$('usoCom').options].find(o=>o.value===$('mEst').value);$('usoCom').value=o?o.value:''});
for(const id of ['hRes','hCom'])$(id).addEventListener('change',()=>{const e=$(id),m=id==='hCom'?3:2.55,v=parseFloat(e.value);if(e.value!==''&&(isNaN(v)||v<m)){e.value=m.toFixed(2);render()}});
$('entrepiso').addEventListener('change',()=>{const e=$('entrepiso'),v=parseFloat(e.value);if(e.value===''||isNaN(v)||v<2.55){e.value='2.55';render()}});
$('f').addEventListener('input',render);
$('bEj').onclick=()=>{for(const [k,v] of Object.entries(EJ))$(k).value=v;render()};
$('bClr').onclick=()=>{document.querySelectorAll('#f input[type=number],#f input[type=text]').forEach(e=>{if(!e.disabled)e.value=''});for(const [k,v] of Object.entries(DEF))if(!$(k).disabled)$(k).value=v;render()};
for(const [k,v] of Object.entries(DEF))$(k).value=v;
for(const [k,v] of Object.entries(EJ))$(k).value=v;
render();
}
