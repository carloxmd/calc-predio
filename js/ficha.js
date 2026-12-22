// Ficha PDF: genera las 2 páginas A4 a partir del último cálculo (LAST)
const Ficha=(()=>{
const fx=(x,d=2)=>x==null||!isFinite(x)?'—':x.toLocaleString('es-PE',{minimumFractionDigits:d,maximumFractionDigits:d});
const f0=x=>fx(x,0),f1=x=>fx(x,1);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STF={ok:['Cumple','ok'],lim:['Al límite','lim'],exc:['Excede','bad'],nc:['No cumple','bad'],sub:['Subutiliza','sn'],sn:['Sin norma','sn']};
const st=s=>`<span class="st ${STF[s.e][1]}">${STF[s.e][0]}</span>`;
const USO={res:'Residencial',com:'Comercial',mix:'Mixto'};
const USOL={res:'Uso residencial · vivienda multifamiliar',com:'Uso comercial',mix:'Uso mixto · comercio + vivienda'};

function html(L){
  const {uso,n,c,es,ef,barra,band,uUso,nota,comC,circ,circC,a020,occ,metodo,u,inp}=L,AL=n.AL;
  const hasRes=uso!=='com',hasCom=uso!=='res';
  const resTot=hasRes?c.total:0,attC=hasCom?n.attC:0;
  const totalEd=resTot+(hasCom?attC:0);
  let pDec=null,pAlc=0;
  if(hasRes&&n.huella>0&&c.total>0){pDec=(c.total-n.azotea)/n.huella;pAlc=Math.ceil(pDec-1e-9)}
  const hC=n.Pc*n.hc+pAlc*n.hr+(hasRes?n.desn:0);
  const pisosC=n.Pc+pAlc;
  const ceU=totalEd/AL;
  const sD=hasRes?Motor.estadoMax(c.dens,n.Dmax,u):{e:'sn',r:null};
  const sCE=Motor.estadoMax(ceU,n.CE,u),sH=Motor.estadoMax(hC,n.Hmax,u),sP=Motor.estadoMax(pisosC,n.pisosNorma,u);
  const libR=(1-n.huella/AL)*100,libC=(1-n.huellaC/AL)*100;
  const sLR=Motor.estadoMin(libR,inp.libre,u),sLC=Motor.estadoMin(libC,inp.libreCom||null,u);
  const pct=s=>s.r==null?'—':f0(s.r*100);
  const hoy=new Date().toLocaleDateString('es-PE',{day:'2-digit',month:'2-digit',year:'numeric'});
  const ocupTxt=a020?'Norma A.020, art. 7':`Tabla base ${occ[1]}/${occ[2]}/${occ[3]}`;
  const foot=`<div class="foot"><span>Ficha generada con predio. · v1.1 · ${hoy}</span><span>Diagnóstico referencial: verificar con el certificado de parámetros vigente</span></div>`;

  // Corte esquemático
  function corte(){
    const W=330,H=300,x0=40,gw=250,base=H-26,top=18;
    const hRef=Math.max(n.Hmax||0,hC,1);
    const sc=(base-top)/(hRef+1);
    const wR=gw*n.huella/AL,wC=gw*n.huellaC/AL;
    let s=`<svg viewBox="0 0 ${W} ${H}" width="100%">`;
    s+=`<line x1="${x0-6}" x2="${x0+gw+6}" y1="${base}" y2="${base}" stroke="#243d35" stroke-width="2"/>`;
    s+=`<line x1="${x0}" x2="${x0}" y1="${base}" y2="${base+6}" stroke="#243d35"/><line x1="${x0+gw}" x2="${x0+gw}" y1="${base}" y2="${base+6}" stroke="#243d35"/>`;
    s+=`<text x="${x0+gw/2}" y="${base+16}" font-size="8" text-anchor="middle" fill="#68776e">lote ${f0(AL)} m²${n.retiroM2&&inp.frente?` · retiro ${fx(n.retiroM2/inp.frente)} ml al frente →`:''}</text>`;
    let y=base;
    const wBase=hasCom?wC:wR;
    if(hasRes&&n.desn){const h=n.desn*sc;s+=`<rect x="${x0}" y="${y-h}" width="${wBase}" height="${h}" fill="#eceee8" stroke="#bfc8bf"/><text x="${x0+4}" y="${y-h/2+3}" font-size="7" fill="#68776e">desnivel ${fx(n.desn)} ml</text>`;y-=h}
    for(let i=0;i<n.Pc;i++){const h=n.hc*sc;s+=`<rect x="${x0}" y="${y-h}" width="${wC}" height="${h-1}" fill="#c98b3a"/>${h>9?`<text x="${x0+5}" y="${y-h/2+3}" font-size="7.5" fill="#fff">Comercio ${i+1}</text>`:''}`;y-=h}
    for(let i=0;i<pAlc;i++){const h=n.hr*sc;s+=`<rect x="${x0}" y="${y-h}" width="${wR}" height="${h-1}" fill="#243d35" opacity="${Math.min(1,.62+i*.03)}"/>${h>9?`<text x="${x0+5}" y="${y-h/2+3}" font-size="7.5" fill="#fff">Vivienda ${i+1}</text>`:''}`;y-=h}
    if(hasRes&&n.azotea&&pAlc){const h=n.hr*sc*.8;s+=`<rect x="${x0}" y="${y-h}" width="${wR*n.azoPct}" height="${h}" fill="#d8ee82"/><text x="${x0+5}" y="${y-h/2+3}" font-size="7" fill="#243d35">azotea</text>`}
    if(n.Hmax!=null){const yH=base-n.Hmax*sc;s+=`<line x1="${x0-6}" x2="${x0+gw+6}" y1="${yH}" y2="${yH}" stroke="#b3261e" stroke-dasharray="4 3"/><text x="${x0+gw+6}" y="${yH-3}" font-size="7.5" fill="#b3261e" text-anchor="end">altura máx. ${fx(n.Hmax)} ml</text>`}
    const yC=base-hC*sc;
    const wTop=pAlc?wR:wC;s+=`<line x1="${x0+wTop+4}" x2="${x0+gw}" y1="${yC}" y2="${yC}" stroke="#243d35" stroke-width=".8"/><text x="${x0+gw}" y="${n.Hmax!=null&&Math.abs(n.Hmax-hC)*sc<14?yC+12:yC+10}" font-size="7.5" fill="#243d35" text-anchor="end">construida ${fx(hC)} ml</text>`;
    const step=hRef>60?10:5;
    for(let m=0;m<=hRef;m+=step){const yy=base-m*sc;s+=`<text x="${x0-10}" y="${yy+3}" font-size="7" fill="#68776e" text-anchor="end">${m}</text><line x1="${x0-7}" x2="${x0-4}" y1="${yy}" y2="${yy}" stroke="#68776e"/>`}
    return s+'</svg>';
  }
  const bar=parts=>{parts=parts.filter(p=>p[1]>0.005);const T=parts.reduce((a,p)=>a+p[1],0);if(!T)return '';return `<div class="bar">${parts.map(p=>`<div style="width:${p[1]/T*100}%;background:${p[2]}"></div>`).join('')}</div><div class="leg">${parts.map(p=>`<span><i style="background:${p[2]}"></i>${p[0]} ${f0(p[1])} m² (${f0(p[1]/T*100)} %)</span>`).join('')}</div>`};
  const hb=(t,v)=>v==null||!isFinite(v)?`<div class="hbar"><span>${t}</span><span class="t"><s style="left:66.67%"></s></span><em>—</em></div>`:`<div class="hbar"><span>${t}</span><span class="t"><i class="${v>100.0001?'x':''}" style="width:${Math.min(150,v)/1.5}%"></i><s style="left:66.67%"></s></span><em>${f0(v)} %</em></div>`;

  // KPI
  const kp=[`<div class="k"><b>${f0(n.attMax)}</b><span>m² edificables máximos</span></div>`];
  if(hasRes){
    kp.push(`<div class="dp"><b>${c.dptos}</b><span>dptos caben · ${c.hab} hab</span><em>${c.tipos.map(t=>`<span class="nw">${t.n} de ${t.dorm}D</span>`).join(' · ')}</em></div>`);
    kp.push(`<div><b>${f0(c.dens)}</b><span>hab/ha${n.Dmax!=null?` de ${f0(n.Dmax)} · </span><i class="${STF[sD.e][1]}">${STF[sD.e][0]}</i>`:' · sin densidad normativa</span>'}</div>`);
  }else{
    kp.push(`<div><b>${f0(comC)}</b><span>m² comercializables</span></div>`);
    kp.push(`<div><b>${f0(n.huellaC)}</b><span>m² de huella comercial</span></div>`);
  }
  kp.push(`<div><b>${fx(ceU)}</b><span>CE utilizado${n.CE!=null?` de ${fx(n.CE)}${n.ceImplicito?' (implícito)':''}`:''}</span></div>`);
  kp.push(`<div><b>${pisosC}</b><span>pisos · ${fx(hC)}${n.Hmax!=null?` de ${fx(n.Hmax)}`:''} ml</span></div>`);
  kp.push(`<div><b>${es.total}</b><span>estacionamientos${es.sot!=null?` · ${es.sot} sótano${es.sot===1?'':'s'}`:''}</span></div>`);

  // Tabla de parámetros
  let tp=`<tr><td>Coeficiente de edificación</td><td class="n">${fx(n.CE)}${n.ceImplicito?'*':''}</td><td class="n">${fx(ceU)}</td><td class="n">${pct(sCE)}</td><td>${st(sCE)}</td></tr>`;
  if(hasRes)tp+=`<tr><td>Densidad neta (hab/ha)</td><td class="n">${f0(n.Dmax)}</td><td class="n">${f0(c.dens)}</td><td class="n">${pct(sD)}</td><td>${st(sD)}</td></tr>`;
  tp+=`<tr><td>Altura (ml)</td><td class="n">${fx(n.Hmax)}</td><td class="n">${fx(hC)}</td><td class="n">${pct(sH)}</td><td>${st(sH)}</td></tr>`;
  tp+=`<tr><td>Pisos</td><td class="n">${n.pisosNorma??'—'}</td><td class="n">${pisosC}</td><td class="n">${pct(sP)}</td><td>${st(sP)}</td></tr>`;
  if(hasRes)tp+=`<tr><td>Área libre residencial (%)</td><td class="n">${inp.libre!=null?'≥ '+f1(inp.libre):'—'}</td><td class="n">${f1(libR)}</td><td class="n">${pct(sLR)}</td><td>${st(sLR)}</td></tr>`;
  if(hasCom)tp+=`<tr><td>Área libre comercial (%)</td><td class="n">${inp.libreCom?'≥ '+f1(inp.libreCom):'—'}</td><td class="n">${f1(libC)}</td><td class="n">${pct(sLC)}</td><td>${st(sLC)}</td></tr>`;

  let ta='';
  if(hasRes&&hasCom)ta+=`<tr><td>Huella residencial / comercial</td><td class="n">${fx(n.huella)} / ${fx(n.huellaC)} m²</td></tr>`;
  else ta+=`<tr><td>Huella ${hasRes?'residencial':'comercial'}</td><td class="n">${fx(hasRes?n.huella:n.huellaC)} m²</td></tr>`;
  if(n.attEnv!=null)ta+=`<tr><td>Edificable por envolvente${uso==='mix'?` (${fx(n.envC)} com. + ${fx(n.envR)} res.)`:''}</td><td class="n">${fx(n.attEnv)} m²</td></tr>`;
  if(n.attCE!=null)ta+=`<tr><td>Edificable por coeficiente</td><td class="n">${fx(n.attCE)} m²</td></tr>`;
  ta+=`<tr class="k"><td>Edificable máximo${n.limita?` · limita ${n.limita==='ce'?'el coeficiente':'la envolvente'}`:''}</td><td class="n">${fx(n.attMax)} m²</td></tr>`;
  if(n.azotea)ta+=`<tr><td>Azotea incluida (${f0(n.azoPct*100)} % de la huella)</td><td class="n">${fx(n.azotea)} m²</td></tr>`;
  if(n.retiroM2)ta+=`<tr><td>Retiro frontal</td><td class="n">${fx(n.retiroM2)} m² (${f1(n.retiroM2/AL*100)} %)</td></tr>`;
  const circTot=(hasRes?c.circM:0)+(hasCom?attC*circC:0);
  const reparto=bar([['Comercial vendible',hasCom?comC:0,'#c98b3a'],['Residencial vendible',hasRes?c.aprov:0,'#243d35'],['Área común',circTot,'#9aa8a0'],['Sin aprovechar',Math.max(0,n.attMax-totalEd),'#d8ee82']]);

  let capCorte=[];
  if(n.Pc)capCorte.push(`${n.Pc} piso${n.Pc>1?'s':''} comercial${n.Pc>1?'es':''} de ${fx(n.hc)} ml`);
  if(pAlc)capCorte.push(`${pAlc} piso${pAlc>1?'s':''} residencial${pAlc>1?'es':''} de ${fx(n.hr)} ml`);
  if(hasRes&&n.desn)capCorte.push(`desnivel de ${fx(n.desn)} ml`);

  const ocupHab=hasRes?c.tipos.map(t=>`<span class="nw">${t.occ} hab - ${t.dorm}D</span>`).join(' / ')+(a020?' (A.020)':''):'';
  const idQ=[['Zonificación',E(inp.zona)||'—'],['Norma de referencia',E(inp.ordenanza)||'—'],['Uso',USO[uso]]];
  const idN=[['Área de terreno',fx(AL)+' m²','area'],['Frente × fondo',`${fx(inp.frente)} × ${fx(n.fondo)} ml`],hasRes?['Ocupación (hab por dpto)',ocupHab,'oc']:['Pisos comerciales',String(n.Pc)]];

  const p1=`<section class="page">
<header><h1>Ficha de parámetros <em>${hasRes?'y cabida del predio':'del predio'}</em></h1><div class="meta">${USOL[uso]}<br>Emitida el ${hoy}</div></header>
<div class="idw"><div class="id"><div class="idh">Identificación</div>${idQ.map(x=>`<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div><div class="id"><div class="idh">Datos del terreno</div>${idN.map(x=>`<div${x[2]?` class="${x[2]}"`:''}><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div></div>
<div class="kpi">${kp.join('')}</div>
<div class="g32">
<div>
<div class="box"><h2>Parámetros normativos y resultado</h2>
<table><thead><tr><th>Parámetro</th><th class="n">Norma</th><th class="n">Resultado</th><th class="n">%</th><th>Estado</th></tr></thead><tbody>${tp}</tbody></table>
${n.ceImplicito?'<p class="cap">* CE implícito: la norma no fija coeficiente; se deriva de la envolvente.</p>':''}</div>
<div class="box"><h2>Áreas del edificio</h2>
<table><tbody>${ta}</tbody></table>
${reparto?`<p class="cap">Reparto del edificable</p>${reparto}`:''}
</div>
</div>
<div class="box"><h2>Corte esquemático</h2>${corte()}<p class="cap">Esquema sin escala horizontal: el ancho de cada bloque es proporcional a su huella.${capCorte.length?' '+capCorte.join(', ')+'.':''}</p>
<h2 style="margin-top:8px">Consolidación del potencial normativo</h2>
${hb('Edificabilidad',n.attMax?totalEd/n.attMax*100:null)}${hb('Altura',n.Hmax?hC/n.Hmax*100:null)}${hasRes?hb('Densidad',n.habMaxExact?c.hab/n.habMaxExact*100:null):''}
<p class="cap">Línea roja = 100 % de lo que permite la norma.</p></div>
</div>
${foot}</section>`;

  // Página 2
  let cab='';
  if(hasRes){
    const col=['#9fc5a8','#4f8a68','#243d35'],T=c.dptos;
    cab=`<div class="box"><h2>Cabida residencial · ${metodo==='dens'?'por densidad máxima':'por área comercializable'}</h2>
<table><thead><tr><th></th><th class="n">1D</th><th class="n">2D</th><th class="n">3D</th><th class="n">Total</th></tr></thead><tbody>
<tr><td>Mix</td>${c.tipos.map(t=>`<td class="n">${f0(t.mix*100)} %</td>`).join('')}<td class="n">${f0(c.mixSum*100)} %</td></tr>
<tr><td>Área por dpto (m²)</td>${c.tipos.map(t=>`<td class="n">${t.area!=null?f0(t.area):'—'}</td>`).join('')}<td></td></tr>
<tr><td>Dptos sin redondeo</td>${c.tipos.map(t=>`<td class="n">${fx(Math.floor((t.dec||0)*100)/100)}</td>`).join('')}<td class="n">${fx(Math.floor(c.tipos.reduce((a,t)=>a+(t.dec||0),0)*100)/100)}</td></tr>
<tr class="k"><td>Dptos</td>${c.tipos.map(t=>`<td class="n">${t.n}</td>`).join('')}<td class="n">${c.dptos}</td></tr>
<tr><td>Hab por dpto</td>${c.tipos.map(t=>`<td class="n">${t.occ}</td>`).join('')}<td></td></tr>
<tr class="k"><td>Habitantes</td>${c.tipos.map(t=>`<td class="n">${t.hab}</td>`).join('')}<td class="n">${c.hab}</td></tr>
<tr><td>m² vendibles</td>${c.tipos.map(t=>`<td class="n">${f0(t.m2)}</td>`).join('')}<td class="n">${f0(c.aprov)}</td></tr>
</tbody></table>
${T?`<p class="cap">Mezcla de dptos por número</p><div class="bar">${c.tipos.map((t,i)=>`<div style="width:${t.n/T*100}%;background:${col[i]}"></div>`).join('')}</div><div class="leg">${c.tipos.map((t,i)=>`<span><i style="background:${col[i]}"></i>${t.dorm}D: ${t.n} (${f0(t.n/T*100)} %)</span>`).join('')}</div>`:''}
<table style="margin-top:6px"><tbody>
<tr><td>m² residenciales comercializables (${f1(circ*100)} % común)</td><td class="n">${fx(c.com)}</td></tr>
<tr><td>m² aprovechados · sin comercializar</td><td class="n">${fx(c.aprov)} · ${fx(c.sinCom)}</td></tr>
${c.hab?`<tr><td>m² residenciales por habitante</td><td class="n">${f1(c.total/c.hab)}</td></tr>`:''}
${pDec!=null?`<tr><td>Pisos residenciales alcanzados</td><td class="n">${pAlc} (${fx(pDec)} sin redondeo)</td></tr>`:''}
${c.excedeHab?`<tr><td colspan="2"><span class="st bad">Excede la densidad: reducir ${c.hab-n.habMax} habitante(s)</span></td></tr>`:''}
</tbody></table></div>`;
  }
  const com=hasCom?`<div class="box"><h2>Uso comercial</h2>
<table><tbody>
<tr><td>Pisos comerciales</td><td class="n">${n.Pc} de ${fx(n.hc)} ml</td></tr>
<tr><td>m² comerciales edificables</td><td class="n">${fx(attC)}</td></tr>
<tr><td>Circulación y servicios (${f1(circC*100)} %)</td><td class="n">${fx(attC*circC)}</td></tr>
<tr class="k"><td>m² comerciales comercializables</td><td class="n">${fx(comC)}</td></tr>
<tr><td>CE comercial</td><td class="n">${fx(attC/AL)}</td></tr>
${uso==='mix'&&n.attMax?`<tr><td>Participación en el edificable</td><td class="n">${f1(attC/n.attMax*100)} %</td></tr>`:''}
</tbody></table></div>`:'';
  let er='';
  if(hasRes){er+=`<tr><td>Residentes</td><td>${inp.e.join(' / ')} por 1D / 2D / 3D</td><td class="n">${fx(es.resDec)}</td><td class="n">${es.res}</td></tr><tr><td>Visitas</td><td>${f0(inp.visitas)} % de residentes</td><td class="n">${fx(es.visDec)}</td><td class="n">${es.vis}</td></tr>`}
  if(hasCom)er+=`<tr><td>Comercio</td><td>${inp.mEst?`1 cada ${f0(inp.mEst)} m² vendibles`:'sin ratio'}</td><td class="n">${fx(es.comDec)}</td><td class="n">${es.com}</td></tr>`;
  const est=`<div class="box"><h2>Estacionamientos requeridos</h2>
<table><thead><tr><th>Componente</th><th>Criterio</th><th class="n">Sin redondeo</th><th class="n">Exigidos</th></tr></thead><tbody>${er}
<tr class="k"><td>Total</td><td></td><td></td><td class="n">${es.total}</td></tr></tbody></table>
<p class="cap">${f0(es.m2Sot)} m² de sótano a ${f0(inp.m2Plaza)} m² por plaza${es.sot!=null?`: ${es.sot} nivel${es.sot===1?'':'es'} de ${f0(AL*inp.sotPct/100)} m² (${fx(es.sotDec)} sin redondeo)`:''}.</p></div>`;
  let g2;
  if(uso==='mix')g2=`<div class="g2">${cab}<div>${com}${est}</div></div>`;
  else if(uso==='res')g2=`<div class="g2">${cab}<div>${est}</div></div>`;
  else g2=`<div class="g2">${com}${est}</div>`;

  const altTxt=n.alturaM!=null?`fórmula ${n.factor} × (a + r) = ${fx(n.alturaM)} ml; rige ${n.altLimita==='formula'?'la fórmula':'la altura en pisos'}`:`${n.pisosNorma??'—'} pisos × ${fx(n.hn)} ml${hasRes&&n.desn?` + desnivel ${fx(n.desn)} ml`:''}`;
  const sup=[
    [hasRes&&hasCom?'Área libre residencial / comercial':'Área libre',hasRes&&hasCom?`${inp.libre!=null?f1(inp.libre):'—'} % / ${f1(inp.libreCom)} %`:hasRes?`${inp.libre!=null?f1(inp.libre):'—'} %`:`${f1(inp.libreCom)} %`],
    ['Altura normativa',altTxt],
    ['Altura de piso'+(hasRes&&hasCom?' residencial / comercial':''),hasRes&&hasCom?`${fx(n.hr)} / ${fx(n.hc)} ml`:`${fx(hasRes?n.hr:n.hc)} ml`],
    ['Coeficiente / densidad',`${fx(n.CE)} / ${n.Dmax!=null?f0(n.Dmax)+' hab/ha':'—'}`],
  ];
  if(hasRes)sup.push(['Circulación y áreas comunes: vivienda'+(hasCom?' / comercio':''),`${f1(circ*100)} %${hasCom?` / ${f1(circC*100)} %`:''}`],['Ocupación por dpto',c.tipos.map(t=>`${t.occ} hab - ${t.dorm}D`).join(' / ')+(a020?' (A.020)':'')]);
  else sup.push(['Circulación comercio',`${f1(circC*100)} %`]);
  if(inp.bono)sup.push(['Bonificación',inp.bono]);
  if(n.retiroM2)sup.push(['Retiro frontal',`${fx(n.retiroM2/(inp.frente||1))} ml`]);
  if(sup.length%2)sup.push(['','']);
  let sr='';for(let i=0;i<sup.length;i+=2)sr+=`<tr><td>${sup[i][0]}</td><td class="n">${sup[i][1]}</td><td>${sup[i+1][0]}</td><td class="n">${sup[i+1][1]}</td></tr>`;

  const pr=x=>x==null?'—':f1(x*100)+' %';
  const EF={baja:['lim','Baja'],ok:['ok','Esperable'],opt:['lim','Optimista']};
  const efT=ef.estado?` · <span class="st ${EF[ef.estado][0]}">${EF[ef.estado][1]}</span>`:'';
  const vf=[
    ['m² vendibles + comunes',`${fx(ef.V)} + ${fx(ef.S-ef.V)}`],
    ['m² techados sin sótanos',fx(ef.S)],
    ['m² de sótanos',fx(es.m2Sot)],
    ['m² construidos con sótanos',fx(ef.St)],
    [uso==='com'?'Ratio del comercio':'Ratio vendible / techada'+(uso==='mix'?' de vivienda':''),pr(uso==='com'?ef.com:ef.res)+efT],
    ['Ratio con sótanos',pr(ef.conSot)],
    ['m² construidos por m² vendible',fx(ef.inv)],
    ['m² vendibles por m² de terreno',fx(ef.intensidad)],
    uso==='mix'?['Ratio comercio / edificio',`${pr(ef.com)} / ${pr(ef.total)}`]:['Banda referencial',uso==='res'?`${f0(band.min)} % a ${f0(band.max)} %`:'—'],
  ];
  vf.push(['Edificabilidad máxima alcanzada',uUso==null?'—':f1(uUso*100)+' %']);
  if(vf.length%2)vf.push(['','']);
  let vr='';for(let i=0;i<vf.length;i+=2)vr+=`<tr><td>${vf[i][0]}</td><td class="n">${vf[i][1]}</td><td>${vf[i+1][0]}</td><td class="n">${vf[i+1][1]}</td></tr>`;
  const ven=ef.S>0?`<div class="box"><h2>Área vendible y eficiencia</h2>${barraVen(barra)}<table style="margin-top:4px"><tbody>${vr}</tbody></table>${nota?`<p class="nota">${nota}</p>`:''}</div>`:'';

  const p2=`<section class="page">
<header><h1>${hasRes?'Cabida <em>y estacionamientos</em>':'Uso comercial <em>y estacionamientos</em>'}</h1><div class="meta">Lote de ${fx(AL)} m² · uso ${USO[uso].toLowerCase()}<br>Página 2 de 2</div></header>
${g2}
${ven}
<div class="box"><h2>Datos y supuestos de cálculo</h2>
<table><tbody>${sr}</tbody></table>
<p class="note">Los ratios de estacionamiento, la ocupación por dpto y los umbrales del semáforo (al límite desde ${f0(u.limite*100)} %) son referenciales y editables en la app. El coeficiente se aplica como área techada bruta del edificio completo${uso==='mix'?' (comercio y vivienda)':''}. Esta ficha es un diagnóstico y no reemplaza al certificado de parámetros urbanísticos y edificatorios.</p></div>
<div class="sig"><div>Elaborado por</div><div>Revisado por</div></div>
${foot}</section>`;
  return p1+p2;
}
return {html};
})();
