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

  function sdRoundBoxJS(x, y, z, bx, by, bz, r) {
    const qx = Math.abs(x) - bx, qy = Math.abs(y) - by, qz = Math.abs(z) - bz;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, Math.max(qy, qz)), 0) - r;
  }
  function sdCylinderJS(x, y, z, r, h) {
    const dx = Math.hypot(x, y) - r, dy = Math.abs(z) - h;
    return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
  }

  function sdfFruitJS(type, x, y, z) {
    if (type === 0) return (Math.hypot(x / 1.0, y / 0.92, z / 0.92) - 0.92) * 0.92;
    if (type === 1) return (Math.hypot(x / 0.94, y / 0.89, z / 0.94) - 0.94) * 0.9;
    if (type === 2) return (Math.hypot(x / 1.08, y / 0.78, z / 0.78) - 0.86) * 0.8;
    if (type === 3) {
      const t = 1.0 - 0.34 * Math.min(1.0, (x * x) / 1.18);
      return (Math.hypot(x / 1.18, y / (0.76 * t), z / (0.76 * t)) - 0.86) * 0.62;
    }
    if (type === 4) return (Math.hypot(x / 0.84, y / 1.02, z / 0.84) - 0.92) * 0.84;
    if (type === 5) {
      const rXZ = Math.hypot(x, z);
      const dimple = Math.exp(-rXZ * rXZ * 6.5) * 0.18 * (y > 0 ? 1.0 : 0.7);
      return Math.hypot(rXZ / (1.0 - Math.max(0, -y) * 0.18), y + dimple) - 0.87;
    }
    if (type === 6) return Math.hypot(Math.hypot(x, y) - 0.62, z) - 0.34;
    if (type === 7) {
      const bend = x * x * 0.13, ws = 0.82 - x * 0.13;
      return (Math.hypot(x / 1.08, (y - bend) / (0.78 * ws + 0.12), z / (0.68 * ws + 0.1)) - 0.88) * 0.7;
    }
    if (type === 8) return sdRoundBoxJS(x, y, z, 0.78, 0.62, 0.56, 0.08);
    if (type === 9) return sdCylinderJS(x, y, z, 0.92, 0.14) - 0.04;
    if (type === 10) return sdCylinderJS(x, y, z, 0.72, 0.52) - 0.05;
    if (type === 11) return sdRoundBoxJS(x, y, z, 0.92, 0.42, 0.44, 0.08);
    if (type === 12) return sdRoundBoxJS(x, y, z, 0.82, 0.58, 0.42, 0.12);
    if (type === 13) return sdCylinderJS(x, z, y, 0.78, 0.58) - 0.05;
    if (type === 14) return (Math.abs(x) + Math.abs(y) * 0.86 + Math.abs(z) - 1.06) * 0.577;
    return sdRoundBoxJS(x, y, z, 0.68, 0.68, 0.68, 0.12);
  }

  const volumeCache = {};
  function getVolumePoints(type) {
    if (volumeCache[type]) return volumeCache[type];
    const pts = [], N = 20, bound = 1.18, step = (bound * 2) / N;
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
    return [m[0] * vx + m[1] * vy + m[2] * vz, m[3] * vx + m[4] * vy + m[5] * vz, m[6] * vx + m[7] * vy + m[8] * vz];
  }
  function mulMat3Vec3(m, vx, vy, vz) {
    return [m[0] * vx + m[3] * vy + m[6] * vz, m[1] * vx + m[4] * vy + m[7] * vz, m[2] * vx + m[5] * vy + m[8] * vz];
  }

  const VERT_SRC = `
    attribute vec2 aPos;
    void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
  `;

  // ---- Fragment Shader TURBO MOBILE (Bounding Sphere Fast-Reject + Trace sem FBM + Normal Bump só no hit!) ----
  const FRAG_SRC = `
    precision mediump float;

    uniform vec2 uRes;
    uniform float uTime;
    uniform int uFruitType;
    uniform int uTheme; // 0: Tropical, 1: Neon, 2: Minimal, 3: Gold, 4: Dark Fotofobia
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

    // Noise 3D contínuo ultra-leve (sem bandas diagonais em Z e mais rápido na GPU!)
    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }
    float noise3(vec3 p) {
      return 0.5 + 0.5 * sin(p.x * 1.7 + sin(p.y * 1.3 + p.z * 1.9)) * cos(p.z * 1.6 + sin(p.x * 1.4 - p.y * 1.5));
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
      float c = 0.887, s = -0.462;
      q.xy = mat2(c, -s, s, c) * q.xy;
      q.x -= 0.16;
      return (length(q / vec3(0.24, 0.032, 0.11)) - 1.0) * 0.04;
    }

    mat3 transpose3(mat3 m) {
      return mat3(
        m[0][0], m[1][0], m[2][0],
        m[0][1], m[1][1], m[2][1],
        m[0][2], m[1][2], m[2][2]
      );
    }

    // SDF analítica PURA (ZERO noise/fbm -> 8x mais rápido na GPU do celular!)
    vec2 fruitFastSdf(vec3 p) {
      float d = 10.0;
      float sub = 0.0;

      if (uFruitType == 0) {
        d = (length(p / vec3(1.0, 0.92, 0.92)) - 0.92) * 0.92;
        float stem = sdCapsule(p, vec3(0.0, 0.80, 0.0), vec3(0.04, 0.97, 0.02), 0.036);
        if (stem < d) { d = stem; sub = 2.0; }
      } else if (uFruitType == 1) {
        d = (length(p / vec3(0.94, 0.89, 0.94)) - 0.94) * 0.9;
        float stem = sdCapsule(p, vec3(0.0, 0.78, 0.0), vec3(0.02, 0.94, 0.0), 0.034);
        float leaf = sdLeaf(p, vec3(0.02, 0.89, 0.0));
        if (stem < d) { d = stem; sub = 2.0; }
        if (leaf < d) { d = leaf; sub = 3.0; }
      } else if (uFruitType == 2) {
        d = (length(p / vec3(1.08, 0.78, 0.78)) - 0.86) * 0.8;
      } else if (uFruitType == 3) {
        float taper = 1.0 - 0.34 * min(1.0, (p.x * p.x) / 1.18);
        d = (length(p / vec3(1.18, 0.76 * taper, 0.76 * taper)) - 0.86) * 0.62;
        float leaf = sdLeaf(p, vec3(-0.78, 0.22, 0.0));
        if (leaf < d) { d = leaf; sub = 3.0; }
      } else if (uFruitType == 4) {
        float bract = sin(p.x * 5.2 + p.y * 2.1) * cos(p.z * 5.2 - p.y * 2.4);
        d = (length(p / vec3(0.84, 1.02, 0.84)) - 0.92) * 0.84 - smoothstep(0.2, 0.9, bract) * 0.04;
        float stem = sdCapsule(p, vec3(0.0, 0.88, 0.0), vec3(0.0, 1.06, 0.0), 0.042);
        if (stem < d) { d = stem; sub = 3.0; }
      } else if (uFruitType == 5) {
        float rXZ = length(p.xz);
        float dimple = exp(-rXZ * rXZ * 6.5) * 0.18 * (p.y > 0.0 ? 1.0 : 0.7);
        d = length(vec2(rXZ / (1.0 - max(0.0, -p.y) * 0.18), p.y + dimple)) - 0.87;
        float stem = sdCapsule(p, vec3(0.0, 0.64, 0.0), vec3(0.09, 1.02, 0.02), 0.032);
        float leaf = sdLeaf(p, vec3(0.04, 0.84, 0.01));
        if (stem < d) { d = stem; sub = 2.0; }
        if (leaf < d) { d = leaf; sub = 3.0; }
      } else if (uFruitType == 6) {
        d = length(vec2(length(p.xy) - 0.62, p.z)) - 0.34;
        float wave = sin(atan(p.y, p.x) * 7.0) * 0.07;
        float icingD = max(d - 0.022, -(p.z + wave + 0.02));
        if (icingD < d) { d = icingD; sub = 4.0; }
      } else if (uFruitType == 7) {
        float bend = p.x * p.x * 0.13, ws = 0.82 - p.x * 0.13;
        d = (length(vec3(p.x / 1.08, (p.y - bend) / (0.78 * ws + 0.12), p.z / (0.68 * ws + 0.1))) - 0.88) * 0.7;
        float stem = sdCapsule(p, vec3(0.84, 0.24, 0.0), vec3(0.98, 0.36, 0.0), 0.032);
        if (stem < d) { d = stem; sub = 2.0; }
      } else if (uFruitType == 8) {
        d = sdRoundBox(p, vec3(0.78, 0.62, 0.56), 0.08);
        float h1 = length(p - vec3(-0.34, 0.24, 0.42)) - 0.19;
        float h2 = length(p - vec3(0.36, -0.18, 0.44)) - 0.22;
        float h3 = length(p - vec3(0.08, 0.48, 0.04)) - 0.18;
        d = max(d, -min(min(h1, h2), h3));
      } else if (uFruitType == 9) {
        d = sdCylinderZ(p, 0.92, 0.14) - 0.04;
      } else if (uFruitType == 10) {
        d = sdCylinderZ(p, 0.72, 0.52) - 0.05;
      } else if (uFruitType == 11) {
        d = sdRoundBox(p, vec3(0.92, 0.42, 0.44), 0.08);
      } else if (uFruitType == 12) {
        d = sdRoundBox(p, vec3(0.82, 0.58, 0.42), 0.12);
      } else if (uFruitType == 13) {
        d = sdCylinderY(p, 0.78, 0.58) - 0.05;
      } else if (uFruitType == 14) {
        d = (abs(p.x) + abs(p.y) * 0.86 + abs(p.z) - 1.06) * 0.577;
      } else {
        d = sdRoundBox(p, vec3(0.68, 0.68, 0.68), 0.12);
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
        float bend = p.x * p.x * 0.13, ws = 0.82 - p.x * 0.13;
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
      vec2 base = fruitFastSdf(lp);
      if (uSliced < 0.5) return vec2(base.x * uScale, base.y);
      float dPlane = dot(lp - uCutPointLocal, uCutNormalLocal) * sideSign;
      if (dPlane > base.x) return vec2(dPlane * uScale, 1.0);
      return vec2(base.x * uScale, base.y);
    }

    vec3 mapScene(vec3 p) {
      vec2 a = evalHalf(p, uPosA, uRotA, 1.0);
      if (uSliced < 0.5) return vec3(a.x, a.y, 0.0);
      vec2 b = evalHalf(p, uPosB, uRotB, -1.0);
      return a.x < b.x ? vec3(a.x, a.y, 0.0) : vec3(b.x, b.y, 1.0);
    }

    vec3 calcNormal(vec3 p) {
      const float h = 0.0035;
      const vec2 k = vec2(1.0, -1.0);
      return normalize(
        k.xyy * mapScene(p + k.xyy * h).x +
        k.yyx * mapScene(p + k.yyx * h).x +
        k.yxy * mapScene(p + k.yxy * h).x +
        k.xxx * mapScene(p + k.xxx * h).x
      );
    }

    // Interseção rápida raio-esfera (elimina ~70% dos pixels do fundo com 0 passos de raymarch!)
    vec2 sphereHit(vec3 ro, vec3 rd, vec3 center, float r) {
      vec3 oc = ro - center;
      float b = dot(oc, rd);
      float c = dot(oc, oc) - r * r;
      float disc = b * b - c;
      if (disc < 0.0) return vec2(1.0, -1.0);
      float s = sqrt(disc);
      return vec2(max(0.0, -b - s), -b + s);
    }

    void getMaterial(vec3 lp, float matId, out vec3 albedo, out float rough, out float coat) {
      if (matId > 1.5 && matId < 2.5) { albedo = vec3(0.32, 0.19, 0.09); rough = 0.72; coat = 0.06; return; }
      if (matId > 2.5 && matId < 3.5) {
        albedo = mix(vec3(0.14, 0.56, 0.18), vec3(0.34, 0.82, 0.24), clamp(0.45 + abs(sin(lp.x * 24.0)) * 0.1, 0.0, 1.0));
        rough = 0.26; coat = 0.65; return;
      }
      if (matId > 3.5) {
        albedo = vec3(0.99, 0.36, 0.64);
        vec3 sp = lp * 9.5;
        vec3 cid = floor(sp);
        float rnd = hash21(cid.xy + cid.z * 31.7);
        if (rnd > 0.76 && length((fract(sp) - 0.5) * vec3(1.0, 1.8, 1.0)) < 0.26) {
          albedo = rnd > 0.91 ? vec3(1.0, 0.84, 0.16) : (rnd > 0.84 ? vec3(0.22, 0.82, 0.99) : vec3(0.99));
        }
        rough = 0.12; coat = 0.96; return;
      }

      float isCut = step(0.5, matId) * (1.0 - step(1.5, matId));
      float depth = -fruitBaseOnly(lp);
      coat = 0.24; rough = 0.34;

      if (uFruitType == 0) {
        if (isCut > 0.5) {
          if (depth < 0.052) { albedo = vec3(0.06, 0.5, 0.17); rough = 0.3; coat = 0.45; }
          else if (depth < 0.138) { albedo = mix(vec3(0.76, 0.94, 0.68), vec3(0.98, 0.99, 0.91), smoothstep(0.052, 0.085, depth)); rough = 0.42; }
          else {
            float n = noise3(lp * 14.0);
            albedo = mix(vec3(0.98, 0.17, 0.29), vec3(1.0, 0.39, 0.45), n);
            vec3 sp = lp * 4.6; vec3 cid = floor(sp);
            float jit = hash21(cid.xy + cid.z * 17.3);
            vec3 off = vec3(fract(jit * 3.1) - 0.5, fract(jit * 7.3) - 0.5, fract(jit * 11.7) - 0.5) * 0.24;
            if (length((fract(sp) - 0.5 - off) * vec3(1.1, 1.45, 1.1)) < 0.15 && depth > 0.22 && depth < 0.52 && jit > 0.44) {
              albedo = vec3(0.08, 0.07, 0.09); rough = 0.1; coat = 0.9;
            } else { rough = 0.18; coat = 0.68; }
          }
        } else {
          float stripe = sin(atan(lp.z, lp.x) * 8.0 + noise3(lp * 3.4) * 1.15);
          albedo = mix(vec3(0.04, 0.35, 0.13), vec3(0.24, 0.8, 0.32), smoothstep(-0.22, 0.38, stripe));
          rough = 0.2; coat = 0.8;
        }
      } else if (uFruitType == 1) {
        if (isCut > 0.5) {
          if (depth < 0.055) albedo = vec3(0.96, 0.42, 0.03);
          else if (depth < 0.118) { albedo = vec3(1.0, 0.97, 0.89); rough = 0.65; }
          else {
            vec2 radial = lp.xy + lp.z * vec2(0.16, -0.1);
            float seg = abs(sin(atan(radial.y, radial.x) * 4.0));
            if (seg < 0.08 || length(radial) < 0.095) albedo = vec3(1.0, 0.96, 0.88);
            else { albedo = mix(vec3(1.0, 0.46, 0.03), vec3(1.0, 0.76, 0.14), noise3(lp * 22.0)); rough = 0.15; coat = 0.78; }
          }
        } else {
          albedo = mix(vec3(0.94, 0.36, 0.02), vec3(1.0, 0.64, 0.08), noise3(lp * 16.0));
          rough = 0.36; coat = 0.34;
        }
      } else if (uFruitType == 2) {
        if (isCut > 0.5) {
          float rNorm = length(lp.yz);
          float rays = sin(atan(lp.z, lp.y) * 20.0) * 0.5 + 0.5;
          if (depth < 0.045) { albedo = vec3(0.45, 0.26, 0.12); rough = 0.8; }
          else if (rNorm < 0.19 + rays * 0.04) albedo = vec3(0.99, 0.98, 0.82);
          else {
            albedo = mix(vec3(0.32, 0.72, 0.12), vec3(0.68, 0.95, 0.32), rays * 0.42 + 0.15);
            if (rNorm > 0.24 && rNorm < 0.41 && length(fract(lp * 6.4) - 0.5) < 0.17) {
              albedo = vec3(0.07, 0.06, 0.08); rough = 0.12; coat = 0.85;
            } else { rough = 0.18; coat = 0.65; }
          }
        } else {
          albedo = mix(vec3(0.4, 0.23, 0.1), vec3(0.62, 0.4, 0.2), noise3(lp * 22.0));
          rough = 0.88; coat = 0.02;
        }
      } else if (uFruitType == 3) {
        if (isCut > 0.5) {
          if (depth < 0.05) albedo = vec3(0.96, 0.82, 0.06);
          else if (depth < 0.11) albedo = vec3(0.99, 0.99, 0.9);
          else if (abs(sin(atan(lp.z, lp.y) * 4.5)) < 0.08 || length(lp.yz) < 0.09) albedo = vec3(0.99, 0.99, 0.92);
          else { albedo = vec3(0.98, 0.92, 0.22); rough = 0.14; coat = 0.78; }
        } else {
          albedo = mix(vec3(0.94, 0.78, 0.04), vec3(1.0, 0.93, 0.24), noise3(lp * 14.0));
          rough = 0.34; coat = 0.42;
        }
      } else if (uFruitType == 4) {
        if (isCut > 0.5) {
          if (depth < 0.085) albedo = vec3(0.88, 0.1, 0.46);
          else {
            albedo = vec3(0.99, 0.96, 0.97);
            if (length(fract(lp * 6.8) - 0.5) < 0.145) albedo = vec3(0.08, 0.07, 0.1);
            rough = 0.22; coat = 0.55;
          }
        } else {
          float tip = smoothstep(0.45, 0.82, sin(lp.x * 5.2 + lp.y * 2.1) * cos(lp.z * 5.2 - lp.y * 2.4));
          albedo = mix(vec3(0.88, 0.1, 0.46), vec3(0.38, 0.84, 0.26), tip * 0.78);
          rough = 0.3; coat = 0.48;
        }
      } else if (uFruitType == 5) {
        if (isCut > 0.5) {
          if (depth < 0.036) albedo = vec3(0.8, 0.06, 0.1);
          else {
            albedo = mix(vec3(0.99, 0.97, 0.82), vec3(0.93, 0.88, 0.66), smoothstep(0.04, 0.48, depth));
            if (length(lp.xz) < 0.1 && abs(lp.y) < 0.18) albedo = vec3(0.24, 0.12, 0.05);
          }
        } else {
          albedo = mix(vec3(0.7, 0.06, 0.12), vec3(0.99, 0.24, 0.16), smoothstep(-0.75, 0.7, lp.y));
          rough = 0.14; coat = 0.94;
        }
      } else if (uFruitType == 6) {
        albedo = isCut > 0.5 ? vec3(0.94, 0.8, 0.56) : vec3(0.84, 0.56, 0.28);
        rough = 0.72; coat = 0.06;
      } else if (uFruitType == 7) {
        if (isCut > 0.5) {
          if (depth < 0.04) albedo = vec3(0.98, 0.52, 0.06);
          else albedo = length(vec3(lp.x * 0.7, lp.y * 1.1, lp.z * 1.5)) < 0.34 ? vec3(0.93, 0.83, 0.58) : vec3(1.0, 0.72, 0.12);
        } else {
          albedo = mix(vec3(0.99, 0.8, 0.12), vec3(0.96, 0.2, 0.18), smoothstep(-0.4, 0.72, lp.x * 0.62 + lp.y * 0.56));
          rough = 0.22; coat = 0.64;
        }
      } else if (uFruitType == 8) {
        albedo = mix(vec3(0.98, 0.78, 0.12), vec3(1.0, 0.9, 0.32), noise3(lp * 12.0));
        if (isCut > 0.5 && length(fract(lp * 3.8) - 0.5) < 0.18) albedo *= 0.82;
        rough = 0.38; coat = 0.26;
      } else if (uFruitType == 9) {
        if (length(lp.xy) > 0.78) { albedo = vec3(0.82, 0.5, 0.2); rough = 0.72; }
        else if (lp.z > 0.05 || isCut > 0.5) {
          albedo = vec3(1.0, 0.8, 0.28);
          if (length((fract(lp * 2.9 + vec3(0.2, 0.4, 0.0)) - 0.5).xy) < 0.26 && lp.z > 0.03) albedo = vec3(0.84, 0.16, 0.14);
          rough = 0.3; coat = 0.38;
        } else albedo = vec3(0.78, 0.48, 0.18);
      } else if (uFruitType == 10) {
        float rXY = length(lp.xy);
        if (rXY > 0.65) { albedo = vec3(0.11, 0.17, 0.13); rough = 0.48; }
        else if (rXY > 0.31) { albedo = mix(vec3(0.91, 0.91, 0.87), vec3(0.99), noise3(lp * 24.0)); rough = 0.56; }
        else { albedo = lp.y < -0.06 ? vec3(0.98, 0.94, 0.72) : (lp.x > 0.0 ? vec3(0.98, 0.42, 0.32) : vec3(0.32, 0.76, 0.24)); coat = 0.6; }
      } else if (uFruitType == 11) {
        albedo = vec3(0.96, 0.78, 0.26); rough = 0.14; coat = 0.98;
      } else if (uFruitType == 12) {
        float sw = sin(lp.x * 7.0 + lp.y * 4.0 + noise3(lp * 4.0) * 3.5) * 0.5 + 0.5;
        albedo = mix(mix(vec3(0.76, 0.68, 0.98), vec3(0.46, 0.9, 0.84), smoothstep(0.2, 0.55, sw)), vec3(0.99, 0.74, 0.86), smoothstep(0.62, 0.9, sw));
        rough = 0.3; coat = 0.45;
      } else if (uFruitType == 13) {
        if (isCut > 0.5) {
          float b = fract((lp.y + 0.6) * 2.6);
          albedo = b < 0.34 ? vec3(0.38, 0.22, 0.13) : (b < 0.62 ? vec3(0.98, 0.46, 0.58) : vec3(0.99, 0.95, 0.82));
          rough = 0.62;
        } else {
          albedo = lp.y > 0.42 ? vec3(0.99, 0.44, 0.64) : vec3(0.99, 0.93, 0.88);
          rough = lp.y > 0.42 ? 0.18 : 0.48; coat = lp.y > 0.42 ? 0.85 : 0.2;
        }
      } else if (uFruitType == 14) {
        albedo = mix(vec3(0.76, 0.06, 0.24), vec3(1.0, 0.34, 0.52), abs(sin(lp.x * 9.0 + lp.y * 7.0)));
        rough = 0.08; coat = 1.0;
      } else {
        float b = fract((lp.x * 0.6 + lp.y * 0.8 + 1.4) * 1.4);
        albedo = b < 0.17 ? vec3(0.98, 0.26, 0.32) : (b < 0.34 ? vec3(1.0, 0.56, 0.16) : (b < 0.51 ? vec3(0.99, 0.84, 0.18) : (b < 0.68 ? vec3(0.24, 0.84, 0.38) : (b < 0.85 ? vec3(0.22, 0.64, 0.98) : vec3(0.68, 0.38, 0.98)))));
        rough = isCut > 0.5 ? 0.72 : 0.36;
      }
    }

    vec3 getBgColor(vec2 p) {
      vec3 topC, floorC, haloC;
      if (uTheme == 4) {
        topC = vec3(0.068, 0.076, 0.09); floorC = vec3(0.088, 0.098, 0.115); haloC = vec3(0.22, 0.25, 0.3) * 0.12;
      } else if (uTheme == 1) {
        topC = vec3(0.03, 0.04, 0.1); floorC = vec3(0.08, 0.05, 0.16); haloC = vec3(0.0, 0.96, 0.83) * 0.18 + vec3(1.0, 0.18, 0.55) * 0.12;
      } else if (uTheme == 2) {
        topC = vec3(0.97, 0.96, 0.93); floorC = vec3(0.88, 0.86, 0.82); haloC = uBounceColor * 0.12;
      } else if (uTheme == 3) {
        topC = vec3(0.03, 0.12, 0.09); floorC = vec3(0.06, 0.18, 0.13); haloC = vec3(0.96, 0.78, 0.34) * 0.2;
      } else {
        topC = vec3(1.0, 0.968, 0.932); floorC = vec3(0.99, 0.865, 0.785); haloC = uBounceColor * 0.2;
      }
      vec3 col = mix(floorC, topC, smoothstep(-0.34, 0.48, p.y));
      float vig = clamp(length(p * vec2(0.8, 0.95)), 0.0, 1.45);
      col += haloC * exp(-vig * vig * 1.9);
      if (uFever > 0.5) col += vec3(0.98, 0.66, 0.08) * 0.24 * smoothstep(0.35, 1.2, vig);
      return col;
    }

    void main() {
      vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
      vec2 sp = (p - uCamCenter.xy) / uZoom;
      vec3 ro = vec3(0.0, 0.2, 4.15);
      vec3 rd = normalize(vec3(sp, -2.0));

      vec3 col = getBgColor(p);

      // Pedestal cerâmico editorial + sombra
      float pedTopY = -1.16 * uScale + 0.045 * uScale;
      if (rd.y < -0.02) {
        float tg = (pedTopY - ro.y) / rd.y;
        if (tg > 0.0 && tg < 12.0) {
          vec3 gp = ro + rd * tg;
          float pr = length(gp.xz) / max(0.35, uScale);
          if (pr < 1.38) {
            float dA = length((gp.xz - uPosA.xz) * vec2(0.9, 1.3)) / max(0.4, uScale);
            float softS = exp(-dA * 1.2);
            float hardS = exp(-dA * dA * 2.8);
            if (uSliced > 0.5) {
              float dB = length((gp.xz - uPosB.xz) * vec2(0.9, 1.3)) / max(0.4, uScale);
              softS = max(softS, exp(-dB * 1.2));
              hardS = max(hardS, exp(-dB * dB * 2.8));
            }
            if (pr < 1.28) {
              vec3 pedCol = uTheme == 4 ? vec3(0.115, 0.125, 0.145)
                : (uTheme == 1 ? vec3(0.11, 0.14, 0.24) : (uTheme == 3 ? vec3(0.08, 0.22, 0.18) : vec3(1.0, 0.992, 0.982)));
              pedCol = mix(pedCol, pedCol * 0.91, smoothstep(1.06, 1.26, pr));
              pedCol = mix(pedCol, pedCol * 0.72, softS * 0.45 + hardS * 0.35);
              pedCol += uBounceColor * softS * (uTheme == 4 ? 0.04 : 0.09);
              col = mix(col, pedCol, smoothstep(1.28, 1.22, pr) * 0.94);
            } else {
              col = mix(col, col * (uTheme == 1 || uTheme == 3 || uTheme == 4 ? 0.52 : 0.82), exp(-(pr - 1.22) * 3.6) * 0.65);
            }
          }
        }
      }

      // Fast-reject por Bounding Sphere (pula ~70% da tela com ZERO passos!)
      float bRad = 1.32 * uScale;
      vec2 hitSpan = sphereHit(ro, rd, uPosA, bRad);
      if (uSliced > 0.5) {
        vec2 spanB = sphereHit(ro, rd, uPosB, bRad);
        if (spanB.x < spanB.y) {
          hitSpan = hitSpan.x < hitSpan.y
            ? vec2(min(hitSpan.x, spanB.x), max(hitSpan.y, spanB.y))
            : spanB;
        }
      }

      bool hit = false;
      vec3 hitInfo = vec3(0.0), hitPos = vec3(0.0);
      if (hitSpan.x < hitSpan.y) {
        float t = hitSpan.x;
        float tMax = hitSpan.y;
        for (int i = 0; i < 36; i++) {
          vec3 pos = ro + rd * t;
          vec3 d = mapScene(pos);
          if (d.x < 0.0028) { hit = true; hitInfo = d; hitPos = pos; break; }
          t += max(d.x * 0.96, 0.012);
          if (t > tMax) break;
        }
      }

      if (hit) {
        vec3 n = calcNormal(hitPos);
        vec3 v = -rd;
        vec3 halfPos = hitInfo.z < 0.5 ? uPosA : uPosB;
        mat3 halfRot = hitInfo.z < 0.5 ? uRotA : uRotB;
        vec3 lp = transpose3(halfRot) * (hitPos - halfPos) / uScale;

        vec3 albedo; float rough, coat;
        getMaterial(lp, hitInfo.y, albedo, rough, coat);

        vec3 lKey = normalize(vec3(0.62, 0.86, 0.76));
        vec3 lFill = normalize(vec3(-0.78, 0.22, 0.52));
        float ndl = max(dot(n, lKey), 0.0);
        float fill = max(dot(n, lFill), 0.0) * 0.36;
        float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        float rim = max(dot(n, normalize(vec3(-0.18, 0.55, -0.82))), 0.0) * fres * 0.9;
        float hemi = n.y * 0.5 + 0.5;
        vec3 amb = (uTheme == 1 || uTheme == 3 || uTheme == 4)
          ? mix(vec3(0.16, 0.18, 0.24), vec3(0.32, 0.35, 0.42), hemi)
          : mix(vec3(0.46, 0.38, 0.34), vec3(0.52, 0.5, 0.48), hemi);

        vec3 h = normalize(lKey + v);
        float spec = pow(max(dot(n, h), 0.0), mix(110.0, 14.0, rough)) * mix(1.0, 0.12, rough) * (uTheme == 4 ? 0.55 : 1.0);
        float sb = pow(max(dot(reflect(-v, n), normalize(vec3(0.55, 0.82, 0.75))), 0.0), mix(36.0, 9.0, rough)) * coat * (uTheme == 4 ? 0.25 : 0.48);
        vec3 rimCol = uTheme == 4 ? vec3(0.75, 0.8, 0.88) : (uTheme == 1 ? vec3(0.0, 0.96, 0.86) : (uTheme == 3 ? vec3(1.0, 0.86, 0.48) : vec3(1.0, 0.97, 0.92)));

        col = albedo * (amb * 0.78 + vec3(1.0, 0.96, 0.9) * ndl * 0.9 + vec3(0.86, 0.93, 1.0) * fill);
        col += vec3(1.0, 0.98, 0.95) * (spec * 0.88 + sb) + rimCol * rim * 0.56;
        if (uMissSide >= 0.0 && abs(hitInfo.z - uMissSide) < 0.2) {
          col = mix(col, vec3(0.95, 0.22, 0.26), 0.22);
        }
        if (hitInfo.y > 0.5 && hitInfo.y < 1.5) {
          col = mix(col, vec3(1.0, 0.99, 0.96), smoothstep(0.025, 0.0, abs(fruitBaseOnly(lp))) * 0.34);
        }
      }

      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.error('Shader error:', gl.getShaderInfoLog(sh)); gl.deleteShader(sh); return null; }
    return sh;
  }

  function createWebGL3DRenderer(canvas) {
    // preserveDrawingBuffer stays false: replay/share copy the canvas in the same frame after render.
    const gl = canvas.getContext('webgl', {
      alpha: false, antialias: false, preserveDrawingBuffer: false, powerPreference: 'high-performance',
    }) || canvas.getContext('experimental-webgl', { preserveDrawingBuffer: false });
    if (!gl) return null;

    let prog = null, buf = null, vs = null, fs = null, aPos = -1;
    const locs = {};
    let lastW = 390, lastH = 844, qualityScale = 1.0;
    let contextLost = false;
    const UNIFORMS = ['uRes','uTime','uFruitType','uTheme','uFever','uSliced','uScale','uZoom','uBounceColor','uCamCenter','uPosA','uPosB','uRotA','uRotB','uCutPointLocal','uCutNormalLocal','uMissSide'];

    function releaseGpu() {
      if (buf) { try { gl.deleteBuffer(buf); } catch {} buf = null; }
      if (prog) { try { gl.deleteProgram(prog); } catch {} prog = null; }
      if (vs) { try { gl.deleteShader(vs); } catch {} vs = null; }
      if (fs) { try { gl.deleteShader(fs); } catch {} fs = null; }
    }

    function setupGpu() {
      releaseGpu();
      vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return false;
      prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error('Program error:', gl.getProgramInfoLog(prog)); return false; }
      gl.detachShader(prog, vs); gl.detachShader(prog, fs);
      gl.deleteShader(vs); gl.deleteShader(fs);
      vs = null; fs = null;

      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      aPos = gl.getAttribLocation(prog, 'aPos');
      gl.useProgram(prog);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      UNIFORMS.forEach((n) => { locs[n] = gl.getUniformLocation(prog, n); });
      return true;
    }

    if (!setupGpu()) return null;

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      contextLost = true;
    });
    canvas.addEventListener('webglcontextrestored', () => {
      contextLost = false;
      if (setupGpu()) applySize(true);
    });

    function applySize(force) {
      // Mobile turbo: dpr <= 1.0 * qualityScale (>= 0.72) -> fluido sem serrilhado forte
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
      const baseDpr = isMobile ? Math.min(window.devicePixelRatio || 1, 1.0) : Math.min(window.devicePixelRatio || 1, 1.25);
      const eff = Math.max(0.7, baseDpr * qualityScale);
      const w = Math.max(1, Math.round(lastW * eff));
      const h = Math.max(1, Math.round(lastH * eff));
      if (!force && canvas.width === w && canvas.height === h) {
        gl.viewport(0, 0, w, h);
        return;
      }
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function resize(cssW, cssH) { lastW = cssW; lastH = cssH; applySize(false); }
    function setQuality(q) {
      // Only step down: raising quality reallocates the drawing buffer and hitchs mid-range phones.
      const nq = Math.max(0.72, Math.min(qualityScale, q));
      if (qualityScale - nq > 0.04) { qualityScale = nq; applySize(false); }
    }

    function render(state) {
      if (contextLost || !prog) return;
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

    return { gl, resize, setQuality, getQuality: () => qualityScale, render, isContextLost: () => contextLost };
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
    const dx = w2[0] - w1[0], dy = w2[1] - w1[1], dlen = Math.hypot(dx, dy);
    if (dlen < 0.08) return { valid: false };

    const wn = [-dy / dlen, dx / dlen, 0];
    const cp = [(w1[0] + w2[0]) * 0.5, (w1[1] + w2[1]) * 0.5, 0];
    const lp = mulMat3TVec3(rotMat, cp[0] / scale, cp[1] / scale, cp[2] / scale);
    const lnRaw = mulMat3TVec3(rotMat, wn[0], wn[1], wn[2]);
    const lnLen = Math.hypot(lnRaw[0], lnRaw[1], lnRaw[2]) || 1;
    const ln = [lnRaw[0] / lnLen, lnRaw[1] / lnLen, lnRaw[2] / lnLen];

    const vol = getVolumePoints(fruitType), coords = vol.coords, total = vol.count;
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
    const pctA = Math.round(pctRawA * 10) / 10, pctB = Math.round((100 - pctA) * 10) / 10;
    const errDirect = Math.abs(pctRawA - targetA), errFlip = Math.abs(pctRawB - targetA);
    return {
      valid: true, pctA, pctB, error: Math.round(Math.min(errDirect, errFlip) * 10) / 10,
      matchTargetA: errDirect <= errFlip ? 'A' : 'B',
      cutPointLocal: lp, cutNormalLocal: ln, worldNormal: wn,
      cAWorld: mulMat3Vec3(rotMat, (sAx / cntA) * scale, (sAy / cntA) * scale, (sAz / cntA) * scale),
      cBWorld: mulMat3Vec3(rotMat, (sBx / cntB) * scale, (sBy / cntB) * scale, (sBz / cntB) * scale),
    };
  }

  function findIdealLine3D(opts) {
    const { fruitType, rotMat, scale, cutNormalLocal, worldNormal, width, height, camOffsetY, targetA, zoom } = opts;
    const vol = getVolumePoints(fruitType), coords = vol.coords, total = vol.count;
    function fracBelow(offset) {
      let c = 0;
      for (let i = 0; i < total; i++) {
        if (coords[i * 3] * cutNormalLocal[0] + coords[i * 3 + 1] * cutNormalLocal[1] + coords[i * 3 + 2] * cutNormalLocal[2] <= offset) c++;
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
