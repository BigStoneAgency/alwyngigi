{
const root = document.documentElement;
root.classList.remove('no-js');
const SL = window.SLIDES, PR = window.PROJECTS, N = SL.length;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const depth = $('work'), stick = depth.querySelector('.stick'), cv = $('gl');

/* ---------- reveal on scroll (cheap: class toggle once) ---------- */
const rvIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvIO.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.rv').forEach(el => rvIO.observe(el));

/* ---------- header tone over light sections ---------- */
const hdr = $('hdr'), lights = [...document.querySelectorAll('[data-tone=light]')];
let ticking = false;
function tone() { ticking = false; const lt = lights.some(s => { const r = s.getBoundingClientRect(); return r.top <= 30 && r.bottom > 30; }); hdr.classList.toggle('lt', lt); hdr.classList.toggle('dk', !lt && depth.getBoundingClientRect().bottom < 60); }
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(tone); } }, { passive: true }); tone();

/* ---------- lightbox ---------- */
const lb = $('lb'), lbi = $('lbi'), lbc = $('lbc');
let set = [], idx = 0;
function paint() { const s = set[idx]; lbi.src = s.src; lbi.alt = s.cap; lbc.textContent = s.cap + '  ·  ' + (idx + 1) + ' / ' + set.length; }
function open(list, i) { set = list; idx = i; paint(); lb.showModal(); }
const nv = d => { idx = (idx + d + set.length) % set.length; paint(); };
$('lbp').onclick = () => nv(-1); $('lbn').onclick = () => nv(1); $('lbx').onclick = () => lb.close();
lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') nv(1); if (e.key === 'ArrowLeft') nv(-1); });
lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('wrap')) lb.close(); });
document.querySelectorAll('.grid,.fallbackgal,.wf').forEach(g => {
  const figs = [...g.querySelectorAll('figure')];
  const list = figs.map(f => ({ src: f.querySelector('img').src, cap: f.querySelector('figcaption').textContent }));
  figs.forEach((f, i) => { const im = f.querySelector('img'); im.tabIndex = 0; im.setAttribute('role', 'button');
    im.addEventListener('click', () => open(list, i));
    im.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(list, i); } }); });
});

/* ---------- compare slider ---------- */
const cr = $('cmpr');
if (cr) { const cmp = $('cmp'), clay = cmp.querySelector('.cl'), hd = cmp.querySelector('.hd2');
  const setv = v => { clay.style.clipPath = `inset(0 ${100 - v}% 0 0)`; hd.style.left = v + '%'; };
  cr.addEventListener('input', () => setv(cr.value)); setv(50);
  if (!reduce) { const ob = new IntersectionObserver(es => { if (es[0].isIntersecting) { ob.disconnect(); let s = null;
    const run = n => { if (s === null) s = n; const p = Math.min(1, (n - s) / 1800); const v = 50 + Math.sin(p * Math.PI * 2) * 30 * (1 - p); cr.value = v; setv(v); if (p < 1) requestAnimationFrame(run); };
    requestAnimationFrame(run); } }, { threshold: .6 }); ob.observe(cmp); } }

/* ---------- copy email ---------- */
const cp = $('copy');
cp.onclick = async () => { try { await navigator.clipboard.writeText('alwyngigi@gmail.com'); cp.textContent = 'Copied'; } catch (e) { cp.textContent = 'Select the address to copy'; } setTimeout(() => cp.textContent = 'Copy email', 2200); };

/* ================= 3D depth gallery ================= */
let renderer = null;
try { if (typeof THREE !== 'undefined') renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
if (!renderer) { root.classList.add('nogl'); }
else {
  THREE.ColorManagement.enabled = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const PER = 62;                                   // vh of scroll per image
  depth.style.height = `${N * PER + 110}vh`;
  const D = 7, VIEW = 5.2, U0 = -0.9;               // spacing, viewing distance, intro position
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(45, 1, .1, 120);
  scene.fog = null;

  /* background: soft mood gradient drawn as a full-screen quad */
  const bgScene = new THREE.Scene(), bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bgU = { c1: { value: new THREE.Color('#141413') }, c2: { value: new THREE.Color('#0b0b0a') }, asp: { value: 1 } };
  bgScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: bgU, depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform vec3 c1,c2;uniform float asp;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 p=(v-vec2(.62,.5))*vec2(asp,1.);float g=smoothstep(1.15,0.,length(p));
      vec2 q=(v-vec2(.12,.2))*vec2(asp,1.);float g2=smoothstep(.9,0.,length(q))*.45;
      vec3 c=mix(c2,c1,clamp(g+g2,0.,1.));c+=(h(v*913.)-.5)*.035;gl_FragColor=vec4(c,1.);}` })));

  /* floating dust for depth parallax */
  const PN = 420, pp = new Float32Array(PN * 3);
  for (let i = 0; i < PN; i++) { pp[i * 3] = (Math.random() - .5) * 16; pp[i * 3 + 1] = (Math.random() - .5) * 9; pp[i * 3 + 2] = 8 - Math.random() * (N * D + 14); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffffff, size: .035, transparent: true, opacity: .45, depthWrite: false })));

  /* image planes */
  const geo = new THREE.PlaneGeometry(1, 1, 24, 12);
  const vs = `uniform float vel;varying vec2 v;void main(){v=uv;vec3 p=position;
    p.z+=sin(uv.x*3.14159)*vel*.55+sin(uv.y*3.14159)*abs(vel)*.18;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
  const fs = `varying vec2 v;uniform sampler2D map;uniform float a,ok,vel;uniform vec3 mood;
    void main(){vec2 uv=vec2(v.x,1.-v.y);float s=clamp(abs(vel),0.,1.)*.006;
      vec3 c=ok>.5?vec3(texture2D(map,uv+vec2(s,0.)).r,texture2D(map,uv).g,texture2D(map,uv-vec2(s,0.)).b):mood*.6;
      gl_FragColor=vec4(c,a);}`;
  const planes = SL.map((s, i) => {
    const m = new THREE.ShaderMaterial({ uniforms: { map: { value: null }, a: { value: 0 }, ok: { value: 0 }, vel: { value: 0 }, mood: { value: new THREE.Color(s.c) } },
      vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(geo, m); mesh.position.z = -i * D; mesh.renderOrder = N - i; scene.add(mesh);
    return { mesh, m, s, tex: null, busy: false, bmp: null };
  });

  let W = 1, H = 1, mobile = false, need = true;
  function layout() {
    W = stick.clientWidth; H = stick.clientHeight; mobile = W < 820;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.6));
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); bgU.asp.value = W / H;
    const visH = 2 * VIEW * Math.tan(cam.fov * Math.PI / 360), visW = visH * cam.aspect;
    planes.forEach((p, i) => {
      const r = p.s.r, maxW = visW * (mobile ? .9 : .46), maxH = visH * (mobile ? .5 : .66);
      let h = maxH, w = h * r; if (w > maxW) { w = maxW; h = w / r; }
      p.mesh.scale.set(w, h, 1);
      p.x = mobile ? 0 : visW * (i % 2 ? .21 : .15); p.y = mobile ? -visH * .06 : 0;
      p.mesh.position.x = p.x; p.mesh.position.y = p.y; p.mesh.rotation.y = mobile ? 0 : (i % 2 ? -.1 : .06);
    });
    need = true;
  }
  new ResizeObserver(layout).observe(stick); layout();

  /* texture streaming: only images near the camera stay on the GPU */
  function load(i) {
    const p = planes[i]; if (!p || p.tex || p.busy) return; p.busy = true;
    fetch(p.s.t).then(r => r.blob()).then(b => window.createImageBitmap ? createImageBitmap(b) : new Promise(res => { const im = new Image(); im.onload = () => res(im); im.src = URL.createObjectURL(b); }))
      .then(bmp => { const t = new THREE.Texture(bmp); t.flipY = false; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
        p.tex = t; p.bmp = bmp; p.m.uniforms.map.value = t; p.m.uniforms.ok.value = 1; p.busy = false; need = true; })
      .catch(() => { p.busy = false; });
  }
  function unload(i) { const p = planes[i]; if (!p || !p.tex) return; p.tex.dispose(); if (p.bmp && p.bmp.close) p.bmp.close(); p.tex = null; p.bmp = null; p.m.uniforms.map.value = null; p.m.uniforms.ok.value = 0; }

  /* HUD */
  const intro = $('intro'), side = $('side'), info = $('info'), bar = $('bar');
  const pjb = [...document.querySelectorAll('#pj button')];
  let curP = -1, curI = -1, introOn = true;
  function hud(a, showIntro) {
    if (showIntro !== introOn) { introOn = showIntro; intro.classList.toggle('off', !showIntro); side.classList.toggle('off', showIntro); info.classList.toggle('off', showIntro); }
    if (a !== curI) {
      curI = a; const s = SL[a], pr = PR[s.p], n = SL.filter(x => x.p === s.p).length, k = a - pr.first + 1;
      $('inum').textContent = `${pr.title} · ${k} / ${n}`; $('icap').textContent = s.cap;
      if (s.p !== curP) {
        curP = s.p; side.classList.add('off');
        setTimeout(() => { $('scat').textContent = pr.cat; $('stit').textContent = pr.title; $('spl').textContent = pr.place; $('stx').textContent = pr.text; if (!introOn) side.classList.remove('off'); }, curP === s.p && side.dataset.init ? 260 : 0);
        side.dataset.init = 1;
        pjb.forEach((b, j) => b.classList.toggle('on', j === s.p));
      }
      for (let j = 0; j < N; j++) { if (j >= a - 2 && j <= a + 4) load(j); else if (j < a - 4 || j > a + 7) unload(j); }
    }
  }
  const scrollToSlide = i => { const span = depth.offsetHeight - innerHeight; const t = (i - U0) / (N - 1 - U0); scrollTo({ top: depth.offsetTop + t * span + 2, behavior: reduce ? 'auto' : 'smooth' }); };
  pjb.forEach((b, j) => b.addEventListener('click', () => scrollToSlide(PR[j].first)));
  $('tap').addEventListener('click', () => { if (!introOn) open(SL.map(s => ({ src: s.f, cap: PR[s.p].title + ' · ' + s.cap })), curI); });
  document.querySelectorAll('a[href="#work"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollToSlide(U0); }));

  /* motion */
  let u = U0, tgt = U0, mx = 0, my = 0, tmx = 0, tmy = 0, vis = true, vel = 0;
  const col = new THREE.Color(), dark = new THREE.Color('#0b0b0a');
  function readScroll() {
    const span = depth.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, (scrollY - depth.offsetTop) / span));
    const raw = U0 + p * (N - 1 - U0);
    if (raw <= 0) tgt = raw; else { const i = Math.floor(raw), f = raw - i, g = Math.min(1, Math.max(0, (f - .32) / .36)); tgt = i + g * g * (3 - 2 * g); }
    bar.style.transform = `scaleX(${p})`; need = true;
  }
  addEventListener('scroll', readScroll, { passive: true }); readScroll(); u = tgt;
  if (matchMedia('(pointer:fine)').matches && !reduce) addEventListener('pointermove', e => { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; need = true; }, { passive: true });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; need = true; }).observe(stick);
  document.addEventListener('visibilitychange', () => need = true);
  load(0); load(1); load(2);

  function frame() {
    requestAnimationFrame(frame);
    if (!vis || document.hidden) return;
    const du = tgt - u, dm = Math.abs(tmx - mx) + Math.abs(tmy - my);
    if (!need && Math.abs(du) < 1e-4 && dm < 1e-4 && Math.abs(vel) < 1e-3) return;     // idle: draw nothing
    need = false;
    u += reduce ? du : du * .085; mx += (tmx - mx) * .07; my += (tmy - my) * .07;
    vel += ((reduce ? 0 : Math.max(-1, Math.min(1, du * 1.6))) - vel) * .15;
    const a = Math.max(0, Math.min(N - 1, Math.round(u)));
    hud(a, u < -0.45);
    /* camera follows the path, drifting toward each image */
    const i0 = Math.max(0, Math.min(N - 1, Math.floor(u))), i1 = Math.min(N - 1, i0 + 1), f = Math.min(1, Math.max(0, u - i0)), e = f * f * (3 - 2 * f);
    const px = planes[i0].x + (planes[i1].x - planes[i0].x) * e;
    cam.position.set(px * .35 + mx * .5, -my * .3 + (mobile ? planes[0].y * .6 : 0), -u * D + VIEW);
    cam.lookAt(px * .35 + mx * .2, (mobile ? planes[0].y * .6 : 0) - my * .1, -u * D - 6);
    /* per-plane fade + bend */
    planes.forEach((p, i) => { const d = cam.position.z - p.mesh.position.z;
      const al = Math.min(1, Math.max(0, (d - 1.9) / 1.8)) * (1 - Math.min(1, Math.max(0, (d - 3.2 * D) / (1.2 * D))));
      p.m.uniforms.a.value = al; p.m.uniforms.vel.value = vel; p.mesh.visible = al > .002; });
    /* mood colour */
    col.set(SL[a].c).lerp(dark, .42); bgU.c1.value.lerp(col, .06); bgU.c2.value.copy(bgU.c1.value).lerp(dark, .78);
    renderer.autoClear = false; renderer.clear(); renderer.render(bgScene, bgCam); renderer.render(scene, cam);
    if (Math.abs(bgU.c1.value.r - col.r) + Math.abs(bgU.c1.value.g - col.g) + Math.abs(bgU.c1.value.b - col.b) > .004) need = true;
  }
  requestAnimationFrame(frame);
}
}
