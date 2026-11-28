/* Brushed metal for a canvas (HangingCards, 2026-11-28; after the Aviator and Revolut metal cards): the card's
   face as machined silver. mode 0: spun (concentric grain with the conic sheen a lathe leaves, turning with the
   light); mode 1: hairline (fine straight grain, a soft band of light sliding across). The light follows the
   pointer (m) and the swing (sw). Returns a draw(mx, my, sw) to call each frame, or null without WebGL. */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `precision highp float;
uniform vec2 res; uniform vec2 m; uniform float sw; uniform float mode; uniform float seed;
float hash(float x){ return fract(sin(x * 91.17 + seed) * 43758.5453); }
float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + seed) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash2(i), hash2(i + vec2(1., 0.)), u.x), mix(hash2(i + vec2(0., 1.)), hash2(i + vec2(1., 1.)), u.x), u.y);
}
void main(){
  vec2 px = gl_FragCoord.xy;
  vec2 uv = px / res; uv.y = 1. - uv.y;
  float aspect = res.x / res.y;
  float lx = (m.x - .5) + sw * .035, ly = (m.y - .5);
  float v;
  if (mode < .5) {
    // spun: grain in rings about a centre low on the card; the sheen a cone, its axis the light's angle
    vec2 d = (uv - vec2(.55, .62)) * vec2(aspect, 1.);
    float r = length(d), th = atan(d.y, d.x);
    float la = .9 + lx * 2.6 + ly * .8;
    float cone = .5 + .5 * cos(2. * (th - la));
    cone = pow(cone, 2.4);
    float rings = hash(floor(r * res.y * .9)) - .5;                          // one value a ring: the grain
    float rings2 = noise(vec2(r * res.y * .08, th * 3.)) - .5;
    v = .62 + .3 * cone + .05 * rings * (.6 + cone) + .03 * rings2;
    v += .06 * (1. - smoothstep(0., .9, r));
  } else {
    // hairline: a value a column (the grain), drifting slowly down it; a band of light crossing diagonally
    float col = floor(px.x / 1.1);
    float g = hash(col) - .5;
    float g2 = noise(vec2(col * .35, uv.y * 6.)) - .5;
    float band = exp(-pow((uv.x - .5 - lx * 1.4 + (uv.y - .5) * .55) * 2.6, 2.));
    float band2 = exp(-pow((uv.x - .1 - lx * 1.4 + (uv.y - .5) * .55) * 7., 2.));
    v = .64 + .26 * band + .1 * band2 + .045 * g + .03 * g2;
  }
  v += .03 * (noise(uv * vec2(3., 5.)) - .5);                                // a little unevenness
  v -= .05 * uv.y;                                                            // lit from above
  v = clamp(v, 0., 1.);
  vec3 col = mix(vec3(.46, .475, .5), vec3(.97, .975, .98), v);
  gl_FragColor = vec4(col, 1.);
}`;

export function brushedMetal(canvas: HTMLCanvasElement, mode: 0 | 1, seed: number) {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) return null;
  const sh = (type: number, src: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const uRes = u('res'), uM = u('m'), uSw = u('sw');
  gl.uniform1f(u('mode'), mode); gl.uniform1f(u('seed'), seed);
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2); // the layout size: a turned card's projected box would be narrower
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), hh = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; gl.viewport(0, 0, w, hh); }
    gl.uniform2f(uRes, canvas.width, canvas.height);
  };
  size();
  return (mx: number, my: number, sw: number) => {
    if (canvas.width < 2) size();
    gl.uniform2f(uM, mx, my); gl.uniform1f(uSw, sw);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}
