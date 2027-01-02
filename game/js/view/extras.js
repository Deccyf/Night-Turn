// Torch shadows, a mirror in the wet floor, and dust in the beam. All switched off by the lower picture setting.
import * as THREE from '../../vendor/three.min.js';
import { shared, personGeometry } from './look.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

const CAST = `varying vec3 vW;uniform vec3 uP;`;
export class Extras {
  constructor(sc) {
    this.sc = sc; const A = sc.art, half = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    // ---- what the torch can see ----
    this.shRT = new THREE.WebGLRenderTarget(1024, 1024, { ...half, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.shCam = new THREE.PerspectiveCamera(92, 1, 0.12, 14); this.sh = new THREE.Scene(); this.dir = V3(0, -0.1, 1); this.ang = 0; const uP = shared.uTorch;
    const solid = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uP }, vertexShader: `attribute vec4 info;varying vec3 vW;flat varying float vK;void main(){vK=info.z;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, fragmentShader: `precision highp float;uniform vec4 uP;varying vec3 vW;flat varying float vK;void main(){if(vK>9.5)discard;gl_FragColor=vec4(distance(vW,uP.xyz),0.,0.,1.);}` });
    for (const n of ['main', 'off', 'chair_duty', 'chair_fleet', 'chair_crew', 'chair_info']) if (A.geo[n]) { const m = new THREE.Mesh(A.geo[n], solid); m.frustumCulled = false; this.sh.add(m); }
    const flat = (map, rel) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, defines: rel ? { REL: 1 } : {}, uniforms: { uP, uMap: { value: map }, uCell: { value: new THREE.Vector2() }, uDrop: { value: 0 } },
      vertexShader: `uniform vec4 uP;uniform float uDrop;varying vec3 vW;varying vec2 vU;void main(){vU=uv;vec3 b=(modelMatrix*vec4(0.,0.,0.,1.)).xyz,d=normalize(vec3(uP.x-b.x,0.,uP.z-b.z)),R=vec3(d.z,0.,-d.x);vW=b+R*position.x*.96+vec3(0.,position.y*.96-uDrop,0.);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      fragmentShader: `precision highp float;uniform vec4 uP;uniform sampler2D uMap;uniform vec2 uCell;varying vec3 vW;varying vec2 vU;void main(){
        #ifdef REL
        if(texture2D(uMap,vU).a<.4)discard;
        #else
        if(texture2D(uMap,(uCell+clamp(vec2(vU.x,1.-vU.y),.004,.996))/8.).a<.35)discard;
        #endif
        gl_FragColor=vec4(distance(vW,uP.xyz),0.,0.,1.);}` });
    const pg = personGeometry(); this.figs = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(pg, flat(A.people.you)); m.frustumCulled = false; m.visible = false; this.sh.add(m); return m; });
    this.rel = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.5), flat(sc.rtex, true)); this.rel.frustumCulled = false; this.sh.add(this.rel);
    // ---- the beam ----
    const L = 6.2, R = L * 0.42, n = 40, pos = [], uv = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; for (const [r, q] of [[0, a], [1, a], [1, b]]) { pos.push(Math.cos(q) * R * r, Math.sin(q) * R * r, L * r); uv.push(q, r); } }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); bg.computeVertexNormals();
    this.beam = new THREE.Mesh(bg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTime: shared.uTime, uK: { value: 0 }, uEye: shared.uEye, uShM: shared.uShM, uShT: shared.uShT, uP: shared.uTorch },
      vertexShader: `varying vec2 vU;varying vec3 vW,vN;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `precision highp float;uniform float uTime,uK;uniform vec3 uEye;uniform mat4 uShM;uniform sampler2D uShT;uniform vec4 uP;varying vec2 vU;varying vec3 vW,vN;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
        void main(){vec4 sq=uShM*vec4(vW,1.);float sz=texture2D(uShT,sq.xy/sq.w*.5+.5).r,sl=distance(vW,uP.xyz);if(sz>.001&&sz<sl)discard;float face=abs(dot(normalize(vN),normalize(uEye-vW)));vec3 q=vW*1.6+vec3(uTime*.10,-uTime*.05,uTime*.07);float a=pow(1.-vU.y,1.5)*smoothstep(.0,.10,vU.y)*smoothstep(.0,.75,face)*(.35+.9*n3(q)*n3(q*2.7+3.));vec3 g=vW*38.+vec3(uTime*.2,uTime*.5,0.),gf=fract(g)-.5;float mote=step(.9955,h(floor(g)))*smoothstep(.45,.1,length(gf))*(1.-vU.y);gl_FragColor=vec4(vec3(1.,.80,.52)*(a*.17+mote*.30)*uK,1.);}` })); this.beam.frustumCulled = false; this.beam.visible = false; sc.room.add(this.beam);
    // ---- the mirror ----
    this.mRT = new THREE.WebGLRenderTarget(8, 8, half); this.mCam = new THREE.PerspectiveCamera(); this.mCam.matrixAutoUpdate = false; this.mCam.matrixWorldAutoUpdate = false; this.S = new THREE.Matrix4().makeScale(1, -1, 1);
    shared.uShT.value = this.shRT.texture; shared.uMirT.value = this.mRT.texture;
  }
  get on() { return this.sc.opts.quality !== 'low' && !this.sc.plain; }
  frame(t, dt, k) {
    const sc = this.sc, r = sc.r, U = shared, T = U.uTorch.value, g = sc.g, room = sc.map === 'room'; U.uVM.value.copy(sc.cam.matrixWorldInverse);
    // the torch swings a little, and turns with whoever's holding it
    const TF = sc.torchId && sc.people.get(sc.torchId), f = TF?.face || (k > 0.3 ? [0, -1] : [0, 1]), want = Math.atan2(f[0], f[1]); let d = ((want - this.ang + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; this.ang += d * (1 - Math.pow(0.004, dt)); const a = this.ang + Math.sin(t * 0.9) * 0.16 + Math.sin(t * 2.3) * 0.04; this.dir.set(Math.sin(a), -0.16 + Math.sin(t * 1.3) * 0.05, Math.cos(a)).normalize(); U.uTD.value.copy(this.dir);
    const lit = this.on && room && T.w > 0.03 && !!TF; U.uShK.value = lit ? 1 : 0; this.beam.visible = lit && k < 0.4; this.beam.material.uniforms.uK.value = T.w * (sc.half || !sc.night ? 0.35 : 1);
    if (lit) {
      const P = V3(T.x, T.y, T.z); this.beam.position.copy(P); this.beam.lookAt(P.clone().add(this.dir)); this.shCam.position.copy(P); this.shCam.lookAt(P.clone().add(this.dir)); this.shCam.updateMatrixWorld(); U.uShM.value.multiplyMatrices(this.shCam.projectionMatrix, this.shCam.matrixWorldInverse);
      let i = 0; for (const p of sc.people.values()) { if (!p.g.visible || p.noShadow || p === TF || i >= 8) continue; const m = this.figs[i++], u = m.material.uniforms; m.visible = true; m.position.copy(p.g.position); u.uMap.value = p.u.uMap.value; u.uDrop.value = p.drop; const q = Math.round((Math.atan2(P.x - p.g.position.x, P.z - p.g.position.z) - Math.atan2(p.face[0], p.face[1])) / (Math.PI / 4)); u.uCell.value.set(((q % 8) + 8) % 8, p.u.uCell.value.y); }
      for (; i < 8; i++) this.figs[i].visible = false;
      this.rel.visible = !!g?.s.relief.on && !['roof'].includes(g.s.relief.room); this.rel.position.copy(sc.relief.position); const cc = r.getClearColor(new THREE.Color()).clone(); r.setClearColor(0x000000, 1); r.setRenderTarget(this.shRT); r.clear(); r.render(this.sh, this.shCam); r.setClearColor(cc, 1);
    }
    // the floor: wetter as the night goes on
    const ch = g?.s.chapter || 1, wet = !room ? 0 : g?.s.dawn > 0.3 ? 0.3 : [0, 0.12, 0.2, 0.34, 0.85, 0.6, 0.35][ch]; U.uWet.value += (wet - U.uWet.value) * Math.min(1, dt * 1.6); const mir = this.on && room && sc.target.y < 1.6 && k < 0.6; U.uMirK.value = mir ? 1 : 0; const W = sc.lens.w || sc.w, H = sc.lens.h || sc.h; U.uRes.value.set(W, H); if (!mir) return;
    const w2 = Math.max(8, W >> 1), h2 = Math.max(8, H >> 1); if (this.mRT.width !== w2 || this.mRT.height !== h2) this.mRT.setSize(w2, h2);
    const M = this.mCam; M.projectionMatrix.copy(sc.cam.projectionMatrix); M.projectionMatrixInverse.copy(sc.cam.projectionMatrixInverse); M.matrixWorld.multiplyMatrices(this.S, sc.cam.matrixWorld); M.matrixWorldInverse.multiplyMatrices(sc.cam.matrixWorldInverse, this.S);
    const hide = [sc.ring, sc.cursor, sc.rain, sc.other, sc.dust, sc.ph, this.beam, ...(sc.world ? [sc.world] : []), ...(sc.gateG ? [sc.gateG] : [])], was = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); const rv = sc.relief.visible, bg = sc.scene.background; sc.scene.background = null; const odd = [];
    if (sc.stray?.g.visible) { const q = sc.stray.g; q.visible = false; odd.push(() => { q.visible = true; }); }
    for (const [id, p] of sc.people) { const u = g?.s.units?.[id]; if (p.noShadow && p.g.visible) { p.g.visible = false; odd.push(() => { p.g.visible = true; }); } else if (u?.gone && g.s.chapter < 6) { const pos = p.g.position.clone(), c = p.u.uCell.value.clone(), gone = p.u.uGone.value, sp = sc.spotOf(id); p.g.visible = true; p.g.position.copy(sp); p.u.uCell.value.set(c.x, 1); p.u.uGone.value = 0.25; p.u.uDrop.value = 0.36; odd.push(() => { p.g.visible = false; p.g.position.copy(pos); p.u.uCell.value.copy(c); p.u.uGone.value = gone; }); } }
    if (g?.s.relief.on && g.s.relief.room !== 'roof') sc.relief.visible = true;
    U.uMir.value = 1; U.uMirK.value = 0; U.uMirT.value = sc.scrT; r.setRenderTarget(this.mRT); r.setClearColor(0x000000, 1); r.clear(); r.render(sc.scene, M); U.uMirT.value = this.mRT.texture; U.uMir.value = 0; U.uMirK.value = 1; odd.forEach(f => f()); hide.forEach((o, i) => { o.visible = was[i]; }); sc.relief.visible = rv; sc.scene.background = bg;
  }
}
