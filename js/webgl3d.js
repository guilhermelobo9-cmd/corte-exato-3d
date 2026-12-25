(function () {
  window.CorteExato3D = window.CorteExato3D || {};

  // ---- 16 objetos 3D reais: frutas, comidas, doces, ouro, sabonete, bolo, cristal e arco-íris! ----
  const FRUITS_3D = [
    { id: 0,  key: 'watermelon', name: 'Melancia',  juice: ['#ff2e55', '#ff6b81', '#16a34a', '#f7fee7'], bounce: [1.0, 0.24, 0.34], tier: 1 },
    { id: 1,  key: 'orange',     name: 'Laranja',   juice: ['#ff7b00', '#ffb703', '#fff7ed', '#ea580c'], bounce: [1.0, 0.52, 0.1],  tier: 1 },
    { id: 2,  key: 'kiwi',       name: 'Kiwi',      juice: ['#65a30d', '#bef264', '#fef9c3', '#78350f'], bounce: [0.5, 0.85, 0.18], tier: 1 },
    { id: 8,  key: 'cheese',     name: 'Queijo',    juice: ['#facc15', '#fde047', '#d97706', '#fef3c7'], bounce: [0.98, 0.78, 0.18], tier: 1 },
    { id: 10, key: 'sushi',      name: 'Sushi',     juice: ['#fb7185', '#22c55e', '#f8fafc', '#1f2937'], bounce: [0.98, 0.44, 0.48], tier: 1 },
    { id: 3,  key: 'lemon',      name: 'Limão',     juice: ['#facc15', '#fef08a', '#fefce8', '#eab308'], bounce: [0.98, 0.88, 0.2], tier: 2 },
    { id: 4,  key: 'pitaya',     name: 'Pitaya',    juice: ['#ec4899', '#f472b6', '#ffffff', '#22c55e'], bounce: [0.94, 0.2, 0.54], tier: 2 },
    { id: 5,  key: 'apple',      name: 'Maçã',      juice: ['#dc2626', '#f87171', '#fef9c3', '#4ade80'], bounce: [0.92, 0.2, 0.22], tier: 2 },
    { id: 9,  key: 'pizza',      name: 'Pizza',     juice: ['#ef4444', '#facc15', '#d97706', '#22c55e'], bounce: [0.98, 0.42, 0.18], tier: 2 },
    { id: 12, key: 'soap',       name: 'Sabonete',  juice: ['#c4b5fd', '#5eead4', '#f9a8d4', '#ede9fe'], bounce: [0.74, 0.62, 0.98], tier: 2 },
    { id: 13, key: 'cake',       name: 'Bolo',      juice: ['#fb7185', '#5b3a29', '#fef3c7', '#f472b6'], bounce: [0.98, 0.48, 0.64], tier: 2 },
    { id: 6,  key: 'donut',      name: 'Donut',     juice: ['#f472b6', '#fbbf24', '#38bdf8', '#d69e66'], bounce: [0.98, 0.42, 0.68], tier: 3 },
    { id: 7,  key: 'mango',      name: 'Manga',     juice: ['#fb923c', '#facc15', '#ef4444', '#fde68a'], bounce: [1.0, 0.56, 0.18], tier: 3 },
    { id: 11, key: 'goldbar',    name: 'Ouro',      juice: ['#facc15', '#fde047', '#f59e0b', '#fef9c3'], bounce: [0.98, 0.82, 0.25], tier: 3 },
    { id: 14, key: 'crystal',    name: 'Rubi',      juice: ['#e11d48', '#fb7185', '#fda4af', '#ffffff'], bounce: [0.95, 0.16, 0.36], tier: 3 },
    { id: 15, key: 'gemcube',    name: 'Arco-íris', juice: ['#ef4444', '#facc15', '#22c55e', '#3b82f6'], bounce: [0.58, 0.52, 0.98], tier: 3 },
  ];

  // SDF espelhada em JS para medição real de VOLUME 3D (precisão 0.1%)
  function sdRoundBoxJS(x, y, z, bx, by, bz, r) {
    const qx = Math.abs(x) - bx, qy = Math.abs(y) - by, qz = Math.abs(z) - bz;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, Math.max(qy, qz)), 0) - r;
  }

  function sdCylinderJS(x, y, z, r, h) {
    const dx = Math.hypot(x, y) - r;
    const dy = Math.abs(z) - h;
    return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
  }

  function sdfFruitJS(type, x, y, z) {
    if (type === 0) return (Math.hypot(x / 1.0, y / 0.92, z / 0.92) - 0.92) * 0.92;
    if (type === 1) return (Math.hypot(x / 0.94, y / 0.89, z / 0.94) - 0.94) * 0.9;
    if (type === 2) return (Math.hypot(x / 1.08, y / 0.78, z / 0.78) - 0.86) * 0.8;
    if (type === 3) {
      const taper = 1.0 - 0.34 * Math.min(1.0, (x * x) / 1.18);
      return (Math.hypot(x / 1.18, y / (0.76 * taper), z / (0.76 * taper)) - 0.86) * 0.62;
    }
    if (type === 4) return (Math.hypot(x / 0.84, y / 1.02, z / 0.84) - 0.92) * 0.84;
    if (type === 5) {
      const rXZ = Math.hypot(x, z);
      const dimple = Math.exp(-rXZ * rXZ * 6.5) * 0.18 * (y > 0 ? 1.0 : 0.7);
      const narrow = 1.0 - Math.max(0, -y) * 0.18;
      return Math.hypot(rXZ / narrow, y + dimple) - 0.87;
    }
    if (type === 6) return Math.hypot(Math.hypot(x, y) - 0.62, z) - 0.34;
    if (type === 7) {
      const bend = x * x * 0.13;
      const ws = 0.82 - x * 0.13;
      return (Math.hypot(x / 1.08, (y - bend) / (0.78 * ws + 0.12), z / (0.68 * ws + 0.1)) - 0.88) * 0.7;
    }
    if (type === 8) return sdRoundBoxJS(x, y, z, 0.78, 0.62, 0.56, 0.08); // Queijo
    if (type === 9) return sdCylinderJS(x, y, z, 0.92, 0.14) - 0.04; // Pizza
    if (type === 10) return sdCylinderJS(x, y, z, 0.72, 0.52) - 0.05; // Sushi Maki
    if (type === 11) return sdRoundBoxJS(x, y, z, 0.92, 0.42, 0.44, 0.08); // Barra de Ouro
    if (type === 12) return sdRoundBoxJS(x, y, z, 0.82, 0.58, 0.42, 0.12); // Sabonete
    if (type === 13) return sdCylinderJS(x, z, y, 0.78, 0.58) - 0.05; // Bolo de Camadas (em pé!)
    if (type === 14) return (Math.abs(x) + Math.abs(y) * 0.86 + Math.abs(z) - 1.06) * 0.577; // Rubi / Octaedro
    return sdRoundBoxJS(x, y, z, 0.68, 0.68, 0.68, 0.12); // Cubo Arco-íris
  }

  const volumeCache = {};
  function getVolumePoints(type) {
    if (volumeCache[type]) return volumeCache[type];
    const pts = [];
    const N = 22;
    const bound = 1.18;
    const step = (bound * 2) / N;
    for (let ix = 0; ix < N; ix++) {
      const x = -bound + (ix + 0.5) * step;
      for (let iy = 0; iy < N; iy++) {
        const y = -bound + (iy + 0.5) * step;
        for (let iz = 0; iz < N; iz++) {
          const z = -bound + (iz + 0.5) * step;
          if (sdfFruitJS(type, x, y, z) <= 0.0) pts.push(x, y, z);
        }
      }
    }
    volumeCache[type] = { coords: new Float32Array(pts), count: pts.length / 3 };
    return volumeCache[type];
  }

  function rotMatFromEuler(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return new Float32Array([
      cz * cy,                sz * cy,                -sy,
      cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
      cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx,
    ]);
  }

  function mulMat3TVec3(m, vx, vy, vz) {
    return [
      m[0] * vx + m[1] * vy + m[2] * vz,
      m[3] * vx + m[4] * vy + m[5] * vz,
      m[6] * vx + m[7] * vy + m[8] * vz,
    ];
  }

  function mulMat3Vec3(m, vx, vy, vz) {
    return [
      m[0] * vx + m[3] * vy + m[6] * vz,
      m[1] * vx + m[4] * vy + m[7] * vz,
      m[2] * vx + m[5] * vy + m[8] * vz,
    ];
  }

  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  // ---- Fragment Shader Studio PBR 2.0 ----
  const FRAG_SRC = `
    precision highp float;
    varying vec2 vUv;

    uniform vec2 uRes;
    uniform float uTime;
    uniform int uFruitType;
    uniform int uTheme; // 0: Tropical, 1: Neon, 2: Minimal, 3: Gold, 4: Dark Fotofobia!
    uniform float uFever;
    uniform float uSliced;
    uniform float uScale;
    uniform float uZoom;
    uniform vec3 uBounceColor;
    uniform vec3 uCamCenter;

    uniform vec3 uPosA;
    uniform vec3 uPosB;
    uniform mat3 uRotA;
    uniform mat3 uRotB;
    uniform vec3 uCutPointLocal;
    uniform vec3 uCutNormalLocal;
    uniform float uMissSide;

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise3(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float n00 = mix(hash21(i.xy + i.z * 19.3), hash21(i.xy + vec2(1.0, 0.0) + i.z * 19.3), f.x);
      float n01 = mix(hash21(i.xy + vec2(0.0, 1.0) + i.z * 19.3), hash21(i.xy + vec2(1.0, 1.0) + i.z * 19.3), f.x);
      float n10 = mix(hash21(i.xy + (i.z + 1.0) * 19.3), hash21(i.xy + vec2(1.0, 0.0) + (i.z + 1.0) * 19.3), f.x);
      float n11 = mix(hash21(i.xy + vec2(0.0, 1.0) + (i.z + 1.0) * 19.3), hash21(i.xy + vec2(1.0, 1.0) + (i.z + 1.0) * 19.3), f.x);
      return mix(mix(n00, n01, f.y), mix(n10, n11, f.y), f.z);
    }

    float fbm(vec3 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 3; i++) {
        v += a * noise3(p);
        p *= 2.06;
        a *= 0.5;
      }
      return v;
    }

    float sdRoundBox(vec3 p, vec3 b, float r) {
      vec3 q = abs(p) - b;
      return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
    }

    float sdCylinderZ(vec3 p, float r, float h) {
      vec2 d = abs(vec2(length(p.xy), p.z)) - vec2(r, h);
      return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
    }

    float sdCylinderY(vec3 p, float r, float h) {
      vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
      return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
    }

    float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
      vec3 pa = p - a, ba = b - a;
      float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
      return length(pa - ba * h) - r;
    }

    float sdLeaf(vec3 p, vec3 origin) {
      vec3 q = p - origin;
      // Rotaciona suavemente para sair de lado
      float c = cos(-0.48), s = sin(-0.48);
      q.xy = mat2(c, -s, s, c) * q.xy;
      q.x -= 0.16;
      q.y -= sin(q.x * 6.5) * 0.025;
      vec3 e = q / vec3(0.24, 0.028, 0.11);
      return (length(e) - 1.0) * 0.04;
    }

    mat3 transpose3(mat3 m) {
      return mat3(
        m[0][0], m[1][0], m[2][0],
        m[0][1], m[1][1], m[2][1],
        m[0][2], m[1][2], m[2][2]
      );
    }

    // Gotinhas de orvalho (water droplets!) micro-esculpidas na casca!
    float dewDrops(vec3 p) {
      vec3 sp = p * 5.2;
      vec3 cell = fract(sp) - 0.5;
      vec3 cid = floor(sp);
      float h = hash21(cid.xy + cid.z * 41.9);
      if (h < 0.78) return 1.0;
      vec3 off = vec3(fract(h * 5.3) - 0.5, fract(h * 9.7) - 0.5, fract(h * 13.1) - 0.5) * 0.28;
      float r = 0.055 + (h - 0.78) * 0.22;
      return (length(cell - off) - r) / 5.2;
    }

    // SDF da fruta + detalhes extras (caule/folha/relevo glacê/gotinhas de orvalho!)
    // Retorna vec2(dist, subMat): 0 = fruta base, 2 = caule, 3 = folha, 4 = glacê, 5 = gotinha d'água
    vec2 fruitDetailedSdf(vec3 p) {
      float d = 10.0;
      float sub = 0.0;
      bool addDew = false;

      if (uFruitType == 0) {
        vec3 q = p / vec3(1.0, 0.92, 0.92);
        d = (length(q) - 0.92) * 0.92 + (noise3(p * 12.0) - 0.5) * 0.004;
        addDew = true;
        float stem = sdCapsule(p, vec3(0.0, 0.80, 0.0), vec3(0.04, 0.97, 0.02), 0.036);
        if (stem < d) { d = stem; sub = 2.0; addDew = false; }
      } else if (uFruitType == 1) {
        vec3 q = p / vec3(0.94, 0.89, 0.94);
        float pores = (fbm(p * 16.0) - 0.5) * 0.018;
        d = (length(q) - 0.94) * 0.9 + pores;
        addDew = true;
        float stem = sdCapsule(p, vec3(0.0, 0.78, 0.0), vec3(0.02, 0.94, 0.0), 0.034);
        float leaf = sdLeaf(p, vec3(0.02, 0.89, 0.0));
        if (stem < d) { d = stem; sub = 2.0; addDew = false; }
        if (leaf < d) { d = leaf; sub = 3.0; addDew = false; }
      } else if (uFruitType == 2) {
        vec3 q = p / vec3(1.08, 0.78, 0.78);
        float fuzz = (fbm(p * 24.0) - 0.5) * 0.018;
        d = (length(q) - 0.86) * 0.8 + fuzz;
      } else if (uFruitType == 3) {
        float taper = 1.0 - 0.34 * min(1.0, (p.x * p.x) / 1.18);
        vec3 q = p / vec3(1.18, 0.76 * taper, 0.76 * taper);
        float pores = (fbm(p * 15.0) - 0.5) * 0.015;
        d = (length(q) - 0.86) * 0.62 + pores;
        addDew = true;
        float leaf = sdLeaf(p, vec3(-0.78, 0.22, 0.0));
        if (leaf < d) { d = leaf; sub = 3.0; addDew = false; }
      } else if (uFruitType == 4) {
        vec3 q = p / vec3(0.84, 1.02, 0.84);
        float bract = sin(p.x * 5.2 + p.y * 2.1) * cos(p.z * 5.2 - p.y * 2.4);
        float bumps = smoothstep(0.15, 0.88, bract) * 0.048;
        d = (length(q) - 0.92) * 0.84 - bumps;
        float stem = sdCapsule(p, vec3(0.0, 0.88, 0.0), vec3(0.0, 1.06, 0.0), 0.042);
        if (stem < d) { d = stem; sub = 3.0; }
      } else if (uFruitType == 5) {
        float rXZ = length(p.xz);
        float dimple = exp(-rXZ * rXZ * 6.5) * 0.18 * (p.y > 0.0 ? 1.0 : 0.7);
        float narrow = 1.0 - max(0.0, -p.y) * 0.18;
        d = length(vec2(rXZ / narrow, p.y + dimple)) - 0.87;
        addDew = true;
        float stem = sdCapsule(p, vec3(0.0, 0.64, 0.0), vec3(0.09, 1.02, 0.02), 0.032);
        float leaf = sdLeaf(p, vec3(0.04, 0.84, 0.01));
        if (stem < d) { d = stem; sub = 2.0; addDew = false; }
        if (leaf < d) { d = leaf; sub = 3.0; addDew = false; }
      } else if (uFruitType == 6) {
        vec2 q = vec2(length(p.xy) - 0.62, p.z);
        d = length(q) - 0.34;
        float wave = sin(atan(p.y, p.x) * 7.0) * 0.075 + cos(atan(p.y, p.x) * 3.0) * 0.035;
        float icingD = max(d - 0.024, -(p.z + wave + 0.02));
        if (icingD < d) { d = icingD; sub = 4.0; }
      } else if (uFruitType == 7) {
        float bend = p.x * p.x * 0.13;
        float ws = 0.82 - p.x * 0.13;
        vec3 q = vec3(p.x / 1.08, (p.y - bend) / (0.78 * ws + 0.12), p.z / (0.68 * ws + 0.1));
        d = (length(q) - 0.88) * 0.7;
        addDew = true;
        float stem = sdCapsule(p, vec3(0.84, 0.24, 0.0), vec3(0.98, 0.36, 0.0), 0.032);
        if (stem < d) { d = stem; sub = 2.0; addDew = false; }
      } else if (uFruitType == 8) {
        // Queijo suíço com furos 3D esculpidos de verdade!
        d = sdRoundBox(p, vec3(0.78, 0.62, 0.56), 0.08);
        float h1 = length(p - vec3(-0.34, 0.24, 0.42)) - 0.19;
        float h2 = length(p - vec3(0.36, -0.18, 0.44)) - 0.22;
        float h3 = length(p - vec3(0.08, 0.48, 0.04)) - 0.18;
        float h4 = length(p - vec3(-0.46, -0.26, -0.18)) - 0.21;
        d = max(d, -min(min(h1, h2), min(h3, h4)));
      } else if (uFruitType == 9) {
        // Pizza com borda mais gordinha!
        d = sdCylinderZ(p, 0.92, 0.14) - 0.04;
      } else if (uFruitType == 10) {
        // Sushi Maki
        d = sdCylinderZ(p, 0.72, 0.52) - 0.05;
      } else if (uFruitType == 11) {
        // Barra de Ouro chanfrada
        d = sdRoundBox(p, vec3(0.92, 0.42, 0.44), 0.08);
      } else if (uFruitType == 12) {
        // Sabonete artesanal pastel
        d = sdRoundBox(p, vec3(0.82, 0.58, 0.42), 0.12);
      } else if (uFruitType == 13) {
        // Bolo de camadas em pé
        d = sdCylinderY(p, 0.78, 0.58) - 0.05;
      } else if (uFruitType == 14) {
        // Rubi / Cristal octaedro facetado
        d = (abs(p.x) + abs(p.y) * 0.86 + abs(p.z) - 1.06) * 0.577;
      } else {
        // Cubo Arco-íris (areia cinética ASMR!)
        d = sdRoundBox(p, vec3(0.68, 0.68, 0.68), 0.12);
      }

      if (addDew && uSliced < 0.5 && abs(d) < 0.024) {
        float dd = dewDrops(p);
        if (dd < d) {
          d = dd;
          sub = 5.0;
        }
      }
      return vec2(d, sub);
    }

    float fruitBaseOnly(vec3 p) {
      if (uFruitType == 0) return (length(p / vec3(1.0, 0.92, 0.92)) - 0.92) * 0.92;
      if (uFruitType == 1) return (length(p / vec3(0.94, 0.89, 0.94)) - 0.94) * 0.9;
      if (uFruitType == 2) return (length(p / vec3(1.08, 0.78, 0.78)) - 0.86) * 0.8;
      if (uFruitType == 3) {
        float t = 1.0 - 0.34 * min(1.0, (p.x * p.x) / 1.18);
        return (length(p / vec3(1.18, 0.76 * t, 0.76 * t)) - 0.86) * 0.62;
      }
      if (uFruitType == 4) return (length(p / vec3(0.84, 1.02, 0.84)) - 0.92) * 0.84;
      if (uFruitType == 5) {
        float rXZ = length(p.xz);
        float dimple = exp(-rXZ * rXZ * 6.5) * 0.18 * (p.y > 0.0 ? 1.0 : 0.7);
        return length(vec2(rXZ / (1.0 - max(0.0, -p.y) * 0.18), p.y + dimple)) - 0.87;
      }
      if (uFruitType == 6) return length(vec2(length(p.xy) - 0.62, p.z)) - 0.34;
      if (uFruitType == 7) {
        float bend = p.x * p.x * 0.13;
        float ws = 0.82 - p.x * 0.13;
        return (length(vec3(p.x / 1.08, (p.y - bend) / (0.78 * ws + 0.12), p.z / (0.68 * ws + 0.1))) - 0.88) * 0.7;
      }
      if (uFruitType == 8) return sdRoundBox(p, vec3(0.78, 0.62, 0.56), 0.08);
      if (uFruitType == 9) return sdCylinderZ(p, 0.92, 0.14) - 0.04;
      if (uFruitType == 10) return sdCylinderZ(p, 0.72, 0.52) - 0.05;
      if (uFruitType == 11) return sdRoundBox(p, vec3(0.92, 0.42, 0.44), 0.08);
      if (uFruitType == 12) return sdRoundBox(p, vec3(0.82, 0.58, 0.42), 0.12);
      if (uFruitType == 13) return sdCylinderY(p, 0.78, 0.58) - 0.05;
      if (uFruitType == 14) return (abs(p.x) + abs(p.y) * 0.86 + abs(p.z) - 1.06) * 0.577;
      return sdRoundBox(p, vec3(0.68, 0.68, 0.68), 0.12);
    }

    vec2 evalHalf(vec3 pWorld, vec3 pos, mat3 rot, float sideSign) {
      vec3 lp = transpose3(rot) * (pWorld - pos) / uScale;
      vec2 base = fruitDetailedSdf(lp);
      if (uSliced < 0.5) return vec2(base.x * uScale, base.y);
      float dPlane = dot(lp - uCutPointLocal, uCutNormalLocal) * sideSign;
      if (dPlane > base.x) return vec2(dPlane * uScale, 1.0);
      return vec2(base.x * uScale, base.y);
    }

    vec3 mapScene(vec3 p) {
      vec2 a = evalHalf(p, uPosA, uRotA, 1.0);
      if (uSliced < 0.5) return vec3(a.x, a.y, 0.0);
      vec2 b = evalHalf(p, uPosB, uRotB, -1.0);
      if (a.x < b.x) return vec3(a.x, a.y, 0.0);
      return vec3(b.x, b.y, 1.0);
    }

    vec3 calcNormal(vec3 p) {
      const float h = 0.0022;
      const vec2 k = vec2(1.0, -1.0);
      return normalize(
        k.xyy * mapScene(p + k.xyy * h).x +
        k.yyx * mapScene(p + k.yyx * h).x +
        k.yxy * mapScene(p + k.yxy * h).x +
        k.xxx * mapScene(p + k.xxx * h).x
      );
    }

    void getMaterial(vec3 lp, float matId, out vec3 albedo, out float rough, out float coat) {
      // Caule
      if (matId > 1.5 && matId < 2.5) {
        albedo = vec3(0.32, 0.19, 0.09);
        rough = 0.72; coat = 0.06;
        return;
      }
      // Folha verde brilhante
      if (matId > 2.5 && matId < 3.5) {
        float vein = abs(sin(lp.x * 26.0)) * 0.08;
        albedo = mix(vec3(0.14, 0.56, 0.18), vec3(0.34, 0.82, 0.24), clamp(0.45 + vein, 0.0, 1.0));
        rough = 0.26; coat = 0.65;
        return;
      }
    // Glacê espesso do Donut + confeitos 3D
      if (matId > 3.5 && matId < 4.5) {
        albedo = vec3(0.99, 0.36, 0.64);
        vec3 sp = lp * 9.5;
        vec3 cell = fract(sp) - 0.5;
        vec3 cid = floor(sp);
        float rnd = hash21(cid.xy + cid.z * 31.7);
        if (rnd > 0.76 && length(cell * vec3(1.0, 1.8, 1.0)) < 0.26) {
          albedo = rnd > 0.91 ? vec3(1.0, 0.84, 0.16) : (rnd > 0.84 ? vec3(0.22, 0.82, 0.99) : vec3(0.98, 0.98, 0.99));
        }
        rough = 0.12; coat = 0.96;
        return;
      }
      // Gotinha de orvalho cristalina
      if (matId > 4.5) {
        albedo = vec3(0.92, 0.99, 1.0);
        rough = 0.04; coat = 1.0;
        return;
      }

      float isCutFace = step(0.5, matId) * (1.0 - step(1.5, matId));
      float depth = -fruitBaseOnly(lp);
      coat = 0.22; rough = 0.36;

      if (uFruitType == 0) {
        // MELANCIA 3D
        if (isCutFace > 0.5) {
          if (depth < 0.052) {
            albedo = vec3(0.06, 0.5, 0.17); rough = 0.3; coat = 0.45;
          } else if (depth < 0.138) {
            float rimBlend = smoothstep(0.052, 0.085, depth);
            albedo = mix(vec3(0.76, 0.94, 0.68), vec3(0.98, 0.99, 0.91), rimBlend);
            rough = 0.42; coat = 0.28;
          } else {
            float grain = fbm(lp * 14.0);
            float juicyFade = smoothstep(0.138, 0.22, depth);
            vec3 pulp = mix(vec3(0.99, 0.16, 0.28), vec3(1.0, 0.4, 0.46), grain);
            albedo = mix(vec3(0.98, 0.92, 0.86), pulp, juicyFade);
            // Sementes nítidas distribuídas em grade celular 3D
            vec3 sp = lp * 4.6;
            vec3 cell = fract(sp) - 0.5;
            vec3 cid = floor(sp);
            float jit = hash21(cid.xy + cid.z * 17.3);
            vec3 off = vec3(fract(jit * 3.1) - 0.5, fract(jit * 7.3) - 0.5, fract(jit * 11.7) - 0.5) * 0.24;
            float sd = length((cell - off) * vec3(1.1, 1.45, 1.1));
            if (sd < 0.15 && depth > 0.22 && depth < 0.52 && jit > 0.44) {
              albedo = vec3(0.08, 0.07, 0.09); rough = 0.1; coat = 0.92;
            } else { rough = 0.18; coat = 0.68; }
          }
        } else {
          float ang = atan(lp.z, lp.x);
          float wobble = fbm(lp * 3.4) * 1.35;
          float stripe = sin(ang * 8.0 + wobble);
          vec3 darkG = vec3(0.04, 0.34, 0.13);
          vec3 lightG = vec3(0.24, 0.8, 0.32);
          albedo = mix(darkG, lightG, smoothstep(-0.24, 0.38, stripe));
          albedo *= 0.94 + 0.08 * noise3(lp * 18.0);
          rough = 0.2; coat = 0.82;
        }
      } else if (uFruitType == 1) {
        // LARANJA 3D (gomos fibrosos e brilhantes!)
        if (isCutFace > 0.5) {
          if (depth < 0.055) { albedo = vec3(0.96, 0.42, 0.03); rough = 0.38; }
          else if (depth < 0.118) { albedo = vec3(1.0, 0.97, 0.89); rough = 0.66; }
          else {
            vec2 radial = lp.xy + lp.z * vec2(0.16, -0.1);
            float a = atan(radial.y, radial.x);
            float rr = length(radial);
            float seg = abs(sin(a * 4.0));
            if (seg < 0.078 || rr < 0.095) {
              albedo = vec3(1.0, 0.96, 0.88); rough = 0.52;
            } else {
              float vesicles = fbm(lp * 28.0);
              float coreGlow = smoothstep(0.55, 0.12, rr);
              albedo = mix(vec3(1.0, 0.44, 0.02), vec3(1.0, 0.78, 0.14), vesicles * 0.8 + coreGlow * 0.22);
              rough = 0.14; coat = 0.82;
            }
          }
        } else {
          float pore = fbm(lp * 16.0);
          albedo = mix(vec3(0.94, 0.36, 0.02), vec3(1.0, 0.64, 0.08), pore);
          rough = 0.36; coat = 0.32;
        }
      } else if (uFruitType == 2) {
        // KIWI 3D (fibras radiais + anel de sementes nítido!)
        if (isCutFace > 0.5) {
          float rNorm = length(lp.yz);
          float ang = atan(lp.z, lp.y);
          float rays = sin(ang * 22.0 + noise3(lp * 8.0) * 1.1) * 0.5 + 0.5;
          if (depth < 0.045) { albedo = vec3(0.45, 0.26, 0.12); rough = 0.8; }
          else if (rNorm < 0.18 + rays * 0.05) {
            albedo = mix(vec3(0.99, 0.98, 0.82), vec3(0.84, 0.95, 0.52), smoothstep(0.12, 0.23, rNorm));
            rough = 0.4; coat = 0.32;
          } else {
            albedo = mix(vec3(0.32, 0.72, 0.12), vec3(0.68, 0.95, 0.32), rays * 0.45 + 0.15);
            vec3 sp = lp * 6.4;
            vec3 cell = fract(sp) - 0.5;
            if (rNorm > 0.24 && rNorm < 0.41 && length(cell) < 0.17) {
              albedo = vec3(0.07, 0.06, 0.08); rough = 0.12; coat = 0.88;
            } else { rough = 0.18; coat = 0.68; }
          }
        } else {
          float fuzz = fbm(lp * 24.0);
          albedo = mix(vec3(0.4, 0.23, 0.1), vec3(0.62, 0.4, 0.2), fuzz);
          rough = 0.9; coat = 0.02;
        }
      } else if (uFruitType == 3) {
        // LIMÃO SICILIANO 3D
        if (isCutFace > 0.5) {
          if (depth < 0.05) albedo = vec3(0.96, 0.82, 0.06);
          else if (depth < 0.11) { albedo = vec3(0.99, 0.99, 0.9); rough = 0.62; }
          else {
            float a = atan(lp.z, lp.y);
            float seg = abs(sin(a * 4.5));
            float rr = length(lp.yz);
            if (seg < 0.075 || rr < 0.085) albedo = vec3(0.99, 0.99, 0.92);
            else { albedo = mix(vec3(0.95, 0.87, 0.1), vec3(1.0, 0.97, 0.48), fbm(lp * 20.0)); rough = 0.14; coat = 0.8; }
          }
        } else {
          albedo = mix(vec3(0.94, 0.78, 0.04), vec3(1.0, 0.93, 0.24), fbm(lp * 15.0));
          rough = 0.34; coat = 0.42;
        }
      } else if (uFruitType == 4) {
        // PITAYA 3D (brácteas com pontas verde-limão!)
        if (isCutFace > 0.5) {
          if (depth < 0.085) { albedo = vec3(0.88, 0.1, 0.46); rough = 0.32; }
          else {
            albedo = vec3(0.99, 0.96, 0.97);
            vec3 cell = fract(lp * 6.8) - 0.5;
            if (length(cell) < 0.145) { albedo = vec3(0.08, 0.07, 0.1); rough = 0.12; coat = 0.85; }
            else { rough = 0.22; coat = 0.55; }
          }
        } else {
          float bract = sin(lp.x * 5.2 + lp.y * 2.1) * cos(lp.z * 5.2 - lp.y * 2.4);
          float tip = smoothstep(0.45, 0.82, bract);
          albedo = mix(vec3(0.88, 0.1, 0.46), vec3(0.38, 0.84, 0.26), tip * 0.78);
          rough = 0.3; coat = 0.48;
        }
      } else if (uFruitType == 5) {
        // MAÇÃ 3D (pintinhas sutis + clearcoat espelhado!)
        if (isCutFace > 0.5) {
          if (depth < 0.036) albedo = vec3(0.8, 0.06, 0.1);
          else {
            albedo = mix(vec3(0.99, 0.97, 0.82), vec3(0.93, 0.88, 0.66), smoothstep(0.04, 0.48, depth));
            if (length(lp.xz) < 0.1 && abs(lp.y) < 0.18) albedo = vec3(0.24, 0.12, 0.05);
            rough = 0.28; coat = 0.46;
          }
        } else {
          float blush = smoothstep(-0.75, 0.7, lp.y + (fbm(lp * 4.5) - 0.5) * 0.42);
          albedo = mix(vec3(0.7, 0.06, 0.12), vec3(0.99, 0.24, 0.16), blush);
          float speck = step(0.86, noise3(lp * 32.0));
          albedo = mix(albedo, vec3(0.98, 0.86, 0.55), speck * 0.25);
          rough = 0.13; coat = 0.96;
        }
      } else if (uFruitType == 6) {
        // Massa do Donut 3D
        if (isCutFace > 0.5) {
          albedo = mix(vec3(0.88, 0.72, 0.46), vec3(0.99, 0.88, 0.68), fbm(lp * 18.0));
          rough = 0.82; coat = 0.0;
        } else {
          albedo = mix(vec3(0.76, 0.48, 0.22), vec3(0.92, 0.68, 0.36), fbm(lp * 10.0));
          rough = 0.68; coat = 0.1;
        }
      } else if (uFruitType == 7) {
        // MANGA 3D
        if (isCutFace > 0.5) {
          if (depth < 0.04) albedo = vec3(0.98, 0.52, 0.06);
          else {
            float pit = length(vec3(lp.x * 0.7, lp.y * 1.1, lp.z * 1.5));
            if (pit < 0.34) { albedo = vec3(0.93, 0.83, 0.58); rough = 0.74; }
            else { albedo = mix(vec3(1.0, 0.6, 0.06), vec3(1.0, 0.86, 0.2), fbm(lp * 12.0)); rough = 0.17; coat = 0.72; }
          }
        } else {
          float blush = smoothstep(-0.4, 0.72, lp.x * 0.62 + lp.y * 0.56);
          albedo = mix(vec3(0.99, 0.8, 0.12), vec3(0.96, 0.2, 0.18), blush);
          rough = 0.22; coat = 0.64;
        }
      } else if (uFruitType == 8) {
        // QUEIJO SUÍÇO 3D (furos + tom dourado cremoso!)
        float grain = fbm(lp * 14.0);
        albedo = mix(vec3(0.98, 0.78, 0.12), vec3(1.0, 0.9, 0.32), grain);
        if (isCutFace > 0.5) {
          // Pequenos alvéolos no interior
          vec3 cell = fract(lp * 3.8) - 0.5;
          if (length(cell) < 0.18) albedo *= 0.84;
        }
        rough = isCutFace > 0.5 ? 0.42 : 0.36; coat = 0.26;
      } else if (uFruitType == 9) {
        // PIZZA 3D (borda assada + queijo + pepperoni + manjericão!)
        float rXY = length(lp.xy);
        if (rXY > 0.78) {
          albedo = mix(vec3(0.76, 0.44, 0.16), vec3(0.88, 0.58, 0.24), fbm(lp * 12.0));
          rough = 0.72; coat = 0.05;
        } else if (lp.z > 0.05 || isCutFace > 0.5) {
          albedo = mix(vec3(0.98, 0.74, 0.22), vec3(1.0, 0.86, 0.36), fbm(lp * 10.0));
          vec3 cell = fract(lp * 2.9 + vec3(0.2, 0.4, 0.0)) - 0.5;
          if (length(cell.xy) < 0.26 && lp.z > 0.03) albedo = vec3(0.84, 0.16, 0.14);
          else if (noise3(lp * 11.0) > 0.76 && lp.z > 0.04) albedo = vec3(0.14, 0.58, 0.18);
          rough = 0.32; coat = 0.38;
        } else {
          albedo = vec3(0.78, 0.48, 0.18); rough = 0.78; coat = 0.0;
        }
      } else if (uFruitType == 10) {
        // SUSHI MAKI 3D (alga nori + arroz branco + salmão + abacate!)
        float rXY = length(lp.xy);
        if (rXY > 0.65) {
          albedo = vec3(0.1, 0.16, 0.12) + noise3(lp * 22.0) * 0.04;
          rough = 0.48; coat = 0.18;
        } else if (rXY > 0.31) {
          float grains = noise3(lp * 28.0);
          albedo = mix(vec3(0.9, 0.9, 0.86), vec3(0.99, 0.99, 0.96), grains);
          rough = 0.58; coat = 0.16;
        } else {
          albedo = lp.x > 0.0 ? vec3(0.98, 0.42, 0.32) : vec3(0.32, 0.76, 0.24);
          if (lp.y < -0.06) albedo = vec3(0.98, 0.94, 0.72);
          rough = 0.2; coat = 0.65;
        }
      } else if (uFruitType == 11) {
        // BARRA DE OURO 3D (lingote luxo!)
        float brush = noise3(lp * vec3(40.0, 6.0, 6.0)) * 0.06;
        albedo = mix(vec3(0.84, 0.62, 0.14), vec3(1.0, 0.88, 0.38), 0.55 + brush);
        rough = 0.14; coat = 0.98;
      } else if (uFruitType == 12) {
        // SABONETE ARTESANAL MARMORIZADO (ASMR!)
        float swirl = sin(lp.x * 7.0 + fbm(lp * 4.5) * 4.2 + lp.y * 3.0) * 0.5 + 0.5;
        vec3 lav = vec3(0.76, 0.68, 0.98);
        vec3 mint = vec3(0.46, 0.9, 0.84);
        vec3 rose = vec3(0.99, 0.74, 0.86);
        albedo = mix(mix(lav, mint, smoothstep(0.2, 0.55, swirl)), rose, smoothstep(0.62, 0.9, swirl));
        rough = 0.32; coat = 0.42;
      } else if (uFruitType == 13) {
        // BOLO DE CAMADAS 3D (chocolate + morango + creme!)
        if (isCutFace > 0.5) {
          float band = fract((lp.y + 0.6) * 2.6);
          if (band < 0.34) albedo = vec3(0.38, 0.22, 0.13);
          else if (band < 0.62) albedo = vec3(0.98, 0.46, 0.58);
          else albedo = vec3(0.99, 0.95, 0.82);
          rough = 0.62; coat = 0.12;
        } else {
          albedo = lp.y > 0.42 ? vec3(0.99, 0.44, 0.64) : vec3(0.99, 0.93, 0.88);
          if (lp.y > 0.45 && noise3(lp * 20.0) > 0.78) albedo = vec3(1.0, 0.84, 0.22);
          rough = lp.y > 0.42 ? 0.18 : 0.48; coat = lp.y > 0.42 ? 0.85 : 0.22;
        }
      } else if (uFruitType == 14) {
        // RUBI / CRISTAL 3D (facetas luminosas!)
        float sparkle = abs(sin(lp.x * 9.0 + lp.y * 7.0 + lp.z * 5.0));
        albedo = mix(vec3(0.76, 0.06, 0.24), vec3(1.0, 0.32, 0.5), sparkle * 0.75);
        rough = 0.06; coat = 1.0;
      } else {
        // CUBO ARCO-ÍRIS 3D (camadas areia cinética ASMR!)
        float band = fract((lp.x * 0.6 + lp.y * 0.8 + 1.4) * 1.4);
        if (band < 0.17) albedo = vec3(0.98, 0.26, 0.32);
        else if (band < 0.34) albedo = vec3(1.0, 0.56, 0.16);
        else if (band < 0.51) albedo = vec3(0.99, 0.84, 0.18);
        else if (band < 0.68) albedo = vec3(0.24, 0.84, 0.38);
        else if (band < 0.85) albedo = vec3(0.22, 0.64, 0.98);
        else albedo = vec3(0.68, 0.38, 0.98);
        albedo *= 0.94 + 0.08 * noise3(lp * 26.0);
        rough = isCutFace > 0.5 ? 0.74 : 0.38; coat = isCutFace > 0.5 ? 0.04 : 0.42;
      }
    }

    // Estúdio editorial luminoso (incluindo tema 4 = Dark Fotofobia mate confortável!)
    vec3 getBgColor(vec2 p, vec2 rdxy) {
      vec3 topC, floorC, haloC;
      if (uTheme == 4) {
        topC = vec3(0.068, 0.076, 0.09);
        floorC = vec3(0.088, 0.098, 0.115);
        haloC = vec3(0.22, 0.25, 0.3) * 0.12;
      } else if (uTheme == 1) {
        topC = vec3(0.03, 0.04, 0.1);
        floorC = vec3(0.08, 0.05, 0.16);
        haloC = vec3(0.0, 0.96, 0.83) * 0.2 + vec3(1.0, 0.18, 0.55) * 0.14;
      } else if (uTheme == 2) {
        topC = vec3(0.97, 0.96, 0.93);
        floorC = vec3(0.88, 0.86, 0.82);
        haloC = uBounceColor * 0.12;
      } else if (uTheme == 3) {
        topC = vec3(0.03, 0.12, 0.09);
        floorC = vec3(0.06, 0.18, 0.13);
        haloC = vec3(0.96, 0.78, 0.34) * 0.22;
      } else {
        // Estúdio Tropical de revista: creme quente no topo -> pêssego/rosa vibrante embaixo!
        topC = vec3(1.0, 0.968, 0.932);
        floorC = vec3(0.99, 0.865, 0.785);
        haloC = uBounceColor * 0.2 + vec3(1.0, 0.8, 0.45) * 0.08;
      }
      float horizon = smoothstep(-0.34, 0.48, p.y);
      vec3 col = mix(floorC, topC, horizon);
      float vig = clamp(length(p * vec2(0.8, 0.95)), 0.0, 1.45);
      col += haloC * exp(-vig * vig * 1.9);
      if (uFever > 0.5) {
        col += vec3(0.98, 0.66, 0.08) * 0.26 * smoothstep(0.35, 1.2, vig);
      }
      return col;
    }

    // Softbox reflexo de estúdio retangular suave
    float softbox(vec3 r, vec3 dir, float sharpness) {
      return pow(max(dot(r, normalize(dir)), 0.0), sharpness);
    }

    void main() {
      vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
      vec2 sp = (p - uCamCenter.xy) / uZoom;

      vec3 ro = vec3(0.0, 0.2, 4.15);
      vec3 rd = normalize(vec3(sp, -2.0));

      vec3 col = getBgColor(p, sp);

      // Pedestal cerâmico editorial + sombra projetada realista sob cada metade 3D!
      float pedTopY = -1.16 * uScale + 0.045 * uScale;
      if (rd.y < -0.02) {
        float tg = (pedTopY - ro.y) / rd.y;
        if (tg > 0.0 && tg < 12.0) {
          vec3 gp = ro + rd * tg;
          float pr = length(gp.xz) / max(0.35, uScale);
          float dA = length((gp.xz - uPosA.xz) * vec2(0.9, 1.3)) / max(0.4, uScale);
          float penA = exp(-dA * 1.2);
          float corA = exp(-dA * dA * 2.8);
          float penB = 0.0, corB = 0.0;
          if (uSliced > 0.5) {
            float dB = length((gp.xz - uPosB.xz) * vec2(0.9, 1.3)) / max(0.4, uScale);
            penB = exp(-dB * 1.2);
            corB = exp(-dB * dB * 2.8);
          }
          float softS = clamp(max(penA, penB), 0.0, 1.0);
          float hardS = clamp(max(corA, corB), 0.0, 1.0);

          // Disco cerâmico suave flutuando logo abaixo da fruta!
          if (pr < 1.28) {
            float edgeAA = smoothstep(1.28, 1.22, pr);
            vec3 pedCol = (uTheme == 4) ? vec3(0.115, 0.125, 0.145)
              : ((uTheme == 1) ? vec3(0.11, 0.14, 0.24)
              : (uTheme == 3 ? vec3(0.08, 0.22, 0.18) : vec3(1.0, 0.992, 0.982)));
            float bevel = smoothstep(1.06, 1.26, pr);
            pedCol = mix(pedCol, pedCol * 0.91, bevel);
            pedCol = mix(pedCol, pedCol * 0.72, softS * 0.45 + hardS * 0.35);
            pedCol += uBounceColor * softS * (uTheme == 4 ? 0.04 : (uTheme == 1 || uTheme == 3 ? 0.14 : 0.09));
            col = mix(col, pedCol, edgeAA * 0.94);
          } else {
            // Sombra sutil do pedestal no fundo
            float pShadow = exp(-(pr - 1.22) * 3.6);
            float sDark = (uTheme == 1 || uTheme == 3 || uTheme == 4) ? 0.48 : 0.18;
            col = mix(col, col * (1.0 - sDark), pShadow * 0.65);
          }
        }
      }

      // Raymarch com 64 passos e convergência fina
      float t = 0.0;
      bool hit = false;
      vec3 hitInfo = vec3(0.0);
      vec3 hitPos = vec3(0.0);

      for (int i = 0; i < 64; i++) {
        vec3 pos = ro + rd * t;
        vec3 d = mapScene(pos);
        if (d.x < 0.0016) {
          hit = true;
          hitInfo = d;
          hitPos = pos;
          break;
        }
        t += max(d.x * 0.88, 0.009);
        if (t > 8.5) break;
      }

      if (hit) {
        vec3 n = calcNormal(hitPos);
        vec3 v = -rd;
        vec3 rfl = reflect(-v, n);

        vec3 halfPos = hitInfo.z < 0.5 ? uPosA : uPosB;
        mat3 halfRot = hitInfo.z < 0.5 ? uRotA : uRotB;
        vec3 lp = transpose3(halfRot) * (hitPos - halfPos) / uScale;

        vec3 albedo;
        float rough, coat;
        getMaterial(lp, hitInfo.y, albedo, rough, coat);

        vec3 lKey = normalize(vec3(0.62, 0.86, 0.76));
        vec3 lFill = normalize(vec3(-0.78, 0.22, 0.52));
        vec3 lRim = normalize(vec3(-0.18, 0.55, -0.82));

        float ndl = max(dot(n, lKey), 0.0);
        float fill = max(dot(n, lFill), 0.0) * 0.36;
        float fres = pow(1.0 - max(dot(n, v), 0.0), 3.2);
        float rim = max(dot(n, lRim), 0.0) * fres * 0.92;
        float ao = clamp(0.62 + 0.38 * (mapScene(hitPos + n * 0.085).x / 0.085), 0.32, 1.0);
        float isCut = step(0.5, hitInfo.y) * (1.0 - step(1.5, hitInfo.y));
        float sss = pow(clamp(dot(v, -lKey + n * 0.45), 0.0, 1.0), 2.4) * 0.32 * isCut;

        // Luz hemisférica (confortável no uTheme == 4 Dark Fotofobia!)
        float hemi = n.y * 0.5 + 0.5;
        vec3 ambBase = (uTheme == 1 || uTheme == 3 || uTheme == 4)
          ? mix(vec3(0.14, 0.16, 0.22), vec3(0.3, 0.33, 0.4), hemi)
          : mix(vec3(0.46, 0.38, 0.34), vec3(0.52, 0.5, 0.48), hemi);

        // Softboxes de estúdio!
        float sb1 = softbox(rfl, vec3(0.55, 0.82, 0.75), mix(42.0, 10.0, rough)) * coat * (uTheme == 4 ? 0.28 : 0.55);
        float sb2 = softbox(rfl, vec3(-0.7, 0.35, 0.65), 26.0) * coat * (uTheme == 4 ? 0.14 : 0.25);
        vec3 h = normalize(lKey + v);
        float spec = pow(max(dot(n, h), 0.0), mix(130.0, 14.0, rough)) * mix(1.0, 0.12, rough) * (uTheme == 4 ? 0.55 : 1.0);

        vec3 rimCol = uTheme == 4 ? vec3(0.75, 0.8, 0.88) : (uTheme == 1 ? vec3(0.0, 0.96, 0.86) : (uTheme == 3 ? vec3(1.0, 0.86, 0.48) : vec3(1.0, 0.97, 0.92)));

        col = albedo * (ambBase * ao * 0.78 + vec3(1.0, 0.96, 0.9) * ndl * 0.9 + vec3(0.86, 0.93, 1.0) * fill);
        col += albedo * vec3(1.0, 0.62, 0.42) * sss;
        col += vec3(1.0, 0.98, 0.95) * (spec * 0.88 + sb1 + sb2);
        col += rimCol * rim * 0.6;

        if (uMissSide >= 0.0 && abs(hitInfo.z - uMissSide) < 0.2) {
          col = mix(col, vec3(0.95, 0.22, 0.26), 0.22 + 0.1 * sin(uTime * 16.0));
        }

        // Quina suculenta com brilho fino na borda do corte
        if (isCut > 0.5) {
          float edge = smoothstep(0.022, 0.0, abs(fruitBaseOnly(lp)));
          col = mix(col, vec3(1.0, 0.99, 0.96), edge * 0.38);
        }
      }

      // Tone mapping cinematográfico + gamma
      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createWebGL3DRenderer(canvas) {
    const gl = canvas.getContext('webgl', {
      alpha: false, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance',
    }) || canvas.getContext('experimental-webgl', { preserveDrawingBuffer: true });
    if (!gl) return null;

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog));
      return null;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.useProgram(prog);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const locs = {};
    ['uRes','uTime','uFruitType','uTheme','uFever','uSliced','uScale','uZoom','uBounceColor','uCamCenter','uPosA','uPosB','uRotA','uRotB','uCutPointLocal','uCutNormalLocal','uMissSide'].forEach((n) => {
      locs[n] = gl.getUniformLocation(prog, n);
    });

    function resize(cssW, cssH) {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function render(state) {
      gl.useProgram(prog);
      gl.uniform2f(locs.uRes, canvas.width, canvas.height);
      gl.uniform1f(locs.uTime, state.time);
      gl.uniform1i(locs.uFruitType, state.fruitType);
      gl.uniform1i(locs.uTheme, state.themeIndex);
      gl.uniform1f(locs.uFever, state.fever ? 1.0 : 0.0);
      gl.uniform1f(locs.uSliced, state.sliced ? 1.0 : 0.0);
      gl.uniform1f(locs.uScale, state.scale);
      gl.uniform1f(locs.uZoom, state.zoom || 1.0);
      const bc = state.bounceColor || [1.0, 0.4, 0.3];
      gl.uniform3f(locs.uBounceColor, bc[0], bc[1], bc[2]);
      gl.uniform3f(locs.uCamCenter, state.camOffsetX || 0, state.camOffsetY || 0, 0);
      gl.uniform3f(locs.uPosA, state.posA[0], state.posA[1], state.posA[2]);
      gl.uniform3f(locs.uPosB, state.posB[0], state.posB[1], state.posB[2]);
      gl.uniformMatrix3fv(locs.uRotA, false, state.rotA);
      gl.uniformMatrix3fv(locs.uRotB, false, state.rotB);
      gl.uniform3f(locs.uCutPointLocal, state.cutPointLocal[0], state.cutPointLocal[1], state.cutPointLocal[2]);
      gl.uniform3f(locs.uCutNormalLocal, state.cutNormalLocal[0], state.cutNormalLocal[1], state.cutNormalLocal[2]);
      gl.uniform1f(locs.uMissSide, state.missSide !== undefined ? state.missSide : -1.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    return { gl, resize, render };
  }

  function screenToWorldRay(sx, sy, width, height, camOffsetY, zoom = 1.0) {
    const m = Math.min(width, height);
    const px = (sx - width * 0.5) / m / zoom;
    const py = ((height * 0.5 - sy) / m - (camOffsetY || 0)) / zoom;
    const ro = [0, 0.2, 4.15];
    const len = Math.hypot(px, py, -2.0);
    return { ro, rd: [px / len, py / len, -2.0 / len] };
  }

  function worldToScreen(wx, wy, wz, width, height, camOffsetY, zoom = 1.0) {
    const m = Math.min(width, height);
    const dz = 4.15 - wz;
    if (dz <= 0.1) return { x: width * 0.5, y: height * 0.5 };
    const px = ((wx * 2.0) / dz) * zoom;
    const py = (((wy - 0.2) * 2.0) / dz) * zoom + (camOffsetY || 0);
    return { x: width * 0.5 + px * m, y: height * 0.5 - py * m };
  }

  function evaluateCut3D(opts) {
    const { fruitType, rotMat, scale, p1Screen, p2Screen, width, height, camOffsetY, targetA, zoom } = opts;
    const r1 = screenToWorldRay(p1Screen.x, p1Screen.y, width, height, camOffsetY, zoom || 1.0);
    const r2 = screenToWorldRay(p2Screen.x, p2Screen.y, width, height, camOffsetY, zoom || 1.0);
    const t1 = -r1.ro[2] / r1.rd[2], t2 = -r2.ro[2] / r2.rd[2];
    const w1 = [r1.ro[0] + r1.rd[0] * t1, r1.ro[1] + r1.rd[1] * t1, 0];
    const w2 = [r2.ro[0] + r2.rd[0] * t2, r2.ro[1] + r2.rd[1] * t2, 0];
    const dx = w2[0] - w1[0], dy = w2[1] - w1[1];
    const dlen = Math.hypot(dx, dy);
    if (dlen < 0.08) return { valid: false };

    const wn = [-dy / dlen, dx / dlen, 0];
    const cp = [(w1[0] + w2[0]) * 0.5, (w1[1] + w2[1]) * 0.5, 0];
    const lp = mulMat3TVec3(rotMat, cp[0] / scale, cp[1] / scale, cp[2] / scale);
    const lnRaw = mulMat3TVec3(rotMat, wn[0], wn[1], wn[2]);
    const lnLen = Math.hypot(lnRaw[0], lnRaw[1], lnRaw[2]) || 1;
    const ln = [lnRaw[0] / lnLen, lnRaw[1] / lnLen, lnRaw[2] / lnLen];

    const vol = getVolumePoints(fruitType);
    const coords = vol.coords, total = vol.count;
    let cntA = 0, sAx = 0, sAy = 0, sAz = 0, cntB = 0, sBx = 0, sBy = 0, sBz = 0;
    for (let i = 0; i < total; i++) {
      const px = coords[i * 3], py = coords[i * 3 + 1], pz = coords[i * 3 + 2];
      const side = (px - lp[0]) * ln[0] + (py - lp[1]) * ln[1] + (pz - lp[2]) * ln[2];
      if (side <= 0) { cntA++; sAx += px; sAy += py; sAz += pz; }
      else { cntB++; sBx += px; sBy += py; sBz += pz; }
    }
    if (cntA === 0 || cntB === 0) return { valid: false };
    const pctRawA = (cntA / total) * 100, pctRawB = 100 - pctRawA;
    if (pctRawA < 1.2 || pctRawB < 1.2) return { valid: false };

    const pctA = Math.round(pctRawA * 10) / 10;
    const pctB = Math.round((100 - pctA) * 10) / 10;
    const errDirect = Math.abs(pctRawA - targetA), errFlip = Math.abs(pctRawB - targetA);
    const error = Math.round(Math.min(errDirect, errFlip) * 10) / 10;

    return {
      valid: true, pctA, pctB, error,
      matchTargetA: errDirect <= errFlip ? 'A' : 'B',
      cutPointLocal: lp, cutNormalLocal: ln, worldNormal: wn,
      cAWorld: mulMat3Vec3(rotMat, (sAx / cntA) * scale, (sAy / cntA) * scale, (sAz / cntA) * scale),
      cBWorld: mulMat3Vec3(rotMat, (sBx / cntB) * scale, (sBy / cntB) * scale, (sBz / cntB) * scale),
    };
  }

  function findIdealLine3D(opts) {
    const { fruitType, rotMat, scale, cutNormalLocal, worldNormal, width, height, camOffsetY, targetA, zoom } = opts;
    const vol = getVolumePoints(fruitType);
    const coords = vol.coords, total = vol.count;
    function fracBelow(offset) {
      let c = 0;
      for (let i = 0; i < total; i++) {
        const d = coords[i * 3] * cutNormalLocal[0] + coords[i * 3 + 1] * cutNormalLocal[1] + coords[i * 3 + 2] * cutNormalLocal[2];
        if (d <= offset) c++;
      }
      return (c / total) * 100;
    }
    let lo = -1.2, hi = 1.2;
    for (let it = 0; it < 14; it++) {
      const mid = (lo + hi) * 0.5;
      if (fracBelow(mid) < targetA) lo = mid; else hi = mid;
    }
    const off = (lo + hi) * 0.5;
    const cw = mulMat3Vec3(rotMat, cutNormalLocal[0] * off * scale, cutNormalLocal[1] * off * scale, cutNormalLocal[2] * off * scale);
    const tx = -worldNormal[1], ty = worldNormal[0];
    return {
      p1: worldToScreen(cw[0] - tx * 1.18 * scale, cw[1] - ty * 1.18 * scale, 0, width, height, camOffsetY, zoom || 1.0),
      p2: worldToScreen(cw[0] + tx * 1.18 * scale, cw[1] + ty * 1.18 * scale, 0, width, height, camOffsetY, zoom || 1.0),
    };
  }

  window.CorteExato3D.engine3d = {
    FRUITS_3D, createWebGL3DRenderer, rotMatFromEuler, worldToScreen, evaluateCut3D, findIdealLine3D,
  };
})();
