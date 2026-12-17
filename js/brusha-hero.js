/**
 * BHAVYA — Brusha Illustrated Studio Hero Engine
 * Renders the 1424x457 paper-cut meadow composition, animated water ripples,
 * swaying foliage & flowers, hovering bluebird, blinking eye card, cursor-tracking
 * sun eyes, and interactive seated girl illustration whose sweater recolours on hover.
 */
(function () {
  'use strict';

  const FRAME = { w: 1424, h: 457 };
  const NS = 'http://www.w3.org/2000/svg';

  const LAYOUT = {
    groundBack:        { x: 0,    y: 0,   w: 1424, wide: true, enter: 'artwork' },
    waves:             { x: 0,    y: 0,   w: 1424, bare: true, enter: 'artwork' },
    ground:            { x: 0,    y: 0,   w: 1424, wide: true, hover: true, enter: 'artwork' },
    yellowCircle:      { x: 1206, y: 96,  w: 104,  hover: true, enter: 'artwork' },
    star:              { x: 1144, y: 56,  w: 66,   minor: true, hover: true, enter: 'detail' },
    leftPlants:        { x: 180,  y: 156, w: 300,  hover: true, enter: 'artwork' },
    centerLeaves:      { x: 728,  y: 250, w: 160,  hover: true, enter: 'artwork' },
    birdTrail:         { x: 982,  y: 110, w: 206,  minor: true, enter: 'detail' },
    bird:              { x: 866,  y: 50,  w: 190,  hover: true, enter: 'detail' },
    girl:              { x: 520,  y: 42,  w: 260,  enter: 'figure' },
    grass:             { x: 430,  y: 310, w: 1710, wide: true, enter: 'artwork' },
    pinkFlowerStone:   { x: 653,  y: 318, w: 142,  hover: true, enter: 'artwork' },
    whiteFlowersStone: { x: 766,  y: 316, w: 164,  hover: true, enter: 'artwork' },
    rightPlant:        { x: 1276, y: -4,  w: 150,  hover: true, enter: 'artwork' },
    rightPlants:       { x: 1000, y: 146, w: 300,  flip: true, hover: true, enter: 'artwork' },
    whiteFlowersRight: { x: 1078, y: 258, w: 150,  hover: true, enter: 'artwork' },
    pinkFlowerRight:   { x: 1186, y: 302, w: 132,  hover: true, enter: 'artwork' },
    meadowFlowers:     { x: -240, y: 0,   w: 1904, hover: true, enter: 'artwork' },
    sun:               { x: -24,  y: 160, w: 248,  hover: true, enter: 'sun' },
    eyeCard:           { x: 12,   y: 304, w: 184,  rotate: -11, hover: true, enter: 'artwork' },
    whiteFlowers:      { x: 260,  y: 252, w: 164,  hover: true, enter: 'artwork' },
    smallFlowers:      { x: 210,  y: 396, w: 190,  hover: true, enter: 'artwork' },
    pinkFlower:        { x: 402,  y: 306, w: 142,  hover: true, enter: 'artwork' }
  };

  const BLUE_HILLS = [
    { id: 'lm-waves-left-edge',  clip: 'M-720 457 L -720 300 C -560 286, -380 298, -240 290 C -180 270, -80 258, -10 276 C 50 292, 100 318, 120 360 L 130 457 Z', x0: -720, x1: 130, y0: 258, y1: 457 },
    { id: 'lm-waves-left',       clip: 'M92 457 C 96 360, 128 282, 196 258 C 236 244, 268 262, 300 250 C 352 230, 392 214, 446 228 C 508 244, 548 290, 556 352 C 562 400, 560 430, 560 457 Z', x0: 92, x1: 560, y0: 214, y1: 457 },
    { id: 'lm-waves-right',      clip: 'M700 457 C 706 360, 760 300, 840 284 C 900 272, 950 262, 1010 250 C 1060 240, 1100 238, 1140 238 C 1200 236, 1300 220, 1350 226 C 1400 232, 1424 250, 1440 262 L 2140 262 L 2140 457 Z', x0: 700, x1: 2140, y0: 220, y1: 457 },
    { id: 'lm-waves-right-edge', clip: 'M1288 457 C 1292 380, 1330 330, 1384 322 C 1404 320, 1418 324, 1424 328 L 2140 330 V457 Z', x0: 1288, x1: 2140, y0: 320, y1: 457 }
  ];

  function el(tag, attrs, children) {
    const node = document.createElementNS(NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) node.setAttribute(k, String(v));
      }
    }
    if (children) {
      for (const c of children) {
        if (c) node.appendChild(c);
      }
    }
    return node;
  }

  function htm(tag, cls, style) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (style) Object.assign(node.style, style);
    return node;
  }

  const leafPath = (len, half) =>
    `M0 0 C ${half} ${-len * 0.22} ${half * 0.8} ${-len * 0.7} 0 ${-len} C ${-half * 0.8} ${-len * 0.7} ${-half} ${-len * 0.22} 0 0 Z`;

  const halfPath = (len, half) =>
    `M0 0 C ${half} ${-len * 0.22} ${half * 0.8} ${-len * 0.7} 0 ${-len} Z`;

  const petal = (len, half) =>
    `M0 0 C ${half} ${-len * 0.3} ${half} ${-len * 0.85} 0 ${-len} C ${-half} ${-len * 0.85} ${-half} ${-len * 0.3} 0 0 Z`;

  const roundLeaf = (len, half) =>
    `M0 0 C ${half * 1.25} ${-len * 0.2} ${half * 1.1} ${-len * 0.95} 0 ${-len} C ${-half * 1.1} ${-len * 0.95} ${-half * 1.25} ${-len * 0.2} 0 0 Z`;

  function swayAttrs(amp, seed) {
    const dur = (2 + (seed % 5) * 0.7).toFixed(2) + 's';
    const del = (-((seed % 4) * 0.25)).toFixed(2) + 's';
    return {
      class: 'lm-sway',
      style: `--lm-amp:${amp}deg;--lm-sway-dur:${dur};--lm-sway-delay:${del};`
    };
  }

  function buildPaperFilters() {
    const filterDef = (id, x, w) => el('filter', {
      id, x, y: '-20%', width: w, height: '140%', 'color-interpolation-filters': 'sRGB'
    }, [
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.018 0.024', numOctaves: '3', seed: '7', result: 'blotNoise' }),
      el('feColorMatrix', { in: 'blotNoise', type: 'matrix', values: '1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1', result: 'blot' }),
      el('feComposite', { in: 'SourceGraphic', in2: 'blot', operator: 'arithmetic', k1: '0.22', k2: '0.89', k3: '0', k4: '0', result: 'blotted' }),
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.75', numOctaves: '2', seed: '3', result: 'grainNoise' }),
      el('feColorMatrix', { in: 'grainNoise', type: 'matrix', values: '1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1', result: 'grain' }),
      el('feComposite', { in: 'blotted', in2: 'grain', operator: 'arithmetic', k1: '0.12', k2: '0.94', k3: '0', k4: '0', result: 'textured' }),
      el('feComposite', { in: 'textured', in2: 'SourceGraphic', operator: 'in' })
    ]);
    return el('svg', { width: 0, height: 0, 'aria-hidden': 'true', focusable: 'false', style: 'position:absolute' }, [
      filterDef('lumora-paper', '-20%', '140%'),
      filterDef('lumora-paper-wide', '-55%', '210%')
    ]);
  }

  function buildGroundBack() {
    return el('svg', { viewBox: '0 0 1424 457', 'aria-hidden': 'true', class: 'lm-svg' }, [
      el('g', { id: 'left-edge-fill' }, [
        el('path', { d: 'M-720 457 L -720 300 C -560 286, -380 298, -240 290 C -180 270, -80 258, -10 276 C 50 292, 100 318, 120 360 L 130 457 Z', fill: '#7fc9f0' }),
        el('path', { d: 'M-200 300 C -150 282, -80 278, -30 290 C -70 306, -140 312, -200 300 Z', fill: '#b6daed' }),
        el('path', { d: 'M-560 296 C -500 284, -420 284, -370 292 C -420 304, -500 306, -560 296 Z', fill: '#b6daed', opacity: '0.8' }),
        el('path', { d: 'M-720 457 L -720 392 C -560 380, -400 374, -260 384 C -200 362, -160 352, -110 352 C -40 350, 30 380, 70 457 Z', fill: '#2f6b44' }),
        el('path', { d: 'M-190 392 C -150 372, -96 370, -60 386 C -100 402, -150 404, -190 392 Z', fill: '#4f9466' })
      ]),
      el('g', { id: 'left-blue-hill' }, [
        el('path', { d: 'M92 457 C 96 360, 128 282, 196 258 C 236 244, 268 262, 300 250 C 352 230, 392 214, 446 228 C 508 244, 548 290, 556 352 C 562 400, 560 430, 560 457 Z', fill: '#7fc9f0' }),
        el('path', { d: 'M300 252 C 352 232, 400 220, 450 232 C 470 250, 446 280, 404 286 C 360 292, 316 280, 300 252 Z', fill: '#b6daed' }),
        el('path', { d: 'M120 360 C 140 320, 190 300, 230 316 C 250 340, 220 372, 180 380 C 150 386, 124 380, 120 360 Z', fill: '#b6daed', opacity: '0.8' }),
        el('path', { d: 'M470 300 C 500 296, 534 318, 546 352 C 520 362, 486 350, 470 300 Z', fill: '#5fb3ea', opacity: '0.45' }),
        el('path', { d: 'M-40 352 C -30 300, 10 270, 50 282 C 80 292, 84 330, 60 350 C 30 368, -10 366, -40 352 Z', fill: '#7fc9f0' })
      ]),
      el('g', { id: 'right-meadow-hill' }, [
        el('path', { d: 'M700 457 C 706 360, 760 300, 840 284 C 900 272, 950 262, 1010 250 C 1060 240, 1100 238, 1140 238 C 1200 236, 1300 220, 1350 226 C 1400 232, 1424 250, 1440 262 L 2140 262 L 2140 457 Z', fill: '#7fc9f0' }),
        el('path', { d: 'M1090 250 C 1140 232, 1210 236, 1250 250 C 1210 266, 1140 268, 1090 250 Z', fill: '#b6daed' }),
        el('path', { d: 'M1290 238 C 1330 226, 1380 230, 1410 244 C 1374 254, 1326 252, 1290 238 Z', fill: '#b6daed', opacity: '0.8' }),
        el('path', { d: 'M880 300 C 910 282, 950 276, 980 284 C 950 300, 914 308, 880 300 Z', fill: '#b6daed', opacity: '0.8' }),
        el('path', { d: 'M760 360 C 780 330, 810 318, 834 326 C 814 348, 786 362, 760 360 Z', fill: '#5fb3ea', opacity: '0.45' })
      ]),
      el('g', { id: 'right-blue-hill' }, [
        el('path', { d: 'M1288 457 C 1292 380, 1330 330, 1384 322 C 1404 320, 1418 324, 1424 328 L 2140 330 V457 Z', fill: '#7fc9f0' }),
        el('path', { d: 'M1336 360 C 1360 340, 1396 338, 1424 348 V392 C 1394 396, 1356 384, 1336 360 Z', fill: '#7fc9f0', opacity: '0.7' }),
        el('path', { d: 'M1330 300 C 1334 252, 1372 222, 1424 218 L 2140 216 V 336 L 1330 336 Z', fill: '#b6daed' })
      ])
    ]);
  }

  function buildBlueWaves() {
    const PERIOD = 80;
    const wavePath = (x, y, cycles) =>
      `M${x} ${y} q ${PERIOD / 4} -5 ${PERIOD / 2} 0 ` +
      Array.from({ length: cycles * 2 - 1 }, () => `t ${PERIOD / 2} 0`).join(' ');

    const svg = el('svg', { viewBox: '0 0 1424 457', 'aria-hidden': 'true', class: 'lm-svg' });
    BLUE_HILLS.forEach(({ id, clip, x0, x1, y0, y1 }) => {
      const rows = Array.from({ length: Math.floor((y1 - y0) / 30) }, (_, i) => y0 + 18 + i * 30);
      const start = x0 - PERIOD * 2;
      const cycles = Math.ceil((x1 - start) / PERIOD) + 2;

      const cp = el('clipPath', { id }, [el('path', { d: clip })]);
      const grp = el('g', {
        'clip-path': `url(#${id})`,
        fill: 'none',
        stroke: '#dcf1fc',
        'stroke-width': '2.4',
        'stroke-linecap': 'round',
        opacity: '0.6'
      });

      const evenD = rows.filter((_, i) => i % 2 === 0).map(y => wavePath(start, y, cycles)).join(' ');
      const oddD  = rows.filter((_, i) => i % 2 === 1).map(y => wavePath(start + PERIOD / 2, y, cycles)).join(' ');
      if (evenD) grp.appendChild(el('path', { d: evenD, class: 'lm-wave', style: `--lm-wave-dx:${-PERIOD}px;--lm-wave-dur:5.5s;` }));
      if (oddD)  grp.appendChild(el('path', { d: oddD,  class: 'lm-wave', style: `--lm-wave-dx:${PERIOD}px;--lm-wave-dur:6.8s;` }));

      svg.appendChild(el('g', {}, [cp, grp]));
    });
    return svg;
  }

  function buildGroundFront() {
    const CORNER_LEAVES = [
      { x: -150, y: 470, angle: -18, len: 170, half: 46, fill: '#428458', vein: '#8fbb84' },
      { x: -70,  y: 470, angle: 8,   len: 196, half: 50, fill: '#28633c', vein: '#6f9f6a' },
      { x: -10,  y: 470, angle: 34,  len: 150, half: 44, fill: '#428458', vein: '#8fbb84' },
      { x: -210, y: 470, angle: -46, len: 130, half: 42, fill: '#28633c', vein: '#6f9f6a' },
      { x: 176,  y: 470, angle: -34, len: 132, half: 50, fill: '#28633c', vein: '#4f9466' },
      { x: 250,  y: 470, angle: 18,  len: 124, half: 48, fill: '#2f6b44', vein: '#6f9f6a' },
      { x: 120,  y: 470, angle: -70, len: 96,  half: 40, fill: '#2f6b44', vein: '#6f9f6a' },
      { x: 1352, y: 470, angle: -28, len: 120, half: 48, fill: '#28633c', vein: '#4f9466' },
      { x: 1420, y: 470, angle: 22,  len: 116, half: 46, fill: '#2f6b44', vein: '#6f9f6a' }
    ];

    const speckles = [[560,420,2.2],[610,398,1.8],[680,432,2.4],[742,404,1.6],[800,436,2],[640,446,1.6],[716,330,1.8],[600,350,2],[800,340,1.6],[536,440,1.4]];

    const leavesGroup = el('g', { id: 'corner-leaves' });
    CORNER_LEAVES.forEach((leaf, i) => {
      const hoverLeaf = el('g', { class: 'lm-leaf-hover' }, [
        el('path', { d: roundLeaf(leaf.len, leaf.half), fill: leaf.fill }),
        el('g', { fill: 'none', stroke: leaf.vein, 'stroke-width': '2', 'stroke-linecap': 'round' }, [
          el('path', { d: `M0 -4 L0 ${-leaf.len * 0.9}` }),
          el('path', { d: `M0 ${-leaf.len * 0.35} L ${leaf.half * 0.6} ${-leaf.len * 0.55} M0 ${-leaf.len * 0.35} L ${-leaf.half * 0.6} ${-leaf.len * 0.55}` }),
          el('path', { d: `M0 ${-leaf.len * 0.6} L ${leaf.half * 0.5} ${-leaf.len * 0.78} M0 ${-leaf.len * 0.6} L ${-leaf.half * 0.5} ${-leaf.len * 0.78}` })
        ])
      ]);
      const swayLeaf = el('g', swayAttrs(2.5, i + 3), [hoverLeaf]);
      leavesGroup.appendChild(el('g', { transform: `translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle})` }, [swayLeaf]));
    });

    return el('svg', { viewBox: '0 0 1424 457', 'aria-hidden': 'true', class: 'lm-svg' }, [
      el('g', { id: 'centre-rock' }, [
        el('path', { d: 'M420 457 C 424 378, 470 302, 560 280 C 620 266, 720 264, 792 280 C 872 300, 914 372, 922 457 Z', fill: '#eedfcd' }),
        el('path', { d: 'M486 326 C 540 296, 630 282, 724 286 C 650 304, 566 318, 486 326 Z', fill: '#f6ecde' }),
        el('path', { d: 'M860 360 C 884 390, 900 420, 906 452', fill: 'none', stroke: '#dccbb3', 'stroke-width': '4', 'stroke-linecap': 'round', opacity: '0.6' }),
        el('g', { fill: '#dccbb3', opacity: '0.7' }, speckles.map(([cx, cy, r]) => el('circle', { cx, cy, r })))
      ]),
      el('g', { id: 'front-bushes' }, [
        el('path', { d: 'M128 457 C 132 412, 176 372, 232 368 C 270 366, 296 384, 320 380 C 360 372, 420 368, 460 396 C 484 414, 490 440, 488 457 Z', fill: '#2f6b44' }),
        el('path', { d: 'M180 400 C 216 382, 268 384, 296 404 C 260 418, 210 418, 180 400 Z', fill: '#4f9466' }),
        el('path', { d: 'M1290 457 C 1296 420, 1330 392, 1376 388 C 1400 386, 1416 390, 1424 394 L 2140 396 V457 Z', fill: '#2f6b44' }),
        el('path', { d: 'M1318 420 C 1346 404, 1388 402, 1414 414 C 1390 428, 1346 432, 1318 420 Z', fill: '#4f9466' }),
        el('path', { d: 'M1150 457 C 1168 418, 1218 400, 1268 406 C 1300 412, 1312 438, 1314 457 Z', fill: '#28633c' })
      ]),
      leavesGroup
    ]);
  }

  function buildYellowCircle() {
    return el('svg', { viewBox: '0 0 104 104', 'aria-hidden': 'true', class: 'lm-svg' }, [
      el('g', { class: 'lm-pop-sun' }, [
        el('path', { d: 'M52 3 C 80 2, 102 24, 101 53 C 100 80, 78 102, 50 101 C 23 100, 2 78, 3 51 C 4 24, 25 4, 52 3 Z', fill: '#fec430' }),
        el('path', { d: 'M20 30 C 30 14, 52 8, 70 12 C 52 18, 34 26, 20 30 Z', fill: '#fdd15f' })
      ])
    ]);
  }

  function buildStar() {
    return el('svg', { viewBox: '0 0 66 64', 'aria-hidden': 'true', class: 'lm-svg' }, [
      el('g', { class: 'lm-float' }, [
        el('g', { class: 'lm-pop-star' }, [
          el('path', { d: 'M33 2 L41.5 22.5 L63 24 L46.5 38.5 L52 61 L33 49 L13.5 61.5 L19.5 38.5 L3 24.5 L24.5 22 Z', fill: '#fec405', 'stroke-linejoin': 'round', stroke: '#fec405', 'stroke-width': '3' }),
          el('path', { d: 'M33 10 L38 23.5 L33 40 Z', fill: '#fed659' })
        ])
      ])
    ]);
  }

  function buildLeafCluster(viewBox, leaves, stems, buds, clusterAmp, clusterSeed, leafOffset, clusterOrigin) {
    const TONES = {
      dark: { fill: '#28633c', light: '#336f45', vein: '#6f9f6a' },
      mid:  { fill: '#428458', light: '#4f9466', vein: '#8fbb84' }
    };

    const leavesGrp = el('g', { id: 'leaves' });
    leaves.forEach((leaf, i) => {
      const tone = TONES[leaf.tone];
      const hoverLeaf = el('g', { class: 'lm-leaf-hover' }, [
        el('path', { d: leafPath(leaf.len, leaf.half), fill: tone.fill }),
        el('path', { d: halfPath(leaf.len, leaf.half), fill: tone.light }),
        el('path', { d: `M0 0 L0 ${-leaf.len * 0.9}`, stroke: tone.vein, 'stroke-width': '1.5', 'stroke-linecap': 'round' })
      ]);
      const swayLeaf = el('g', swayAttrs(4, i + leafOffset), [hoverLeaf]);
      leavesGrp.appendChild(el('g', { transform: `translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle})` }, [swayLeaf]));
    });

    const inner = [];
    if (stems) inner.push(stems);
    inner.push(leavesGrp);
    if (buds) inner.push(buds);

    const cluster = el('g', {
      class: 'lm-sway',
      style: `--lm-amp:${clusterAmp}deg;--lm-sway-dur:${(2 + (clusterSeed % 5) * 0.7).toFixed(2)}s;--lm-sway-delay:${(-((clusterSeed % 4) * 0.25)).toFixed(2)}s;transform-origin:${clusterOrigin};`
    }, inner);

    return el('svg', { viewBox, 'aria-hidden': 'true', class: 'lm-svg' }, [cluster]);
  }

  function buildLeftPlants() {
    const LEAVES = [
      { x: 46, y: 304, angle: -40, len: 128, half: 22, tone: 'dark' },
      { x: 66, y: 304, angle: -16, len: 176, half: 26, tone: 'mid' },
      { x: 92, y: 304, angle: -28, len: 150, half: 24, tone: 'dark' },
      { x: 116, y: 304, angle: -3, len: 262, half: 34, tone: 'dark' },
      { x: 142, y: 304, angle: 12, len: 206, half: 32, tone: 'mid' },
      { x: 200, y: 304, angle: 26, len: 150, half: 24, tone: 'dark' },
      { x: 176, y: 112, angle: 36, len: 112, half: 20, tone: 'dark' },
      { x: 182, y: 140, angle: 64, len: 104, half: 19, tone: 'mid' },
      { x: 232, y: 304, angle: -14, len: 96, half: 20, tone: 'mid' },
      { x: 262, y: 304, angle: 34, len: 98, half: 20, tone: 'dark' }
    ];
    const stems = el('g', { fill: 'none', stroke: '#28633c', 'stroke-width': '4', 'stroke-linecap': 'round' }, [
      el('path', { d: 'M168 304 C 168 240, 172 180, 178 120' })
    ]);
    return buildLeafCluster('0 0 300 304', LEAVES, stems, null, 2.5, 1, 0, '40% 100%');
  }

  function buildCenterLeaves() {
    const LEAVES = [
      { x: 40,  y: 207, angle: -6,  len: 168, half: 30, tone: 'mid' },
      { x: 58,  y: 207, angle: 14,  len: 120, half: 24, tone: 'dark' },
      { x: 118, y: 207, angle: 22,  len: 104, half: 24, tone: 'dark' },
      { x: 128, y: 207, angle: -18, len: 84,  half: 20, tone: 'mid' }
    ];
    return buildLeafCluster('0 0 160 207', LEAVES, null, null, 2.5, 4, 2, '45% 100%');
  }

  function buildRightPlant() {
    const LEAVES = [
      { x: 86, y: 96,  angle: -10, len: 96,  half: 26, tone: 'dark' },
      { x: 98, y: 122, angle: 34,  len: 98,  half: 25, tone: 'mid' },
      { x: 82, y: 190, angle: -38, len: 102, half: 27, tone: 'mid' },
      { x: 96, y: 212, angle: 44,  len: 100, half: 26, tone: 'dark' },
      { x: 82, y: 280, angle: -50, len: 96,  half: 25, tone: 'dark' },
      { x: 98, y: 302, angle: 50,  len: 90,  half: 24, tone: 'mid' },
      { x: 86, y: 362, angle: -60, len: 80,  half: 22, tone: 'mid' }
    ];
    const stems = el('g', { fill: 'none', stroke: '#28633c', 'stroke-width': '4.5', 'stroke-linecap': 'round' }, [
      el('path', { d: 'M100 452 C 96 330, 90 200, 86 90' })
    ]);
    const buds = el('g', { fill: '#f8c630' }, [
      el('circle', { cx: 126, cy: 402, r: 5 }),
      el('circle', { cx: 138, cy: 396, r: 4 }),
      el('circle', { cx: 144, cy: 410, r: 4.5 })
    ]);
    return buildLeafCluster('0 0 150 452', LEAVES, stems, buds, 2.5, 7, 5, '65% 100%');
  }

  function buildBirdTrail() {
    return el('svg', { viewBox: '0 0 206 96', fill: 'none', 'aria-hidden': 'true', class: 'lm-svg' }, [
      el('path', {
        d: 'M2 46 C 30 30, 60 14, 92 8 C 118 4, 128 14, 108 22 C 84 32, 82 46, 110 40 C 140 34, 132 54, 112 58 C 96 62, 108 72, 136 68 C 168 64, 196 66, 200 80 C 202 90, 190 93, 186 85',
        stroke: 'var(--color-lm-ink, #141414)',
        'stroke-width': '2.2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      })
    ]);
  }

  function buildBlueBird() {
    return el('svg', { viewBox: '0 0 190 168', 'aria-hidden': 'true', class: 'lm-svg' }, [
      el('g', { class: 'lm-bird-hover' }, [
        el('g', { class: 'lm-bird-bob' }, [
          el('g', { class: 'lm-tail-flutter', style: 'transform-box:fill-box;transform-origin:0% 12%;' }, [
            el('path', { d: 'M100 112 C 130 110, 160 104, 186 108 C 172 116, 162 120, 154 124 C 168 132, 174 140, 176 148 C 158 146, 146 142, 138 140 C 142 150, 140 160, 136 168 C 120 152, 108 134, 100 112 Z', fill: '#3a98e8' }),
            el('path', { d: 'M120 120 L 170 112 M122 128 L 160 140 M118 132 L 134 158', stroke: '#2e86d6', 'stroke-width': '1.5', opacity: '0.7' })
          ]),
          el('g', {}, [
            el('ellipse', { cx: 94, cy: 98, rx: 52, ry: 30, transform: 'rotate(-12 94 98)', fill: '#57acfa' }),
            el('path', { d: 'M50 104 C 70 122, 104 128, 130 116 C 108 136, 70 132, 50 104 Z', fill: '#8cc4fb' })
          ]),
          el('g', { class: 'lm-wing-flap', style: 'transform-box:fill-box;transform-origin:9% 90%;' }, [
            el('path', { d: 'M70 80 C 80 50, 110 20, 160 4 C 150 20, 150 30, 142 38 C 160 34, 172 36, 178 40 C 162 52, 152 58, 142 64 C 152 66, 158 72, 160 76 C 130 88, 100 92, 70 80 Z', fill: '#68b2f8' }),
            el('path', { d: 'M84 74 L 150 14 M96 80 L 166 42 M108 84 L 152 72', stroke: '#3a98e8', 'stroke-width': '1.5', opacity: '0.7' })
          ]),
          el('g', {}, [
            el('circle', { cx: 48, cy: 80, r: 25, fill: '#57acfa' }),
            el('path', { d: 'M26 75 L 1 85 L 26 91 Z', fill: '#fd744a' }),
            el('circle', { cx: 42, cy: 74, r: 3.2, fill: '#141414' })
          ])
        ])
      ])
    ]);
  }

  /**
   * Illustrated cut-paper girl seated in 3/4 profile on the centre rock:
   * high black bun, chin propped on hand, coral sweater (shifts on hover),
   * wide-leg cobalt blue trousers and white laced sneakers.
   */
  function buildGirlOnStone() {
    const svg = el('svg', { viewBox: '0 0 260 288', class: 'lm-girl-svg', role: 'img', 'aria-label': 'Bhavya Shukla illustration — hover to change sweater colour' }, [
      el('g', { id: 'lm-girl-hair-back' }, [
        // High messy bun (top-left back)
        el('path', { d: 'M62 28 C 44 26, 36 44, 46 58 C 48 68, 62 72, 74 64 C 84 56, 86 38, 76 30 C 72 24, 66 24, 62 28 Z', fill: '#19181b' }),
        el('circle', { cx: 61, cy: 36, r: 15, fill: '#1c1b1e' }),
        el('circle', { cx: 52, cy: 48, r: 12, fill: '#18171a' }),
        // Rounded dark hair mass behind head & neck
        el('path', { d: 'M66 44 C 72 22, 118 18, 134 40 C 142 56, 138 82, 122 92 C 102 104, 72 102, 64 82 C 58 68, 60 54, 66 44 Z', fill: '#18171a' }),
        // Loose wisp curl at nape
        el('path', { d: 'M68 88 C 63 94, 66 101, 74 99', fill: 'none', stroke: '#18171a', 'stroke-width': '2.2', 'stroke-linecap': 'round' })
      ]),
      el('g', { id: 'lm-girl-legs-back' }, [
        // Far leg in deeper cobalt blue
        el('path', { d: 'M128 188 C 148 156, 174 146, 188 154 C 204 164, 218 192, 224 214 L 184 226 C 176 210, 168 198, 152 198 Z', fill: '#0b409c' }),
        // Back bare ankle
        el('path', { d: 'M198 218 L 214 214 L 222 232 L 204 236 Z', fill: '#ebb89b' }),
        // Back white sneaker
        el('path', { d: 'M198 232 C 200 227, 208 226, 216 229 L 236 239 C 244 242, 245 249, 238 251 L 198 249 C 194 248, 194 237, 198 232 Z', fill: '#f2efe7' }),
        el('path', { d: 'M196 244 C 212 246, 228 247, 242 246 C 242 250, 238 252, 232 252 L 198 250 C 195 249, 195 246, 196 244 Z', fill: '#e0dcd2' }),
        el('path', { d: 'M216 230 L 212 235 M221 232 L 217 237 M226 234 L 222 239 M231 237 L 227 241', fill: 'none', stroke: '#3a383c', 'stroke-width': '1.8', 'stroke-linecap': 'round' })
      ]),
      el('g', { id: 'lm-girl-sweater-back-arm' }, [
        // Propped left arm reaching up to chin
        el('path', { class: 'lm-sweater-shade', d: 'M116 116 C 128 118, 144 126, 148 142 C 150 152, 138 158, 128 150 L 116 130 Z' }),
        el('path', { class: 'lm-sweater-fill', d: 'M122 104 C 138 106, 152 124, 150 144 L 136 142 C 134 128, 126 118, 114 114 Z' })
      ]),
      el('g', { id: 'lm-girl-legs-front' }, [
        // Wide-leg bright cobalt blue trousers sitting bent at knee
        el('path', { d: 'M72 204 C 66 222, 84 234, 118 228 C 130 226, 140 220, 148 210 L 166 226 L 204 216 C 198 188, 182 158, 162 150 C 146 144, 118 154, 96 176 Z', fill: '#1154c9' }),
        // Subtle trouser fold shadow
        el('path', { d: 'M126 224 C 138 206, 152 184, 164 166 C 156 188, 152 206, 166 226 L 148 210 C 140 220, 132 224, 126 224 Z', fill: '#0b409c', opacity: '0.65' }),
        // Front bare ankle
        el('path', { d: 'M172 218 L 190 214 L 196 232 L 176 236 Z', fill: '#f4c6aa' }),
        // Front white canvas sneaker
        el('path', { d: 'M164 230 C 166 224, 174 224, 182 227 L 206 238 C 214 241, 215 248, 208 250 L 166 248 C 161 247, 161 236, 164 230 Z', fill: '#f8f5ee' }),
        el('path', { d: 'M162 243 C 178 246, 198 247, 212 245 C 212 249, 208 251, 202 251 L 165 249 C 162 248, 161 245, 162 243 Z', fill: '#e2ded4' }),
        el('path', { d: 'M183 228 L 179 233 M188 230 L 184 235 M193 232 L 189 237 M198 235 L 194 239', fill: 'none', stroke: '#3a383c', 'stroke-width': '1.8', 'stroke-linecap': 'round' })
      ]),
      el('g', { id: 'lm-girl-sweater' }, [
        // Cozy coral crewneck sweater torso sitting rounded on stone
        el('path', { class: 'lm-sweater-fill', d: 'M86 102 C 64 114, 52 154, 52 190 C 52 212, 62 220, 74 218 C 94 212, 114 190, 128 168 C 134 150, 132 122, 118 106 Q 102 100 86 102 Z' }),
        // Lower hem fold & shoulder shading
        el('path', { class: 'lm-sweater-shade', d: 'M54 198 C 60 214, 72 218, 86 212 C 102 204, 116 188, 126 170 C 110 184, 88 202, 54 198 Z', opacity: '0.55' }),
        // Near sleeve stretching forward to rest forearm over knee
        el('path', { class: 'lm-sweater-fill', d: 'M82 114 C 72 132, 76 154, 96 158 L 146 160 C 154 158, 156 144, 144 140 L 106 136 C 100 124, 96 114, 82 114 Z' }),
        // Sleeve cuff crease shadow
        el('path', { class: 'lm-sweater-shade', d: 'M84 150 C 96 158, 120 160, 146 160 L 148 154 C 122 154, 98 152, 84 144 Z', opacity: '0.35' }),
        // Crew neck rim
        el('path', { class: 'lm-sweater-shade', d: 'M86 102 Q 104 114 120 105 Q 104 120 84 108 Z', opacity: '0.7' })
      ]),
      el('g', { id: 'lm-girl-hands' }, [
        // Hand resting softly across the raised knee
        el('path', { d: 'M144 141 C 156 140, 168 145, 170 155 C 170 160, 162 162, 154 158 C 148 156, 144 154, 142 150 Z', fill: '#f6ccb2' }),
        // Propped hand cradling chin
        el('path', { d: 'M126 98 C 132 88, 142 84, 146 90 C 148 96, 140 104, 130 104 Z', fill: '#f4c6aa' })
      ]),
      el('g', { id: 'lm-girl-head' }, [
        // Neck
        el('path', { d: 'M94 84 L 114 82 L 118 108 Q 102 116 90 106 Z', fill: '#f1be9e' }),
        // Face tilted slightly up-right in 3/4 view
        el('path', { d: 'M90 54 C 92 32, 136 30, 144 54 C 150 74, 140 94, 120 96 C 104 97, 88 82, 90 54 Z', fill: '#f8d2ba' }),
        // Left ear peeking from hair
        el('circle', { cx: 88, cy: 76, r: 7.5, fill: '#f5c7ab' }),
        el('path', { d: 'M86 74 C 84 76, 86 80, 89 79', fill: 'none', stroke: '#de9f82', 'stroke-width': '1.4', 'stroke-linecap': 'round' }),
        // Soft rosy cheek blush
        el('ellipse', { cx: 112, cy: 74, rx: 7, ry: 4.5, fill: '#f39886', opacity: '0.52' }),
        // Vertical oval dark eyes looking up-right
        el('ellipse', { cx: 120, cy: 60, rx: 2.6, ry: 4.2, fill: '#171618', transform: 'rotate(-8 120 60)' }),
        el('ellipse', { cx: 136, cy: 58, rx: 2.4, ry: 3.9, fill: '#171618', transform: 'rotate(-8 136 58)' }),
        // Gentle happy closed smile
        el('path', { d: 'M126 75 Q 134 76 138 71', fill: 'none', stroke: '#c76c54', 'stroke-width': '1.7', 'stroke-linecap': 'round' }),
        // Front hair crown + parted bangs + delicate wisps
        el('path', { d: 'M82 68 C 82 38, 108 26, 132 34 C 142 38, 146 48, 144 56 C 138 44, 126 38, 114 40 C 118 52, 108 68, 92 74 Z', fill: '#19181b' }),
        el('path', { d: 'M130 34 C 142 38, 149 48, 149 60', fill: 'none', stroke: '#19181b', 'stroke-width': '1.7', 'stroke-linecap': 'round' }),
        el('path', { d: 'M98 78 C 94 86, 95 92, 100 94', fill: 'none', stroke: '#19181b', 'stroke-width': '1.5', 'stroke-linecap': 'round' })
      ])
    ]);
    return svg;
  }

  function buildGrass() {
    const GREENS = ['#28633c', '#428458', '#2f6b44', '#4f9466'];
    const GROUND = 457;
    const heightAt = (x, i) => {
      const wobble = [0, 12, -6, 16, -4, 8][i % 6];
      return x < 930 ? 44 + wobble * 0.6 : 62 + wobble;
    };
    const blade = (x, h, lean, w) =>
      `M${x - w} ${GROUND} C ${x - w * 0.4} ${GROUND - h * 0.5}, ${x + lean * 0.6} ${GROUND - h * 0.85}, ${x + lean} ${GROUND - h} C ${x + lean * 0.4} ${GROUND - h * 0.6}, ${x + w * 0.6} ${GROUND - h * 0.3}, ${x + w} ${GROUND} Z`;

    const blades = Array.from({ length: 60 }, (_, i) => {
      const x = 445 + i * 28 + ((i * 7) % 9);
      const lean = [-9, 7, -4, 11, -6, 5][i % 6];
      return { x, h: heightAt(x, i), lean, w: (x < 820 ? 8 : 6) + (i % 3), fill: GREENS[i % GREENS.length] };
    });

    const svg = el('svg', { viewBox: '430 310 1710 147', 'aria-hidden': 'true', class: 'lm-svg' }, [
      el('path', { d: 'M432 457 C 436 432, 460 422, 500 420 C 640 416, 800 416, 920 414 C 1000 414, 1300 410, 2140 412 L 2140 457 Z', fill: '#2f6b44' })
    ]);

    for (let c = 0; c < Math.ceil(blades.length / 10); c++) {
      const clump = blades.slice(c * 10, c * 10 + 10);
      const grp = el('g', swayAttrs(2, c + 20), clump.map(b => el('path', { d: blade(b.x, b.h, b.lean, b.w), fill: b.fill })));
      svg.appendChild(grp);
    }
    return svg;
  }

  function buildPinkFlower() {
    const BACK = [-78, -54, -30, -8, 14, 36, 58, 80].map((angle, i) => ({
      angle, len: [56, 70, 80, 84, 84, 78, 68, 54][i], half: 17, fill: i % 2 ? '#fd8b70' : '#fd9d82'
    }));
    const FRONT = [-56, -24, 6, 34, 62].map((angle, i) => ({
      angle, len: [44, 54, 58, 52, 42][i], half: 16, fill: i % 2 ? '#fcaf93' : '#fdbba0'
    }));
    const pPath = (len, half) =>
      `M0 0 C ${half * 1.3} ${-len * 0.25} ${half * 1.2} ${-len} 0 ${-len} C ${-half * 1.2} ${-len} ${-half * 1.3} ${-len * 0.25} 0 0 Z`;

    const backGrp = el('g', { transform: 'translate(71 108)' }, BACK.map(p =>
      el('g', { transform: `rotate(${p.angle})` }, [
        el('path', { d: pPath(p.len, p.half), fill: p.fill }),
        el('path', { d: `M0 -8 L0 ${-p.len * 0.82}`, stroke: '#f2705a', 'stroke-width': '1.3', opacity: '0.55' })
      ])
    ));
    const frontGrp = el('g', { transform: 'translate(71 110)' }, FRONT.map(p =>
      el('g', { transform: `rotate(${p.angle})` }, [
        el('path', { d: pPath(p.len, p.half), fill: p.fill }),
        el('path', { d: `M0 -6 L0 ${-p.len * 0.78}`, stroke: '#f58e76', 'stroke-width': '1.2', opacity: '0.6' })
      ])
    ));

    const bloom = el('g', { class: 'lm-pop-flower', style: 'transform-origin:50% 90%;' }, [backGrp, frontGrp]);
    const whole = el('g', swayAttrs(5, 6), [
      el('g', { fill: 'none', stroke: '#28633c', 'stroke-width': '4', 'stroke-linecap': 'round' }, [
        el('path', { d: 'M70 110 C 70 130, 72 146, 74 160' })
      ]),
      bloom,
      el('g', {}, [
        el('path', { d: 'M70 126 C 50 110, 20 108, 6 118 C 22 136, 52 140, 70 126 Z', fill: '#428458' }),
        el('path', { d: 'M72 128 C 92 112, 124 110, 138 120 C 122 138, 92 142, 72 128 Z', fill: '#2f6b44' })
      ])
    ]);
    return el('svg', { viewBox: '0 0 142 160', 'aria-hidden': 'true', class: 'lm-svg' }, [whole]);
  }

  function buildDaisy(cx, cy, petals, len, half, core, fill = '#ffffff', stroke = '#e6e3da') {
    const children = [];
    for (let i = 0; i < petals; i++) {
      children.push(el('path', {
        d: petal(len, half),
        transform: `rotate(${(360 / petals) * i + 12})`,
        fill,
        stroke: stroke || 'none',
        'stroke-width': '1.4'
      }));
    }
    children.push(el('circle', { r: core, fill: '#fec108' }));
    children.push(el('circle', { r: core * 0.45, cx: -core * 0.2, cy: -core * 0.2, fill: '#fed659' }));
    return el('g', { transform: `translate(${cx} ${cy})` }, children);
  }

  function buildWhiteFlowers() {
    const whole = el('g', swayAttrs(3, 2), [
      el('g', { fill: 'none', stroke: '#2f6b44', 'stroke-width': '4', 'stroke-linecap': 'round' }, [
        el('path', { d: 'M107 70 C 104 120, 98 160, 94 210' }),
        el('path', { d: 'M37 128 C 40 160, 46 186, 50 210' })
      ]),
      el('g', {}, [
        el('path', { d: 'M100 150 C 116 130, 140 128, 150 134 C 138 150, 116 156, 100 150 Z', fill: '#428458' }),
        el('path', { d: 'M44 176 C 30 160, 12 158, 4 164 C 14 178, 32 182, 44 176 Z', fill: '#28633c' })
      ]),
      el('g', { class: 'lm-pop-flower' }, [buildDaisy(107, 56, 6, 48, 20, 11)]),
      el('g', { class: 'lm-pop-flower' }, [buildDaisy(37, 116, 5, 30, 13, 7)])
    ]);
    return el('svg', { viewBox: '0 0 164 210', 'aria-hidden': 'true', class: 'lm-svg' }, [whole]);
  }

  function buildSmallFlowers() {
    return el('svg', { viewBox: '0 0 190 61', 'aria-hidden': 'true', class: 'lm-svg' }, [
      el('g', swayAttrs(4, 8), [
        el('g', { fill: 'none', stroke: '#2f6b44', 'stroke-width': '3', 'stroke-linecap': 'round' }, [el('path', { d: 'M32 46 C 32 52, 33 57, 34 61' })]),
        el('path', { d: 'M33 56 C 24 50, 14 50, 10 54 C 16 59, 26 60, 33 56 Z', fill: '#428458' }),
        el('g', { class: 'lm-pop-flower' }, [buildDaisy(32, 38, 5, 17, 8, 5, '#ffffff', '#e6e3da')])
      ]),
      el('g', swayAttrs(4, 9), [
        el('g', { fill: 'none', stroke: '#2f6b44', 'stroke-width': '3', 'stroke-linecap': 'round' }, [el('path', { d: 'M154 44 C 155 51, 155 56, 156 61' })]),
        el('path', { d: 'M155 54 C 164 47, 175 47, 180 51 C 173 57, 162 58, 155 54 Z', fill: '#2f6b44' }),
        el('g', { class: 'lm-pop-flower' }, [buildDaisy(154, 36, 6, 15, 7, 4.5, '#fd9d82', null)])
      ])
    ]);
  }

  function buildMeadowFlowers() {
    const GROUND = 457;
    const FLOWERS = [
      { x: -97,  y: 376, petals: 5, len: 14, half: 7,   fill: '#ffffff', stroke: '#e6e3da', core: 4,   leaf: 'right', sway: 4,   seed: 10 },
      { x: -28,  y: 431, petals: 6, len: 11, half: 5.5, fill: '#fec430', core: 3.5, leaf: 'left',  sway: 4.5, seed: 11 },
      { x: 548,  y: 418, petals: 6, len: 12, half: 6,   fill: '#fd9d82', core: 3.8, leaf: 'right', sway: 4.5, seed: 16 },
      { x: 618,  y: 424, petals: 5, len: 13, half: 6.5, fill: '#ffffff', stroke: '#e6e3da', core: 4,   leaf: 'left',  sway: 4,   seed: 17 },
      { x: 822,  y: 408, petals: 6, len: 17, half: 8,   fill: '#fd9d82', core: 5,   leaf: 'left',  sway: 4,   seed: 12 },
      { x: 1224, y: 417, petals: 5, len: 18, half: 8.5, fill: '#ffffff', stroke: '#e6e3da', core: 5.5, leaf: 'right', sway: 4,   seed: 13 },
      { x: 1456, y: 282, petals: 5, len: 22, half: 10,  fill: '#c39cf0', core: 6,   leaf: 'left',  sway: 3,   seed: 14 },
      { x: 1489, y: 411, petals: 6, len: 14, half: 6.5, fill: '#fd9d82', core: 4,   leaf: 'right', sway: 4.5, seed: 15 }
    ];

    const svg = el('svg', { viewBox: '-240 0 1904 457', 'aria-hidden': 'true', class: 'lm-svg' });
    FLOWERS.forEach(f => {
      const y = f.y + (GROUND - f.y) * 0.55;
      const dir = f.leaf === 'left' ? -1 : 1;
      const leafD = `M${f.x} ${y} C ${f.x + dir * 10} ${y - 9}, ${f.x + dir * 22} ${y - 8}, ${f.x + dir * 26} ${y - 2} C ${f.x + dir * 18} ${y + 4}, ${f.x + dir * 8} ${y + 4}, ${f.x} ${y} Z`;
      const grp = el('g', swayAttrs(f.sway, f.seed), [
        el('path', { d: `M${f.x} ${f.y + 4} C ${f.x - 1} ${f.y + (GROUND - f.y) * 0.4}, ${f.x + 2} ${f.y + (GROUND - f.y) * 0.7}, ${f.x + 1} ${GROUND}`, fill: 'none', stroke: '#2f6b44', 'stroke-width': '3', 'stroke-linecap': 'round' }),
        el('path', { d: leafD, fill: '#428458' }),
        el('g', { class: 'lm-pop-flower' }, [buildDaisy(f.x, f.y, f.petals, f.len, f.half, f.core, f.fill, f.stroke)])
      ]);
      svg.appendChild(grp);
    });
    return svg;
  }

  function buildSun() {
    const CENTER = { x: 118, y: 96 };
    const OUTER = [104, 92, 108, 96, 102, 90, 106, 98, 94];
    const INNER = 54;
    const pts = Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? OUTER[i / 2] : INNER;
      return `${(CENTER.x + Math.cos(a) * r).toFixed(1)},${(CENTER.y + Math.sin(a) * r).toFixed(1)}`;
    }).join(' ');

    return el('svg', { viewBox: '0 0 232 196', 'aria-hidden': 'true', class: 'lm-svg' }, [
      el('g', { class: 'lm-pop-sun', style: `transform-box:view-box;transform-origin:${CENTER.x}px ${CENTER.y}px;` }, [
        el('g', {}, [
          el('g', { class: 'lm-sun-spin', style: `transform-box:view-box;transform-origin:${CENTER.x}px ${CENTER.y}px;` }, [
            el('polygon', { points: pts, fill: '#fec405', stroke: '#fec405', 'stroke-width': '4', 'stroke-linejoin': 'round' })
          ]),
          el('circle', { cx: CENTER.x, cy: CENTER.y, r: 58, fill: '#fec405' }),
          el('path', { d: 'M78 70 C 90 50, 118 42, 140 48 C 116 54, 96 62, 78 70 Z', fill: '#fed659' })
        ]),
        el('g', { id: 'lm-sun-eyes', fill: '#141414' }, [
          el('ellipse', { cx: 102, cy: 106, rx: 6.5, ry: 13 }),
          el('ellipse', { cx: 132, cy: 106, rx: 6.5, ry: 13 })
        ])
      ])
    ]);
  }

  function buildEyeCard() {
    return el('svg', { viewBox: '0 0 200 176', 'aria-hidden': 'true', class: 'lm-svg' }, [
      el('g', { class: 'lm-eye-card' }, [
        el('rect', { x: 6, y: 14, width: 188, height: 162, rx: 3, fill: '#f8ede0', stroke: '#ece0cf', 'stroke-width': '1.5' }),
        el('rect', { x: 16, y: 2, width: 30, height: 42, rx: 2, fill: '#fdd15f', opacity: '0.92', transform: 'rotate(-14 31 23)' }),
        el('g', { fill: 'none', stroke: '#141414', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [
          el('path', { d: 'M56 60 C 80 44, 118 42, 146 56', 'stroke-width': '6' }),
          el('path', { d: 'M50 104 C 80 122, 124 122, 152 102', 'stroke-width': '2.5' }),
          el('g', { class: 'lm-eye-open', style: 'transform-box:view-box;transform-origin:104px 114px;' }, [
            el('path', { d: 'M46 104 C 72 74, 124 70, 156 100', 'stroke-width': '4' }),
            el('circle', { cx: 104, cy: 98, r: 18, fill: '#141414', stroke: 'none' }),
            el('circle', { cx: 110, cy: 92, r: 4, fill: '#f8ede0', stroke: 'none' })
          ]),
          el('g', { 'stroke-width': '2.2' }, [
            el('path', { d: 'M64 114 L 58 126' }),
            el('path', { d: 'M78 119 L 74 132' }),
            el('path', { d: 'M94 121 L 92 134' }),
            el('path', { d: 'M110 121 L 111 134' }),
            el('path', { d: 'M126 118 L 129 130' }),
            el('path', { d: 'M140 112 L 145 123' })
          ])
        ])
      ])
    ]);
  }

  const BUILDERS = {
    groundBack: buildGroundBack,
    waves: buildBlueWaves,
    ground: buildGroundFront,
    yellowCircle: buildYellowCircle,
    star: buildStar,
    leftPlants: buildLeftPlants,
    centerLeaves: buildCenterLeaves,
    birdTrail: buildBirdTrail,
    bird: buildBlueBird,
    girl: buildGirlOnStone,
    grass: buildGrass,
    pinkFlowerStone: buildPinkFlower,
    whiteFlowersStone: buildWhiteFlowers,
    rightPlant: buildRightPlant,
    rightPlants: buildLeftPlants,
    whiteFlowersRight: buildWhiteFlowers,
    pinkFlowerRight: buildPinkFlower,
    meadowFlowers: buildMeadowFlowers,
    sun: buildSun,
    eyeCard: buildEyeCard,
    whiteFlowers: buildWhiteFlowers,
    smallFlowers: buildSmallFlowers,
    pinkFlower: buildPinkFlower
  };

  function initBrushaHero() {
    const hero = document.getElementById('hero-brusha');
    const stage = document.getElementById('lm-illustration');
    if (!hero || !stage || stage.dataset.lmMounted) return;
    stage.dataset.lmMounted = 'true';

    let artworkIdx = 0;
    let detailIdx = 0;

    for (const [name, slot] of Object.entries(LAYOUT)) {
      const pieceWrap = htm('div', 'lm-enter lm-slot' + (slot.minor ? ' lm-minor' : ''), {
        left: `${(slot.x / FRAME.w) * 100}%`,
        top: `${(slot.y / FRAME.h) * 100}%`,
        width: `${(slot.w / FRAME.w) * 100}%`
      });

      if (slot.rotate) pieceWrap.style.rotate = `${slot.rotate}deg`;
      if (slot.flip) pieceWrap.style.transform = 'scaleX(-1)';

      let delay = 0.22 + artworkIdx * 0.015;
      let yOffset = '32px';
      let dur = '0.65s';
      let scale = '1';

      if (slot.enter === 'sun') {
        delay = 0.2;
        yOffset = '-180px';
        dur = '1.05s';
      } else if (slot.enter === 'figure') {
        delay = 0.42;
        yOffset = '28px';
        scale = '0.97';
      } else if (slot.enter === 'detail') {
        delay = 0.48 + detailIdx * 0.05;
        yOffset = '16px';
        detailIdx++;
      } else {
        artworkIdx++;
      }

      pieceWrap.style.setProperty('--lm-delay', `${delay}s`);
      pieceWrap.style.setProperty('--lm-y', yOffset);
      pieceWrap.style.setProperty('--lm-dur', dur);
      pieceWrap.style.setProperty('--lm-s', scale);

      const inner = htm('div', slot.bare ? 'lm-bare' : (
        'lm-piece' + (slot.wide ? ' lm-piece-wide' : '') + (slot.hover ? ' lm-touchable' : '')
      ));

      if (name === 'girl') {
        inner.className = 'lm-girl-interactive';
      }

      const builder = BUILDERS[name];
      if (builder) inner.appendChild(builder());
      pieceWrap.appendChild(inner);
      stage.appendChild(pieceWrap);
    }

    // Cursor gaze tracking for the sun's eyes
    const eyes = document.getElementById('lm-sun-eyes');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (eyes && !prefersReduced && finePointer) {
      let tx = 0, ty = 0, cx = 0, cy = 0;
      let active = false;
      let raf = 0;
      let heroRect = hero.getBoundingClientRect();
      let rectStale = false;

      const markStale = () => { rectStale = true; };
      window.addEventListener('resize', markStale, { passive: true });
      window.addEventListener('scroll', markStale, { passive: true });

      function tick() {
        cx += (tx - cx) * 0.14;
        cy += (ty - cy) * 0.14;
        eyes.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
        if (Math.abs(tx - cx) > 0.04 || Math.abs(ty - cy) > 0.04 || active) {
          raf = requestAnimationFrame(tick);
        } else {
          raf = 0;
        }
      }

      hero.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        if (rectStale) {
          heroRect = hero.getBoundingClientRect();
          rectStale = false;
        }
        const nx = Math.max(-1, Math.min(1, ((e.clientX - heroRect.left) / heroRect.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((e.clientY - heroRect.top) / heroRect.height) * 2 - 1));
        tx = nx * 7;
        ty = ny * 4;
        active = true;
        if (!raf) raf = requestAnimationFrame(tick);
      }, { passive: true });

      hero.addEventListener('pointerleave', () => {
        tx = 0;
        ty = 0;
        active = false;
        if (!raf) raf = requestAnimationFrame(tick);
      }, { passive: true });
    }

    // Pause idle meadow loops when offscreen or tab hidden
    let onScreen = true;
    function syncLoops() {
      stage.dataset.loops = (onScreen && !document.hidden && !prefersReduced) ? 'run' : 'rest';
    }
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      syncLoops();
    });
    io.observe(stage);
    document.addEventListener('visibilitychange', syncLoops);
    syncLoops();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBrushaHero);
  } else {
    initBrushaHero();
  }
})();
