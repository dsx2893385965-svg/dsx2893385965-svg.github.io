(()=>{
'use strict';
const menu=$("#menu"),nav=$("#primary"),reduce=matchMedia("(prefers-reduced-motion:reduce)");let inView=false,started=false;
const meta = {
    "source": "SMK - Statens Museum for Kunst, KAS283 \u2014 Ideal portrait of Alexander the Great as Helios (plaster cast). Public domain.",
    "unit": "chin to crown",
    "crown": 0.5638,
    "chin": -0.4362,
    "eye": 0.0,
    "bottom": -1.1594,
    "halfWidth": 0.6901,
    "headHalfWidth": 0.5678,
    "anchors": {
        "brow": {
            "p": [
                0.0135,
                0.1229,
                0.4262
            ],
            "n": [
                0.043,
                0.278,
                0.96
            ]
        },
        "cheek": {
            "p": [
                0.2088,
                -0.1514,
                0.3056
            ],
            "n": [
                0.701,
                -0.202,
                0.684
            ]
        },
        "curl": {
            "p": [
                -0.3741,
                0.2687,
                0.2297
            ],
            "n": [
                -0.204,
                -0.421,
                0.884
            ]
        },
        "chest": {
            "p": [
                0.4367,
                -0.8253,
                0.234
            ],
            "n": [
                -0.213,
                0.619,
                0.756
            ]
        }
    },
    "fallback": {
        "w": 655,
        "h": 900,
        "pxPerUnit": 459.608,
        "eyeRow": 313.12,
        "centerCol": 283.82
    }
};
const bust = meta;
const PALETTE = {
    ink: '#0e2845',
    inkDeep: '#091f37',
    paper: '#f8f6ef',
    sun: '#75e7bf'
};
const SPAN = bust.crown - bust.bottom;
function computeLayout(vw, vh, dprIn, cellCss = 1) {
    const dpr = Math.min(2, Math.max(1, dprIn || 1));
    const compact = vw < 760 || vw / vh < 0.8;
    const margin = compact ? 20 : Math.round(Math.min(48, Math.max(24, vw * 0.028)));
    const nav = compact ? 60 : 76;
    if (compact) {
        const size = Math.round(Math.min(vw * 0.125, 62));
        const top = nav + 14 + size * 1.9 + 12;
        const room = vh * 0.66 - top;
        const headPx = Math.max(160, Math.min(vw * 0.72, room / (bust.crown + 0.95)));
        const eyeY = top + bust.crown * headPx;
        return {
            vw,
            vh,
            dpr,
            compact,
            headPx,
            cx: vw / 2,
            eyeY,
            cellCss,
            nav,
            margin,
            hairHalf: headPx * 0.5,
            words: {
                size,
                leftEdge: vw / 2,
                rightEdge: vw / 2,
                y: nav + 14
            }
        };
    }
    let headPx = (vh * 1.035 - (nav + 6)) / SPAN;
    headPx = Math.min(headPx, vw * 0.36, 760);
    let eyeY = nav + 6 + bust.crown * headPx;
    const bottom = eyeY - bust.bottom * headPx;
    if (bottom < vh * 1.02) eyeY += vh * 1.02 - bottom;
    const cx = vw * 0.5;
    const hairHalf = headPx * 0.5;
    const gap = Math.max(18, headPx * 0.06);
    const leftEdge = cx - hairHalf - gap;
    const rightEdge = cx + hairHalf + gap;
    const size = Math.round(Math.max(40, Math.min(vw * 0.074, (leftEdge - margin) / 3.05, vh * 0.15)));
    return {
        vw,
        vh,
        dpr,
        compact,
        headPx,
        cx,
        eyeY,
        cellCss,
        hairHalf,
        nav,
        margin,
        words: {
            size,
            leftEdge,
            rightEdge,
            y: eyeY + headPx * 0.02
        }
    };
}
const mat4 = ()=>{
    const m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
    return m;
};
function mul(a, b, out = new Float32Array(16)) {
    for(let c = 0; c < 4; c++){
        for(let r = 0; r < 4; r++){
            out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
        }
    }
    return out;
}
function perspective(fovY, aspect, near, far, sx = 0, sy = 0) {
    const f = 1 / Math.tan(fovY / 2);
    const m = new Float32Array(16);
    m[0] = f / aspect;
    m[5] = f;
    m[8] = -sx;
    m[9] = -sy;
    m[10] = (far + near) / (near - far);
    m[11] = -1;
    m[14] = 2 * far * near / (near - far);
    return m;
}
function ortho(l, r, b, t, n, f) {
    const m = mat4();
    m[0] = 2 / (r - l);
    m[5] = 2 / (t - b);
    m[10] = -2 / (f - n);
    m[12] = -(r + l) / (r - l);
    m[13] = -(t + b) / (t - b);
    m[14] = -(f + n) / (f - n);
    return m;
}
function lookAt(eye, target, up = [
    0,
    1,
    0
]) {
    let zx = eye[0] - target[0];
    let zy = eye[1] - target[1];
    let zz = eye[2] - target[2];
    let l = Math.hypot(zx, zy, zz) || 1;
    zx /= l;
    zy /= l;
    zz /= l;
    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    l = Math.hypot(xx, xy, xz) || 1;
    xx /= l;
    xy /= l;
    xz /= l;
    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;
    const m = mat4();
    m[0] = xx;
    m[4] = xy;
    m[8] = xz;
    m[1] = yx;
    m[5] = yy;
    m[9] = yz;
    m[2] = zx;
    m[6] = zy;
    m[10] = zz;
    m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    return m;
}
function rotX(a) {
    const m = mat4();
    const c = Math.cos(a);
    const s = Math.sin(a);
    m[5] = c;
    m[6] = s;
    m[9] = -s;
    m[10] = c;
    return m;
}
function transform(m, p) {
    const [x, y, z] = p;
    return [
        m[0] * x + m[4] * y + m[8] * z + m[12],
        m[1] * x + m[5] * y + m[9] * z + m[13],
        m[2] * x + m[6] * y + m[10] * z + m[14],
        m[3] * x + m[7] * y + m[11] * z + m[15]
    ];
}
const clamp = (v, a, b)=>Math.min(b, Math.max(a, v));
const smoothstep = (a, b, v)=>{
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
};
const normalize = (v)=>{
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [
        v[0] / l,
        v[1] / l,
        v[2] / l
    ];
};
const DEFORM = `
uniform vec3 uBMin;
uniform vec3 uBMax;
uniform float uHeadYaw;
uniform float uBodyYaw;
uniform float uHeadPitch;
uniform float uBodyPitch;
uniform vec2 uNeck;      // y range (model units) over which body turn blends into head turn
uniform vec2 uNod;       // pitch pivot (y, z) — the top of the neck

vec3 yawRot(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}
vec3 pitchRot(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  vec3 q = p - vec3(0., uNod.x, uNod.y);
  q = vec3(q.x, c * q.y - s * q.z, s * q.y + c * q.z);
  return q + vec3(0., uNod.x, uNod.y);
}
vec3 octDecode(vec2 e) {
  vec3 v = vec3(e, 1. - abs(e.x) - abs(e.y));
  if (v.z < 0.) v.xy = (1. - abs(v.yx)) * vec2(e.x >= 0. ? 1. : -1., e.y >= 0. ? 1. : -1.);
  return normalize(v);
}
void deform(inout vec3 p, inout vec3 n) {
  float w = smoothstep(uNeck.x, uNeck.y, p.y);
  float a = mix(uBodyYaw, uHeadYaw, w);
  float b = mix(uBodyPitch, uHeadPitch, w);
  p = pitchRot(yawRot(p, a), b);
  n = normalize(pitchRot(yawRot(n, a), b) - pitchRot(vec3(0.), b));
}
`;
const SHADOW_VERT = `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec2 aOct;
uniform mat4 uLightVP;
${DEFORM}
void main() {
  vec3 p = mix(uBMin, uBMax, aPos);
  vec3 n = octDecode(aOct);
  deform(p, n);
  gl_Position = uLightVP * vec4(p, 1.);
}`;
const SHADOW_FRAG = `#version 300 es
precision mediump float;
out vec4 o;
void main() { o = vec4(1.); }`;
const MESH_VERT = `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec2 aOct;
layout(location = 2) in vec2 aOcc;
uniform mat4 uViewProj;
uniform mat4 uLightVP;
${DEFORM}
out vec3 vP;
out vec3 vN;
out vec2 vOcc;
out vec4 vShadow;
void main() {
  vec3 p = mix(uBMin, uBMax, aPos);
  vec3 n = octDecode(aOct);
  deform(p, n);
  vP = p;
  vN = n;
  vOcc = aOcc;
  vShadow = uLightVP * vec4(p + n * 0.0065, 1.);
  gl_Position = uViewProj * vec4(p, 1.);
}`;
const MESH_FRAG = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vP;
in vec3 vN;
in vec2 vOcc;
in vec4 vShadow;
uniform vec3 uKey;        // toward the key light (the sun)
uniform vec3 uRim;        // toward the back/rim light
uniform vec3 uFill;
uniform vec3 uCam;
uniform highp sampler2DShadow uShadow;
uniform float uShadowTexel;
uniform float uExposure;
uniform float uGamma;
uniform float uRimAmt;
uniform float uSheen;
out vec4 o;

float shadowAt(vec4 lp) {
  vec3 c = lp.xyz / lp.w * 0.5 + 0.5;
  if (c.x < 0. || c.y < 0. || c.x > 1. || c.y > 1. || c.z > 1.) return 1.;
  float k = uShadowTexel * 1.25;
  float s = texture(uShadow, vec3(c.xy + vec2(-k, -k), c.z));
  s += texture(uShadow, vec3(c.xy + vec2(k, -k), c.z));
  s += texture(uShadow, vec3(c.xy + vec2(-k, k), c.z));
  s += texture(uShadow, vec3(c.xy + vec2(k, k), c.z));
  return s * 0.25;
}

void main() {
  vec3 N = normalize(vN);
  bool back = !gl_FrontFacing;
  if (back) N = -N;
  vec3 V = normalize(uCam - vP);
  float ao = vOcc.x;
  float cav = vOcc.y * 2. - 1.;
  float crease = smoothstep(0.2, 0.85, cav);     // dead zone keeps scan grain out of the flat chest
  float ridge = smoothstep(0.3, 0.9, -cav);
  float sh = shadowAt(vShadow);

  float ndl = dot(N, uKey);
  float wrapK = clamp((ndl + 0.24) / 1.24, 0., 1.);  // soft terminator, like light inside plaster
  float key = pow(wrapK, 1.45) * mix(0.16, 1., sh);
  float sky = 0.5 + 0.5 * N.y;
  float fill = max(dot(N, uFill), 0.);
  float facing = max(dot(N, V), 0.);
  float fres = pow(1. - facing, 2.6);
  float rim = fres * smoothstep(-0.35, 0.45, dot(N, uRim));

  float lum = key * 1.02 * mix(0.5, 1., ao);
  lum += (sky * 0.17 + fill * 0.1) * ao * ao;
  lum *= 1. - crease * 0.52;
  lum += ridge * 0.06 * sh;
  vec3 H = normalize(uKey + V);
  float spec = pow(max(dot(N, H), 0.), 30.) * sh * ao;
  lum += spec * 0.16 + rim * uRimAmt;

  lum = pow(clamp(lum * uExposure, 0., 1.), uGamma);
  float sheen = clamp(rim * 1.5 + spec * 0.55 * smoothstep(0.6, 1., lum), 0., 1.) * uSheen;
  if (back) {
    lum *= 0.16;                      // inside of the hollow cast
    sheen = 0.;
  }
  o = vec4(lum, sheen, 0., 1.);
}`;
const FULLSCREEN_VERT = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;
const TRAIL_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPrev;
uniform vec2 uA;
uniform vec2 uB;
uniform float uRadius;
uniform float uStrength;
uniform float uDecay;
uniform vec2 uDir;
uniform vec4 uRing;   // x, y, radius, strength
uniform float uRingW;
out vec4 o;
void main() {
  vec4 p = texture(uPrev, vUv);
  float r = max(p.r * uDecay - 0.0045, 0.);   // the constant keeps 8-bit values from sticking
  vec2 vel = (p.gb * 2. - 1.) * uDecay;
  vec2 fc = gl_FragCoord.xy;
  vec2 pa = fc - uA;
  vec2 ba = uB - uA;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-3), 0., 1.);
  float d = length(pa - ba * h);
  float s = exp(-(d * d) / (uRadius * uRadius)) * uStrength;
  float rd = (length(fc - uRing.xy) - uRing.z) / uRingW;
  float ring = exp(-rd * rd) * uRing.w;
  float add = clamp(max(s, ring), 0., 1.);
  r = r + add * (1. - r);
  vel = mix(vel, uDir, clamp(s * 1.4, 0., 1.));
  o = vec4(r, vel * 0.5 + 0.5, 1.);
}`;
const COMP_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uTrail;
uniform vec2 uCells;
uniform float uCellPx;
uniform float uTime;
uniform float uIntro;
uniform vec2 uIntroCenter;
uniform float uIntroRadius;
uniform float uScatter;
uniform float uSmear;
uniform float uLift;
uniform float uDeep;
uniform float uSparks;
uniform vec3 uInk;
uniform vec3 uInkDeep;
uniform vec3 uPaper;
uniform vec3 uSun;
out vec4 o;

const float BAYER[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
float bayer(vec2 c) {
  ivec2 p = ivec2(mod(c, 4.));
  return (BAYER[p.x + p.y * 4] + 0.5) / 16.;
}
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy / uCellPx);
  vec2 uv = (cell + 0.5) / uCells;
  vec4 tr = texture(uTrail, uv);
  float t = smoothstep(0.025, 0.9, tr.r);
  // intro: everything starts as dust and settles from the face outward
  float d = length((cell - uIntroCenter) / uIntroRadius);
  t = max(t, clamp(uIntro * 2.4 - d * 0.85, 0., 1.));

  float frame = floor(uTime * 30.);
  vec2 h = hash22(cell + frame * vec2(7.31, 3.17));
  vec2 g = hash22(cell.yx * 1.37 + frame * vec2(1.93, 5.29));
  vec2 dir = tr.gb * 2. - 1.;
  float tt = t * t;
  vec2 off = (h - 0.5) * 2. * uScatter * t - dir * uSmear * tt * g.x + vec2(0., -uLift * tt * g.y);
  vec2 sc = clamp(cell + off, vec2(0.), uCells - 1.);
  vec4 s = texelFetch(uScene, ivec2(sc), 0);
  if (s.a < 0.5) {
    o = vec4(0.);
    return;
  }
  float lum = s.r;
  float th = mix(bayer(cell), g.x, smoothstep(0.04, 0.45, t));
  vec3 col;
  if (lum > th) {
    col = uPaper;
    if (s.g > bayer(cell + vec2(2., 1.))) col = uSun;
    if (h.y > 1. - uSparks * tt) col = uSun;
  } else {
    col = lum < uDeep * bayer(cell + vec2(1., 3.)) ? uInkDeep : uInk;
  }
  o = vec4(col, 1.);
}`;
async function loadBust(url, onProgress) {
    const res = await fetch(url);
    if (!res.ok || !res.body) throw new Error(`bust: ${res.status}`);
    const total = Number(res.headers.get('content-length')) || 1_800_000;
    const reader = res.body.getReader();
    const chunks = [];
    let got = 0;
    for(;;){
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        got += value.length;
        onProgress?.(Math.min(0.98, got / total));
    }
    let bytes = new Uint8Array(got);
    let o = 0;
    for (const c of chunks){
        bytes.set(c, o);
        o += c.length;
    }
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
        const ds = new Blob([
            bytes
        ]).stream().pipeThrough(new DecompressionStream('gzip'));
        bytes = new Uint8Array(await new Response(ds).arrayBuffer());
    }
    const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const headerLen = new DataView(buf).getUint32(0, true);
    const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, headerLen)));
    const vStart = 4 + headerLen;
    const vBytes = header.vertices * header.stride;
    onProgress?.(1);
    return {
        ...header,
        vertexData: buf.slice(vStart, vStart + vBytes),
        indexData: new Uint32Array(buf.slice(vStart + vBytes, vStart + vBytes + header.triangles * 12))
    };
}
const LOOK = {
    yawLeft: 1.48,
    yawRight: 1.08,
    pitch: 0.13,
    bodyFollow: 0.36,
    neck: [
        -0.8,
        -0.44
    ],
    nod: [
        -0.6,
        -0.08
    ],
    stiffness: 4.6,
    idleAfter: 3.4
};
const AUTO = {
    period: 17,
    center: -0.24,
    amp: 1.06,
    pitchAmp: 0.05
};
const LIGHT = {
    az: -0.8,
    el: 0.5,
    follow: 0.3,
    rim: [
        0.8,
        0.32,
        -0.5
    ],
    fill: [
        0.62,
        -0.2,
        0.76
    ]
};
const PRINT = {
    exposure: 1.3,
    gamma: 0.88,
    rimAmt: 0.22,
    sheen: 0.9,
    deep: 0.2,
    scatter: 8,
    smear: 12,
    lift: 16,
    sparks: 0.07
};
const WAKE = {
    radius: 56,
    halfLife: 0.55,
    minSpeed: 30,
    fullSpeed: 1200,
    ring: 1.15
};
const INTRO = {
    delay: 0.12,
    duration: 2.6,
    fromYaw: -1.5
};
const FOV = 18 * Math.PI / 180;
const SHADOW_SIZE = 2048;
const SHADOW_EXTENT = 1.3;
const SHADOW_CENTER = [
    0,
    -0.3,
    0
];
const hex = (h)=>[
        parseInt(h.slice(1, 3), 16) / 255,
        parseInt(h.slice(3, 5), 16) / 255,
        parseInt(h.slice(5, 7), 16) / 255
    ];
const easeOut = (t)=>1 - Math.pow(1 - clamp(t, 0, 1), 3);
function deform(p, n, headYaw, bodyYaw, headPitch, bodyPitch) {
    const w = smoothstep(LOOK.neck[0], LOOK.neck[1], p[1]);
    const a = bodyYaw + (headYaw - bodyYaw) * w;
    const b = bodyPitch + (headPitch - bodyPitch) * w;
    const yaw = (v)=>[
            Math.cos(a) * v[0] + Math.sin(a) * v[2],
            v[1],
            -Math.sin(a) * v[0] + Math.cos(a) * v[2]
        ];
    const pitch = (v, pivot)=>{
        const oy = pivot ? LOOK.nod[0] : 0;
        const oz = pivot ? LOOK.nod[1] : 0;
        const y = v[1] - oy;
        const z = v[2] - oz;
        return [
            v[0],
            Math.cos(b) * y - Math.sin(b) * z + oy,
            Math.sin(b) * y + Math.cos(b) * z + oz
        ];
    };
    return [
        pitch(yaw(p), true),
        normalize(pitch(yaw(n), false))
    ];
}
class BustEngine {
    canvas;
    mesh;
    opts;
    gl;
    raf = 0;
    lost = false;
    ready = false;
    parallel = null;
    progs;
    vao;
    buf = [];
    shadow;
    scene = null;
    trail = null;
    layout = null;
    cellPx = 1;
    lastT = 0;
    introStart = -1;
    intro = 1;
    yaw = INTRO.fromYaw;
    yawV = 0;
    pitch = 0;
    pitchV = 0;
    follow = 0;
    lightDx = 0;
    lightDy = 0;
    ptr = {
        x: 0,
        y: 0,
        ax: 0,
        ay: 0,
        has: false,
        lastMove: -99,
        dirty: false
    };
    ring = {
        x: 0,
        y: 0,
        age: 99
    };
    viewProj = new Float32Array(16);
    cam = [
        0,
        0,
        6
    ];
    frameMs = 0;
    constructor(canvas, mesh, opts){
        this.canvas = canvas;
        this.mesh = mesh;
        this.opts = opts;
        const gl = canvas.getContext('webgl2', {
            antialias: false,
            alpha: true,
            premultipliedAlpha: true,
            depth: false,
            powerPreference: 'high-performance'
        });
        if (!gl) throw new Error('webgl2');
        this.gl = gl;
        canvas.addEventListener('webglcontextlost', this.onLost);
        canvas.addEventListener('webglcontextrestored', this.onRestored);
        if (opts.reducedMotion) {
            this.intro = 0;
            this.yaw = AUTO.center;
        }
        this.init();
        this.raf = requestAnimationFrame(this.loop);
    }
    init() {
        const gl = this.gl;
        this.parallel = gl.getExtension('KHR_parallel_shader_compile');
        this.progs = {
            shadow: this.program('shadow', SHADOW_VERT, SHADOW_FRAG),
            mesh: this.program('mesh', MESH_VERT, MESH_FRAG),
            trail: this.program('trail', FULLSCREEN_VERT, TRAIL_FRAG),
            comp: this.program('comp', FULLSCREEN_VERT, COMP_FRAG)
        };
        const M = this.mesh;
        const vbo = gl.createBuffer();
        const ibo = gl.createBuffer();
        this.buf = [
            vbo,
            ibo
        ];
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, M.vertexData, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, M.stride, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.SHORT, true, M.stride, 6);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 2, gl.UNSIGNED_BYTE, true, M.stride, 10);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.indexData, gl.STATIC_DRAW);
        gl.bindVertexArray(null);
        this.vao = {
            mesh: vao,
            empty: gl.createVertexArray()
        };
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
        gl.drawBuffers([
            gl.NONE
        ]);
        gl.readBuffer(gl.NONE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        this.shadow = {
            fbo,
            tex
        };
        this.scene = null;
        this.trail = null;
        if (this.layout) this.allocTargets();
    }
    program(name, vsSrc, fsSrc) {
        const gl = this.gl;
        const sh = (type, src)=>{
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            return s;
        };
        const vs = sh(gl.VERTEX_SHADER, vsSrc);
        const fs = sh(gl.FRAGMENT_SHADER, fsSrc);
        const p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.linkProgram(p);
        return {
            p,
            vs,
            fs,
            u: {},
            name
        };
    }
    pollReady() {
        const gl = this.gl;
        const all = Object.values(this.progs);
        if (this.parallel && !all.every((pr)=>gl.getProgramParameter(pr.p, this.parallel.COMPLETION_STATUS_KHR))) return false;
        for (const pr of all){
            if (!gl.getProgramParameter(pr.p, gl.LINK_STATUS)) {
                const log = gl.getProgramInfoLog(pr.p) || gl.getShaderInfoLog(pr.vs) || gl.getShaderInfoLog(pr.fs);
                throw new Error(`${pr.name} link failed: ${log}`);
            }
            const n = gl.getProgramParameter(pr.p, gl.ACTIVE_UNIFORMS);
            for(let i = 0; i < n; i++){
                const info = gl.getActiveUniform(pr.p, i);
                const key = info.name.replace(/\[0\]$/, '');
                pr.u[key] = gl.getUniformLocation(pr.p, info.name);
            }
        }
        return true;
    }
    allocTargets() {
        const gl = this.gl;
        const L = this.layout;
        const W = this.canvas.width;
        const H = this.canvas.height;
        this.cellPx = Math.max(1, Math.round(L.dpr * L.cellCss));
        const cw = Math.ceil(W / this.cellPx);
        const ch = Math.ceil(H / this.cellPx);
        if (!this.scene || this.scene.w !== cw || this.scene.h !== ch) {
            if (this.scene) {
                gl.deleteFramebuffer(this.scene.fbo);
                gl.deleteTexture(this.scene.tex);
                gl.deleteRenderbuffer(this.scene.depth);
            }
            const tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cw, ch, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            const depth = gl.createRenderbuffer();
            gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
            gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, cw, ch);
            const fbo = gl.createFramebuffer();
            gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
            gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            this.scene = {
                fbo,
                tex,
                depth,
                w: cw,
                h: ch
            };
        }
        const tw = Math.max(8, Math.ceil(L.vw / 4));
        const th = Math.max(8, Math.ceil(L.vh / 4));
        if (!this.trail || this.trail.w !== tw || this.trail.h !== th) {
            if (this.trail) {
                this.trail.fbo.forEach((f)=>gl.deleteFramebuffer(f));
                this.trail.tex.forEach((t)=>gl.deleteTexture(t));
            }
            const tex = [];
            const fbo = [];
            for(let i = 0; i < 2; i++){
                const t = gl.createTexture();
                gl.bindTexture(gl.TEXTURE_2D, t);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                const f = gl.createFramebuffer();
                gl.bindFramebuffer(gl.FRAMEBUFFER, f);
                gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
                gl.clearColor(0, 0.5, 0.5, 1);
                gl.clear(gl.COLOR_BUFFER_BIT);
                tex.push(t);
                fbo.push(f);
            }
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            this.trail = {
                fbo,
                tex,
                w: tw,
                h: th,
                ping: 0
            };
        }
    }
    setLayout(l) {
        this.layout = l;
        const W = Math.round(l.vw * l.dpr);
        const H = Math.round(l.vh * l.dpr);
        if (this.canvas.width !== W || this.canvas.height !== H) {
            this.canvas.width = W;
            this.canvas.height = H;
        }
        if (!this.lost) this.allocTargets();
        if (!this.ptr.has) {
            this.ptr.x = this.ptr.ax = l.cx;
            this.ptr.y = this.ptr.ay = l.eyeY;
        }
    }
    pointerMove(x, y) {
        if (!this.ptr.has) {
            this.ptr.ax = x;
            this.ptr.ay = y;
        }
        this.ptr.x = x;
        this.ptr.y = y;
        this.ptr.has = true;
        this.ptr.lastMove = performance.now() / 1000;
        this.ptr.dirty = true;
    }
    pointerDown(x, y) {
        this.pointerMove(x, y);
        if (!this.opts.reducedMotion) this.ring = {
            x,
            y,
            age: 0
        };
    }
    pointerLeave() {
        this.ptr.lastMove = Math.min(this.ptr.lastMove, performance.now() / 1000 - LOOK.idleAfter + 0.6);
    }
    replay() {
        this.introStart = -1;
        this.intro = 1;
        this.yaw = INTRO.fromYaw;
        this.yawV = 0;
    }
    loop = (now)=>{
        this.raf = requestAnimationFrame(this.loop);
        if (!inView || document.hidden || this.lost || !this.layout || !this.scene || !this.trail) return;
        if (!this.ready) {
            try {
                if (!this.pollReady()) return;
            } catch (e) {
                console.error(e);
                cancelAnimationFrame(this.raf);
                this.opts.onLost?.();
                return;
            }
            this.ready = true;
            this.lastT = now / 1000;
            this.opts.onReady?.();
        }
        const t = now / 1000;
        const dt = clamp(t - this.lastT, 0, 1 / 20);
        this.lastT = t;
        if (this.introStart < 0) this.introStart = t;
        if (!this.opts.reducedMotion) this.intro = 1 - easeOut((t - this.introStart - INTRO.delay) / INTRO.duration);
        this.update(t, dt);
        const t0 = performance.now();
        try { this.render(t,dt) } catch {
            cancelAnimationFrame(this.raf);
            this.opts.onLost?.();
            return;
        }
        this.frameMs = performance.now() - t0;
        this.opts.onTick?.({
            yaw: this.yaw,
            pitch: this.pitch,
            follow: this.follow,
            intro: this.intro,
            anchors: this.projectAnchors()
        });
    };
    update(t, dt) {
        const L = this.layout;
        const RM = this.opts.reducedMotion;
        const idle = !this.ptr.has || t - this.ptr.lastMove > LOOK.idleAfter;
        this.follow += ((idle ? 0 : 1) - this.follow) * (1 - Math.exp(-dt * (idle ? 0.8 : 5)));
        const dx = clamp((this.ptr.x - L.cx) / (L.vw * 0.5), -1.15, 1.15);
        const dy = clamp((this.ptr.y - L.eyeY) / (L.vh * 0.5), -1, 1);
        const yawF = dx < 0 ? -Math.pow(-dx, 1.08) * LOOK.yawLeft : Math.pow(dx, 1.08) * LOOK.yawRight;
        const pitchF = dy * LOOK.pitch;
        const ph = t / AUTO.period * Math.PI * 2;
        const yawA = RM ? AUTO.center : AUTO.center + AUTO.amp * Math.sin(ph);
        const pitchA = RM ? 0 : AUTO.pitchAmp * Math.sin(ph * 0.5 + 1.3);
        const yawT = yawA + (yawF - yawA) * this.follow;
        const pitchT = pitchA + (pitchF - pitchA) * this.follow;
        const w = LOOK.stiffness * (this.intro > 0.02 ? 0.7 : 1);
        const steps = Math.ceil(dt / (1 / 120));
        const h = dt / Math.max(1, steps);
        for(let i = 0; i < steps; i++){
            this.yawV += ((yawT - this.yaw) * w * w - this.yawV * 2 * w) * h;
            this.yaw += this.yawV * h;
            this.pitchV += ((pitchT - this.pitch) * w * w * 0.6 - this.pitchV * 2 * w * 0.77) * h;
            this.pitch += this.pitchV * h;
        }
        const ldx = this.follow * dx + (1 - this.follow) * clamp(yawA / LOOK.yawLeft, -1, 1);
        const ldy = this.follow * dy;
        const k = 1 - Math.exp(-dt * 3);
        this.lightDx += (ldx - this.lightDx) * k;
        this.lightDy += (ldy - this.lightDy) * k;
    }
    headPose() {
        return {
            head: this.yaw,
            body: this.yaw * LOOK.bodyFollow,
            hp: this.pitch,
            bp: this.pitch * 0.25
        };
    }
    setDeform(pr) {
        const gl = this.gl;
        const M = this.mesh;
        const P = this.headPose();
        gl.uniform3fv(pr.u.uBMin, M.boundsMin);
        gl.uniform3fv(pr.u.uBMax, M.boundsMax);
        gl.uniform1f(pr.u.uHeadYaw, P.head);
        gl.uniform1f(pr.u.uBodyYaw, P.body);
        gl.uniform1f(pr.u.uHeadPitch, P.hp);
        gl.uniform1f(pr.u.uBodyPitch, P.bp);
        gl.uniform2fv(pr.u.uNeck, LOOK.neck);
        gl.uniform2fv(pr.u.uNod, LOOK.nod);
    }
    render(t, dt) {
        const gl = this.gl;
        const L = this.layout;
        const S = this.scene;
        const T = this.trail;
        const { shadow, mesh, trail, comp } = this.progs;
        const D = L.vh / (2 * L.headPx * Math.tan(FOV / 2));
        const sx = (L.cx - L.vw / 2) / (L.vw / 2);
        const sy = -(L.eyeY - L.vh / 2) / (L.vh / 2);
        const proj = perspective(FOV, L.vw / L.vh, Math.max(0.1, D - 3), D + 3, sx, sy);
        this.cam = [
            0,
            0,
            D
        ];
        this.viewProj = mul(proj, lookAt(this.cam, [
            0,
            0,
            0
        ]));
        const az = LIGHT.az + this.lightDx * LIGHT.follow;
        const el = LIGHT.el - this.lightDy * LIGHT.follow * 0.4;
        const key = [
            Math.sin(az) * Math.cos(el),
            Math.sin(el),
            Math.cos(az) * Math.cos(el)
        ];
        const eye = [
            SHADOW_CENTER[0] + key[0] * 4,
            SHADOW_CENTER[1] + key[1] * 4,
            SHADOW_CENTER[2] + key[2] * 4
        ];
        const E = SHADOW_EXTENT;
        const lightVP = mul(ortho(-E, E, -E, E, 1.5, 6.5), lookAt(eye, SHADOW_CENTER));
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadow.fbo);
        gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.disable(gl.BLEND);
        gl.disable(gl.CULL_FACE);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1.6, 3);
        gl.useProgram(shadow.p);
        this.setDeform(shadow);
        gl.uniformMatrix4fv(shadow.u.uLightVP, false, lightVP);
        gl.bindVertexArray(this.vao.mesh);
        gl.drawElements(gl.TRIANGLES, this.mesh.triangles * 3, gl.UNSIGNED_INT, 0);
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.bindFramebuffer(gl.FRAMEBUFFER, S.fbo);
        gl.viewport(0, 0, S.w, S.h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(mesh.p);
        this.setDeform(mesh);
        gl.uniformMatrix4fv(mesh.u.uViewProj, false, this.viewProj);
        gl.uniformMatrix4fv(mesh.u.uLightVP, false, lightVP);
        gl.uniform3fv(mesh.u.uKey, key);
        gl.uniform3fv(mesh.u.uRim, normalize(LIGHT.rim));
        gl.uniform3fv(mesh.u.uFill, normalize(LIGHT.fill));
        gl.uniform3fv(mesh.u.uCam, this.cam);
        gl.uniform1f(mesh.u.uShadowTexel, 1 / SHADOW_SIZE);
        gl.uniform1f(mesh.u.uExposure, PRINT.exposure);
        gl.uniform1f(mesh.u.uGamma, PRINT.gamma);
        gl.uniform1f(mesh.u.uRimAmt, PRINT.rimAmt);
        gl.uniform1f(mesh.u.uSheen, PRINT.sheen);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.shadow.tex);
        gl.uniform1i(mesh.u.uShadow, 0);
        gl.drawElements(gl.TRIANGLES, this.mesh.triangles * 3, gl.UNSIGNED_INT, 0);
        gl.bindVertexArray(null);
        gl.disable(gl.DEPTH_TEST);
        const kx = T.w / L.vw;
        const ky = T.h / L.vh;
        let strength = 0;
        let dir = [
            0,
            0
        ];
        const p = this.ptr;
        if (p.dirty && dt > 0) {
            const mx = p.x - p.ax;
            const my = p.y - p.ay;
            const dist = Math.hypot(mx, my);
            const speed = dist / dt;
            strength = smoothstep(WAKE.minSpeed, WAKE.fullSpeed, speed) * (this.opts.reducedMotion ? 0.5 : 0.95);
            if (dist > 0.01) dir = [
                mx / dist,
                -my / dist
            ];
        }
        const radius = WAKE.radius * (0.85 + 0.45 * strength) * kx;
        const ring = this.ring;
        ring.age += dt;
        const rT = ring.age / WAKE.ring;
        const ringR = easeOut(rT) * Math.max(L.vw, L.vh) * 0.42;
        const ringS = rT < 1 ? Math.pow(1 - rT, 1.6) * 0.9 : 0;
        gl.bindFramebuffer(gl.FRAMEBUFFER, T.fbo[1 - T.ping]);
        gl.viewport(0, 0, T.w, T.h);
        gl.useProgram(trail.p);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, T.tex[T.ping]);
        gl.uniform1i(trail.u.uPrev, 0);
        gl.uniform2f(trail.u.uA, p.ax * kx, (L.vh - p.ay) * ky);
        gl.uniform2f(trail.u.uB, p.x * kx, (L.vh - p.y) * ky);
        gl.uniform1f(trail.u.uRadius, Math.max(1, radius));
        gl.uniform1f(trail.u.uStrength, strength);
        gl.uniform1f(trail.u.uDecay, Math.pow(0.5, dt / WAKE.halfLife));
        gl.uniform2f(trail.u.uDir, dir[0], dir[1]);
        gl.uniform4f(trail.u.uRing, ring.x * kx, (L.vh - ring.y) * ky, ringR * kx, ringS);
        gl.uniform1f(trail.u.uRingW, 30 * kx);
        gl.bindVertexArray(this.vao.empty);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        T.ping = 1 - T.ping;
        p.ax = p.x;
        p.ay = p.y;
        p.dirty = false;
        const cs = L.dpr / this.cellPx;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        gl.useProgram(comp.p);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, S.tex);
        gl.uniform1i(comp.u.uScene, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, T.tex[T.ping]);
        gl.uniform1i(comp.u.uTrail, 1);
        gl.uniform2f(comp.u.uCells, S.w, S.h);
        gl.uniform1f(comp.u.uCellPx, this.cellPx);
        gl.uniform1f(comp.u.uTime, t);
        gl.uniform1f(comp.u.uIntro, Math.max(0, this.intro));
        gl.uniform2f(comp.u.uIntroCenter, L.cx * cs, (L.vh - L.eyeY) * cs);
        gl.uniform1f(comp.u.uIntroRadius, L.headPx * 1.5 * cs);
        gl.uniform1f(comp.u.uScatter, PRINT.scatter * cs);
        gl.uniform1f(comp.u.uSmear, PRINT.smear * cs);
        gl.uniform1f(comp.u.uLift, PRINT.lift * cs);
        gl.uniform1f(comp.u.uDeep, PRINT.deep);
        gl.uniform1f(comp.u.uSparks, PRINT.sparks);
        gl.uniform3fv(comp.u.uInk, hex(PALETTE.ink));
        gl.uniform3fv(comp.u.uInkDeep, hex(PALETTE.inkDeep));
        gl.uniform3fv(comp.u.uPaper, hex(PALETTE.paper));
        gl.uniform3fv(comp.u.uSun, hex(PALETTE.sun));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindVertexArray(null);
    }
    projectAnchors() {
        const L = this.layout;
        const P = this.headPose();
        const out = {};
        for (const [k, a] of Object.entries(meta.anchors)){
            const [p, n] = deform(a.p, a.n, P.head, P.body, P.hp, P.bp);
            const c = transform(this.viewProj, p);
            const v = normalize([
                this.cam[0] - p[0],
                this.cam[1] - p[1],
                this.cam[2] - p[2]
            ]);
            const facing = n[0] * v[0] + n[1] * v[1] + n[2] * v[2];
            out[k] = {
                x: (c[0] / c[3] * 0.5 + 0.5) * L.vw,
                y: (0.5 - c[1] / c[3] * 0.5) * L.vh,
                vis: smoothstep(0.08, 0.4, facing)
            };
        }
        return out;
    }
    onLost = (e)=>{
        e.preventDefault();
        this.lost = true;
        this.ready = false;
        this.opts.onLost?.();
    };
    onRestored = ()=>{
        this.lost = false;
        this.init();
    };
    debugProbe() {
        const gl = this.gl;
        const L = this.layout;
        if (!this.ready || !L) return {
            ready: false
        };
        const t0 = performance.now();
        this.render(this.lastT, 1 / 60);
        const half = Math.round(L.headPx * 0.42 * L.dpr);
        const cx = Math.round(L.cx * L.dpr);
        const cy = Math.round((L.vh - L.eyeY) * L.dpr);
        const w = half * 2;
        const px = new Uint8Array(w * w * 4);
        gl.readPixels(cx - half, cy - half, w, w, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const ms = performance.now() - t0;
        const paper = hex(PALETTE.paper).map((v)=>Math.round(v * 255));
        const sun = hex(PALETTE.sun).map((v)=>Math.round(v * 255));
        let nPaper = 0;
        let nSun = 0;
        let nCover = 0;
        for(let i = 0; i < px.length; i += 4){
            if (px[i + 3] < 128) continue;
            nCover++;
            if (Math.abs(px[i] - paper[0]) < 6 && Math.abs(px[i + 1] - paper[1]) < 6) nPaper++;
            else if (Math.abs(px[i] - sun[0]) < 6 && Math.abs(px[i + 1] - sun[1]) < 6) nSun++;
        }
        const pct = (n)=>Math.round(n / Math.max(1, nCover) * 1000) / 10;
        return {
            ready: true,
            ms: Math.round(ms * 10) / 10,
            lastFrameMs: Math.round(this.frameMs * 10) / 10,
            yaw: Math.round(this.yaw * 100) / 100,
            follow: Math.round(this.follow * 100) / 100,
            intro: Math.round(this.intro * 100) / 100,
            faceBox: {
                cover: Math.round(nCover / (w * w) * 1000) / 10,
                paper: pct(nPaper),
                sun: pct(nSun)
            },
            cells: [
                this.scene.w,
                this.scene.h
            ]
        };
    }
    destroy() {
        cancelAnimationFrame(this.raf);
        this.canvas.removeEventListener('webglcontextlost', this.onLost);
        this.canvas.removeEventListener('webglcontextrestored', this.onRestored);
        const gl = this.gl;
        Object.values(this.progs).forEach((pr)=>{
            gl.deleteProgram(pr.p);
            gl.deleteShader(pr.vs);
            gl.deleteShader(pr.fs);
        });
        this.buf.forEach((b)=>gl.deleteBuffer(b));
    }
}


// A software rasterizer for browsers without WebGL2. Reuse the original
// damped head tracking, neck articulation and print palette.
class PrintEngine {
    constructor(surface, base64) {
        this.canvas=surface;
        this.ctx=surface.getContext('2d',{alpha:true});
        const raw=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
        const d=new DataView(raw.buffer),count=d.getUint16(0,true);
        this.indices=new Uint16Array(raw.buffer,2+count*10);
        this.points=new Float32Array(8*count);
        this.screen=new Float32Array(4*count);
        for(let i=0;i<count;i++){
            const k=2+10*i,j=8*i;
            for(let a=0;a<3;a++){
                this.points[j+a]=d.getInt16(k+2*a,true)/20000;
                this.points[j+3+a]=d.getInt8(k+6+a)/127;
            }
            this.points[j+6]=raw[k+9]/255;
            this.points[j+7]=smoothstep(...LOOK.neck,this.points[j+1]);
        }
        this.ptr={x:0,y:0,has:false,lastMove:-99};
        this.opts={reducedMotion:false};
        this.ring={age:99};
        this.pitch=this.pitchV=this.follow=this.lightDx=this.lightDy=0;
        this.lastT=0;
        for(const name of ['pointerMove','pointerDown','pointerLeave','replay','update'])
            this[name]=BustEngine.prototype[name];
        this.replay();
    }
    setLayout(l){
        this.layout=l;
        const scale=Math.min(l.dpr,340/l.headPx);
        const width=Math.round(l.vw*scale),height=Math.round(l.vh*scale);
        if(this.canvas.width!==width)this.canvas.width=width;
        if(this.canvas.height!==height)this.canvas.height=height;
        const w=Math.ceil(1.55*l.headPx*scale),h=Math.ceil(1.93*l.headPx*scale);
        this.unit=l.headPx*scale;
        this.left=Math.round(l.cx*scale-w/2);
        this.top=Math.round(l.eyeY*scale-this.unit*.665);
        this.frame=this.ctx.createImageData(w,h);
        this.depth=new Float32Array(w*h);
        this.ctx.clearRect(0,0,width,height);
        if(!this.raf)this.raf=requestAnimationFrame(this.loop);
    }
    loop=ms=>{
        this.raf=requestAnimationFrame(this.loop);
        const t=ms/1000;
        if(!inView||document.hidden||t-this.lastT<1/32)return;
        const dt=Math.min(.06,t-this.lastT);
        this.lastT=t;
        if(this.introStart<0)this.introStart=t;
        this.intro=1-easeOut((t-this.introStart)/1.6);
        this.update(t,dt);
        this.ring.age+=dt;
        this.draw();
        tick(this);
    }
    draw(){
        const {width:w,height:h,data}=this.frame;
        const pix=new Uint32Array(data.buffer),zbuf=this.depth;
        pix.fill(0);zbuf.fill(-10);
        const p=this.points,v=this.screen,I=this.indices,u=this.unit;
        const light=-.54+this.lightDx*.28;
        const pulse=this.ring.age<1.1;
        const rx=this.ring.x*u/this.layout.headPx-this.left,ry=this.ring.y*u/this.layout.headPx-this.top;
        for(let i=0,j=0;i<p.length;i+=8,j+=4){
            const neck=p[i+7],a=this.yaw*(.36+.64*neck),b=this.pitch*(.25+.75*neck);
            const c=Math.cos(a),s=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
            const x=p[i]*c+p[i+2]*s,z=p[i+2]*c-p[i]*s;
            const y=(p[i+1]+.6)*cb-(z+.08)*sb-.6;
            const depth=(p[i+1]+.6)*sb+(z+.08)*cb-.08;
            const nx=c*p[i+3]+s*p[i+5],nz=c*p[i+5]-s*p[i+3],ny=p[i+4];
            let X=w*.5+x*u,Y=(.665-y)*u;
            if(pulse){
                const dist=Math.hypot(X-rx,Y-ry)||1;
                const wave=(dist/u-this.ring.age*1.6)*13;
                const push=u*.029*(1-this.ring.age)/(1+wave*wave);
                X+=push*(X-rx)/dist;Y+=push*(Y-ry)/dist;
            }
            v[j]=X;v[j+1]=Y;v[j+2]=depth;
            const key=Math.max(0,nx*light+ny*.63+nz*.53);
            v[j+3]=Math.min(.99,(.13+.12*ny+key*.87+.16*(1-Math.abs(nz)))*(.23+.77*p[i+6]));
        }
        // Interpolate luminance and depth before applying a stable screen-space stipple.
        for(let k=0;k<I.length;k+=3){
            const A=4*I[k],B=4*I[k+1],C=4*I[k+2];
            const ax=v[A],ay=v[A+1],bx=v[B],by=v[B+1],cx=v[C],cy=v[C+1];
            const dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,det=dx*ey-dy*ex;
            if(Math.abs(det)<.001)continue;
            const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
            const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
            const db=ey/det,dc=-dy/det;
            for(let y=y0;y<=y1;y++){
                let b=((x0-ax)*ey-(y-ay)*ex)/det,c=(dx*(y-ay)-dy*(x0-ax))/det;
                for(let x=x0,m=y*w+x;x<=x1;x++,m++,b+=db,c+=dc){
                    const a=1-b-c;
                    if(a<0||b<0||c<0)continue;
                    const z=v[A+2]*a+v[B+2]*b+v[C+2]*c;
                    if(z<=zbuf[m])continue;
                    zbuf[m]=z;
                    const l=v[A+3]*a+v[B+3]*b+v[C+3]*c;
                    const seed=.06711056*x+.00583715*y;
                    const rank=52.9829189*(seed-Math.floor(seed));
                    const tone=rank-Math.floor(rank);
                    pix[m]=tone<l?(l>.84&&tone<.12?0xffbfe775:0xffeff6f8):0;
                }
            }
        }
        this.ctx.putImageData(this.frame,this.left,this.top);
    }
    destroy(){cancelAnimationFrame(this.raf)}
}

let canvas=$('#bust');
const main=$('#intro'),poster=$('#print'),tags=[...document.querySelectorAll('.tag')],names=['brow','cheek','curl'];
let engine,L,ends=[],reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('#leaders').innerHTML=tags.map(()=>'<g stroke="#f8f6ef" fill="none"><path opacity=".57"/><circle r="5" stroke="#75e7bf"/><circle r="1.7" fill="#75e7bf" stroke="none"/></g>').join('');
const dots=[...document.querySelectorAll('#leaders g')];
function fit(){
 if(current||main.hidden||!main.clientWidth)return;const w=main.clientWidth,h=main.clientHeight;
 L=computeLayout(w,h,devicePixelRatio);L.compact=w<760||w/h<1.13;main.classList.toggle('compact',L.compact);

 const box=main.querySelector('.colorfield').getBoundingClientRect();
 const rect=main.getBoundingClientRect();
 const low=main.querySelector('.lower').getBoundingClientRect().top-rect.top;
 const y1=box.bottom-rect.top;
 const y0=box.top-rect.top;
 const hZone=L.compact?low-y1:y1-y0;
 L.cx=L.compact?w/2:(box.right-rect.left+w-box.left+rect.left)/2;
 L.headPx=Math.max(40,Math.min((hZone*.965)/SPAN,w*(L.compact?.65:.264),1000));
 L.eyeY=(L.compact?y1:y0)+(hZone-L.headPx*SPAN)*.51+L.headPx*meta.crown;
 ends=tags.map(n=>[0,0]);
 const k=L.headPx/meta.fallback.pxPerUnit;
 Object.assign(poster.style,{width:k*655+'px',left:L.cx-k*meta.fallback.centerCol+'px',top:L.eyeY-k*meta.fallback.eyeRow+'px'});
 engine?.setLayout(L)
}
function tick(t){

 let deg=Math.round(180-t.yaw*180/Math.PI);$('#needle').style.transform='rotate('+deg+'deg)';$('#angle').textContent=deg+'°';$('#mode').textContent=t.follow>.5?lang('Following you|跟随指针'):lang('Auto turn|自动旋转');
 
}

let generation=0, deadline, playOverride=false;
const replay=$('#replay');
function buttonLabel(){
 replay.hidden=false;
 replay.textContent=engine?(reduced?lang('Pause motion|暂停动效'):lang('Replay motion|重播动效')):lang('Play motion|播放动效');
}
function still(){
 poster.hidden=false;canvas.style.opacity=0;
 $('#mode').textContent=lang('Motion paused|动画已暂停');$('#angle').textContent='';
 buttonLabel();
}
function ready(){
 clearTimeout(deadline);poster.hidden=true;canvas.style.opacity=1;
 buttonLabel();
}
function resetEngine(){
 generation++;
 clearTimeout(deadline);
 engine?.destroy();engine=null;started=false;
 const fresh=canvas.cloneNode(false);
 canvas.replaceWith(fresh);canvas=fresh;
 still();
}
async function software(id){
 if(id!==generation)return;
 resetEngine();started=true;
 const active=generation;
 try{
  const {default:model}=await import('./relief.js');
  if(active!==generation)return;
  engine=new PrintEngine(canvas,model);
  engine.setLayout(L);ready();
 }catch{
  if(active===generation)resetEngine();
 }
}
function play(){
 if(engine&&reduced){playOverride=false;resetEngine();return}
 if(engine){engine.replay();return}
 playOverride=true;
 if(started)software(generation);
 else start();
}
fit();addEventListener('resize',fit);document.fonts.ready.then(fit);
addEventListener('pointermove',e=>{if(inView)engine?.pointerMove(e.clientX,e.clientY-main.getBoundingClientRect().top)});
addEventListener('pointerdown',e=>{if(inView&&main.contains(e.target)&&!e.target.closest('button,a'))engine?.pointerDown(e.clientX,e.clientY-main.getBoundingClientRect().top)});
document.documentElement.onpointerleave=()=>engine?.pointerLeave();
addEventListener('keydown',e=>{if(inView&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&e.key.toLowerCase()==='r')play()});replay.onclick=play;
$('.go').onpointermove=e=>{e.currentTarget.style.setProperty('--x',e.offsetX+'px');e.currentTarget.style.setProperty('--y',e.offsetY+'px')};
function start(){
 if(started||!inView||!L)return;
 if(reduced&&!playOverride){still();return}
 started=true;
 const id=++generation;
 const backup=()=>software(id);
 deadline=setTimeout(backup,4800);
 if(!window.WebGL2RenderingContext){backup();return}
 loadBust('bust.bin').then(mesh=>{
   if(id!==generation)return;
   engine=new BustEngine(canvas,mesh,{reducedMotion:false,onTick:tick,onLost:backup,onReady:ready});
   engine.setLayout(L);
 }).catch(backup);
}
function labels(){
 $('#deckLang').ariaLabel=lang('展廊切换到中文|Switch showcase to English');
 menu.ariaLabel=lang('Menu|菜单');
 $('#viewer').ariaLabel=lang('Project image|项目图片');
 $('.filters').ariaLabel=lang('Filter projects|筛选作品');
 buttonLabel();
 requestAnimationFrame(fit);
}
function sync(){if(!current){fit();start()}}
new IntersectionObserver(([e])=>{inView=e.isIntersecting&&!current;if(inView)sync();else engine?.pointerLeave()}).observe(main);
new ResizeObserver(()=>{if(!current)fit()}).observe(main);
reduce.addEventListener('change',()=>{reduced=reduce.matches;playOverride=false;resetEngine();start()});

function toggle(open){
  menu.setAttribute('aria-expanded',open);
  nav.classList.toggle('is-open',open);
}
menu.onclick=()=>toggle(!nav.classList.contains('is-open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open')){toggle(false);menu.focus()}});
$('#lang').addEventListener('click',labels);
$('#deckLang').onclick=()=>$('#lang').click();
new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting&&!current)nav.querySelectorAll('a').forEach(a=>{
    if(a.hash==='#intro')a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
},{threshold:.8}).observe($('#intro'));
window.addEventListener('hashchange',()=>{toggle(false);sync()});
document.querySelectorAll('a[href="#home"],a[href="#intro"],a[href="#work"],a[href="#about"],a[href="#contact"]').forEach(a=>a.addEventListener('click',e=>{
 if(current||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(location.hash!==a.hash)history.pushState(null,'',a.hash);
 nav.querySelectorAll('a').forEach(item=>{if(item.hash===a.hash)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current')});
 $(a.hash).scrollIntoView({behavior:reduce.matches?'instant':'smooth'});
 if(document.body.classList.contains('focusMode')&&a.hash!=='#home')$('#fullscreen').click();
}));
labels();
})();
