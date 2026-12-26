/* All paths come from this local catalog. Session files only carry stable IDs. */
(() => {
  if (window.MorphixVectors) return;
  const items = [],
    byId = new Map();
  let group = 'Basic';
  function add(id, name, path, tags = '', faces = []) {
    const item = { id, name, group, path, faces, search: [id, name, group, tags].join(' ').toLowerCase() };
    byId.set(id, item);
    items.push(item);
  }
  const ring = (n, inner = 1, phase = -Math.PI / 2, rx = 48, ry = 48, cy = 50) => {
    const points = Array.from({ length: n }, (_, i) => {
      const a = phase + (2 * Math.PI * i) / n,
        r = i % 2 ? inner : 1;
      return [50 + r * rx * Math.cos(a), cy + r * ry * Math.sin(a)];
    });
    for (const axis of [0, 1]) {
      const lo = Math.min(...points.map((p) => p[axis])),
        hi = Math.max(...points.map((p) => p[axis]));
      for (const p of points) p[axis] = +((100 * (p[axis] - lo)) / (hi - lo)).toFixed(2);
    }
    return points;
  };
  const poly = (pts) => 'M' + pts.join('L') + 'Z';
  const circle = 'M50 0A50 50 0 1 0 50 100A50 50 0 1 0 50 0Z';
  add('rect', 'Rectangle', 'M0 0H100V100H0Z', 'square box rounded');
  add('ellipse', 'Ellipse', circle, 'circle oval round');
  add('triangle', 'Triangle', 'M50 0L100 100H0Z', 'polygon');
  add('line', 'Line', 'M0 100L100 0', 'diagonal slash');
  add('diamond', 'Diamond', 'M50 0L100 50L50 100L0 50Z', 'rhombus decision');
  add('capsule', 'Capsule', 'M25 0H75A25 50 0 0 1 75 100H25A25 50 0 0 1 25 0Z', 'pill stadium');
  add('rightTriangle', 'Right triangle', 'M0 0L100 100H0Z');
  add('inverted', 'Inverted triangle', 'M0 0H100L50 100Z', 'down');
  add('trapezoid', 'Trapezoid', 'M20 0H80L100 100H0Z', 'trapezium');
  add('slant', 'Parallelogram', 'M25 0H100L75 100H0Z', 'data');
  add('kite', 'Kite', 'M50 0L100 32L50 100L0 32Z');
  add('ring', 'Ring', circle + 'M50 20A30 30 0 1 1 50 80A30 30 0 1 1 50 20Z', 'donut');
  add('arc', 'Arch', 'M0 100V50A50 50 0 0 1 100 50V100Z');
  add('semi', 'Semicircle', 'M0 100A50 100 0 0 1 100 100Z', 'half circle');
  add('moon', 'Crescent', 'M90 0C42 9 39 86 90 100C-21 100 -21 0 90 0Z', 'moon night');
  add('pie', 'Pie', 'M50 50V0A50 50 0 1 0 100 50Z', 'chart');
  add('plus', 'Plus', 'M33 0H67V33H100V67H67V100H33V67H0V33H33Z', 'cross add');
  add(
    'cross',
    'Multiply',
    'M0 20L20 0L50 30L80 0L100 20L70 50L100 80L80 100L50 70L20 100L0 80L30 50Z',
    'close cancel x'
  );
  group = 'Polygons';
  ['Pentagon', 'Hexagon', 'Heptagon', 'Octagon', 'Nonagon', 'Decagon', 'Hendecagon', 'Dodecagon'].forEach(
    (name, i) =>
      add(name.toLowerCase(), name, poly(ring(i + 5, 1, i % 2 ? 0 : -Math.PI / 2)), i + 5 + ' sides polygon')
  );
  group = 'Stars';
  for (const n of [4, 5, 6, 7, 8, 9, 10, 12, 16, 20, 24, 32])
    add(
      n === 5 ? 'star' : 'star' + n,
      n + ' point star',
      poly(ring(n * 2, n === 4 ? 0.26 : n === 5 ? 0.4 : 0.54)),
      'sparkle'
    );
  for (const n of [6, 8, 10, 12, 16, 20, 24, 32])
    add('burst' + n, n + ' point burst', poly(ring(n * 2, 0.81)), 'seal badge sun');
  for (const n of [4, 5, 6, 8, 10, 12]) {
    const pts = ring(n * 2, 0.61),
      pairs = pts
        .map(([x, y], i) =>
          i % 2 ? 'L' + x + ',' + y : 'Q' + (2 * x - 50) + ',' + (2 * y - 50) + ' ' + pts[i + 1]
        )
        .filter((_, i) => !(i % 2));
    add('bloom' + n, n + ' petal flower', 'M' + pts.at(-1) + pairs.join('') + 'Z', 'floral bloom');
  }
  group = 'Arrows';
  for (const [i, dir] of ['Right', 'Down', 'Left', 'Up'].entries()) {
    const turn = (a) =>
      a.map(
        ([x, y]) =>
          [
            [x, y],
            [100 - y, x],
            [100 - x, 100 - y],
            [y, 100 - x],
          ][i]
      );
    for (const [name, pts] of [
      [
        'Arrow',
        [
          [0, 27],
          [57, 27],
          [57, 0],
          [100, 50],
          [57, 100],
          [57, 73],
          [0, 73],
        ],
      ],
      [
        'Chevron',
        [
          [0, 0],
          [46, 0],
          [100, 50],
          [46, 100],
          [0, 100],
          [54, 50],
        ],
      ],
      [
        'Ribbon',
        [
          [0, 0],
          [72, 0],
          [100, 50],
          [72, 100],
          [0, 100],
          [28, 50],
        ],
      ],
      [
        'Pointer',
        [
          [0, 0],
          [100, 50],
          [0, 100],
          [26, 50],
        ],
      ],
    ])
      add(name.toLowerCase() + dir, dir + ' ' + name.toLowerCase(), poly(turn(pts)), 'direction arrow');
  }
  add('both', 'Horizontal double arrow', 'M0 50L26 0V28H74V0L100 50L74 100V72H26V100Z');
  add('bothV', 'Vertical double arrow', 'M50 0L100 26H72V74H100L50 100L0 74H28V26H0Z');
  add('bend', 'Turn arrow', 'M0 100V45Q0 22 25 22H60V0L100 36L60 72V50H30V100Z', 'elbow');
  add('return', 'Return arrow', 'M0 38L43 0V22Q100 20 100 100Q78 54 43 56V78Z', 'back undo');
  group = 'Symbols';
  const symbols = {
    heart: [
      'Heart',
      'M50 100C40 87 0 60 0 28C0 -5 37 -9 50 17C63 -9 100 -5 100 28C100 60 60 87 50 100Z',
      'love favorite',
    ],
    cloud: [
      'Cloud',
      'M22 96C-9 96 -6 50 14 47C9 18 34 12 43 20C57 -11 92 10 86 45C107 46 104 96 83 96Z',
      'weather',
    ],
    bolt: ['Lightning bolt', 'M54 0H92L60 39H100L23 100L40 57H0Z', 'flash energy'],
    drop: ['Droplet', 'M50 0C42 19 9 43 9 62A41 38 0 0 0 91 62C91 43 58 19 50 0Z', 'rain water'],
    shield: ['Shield', 'M50 0L96 15V49Q93 83 50 100Q7 83 4 49V15Z', 'privacy security'],
    tick: ['Check mark', 'M0 52L16 34L40 59L84 1L100 18L40 99Z', 'tick done'],
    pin: [
      'Location pin',
      'M50 100Q8 57 8 36A42 36 0 0 1 92 36Q92 57 50 100ZM50 19A17 17 0 1 1 50 53A17 17 0 1 1 50 19Z',
      'map marker',
    ],
    home: ['House', 'M0 45L50 0L100 45H88V100H60V64H40V100H12V45Z', 'home building'],
    crown: ['Crown', 'M0 12L26 46L50 0L74 46L100 12L88 92H12Z', 'king royal'],
    leaf: ['Leaf', 'M5 95Q-15 20 96 2Q110 105 5 95ZM5 95L70 31', 'plant'],
    bookmark: ['Bookmark', 'M5 0H95V100L50 75L5 100Z', 'save'],
    puzzle: ['Puzzle piece', 'M0 25H32C5 -9 85 -9 58 25H88V53C110 29 110 100 88 77V100H0V76C27 99 27 31 0 55Z'],
    music: [
      'Music note',
      'M31 74V16L98 0V76C98 98 63 99 62 82C61 70 75 65 84 68V26L45 35V82C45 104 4 106 4 89Q4 71 31 74Z',
      'audio',
    ],
    lock: ['Lock', 'M7 40H19V28A31 28 0 0 1 81 28V40H93V100H7ZM35 40H65V28A15 14 0 0 0 35 28Z', 'secure'],
    camera: ['Camera', 'M0 20H25L35 4H65L75 20H100V95H0ZM50 32A24 24 0 1 1 50 80A24 24 0 1 1 50 32Z', 'photo'],
    flag: ['Flag', 'M1 100V2H100L79 30L100 60H9V100Z', 'banner'],
    key: ['Key', 'M56 54A30 30 0 1 1 45 43L99 0V29H85V41H72ZM28 59A10 10 0 1 1 28 79A10 10 0 1 1 28 59Z'],
    bell: [
      'Bell',
      'M7 80Q19 66 19 49Q19 16 42 12A8 8 0 0 1 58 12Q81 16 81 49Q81 66 93 80ZM38 87A12 12 0 0 0 62 87Z',
      'notification',
    ],
  };
  for (const [id, args] of Object.entries(symbols)) add(id, ...args);
  group = 'Diagrams';
  for (const [id, name, path] of [
    ['bubble', 'Speech bubble', 'M11 0H89Q100 0 100 12V64Q100 76 88 76H45L16 100L21 76H11Q0 76 0 64V12Q0 0 11 0Z'],
    ['callout', 'Oval callout', 'M21 72A50 41 0 1 1 50 82L10 100Z'],
    ['tag', 'Price tag', 'M0 0H70L100 50L70 100H0ZM75 41A9 9 0 1 1 75 59A9 9 0 1 1 75 41Z'],
    ['document', 'Document', 'M0 0H100V86C64 58 36 120 0 90Z'],
    ['fold', 'Folded note', 'M0 0H72L100 28V100H0ZM72 0V28H100'],
    ['process', 'Subprocess', 'M0 0H100V100H0ZM14 0V100M86 0V100'],
    ['delay', 'Delay', 'M0 0H54A46 50 0 0 1 54 100H0Z'],
    ['input', 'Manual input', 'M0 24L100 0V100H0Z'],
    ['offpage', 'Page connector', 'M0 0H100V72L50 100L0 72Z'],
    ['display', 'Display', 'M20 0H82Q118 50 82 100H20L0 50Z'],
    ['folder', 'Folder', 'M0 0H36L49 16H100V100H0Z'],
    ['frame', 'Frame', 'M0 0H100V100H0ZM14 16H86V84H14Z'],
    ['target', 'Target', 'M50 0V100M0 50H100M50 12A38 38 0 1 1 50 88A38 38 0 1 1 50 12Z'],
    ['hourglass', 'Hourglass', 'M0 0H100L0 100H100Z'],
    ['funnel', 'Funnel', 'M0 0H100L62 56V90L38 100V56Z'],
  ])
    add(id, name, path, 'flowchart' + (['bubble', 'callout'].includes(id) ? ' chat message' : ''));
  group = '3D';
  // Projected solids use closed faces and relative tints. They stay sharp at any size.
  const solid = (id, name, faces, tags = '') => add(id, name, '', 'solid isometric volume ' + tags, faces);
  solid(
    'cube',
    'Cube',
    ['M4 25L50 0L96 25L50 50Z', 'M4 25L50 50V100L4 75Z', 'M50 50L96 25V75L50 100Z'],
    'box block'
  );
  solid(
    'box',
    'Cuboid',
    ['M0 23L26 0H100L74 23Z', 'M0 23H74V100H0Z', 'M74 23L100 0V77L74 100Z'],
    'box rectangular prism'
  );
  solid('pyramid', 'Pyramid', ['M50 0L0 72L61 100Z', 'M50 0L61 100L100 71Z']);
  solid('tetra', 'Tetrahedron', ['M27 0L0 89L100 100Z', 'M27 0L100 100L89 27Z'], 'triangle pyramid');
  solid('prism', 'Triangular prism', ['M25 25L74 0L100 73L50 100Z', 'M25 25L50 100H0Z']);
  solid(
    'cylinder',
    'Cylinder',
    ['M0 17V83A50 17 0 0 0 100 83V17Z', 'M0 17A50 17 0 1 0 100 17A50 17 0 1 0 0 17Z'],
    'database drum'
  );
  solid('cone', 'Cone', ['M50 0L100 81C100 106 0 106 0 81Z', 'M50 0L100 81Q96 99 56 99Z']);
  solid(
    'sphere',
    'Sphere',
    [circle, 'M12 80C65 108 95 48 80 10A50 50 0 0 1 12 80Z', 'M16 40Q20 17 46 13Q24 25 16 40Z'],
    'ball globe'
  );
  solid(
    'gem',
    'Gemstone',
    ['M0 34L23 0H77L100 34L50 100Z', 'M0 34H100L50 100Z', 'M23 0L36 34L50 100L65 34L77 0Z'],
    'diamond jewel crystal'
  );
  solid('octa', 'Octahedron', [
    'M50 0L0 52L60 62Z',
    'M50 0L60 62L100 42Z',
    'M0 52L60 62L50 100Z',
    'M60 62L50 100L100 42Z',
  ]);
  solid(
    'steps',
    'Staircase',
    ['M0 72L20 58H40V30H66V0H100L80 14H60V44H35V72Z', 'M0 72H35V44H60V14H80V100H0Z', 'M80 14L100 0V86L80 100Z'],
    'stairs'
  );
  solid(
    'pipe',
    'Tube',
    [
      'M0 20V80A50 20 0 0 0 100 80V20Z',
      'M0 20A50 20 0 1 0 100 20A50 20 0 1 0 0 20ZM20 20A30 10 0 1 1 80 20A30 10 0 1 1 20 20Z',
    ],
    'pipe hollow cylinder'
  );
  for (const n of [5, 6, 8, 10]) {
    const top = ring(n, 1, 0).map(([x, y]) => [x, y * 0.36]);
    const front = top.slice(0, Math.floor(n / 2) + 1);
    if (n % 2) front.push(top[Math.ceil(n / 2)]);
    const sides = front
      .slice(1)
      .map(([x, y], i) => poly([front[i], [x, y], [x, y + 64], [front[i][0], front[i][1] + 64]]));
    const label = { 5: 'Pentagonal', 6: 'Hexagonal', 8: 'Octagonal', 10: 'Decagonal' }[n];
    solid('prism' + n, label + ' prism', [poly(top), ...sides]);
    solid(
      'pyramid' + n,
      label + ' pyramid',
      front.slice(1).map(([x, y], i) =>
        poly([
          [50, 0],
          [x, y + 64],
          [front[i][0], front[i][1] + 64],
        ])
      )
    );
  }

  function shape(d, w, h) {
    const item = byId.get(d.kind) || items[0],
      sw = Number(d.sw) || 2,
      p = sw / 2;
    const color = d.stroke || d.fill || '#ef4444',
      fill = d.fill || 'none';
    const attrs =
      'stroke="' +
      (d.stroke || (!d.fill ? color : 'none')) +
      '" stroke-width="' +
      sw +
      '" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"';
    const W = Math.max(1, w - sw),
      H = Math.max(1, h - sw);
    if (item.id === 'rect')
      return (
        '<rect x="' +
        p +
        '" y="' +
        p +
        '" width="' +
        W +
        '" height="' +
        H +
        '" rx="' +
        (d.rad ?? 3) +
        '" fill="' +
        fill +
        '" ' +
        attrs +
        '/>'
      );
    if (item.id === 'line')
      return (
        '<path d="M' +
        p +
        ' ' +
        (h - p) +
        'L' +
        (w - p) +
        ' ' +
        p +
        '" stroke="' +
        color +
        '" stroke-width="' +
        sw +
        '" stroke-linecap="round"/>'
      );
    const paths = item.faces.length ? item.faces : [item.path];
    return (
      '<g transform="translate(' +
      p +
      ' ' +
      p +
      ') scale(' +
      W / 100 +
      ' ' +
      H / 100 +
      ')" fill-rule="evenodd">' +
      paths
        .map((path, i) => {
          const shade = [0.18, 0.38, 0.68, 0.49, 0.78, 0.56][i % 6];
          const face = item.faces.length
            ? d.fill
              ? 'color-mix(in srgb,' + d.fill + ' ' + (100 - i * 8) + '%,black)'
              : color
            : fill;
          return (
            '<path d="' +
            path +
            '" fill="' +
            face +
            '" fill-opacity="' +
            (item.faces.length && !d.fill ? shade : 1) +
            '" ' +
            attrs +
            '/>'
          );
        })
        .join('') +
      '</g>'
    );
  }
  const arrows = {
    classic: 'Classic',
    open: 'Open',
    double: 'Double',
    reverse: 'Reverse',
    curve: 'Curve',
    arc: 'Arc',
    elbow: 'Elbow',
    step: 'Step',
    dot: 'Dot tail',
    bar: 'Bar tail',
    chevron: 'Chevron',
    line: 'Line',
  };
  function arrow(d) {
    let { x1, y1, x2, y2 } = d;
    const kind = d.kind || 'classic',
      c = d.color || '#ef4444',
      t = d.thick || 4;
    if (kind === 'reverse') [x1, y1, x2, y2] = [x2, y2, x1, y1];
    const dx = x2 - x1,
      dy = y2 - y1,
      L = Math.hypot(dx, dy) || 1;
    let path = 'M' + x1 + ' ' + y1,
      a = Math.atan2(dy, dx);
    if (kind === 'curve' || kind === 'arc') {
      const k = kind === 'curve' ? -0.4 : 0.4,
        x = x1 + dx / 2 - dy * k,
        y = y1 + dy / 2 + dx * k;
      path += 'Q' + x + ' ' + y + ' ';
      a = Math.atan2(y2 - y, x2 - x);
    } else if (kind === 'elbow' && Math.abs(dy) > 1) {
      path += 'H' + x2 + 'V';
      a = (Math.sign(dy) * Math.PI) / 2;
    } else if (kind === 'step' && Math.abs(dx) > 1) {
      path += 'H' + (x1 + dx / 2) + 'V' + y2 + 'H';
      a = dx > 0 ? 0 : Math.PI;
    } else path += 'L';
    path += path.endsWith('V') ? y2 : path.endsWith('H') ? x2 : x2 + ' ' + y2;
    const n = Math.min(L * 0.35, (Math.max(9, t * 3.3) * (d.headSize || 100)) / 100);
    const head = (x, y, r, tail = false) => {
      const T = 'transform="translate(' + x + ' ' + y + ') rotate(' + (r * 180) / Math.PI + ')"';
      if (tail && kind === 'dot')
        return '<circle cx="' + x + '" cy="' + y + '" r="' + n * 0.4 + '" fill="' + c + '"/>';
      if (tail && kind === 'bar')
        return (
          '<path ' + T + ' d="M0 -' + n * 0.5 + 'V' + n * 0.5 + '" stroke="' + c + '" stroke-width="' + t + '"/>'
        );
      if (kind === 'open' || kind === 'chevron')
        return (
          '<path ' +
          T +
          ' d="M-' +
          n +
          ' -' +
          n * 0.6 +
          'L0 0L-' +
          n +
          ' ' +
          n * 0.6 +
          '" fill="none" stroke="' +
          c +
          '" stroke-width="' +
          (kind === 'chevron' ? t * 1.8 : t) +
          '" stroke-linecap="round" stroke-linejoin="round"/>'
        );
      return '<path ' + T + ' d="M0 0L-' + n + ' -' + n * 0.5 + 'V' + n * 0.5 + 'Z" fill="' + c + '"/>';
    };
    return (
      '<path d="' +
      path +
      '" fill="none" stroke="' +
      c +
      '" stroke-width="' +
      t +
      '" stroke-linejoin="round" ' +
      (d.dash ? 'stroke-dasharray="' + t * 2 + ' ' + t * 2 + '"' : '') +
      '/>' +
      (kind === 'line' ? '' : head(x2, y2, a)) +
      (['double', 'dot', 'bar'].includes(kind) ? head(x1, y1, a + Math.PI, true) : '')
    );
  }
  const masks = {
    rect: 'Rectangle',
    ellipse: 'Ellipse',
    triangle: 'Triangle',
    brush: 'Brush',
    capsule: 'Pill',
    diamond: 'Diamond',
    hexagon: 'Hexagon',
    octagon: 'Octagon',
    star: 'Star',
    heart: 'Heart',
    slant: 'Slant',
    shield: 'Shield',
    bubble: 'Bubble',
    trapezoid: 'Trapezoid',
    inverted: 'Inverted',
    arch: 'Arch',
  };
  function mask(id) {
    const path = byId.get(id === 'arch' ? 'arc' : id)?.path;
    if (!path) return '';
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' +
      path +
      '"/></svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }
  window.MorphixVectors = { items, byId, shape, arrows, arrow, masks, mask };
})();
