# predio · Parámetros y cabida del predio

Herramienta web para calcular y validar los parámetros urbanísticos y edificatorios de un lote: área edificable máxima, altura, habitantes máximos, densidad neta, coeficiente de edificación, cabida de departamentos, estacionamientos e índice de consolidación edificatoria. Funciona para uso residencial, comercial y mixto, y genera una ficha PDF de dos páginas.

**Uso en línea:** https://carloxmd.github.io/calc-predio/

## Qué calcula

- **Edificable máximo** = mín(terreno × CE, huella × pisos), con el parámetro que limita. Si la norma no fija CE o densidad (en blanco o 0), no se aplican.
- **Altura** en pisos × altura por piso (mínimo 2.55 ml), u opcionalmente por fórmula `factor × (a + r)` con factores 1.0, 1.2, 1.5 y 1.7 (PDU Lima Norte, Lima Este, Balnearios del Sur); rige la más restrictiva. Azotea y desnivel de 1.50 ml como opciones.
- **Bonificaciones** de pisos y de CE (opcionales).
- **Uso comercial y mixto**: comercio en los pisos inferiores con su propia área libre, altura de piso (mínimo 3.00 ml) y circulación; la vivienda ocupa la altura restante y el CE recorta primero la parte residencial.
- **Cabida residencial** por área comercializable (método principal) o por densidad máxima: dptos por tipo (1D, 2D, 3D) según el mix, con valores sin redondeo, habitantes, densidad alcanzada, CE utilizado y altura aprovechada.
- **Área vendible y eficiencia**: m² vendibles (área techada de las unidades), áreas comunes, techado con y sin sótanos, ratio vendible / techada con una banda referencial editable (78 % a 88 %, criterio propio), m² construidos por m² vendible, m² vendibles por m² de terreno, barra de reparto y porcentaje de la edificabilidad máxima alcanzada. La circulación y áreas comunes en vivienda es 15 % por defecto.
- **Ocupación por dpto**: tabla base editable 2 / 3 / 5 hab, o la Norma A.020, art. 7 (2 / 3 / 4 hab y +1 por dormitorio adicional).
- **Estacionamientos**: residentes (ratios referenciales editables 1 / 2 / 2), visitas (10 %) y comercio (1 cada X m²), redondeados hacia arriba y con el valor sin redondeo; sótanos estimados a 30 m² por plaza (editable).
- **Contraste** con un proyecto o edificación existente: semáforo (cumple, al límite, excede, subutiliza) e índice de consolidación en área techada, altura y densidad.
- **Ficha PDF** A4 de 2 páginas con indicadores, corte esquemático, cabida, estacionamientos y supuestos.

La herramienta es genérica: los parámetros se ingresan a mano según el certificado de parámetros o la ordenanza aplicable en cada distrito.

## Estructura

```
index.html                 página
css/estilos.css            estilos (incluye los de la ficha, prefijo .fx)
js/motor.js                funciones puras de cálculo, sin DOM
js/ficha.js                genera el HTML de la ficha A4
js/ui.js                   interfaz
js/vendor/                 jsPDF 4.2.1 y html2canvas 1.4.1 (MIT), para el PDF
```

No necesita servidor ni compilación: se puede abrir `index.html` directamente.

## Aviso

Los resultados son orientativos. No reemplazan el certificado de parámetros urbanísticos y edificatorios, el plan urbano aplicable ni la revisión municipal.

## Licencia

MIT. Las librerías de `js/vendor/` conservan sus propias licencias MIT.
