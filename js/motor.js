/* Motor de cálculo de parámetros del predio: funciones puras, sin DOM. */
const Motor = (() => {
  const OCUP = {
    base: {1: 2, 2: 3, 3: 5, 4: 5, 5: 5},
    a020: {1: 2, 2: 3, 3: 4, 4: 5, 5: 6}
  };
  const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
  const pos = v => { const x = num(v); return x != null && x > 0 ? x : null; }; // 0 = la norma no lo fija

  function estadoMax(res, norm, u) {
    if (norm == null || res == null) return {e: 'sn', r: null};
    const r = norm > 0 ? res / norm : Infinity;
    if (r > 1 + 1e-9) return {e: 'exc', r};
    if (r >= u.limite) return {e: 'lim', r};
    if (r >= u.sub) return {e: 'ok', r};
    return {e: 'sub', r};
  }
  function estadoMin(res, min, u) {
    if (min == null || res == null) return {e: 'sn', r: null};
    const r = min > 0 ? res / min : Infinity;
    if (r < 1 - 1e-9) return {e: 'nc', r};
    if (r < 2 - u.limite) return {e: 'lim', r};
    return {e: 'ok', r};
  }

  function calcular(d) {
    const u = {limite: d.limite ?? 0.95, sub: d.sub ?? 0.5, m2bajo: d.m2bajo ?? 20, m2alto: d.m2alto ?? 60};
    const AL = num(d.area);
    if (!AL || AL <= 0) return {error: 'Ingresa el área del lote.'};
    const occ = d.a020 ? OCUP.a020 : {...OCUP.base, ...(d.occ || {})};

    const uso = d.uso || 'res';                      // 'res' | 'com' | 'mix'
    const hn = Math.max(2.55, num(d.entrepiso) || 3); // altura de piso normativa
    const hr = Math.max(2.55, pos(d.hRes) || hn);     // altura de piso residencial empleada
    const hc = Math.max(3, pos(d.hCom) || 4);         // altura de piso comercial (A.070: mín. 3.00)
    const desn = (d.useDesn && uso !== 'com') ? (num(d.desnivel) ?? 1.5) : 0;

    // Pisos y altura normativos
    let pisos = pos(d.pisos), alturaM = null, pisosFormula = null, altLimita = pisos != null ? 'pisos' : null;
    const factor = pos(d.factor) || 1.5;
    if (d.altModo === 'formula') {
      const a = num(d.anchoVia), r = num(d.retiroAlt) || 0;
      if (a != null) {
        alturaM = factor * (a + r); pisosFormula = Math.floor(alturaM / hn + 1e-9);
        if (pisos == null || pisosFormula < pisos) { pisos = pisosFormula; altLimita = 'formula'; }
      }
    }
    const bonoP = num(d.bonoPisos) || 0;
    if (pisos != null) pisos += bonoP;
    const Hmax = pisos == null ? null : (altLimita === 'formula' ? alturaM + bonoP * hn : pisos * hn + desn);

    // Huellas
    const pLibre = num(d.libre);
    const retF = num(d.retiro), frente = num(d.frente);
    const fondo = pos(d.fondo) || (frente ? AL / frente : null);
    const retiroM2 = (retF && frente) ? retF * frente : 0;
    const huellaLibre = pLibre != null ? AL * (1 - pLibre / 100) : AL;
    const huellaRet = AL - retiroM2;
    const huella = Math.min(huellaLibre, huellaRet);
    const limHuella = huellaRet < huellaLibre ? 'retiro' : 'libre';
    const pLibreC = num(d.libreCom) ?? 0;
    const huellaCLib = AL * (1 - pLibreC / 100);
    const huellaC = Math.min(huellaCLib, huellaRet);
    const limHuellaC = huellaRet < huellaCLib ? 'retiro' : 'libre';

    // Reparto de pisos por uso
    let Pc = 0, Pr = 0;
    if (pisos != null) {
      if (uso === 'res') Pr = Math.min(pisos, Math.floor((Hmax - desn) / hr + 1e-9));
      else if (uso === 'com') Pc = Math.min(pisos, Math.floor(Hmax / hc + 1e-9));
      else {
        Pc = Math.max(0, Math.min(pisos, Math.floor(num(d.pisosCom) ?? 1)));
        Pr = Math.max(0, Math.min(pisos - Pc, Math.floor((Hmax - desn - Pc * hc) / hr + 1e-9)));
      }
    }
    const azoPct = d.useAzo && uso !== 'com' && Pr > 0 ? (num(d.azoPct) ?? 50) / 100 : 0;
    const azotea = huella * azoPct;

    // Áreas techadas
    let CE = pos(d.ce);
    const bonoCE = num(d.bonoCE) || 0;
    if (CE != null) CE = CE * (1 + bonoCE / 100);
    const attCE = CE != null ? AL * CE : null;
    const envC = pisos != null ? huellaC * Pc : null;
    const envR = pisos != null ? huella * Pr + azotea : null;
    const attEnv = pisos != null ? envC + envR : null;
    let attMax = null, limita = null;
    if (attCE != null && attEnv != null) { attMax = Math.min(attCE, attEnv); limita = attCE <= attEnv ? 'ce' : 'env'; }
    else if (attCE != null) { attMax = attCE; limita = 'ce'; }
    else if (attEnv != null) { attMax = attEnv; limita = 'env'; }
    // El comercio ocupa los pisos inferiores; si el CE limita, se recorta la parte residencial
    let attC = 0, attR = 0;
    if (attMax != null) {
      if (uso === 'res') attR = attMax;
      else if (uso === 'com') attC = attMax;
      else { attC = Math.min(envC ?? attMax, attMax); attR = Math.max(0, attMax - attC); }
    }
    const ceNorm = CE != null ? CE : (attEnv != null ? attEnv / AL : null);
    const ceImplicito = CE == null && attEnv != null;
    const pisosEf = pisos != null ? Pc + Pr : (attMax != null && huella > 0 ? Math.ceil(attMax / huella - 1e-9) : null);
    const alturaConst = pisos != null ? Pc * hc + Pr * hr + (Pr > 0 ? desn : 0) : null;

    // Población normativa
    const Dmax = pos(d.dmax);
    const habMax = Dmax != null ? Math.floor(Dmax * AL / 10000 + 1e-9) : null;
    const habMaxExact = Dmax != null ? Dmax * AL / 10000 : null;
    const m2habNorm = (attR && habMax) ? attR / habMax : null;
    let coherencia = null;
    if (m2habNorm != null) coherencia = m2habNorm < u.m2bajo ? 'bajo' : (m2habNorm > u.m2alto ? 'alto' : 'ok');
    const vivMax = habMax != null ? [1, 2, 3].map(k => ({dorm: k, occ: occ[k], n: Math.floor(habMax / occ[k]), m2: attR ? attR / Math.max(1, Math.floor(habMax / occ[k])) : null})) : [];

    const norma = {AL, uso, hn, hr, hc, desn, Hmax, Pc, Pr, azotea, azoPct, fondo, retiroM2, huellaC, limHuellaC, pLibreC, envC, envR, attC, attR, alturaConst, pisos: pisosEf, pisosNorma: pisos, alturaM, factor, pisosFormula, altLimita, huella, limHuella, CE: ceNorm, ceImplicito, attCE, attEnv, attMax, limita, Dmax, habMax, habMaxExact, m2habNorm, coherencia, vivMax, occ};

    // Predio vs mínimos
    const lote = {
      area: estadoMin(AL, num(d.loteMin), u),
      frente: estadoMin(frente, num(d.frenteMin), u)
    };

    if (d.modo !== 'validar') return {modo: 'calcular', norma, lote, u};

    // Proyecto o edificación existente
    const pP = num(d.pPisos), pH = num(d.pHuella);
    let pATT = num(d.pAtt);
    if (pATT == null && pP != null && pH != null) pATT = pP * pH;
    const viv = d.viv || {};
    let hab = 0, nviv = 0;
    const detalle = [];
    for (const k of [1, 2, 3, 4, 5]) {
      const n = num(viv[k]) || 0;
      if (n > 0) { hab += n * occ[k]; nviv += n; detalle.push({dorm: k, n, occ: occ[k], hab: n * occ[k]}); }
    }
    const colect = num(d.colectDorm) || 0;
    if (colect > 0) { hab += colect; detalle.push({dorm: 'c', n: colect, occ: 1, hab: colect}); }
    const libreRes = pH != null ? (1 - pH / AL) * 100 : null;
    const dens = hab > 0 ? hab / AL * 10000 : null;
    const ceRes = pATT != null ? pATT / AL : null;
    const m2hab = (pATT != null && hab > 0) ? pATT / hab : null;

    const filas = [
      {k: 'att', t: 'Área techada (m²)', norm: attMax, res: pATT, ...estadoMax(pATT, attMax, u)},
      {k: 'ce', t: 'Coeficiente de edificación', norm: ceNorm, res: ceRes, ...estadoMax(ceRes, ceNorm, u)},
      {k: 'pisos', t: 'Pisos', norm: pisosEf, res: pP, ...estadoMax(pP, pisosEf, u)},
      {k: 'libre', t: 'Área libre (%)', norm: pLibre, res: libreRes, min: true, ...estadoMin(libreRes, pLibre, u)},
      {k: 'hab', t: 'Habitantes', norm: habMax, res: hab || null, ...estadoMax(hab || null, habMax, u)},
      {k: 'dens', t: 'Densidad neta (hab/ha)', norm: Dmax, res: dens, ...estadoMax(dens, Dmax, u)}
    ];
    const estReq = num(d.estReq), estProv = num(d.pEst);
    if (estReq != null && estProv != null) filas.push({k: 'est', t: 'Estacionamientos', norm: estReq, res: estProv, min: true, ...estadoMin(estProv, estReq, u)});
    const ice = {
      area: (pATT != null && attMax) ? pATT / attMax * 100 : null,
      altura: (pP != null && pisosEf) ? pP / pisosEf * 100 : null,
      dens: (hab > 0 && habMaxExact) ? hab / habMaxExact * 100 : null
    };
    const remanente = (attMax != null && pATT != null) ? attMax - pATT : null;
    const excede = filas.some(f => f.e === 'exc' || f.e === 'nc');
    const habAlerta = m2hab != null && m2hab < u.m2bajo;
    return {modo: 'validar', norma, lote, u, proy: {pisos: pP, huella: pH, att: pATT, hab, nviv, detalle, libreRes, dens, ceRes, m2hab}, filas, ice, remanente, excede, habAlerta};
  }

  /* Cabida residencial: reparte el área comercializable según mezcla y áreas de departamento.
     c = {att, circ (0-1), mix:{1,2,3} (0-1), areas:{1,2,3}, occ:{1,2,3}, manual:{1,2,3}|null, AL, habMax} */
  function cabida(c) {
    const com = c.att * (1 - c.circ), circM = c.att * c.circ;
    const T = [1, 2, 3].filter(k => (c.mix[k] || 0) > 0 && c.areas[k] > 0);
    const mixSum = [1, 2, 3].reduce((a, k) => a + (c.mix[k] || 0), 0);
    const n = {1: 0, 2: 0, 3: 0}, frac = {};
    let usado = 0;
    for (const k of T) { const q = com * c.mix[k] / c.areas[k]; n[k] = Math.floor(q + 1e-9); frac[k] = q - n[k]; usado += n[k] * c.areas[k]; }
    for (const k of [...T].sort((a, b) => (c.areas[b] - c.areas[a]) || (frac[b] - frac[a]))) if (usado + c.areas[k] <= com + 1e-9) { n[k]++; usado += c.areas[k]; }
    const dec = {};
    for (const k of [1, 2, 3]) dec[k] = T.includes(k) ? com * c.mix[k] / c.areas[k] : 0;
    if (c.metodo === 'dens' && c.habMax != null) {
      usado = 0;
      for (const k of [1, 2, 3]) { dec[k] = T.includes(k) ? c.habMaxExact * c.mix[k] / c.occ[k] : 0; n[k] = Math.floor(dec[k] + 1e-9); usado += n[k] * (c.areas[k] || 0); }
    }
    const auto = {...n};
    if (c.manual) for (const k of [1, 2, 3]) if (c.manual[k] != null) n[k] = c.manual[k];
    const tipos = [1, 2, 3].map(k => ({dorm: k, mix: c.mix[k] || 0, area: c.areas[k], occ: c.occ[k], n: n[k], auto: auto[k], dec: dec[k], hab: n[k] * c.occ[k], m2: n[k] * (c.areas[k] || 0)}));
    const dptos = tipos.reduce((a, t) => a + t.n, 0), hab = tipos.reduce((a, t) => a + t.hab, 0);
    const aprov = tipos.reduce((a, t) => a + t.m2, 0);
    const total = aprov + circM;
    return {com, circM, mixSum, tipos, dptos, hab, aprov, cabe: aprov <= com + 1e-9, sinCom: com - aprov, total,
      dens: c.AL ? hab / c.AL * 10000 : null, ceUsado: c.AL ? total / c.AL : null,
      excedeHab: c.habMax != null && hab > c.habMax};
  }
  /* Estacionamientos requeridos. e = {n:{1,2,3}, ratio:{1,2,3}, visitas (0-1), m2Com, m2PorEst, m2Plaza, areaSot} */
  function estacionamientos(e) {
    const resDec = [1, 2, 3].reduce((a, k) => a + (e.n[k] || 0) * (e.ratio[k] || 0), 0);
    const res = Math.ceil(resDec - 1e-9);
    const visDec = res * (e.visitas || 0), vis = Math.ceil(visDec - 1e-9);
    const comDec = (e.m2Com > 0 && e.m2PorEst > 0) ? e.m2Com / e.m2PorEst : 0, com = Math.ceil(comDec - 1e-9);
    const total = res + vis + com;
    const m2Sot = total * (e.m2Plaza || 0);
    const sotDec = e.areaSot > 0 ? m2Sot / e.areaSot : null;
    return {resDec, res, visDec, vis, comDec, com, total, m2Sot, sotDec, sot: sotDec != null ? Math.ceil(sotDec - 1e-9) : null};
  }
  /* Eficiencia de venta: área techada de las unidades / área techada del edificio.
     e = {vRes, sRes, vCom, sCom, m2Sot, AL, min, max}; min y max en fracción (banda referencial de vivienda) */
  function eficiencia(e) {
    const div = (a, b) => b > 0 ? a / b : null;
    const V = e.vRes + e.vCom, S = e.sRes + e.sCom, St = S + (e.m2Sot || 0);
    const res = div(e.vRes, e.sRes);
    const estado = res == null ? null : res < e.min - 1e-9 ? 'baja' : res > e.max + 1e-9 ? 'opt' : 'ok';
    return {V, S, St, res, com: div(e.vCom, e.sCom), total: div(V, S), conSot: div(V, St), inv: div(St, V), intensidad: div(V, e.AL), estado};
  }
  return {calcular, cabida, estacionamientos, eficiencia, OCUP, estadoMax, estadoMin};
})();
if (typeof module !== 'undefined') module.exports = Motor;
