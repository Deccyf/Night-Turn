// The look: baked light, two versions of every surface, painted people, and the camera's lens.
import * as THREE from '../../vendor/three.min.js';
export const ROOMI = { stairs: 0, corridor: 1, control: 2, equip: 3, kitchen: 4 };
const MAT = ['carpet', 'lino', 'concrete', 'plaster', 'wood', 'metal', 'plastic', 'paper', 'brick', 'fabric', 'glass', 'screen', 'led', 'tile', 'dark'];
const CUT = { wallN: 1, wallE: 2, wallS: 3, wallW: 4, wallE_off: 2, wallW_off: 4, cornerEN: 5, cornerES: 6, cornerWN: 7, cornerWS: 8, lintel: 9, roof: 10, lid: 11 };
const PIECE = g => g.startsWith('chair_') || g.startsWith('stairs1') || g === 'false_on' ? g : g.endsWith('_off') ? 'off' : 'main';
export const FACES = {}; // painted portraits, by name

const img = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not load ' + src)); i.src = src; });
const pixels = (i, x = 0, y = 0, w = i.width, h = i.height, W = w, H = h) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(i, x, y, w, h, 0, 0, W, H); return k.getImageData(0, 0, W, H).data; };
const unpack = async j => { const s = atob(j.gz), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); j.gz = null; return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };
const PPL = ['you', 'graham', 'priya', 'callum', 'maureen', 'joan', 'keith', 'tannoy'], GUESTS = ['kit', 'hanne', 'catt', 'lisle', 'joel', 'robin', 'dunmore', 'bea', 'ivy'];
export async function loadArt(low, step) {
  const base = 'art/', A = {}; let n = 0; const total = 23, tick = p => p.then(v => { step?.(++n / total); return v; });
  const [json, light, la, lb, lc, ld, surf, lj, lla, llb, lld, wj, wa, wb, wd, ...ppl] = await Promise.all([tick(fetch(base + 'room-geo.json').then(r => r.json())), fetch(base + 'light.json').then(r => r.json()), ...['main', 'emer', 'dark', 'dawn'].map(s => tick(img(`${base}light_${s}.webp`))), tick(img(base + 'surfaces.webp')), tick(fetch(base + 'line-geo.json').then(r => r.json())), tick(img(base + 'line_lit.webp')), tick(img(base + 'line_out.webp')), tick(img(base + 'line_dawn.webp')), tick(fetch(base + 'world-geo.json').then(r => r.json())), ...['lit', 'out', 'dawn'].map(s => tick(img(`${base}world_${s}.webp`))), ...PPL.map(p => tick(img(`${base}people/${p}.webp`)))]);
  const [bin, lbin, wbin] = await Promise.all([json, lj, wj].map(unpack)); step?.(1);
  A.light = light; const tex = (i, o = {}) => { const t = new THREE.Texture(i); t.needsUpdate = true; t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; Object.assign(t, o); return t; };
  A.la = tex(la); A.lb = tex(lb); A.lc = tex(lc); A.ld = tex(ld); const S = low ? 256 : 512, d = new Uint8Array(S * S * 4 * 32); for (let k = 0; k < 32; k++) d.set(pixels(surf, (k % 8) * 512, Math.floor(k / 8) * 512, 512, 512, S, S), k * S * S * 4);
  const arr = new THREE.DataArrayTexture(d, S, S, 32); arr.wrapS = arr.wrapT = THREE.RepeatWrapping; arr.minFilter = THREE.LinearMipmapLinearFilter; arr.magFilter = THREE.LinearFilter; arr.generateMipmaps = true; arr.anisotropy = low ? 2 : 8; arr.needsUpdate = true; A.surf = arr;
  A.people = {}; PPL.forEach((p, i) => { A.people[p] = tex(ppl[i], { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 }); });
  A.more = () => { if (A.asked) return; A.asked = 1; for (const p of GUESTS) img(`${base}people/${p}.webp`).then(i => { A.people[p] = tex(i, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 }); }).catch(() => {}); };
  A.line = { la: tex(lla), lb: tex(llb), ld: tex(lld), ls: [lj.light.lit, lj.light.out, lj.light.dawn], geo: null };
  // geometry, sorted into the pieces that can move or vanish on their own
  A.tile = {}; A.geo = shape(json, bin, { la, lb, lc, ld, light, A }); A.line.geo = shape(lj, lbin, null).main; A.world = { la: tex(wa), lb: tex(wb), ld: tex(wd), ls: [wj.light.lit, wj.light.out, wj.light.dawn], geo: shape(wj, wbin, null).main }; return A;
}
function shape(json, bin, rm) {
  const A = rm?.A || {}, out = {}; const pieces = {}; for (const g of json.groups) (pieces[PIECE(g.grp)] ||= []).push(g); const lmw = rm?.la.width, LP = rm && [rm.la, rm.lb, rm.lc, rm.ld].map(i => pixels(i)), LS = rm && [rm.light.main, rm.light.emer, rm.light.dark, rm.light.dawn];
  for (const [name, gs] of Object.entries(pieces)) {
    const nv = gs.reduce((a, g) => a + g.v, 0), ni = gs.reduce((a, g) => a + g.i, 0), buf = new ArrayBuffer(nv * 32), info = new Uint8Array(nv * 4), idx = new Uint32Array(ni); let v0 = 0, i0 = 0;
    for (const g of gs) {
      new Uint8Array(buf, v0 * 32, g.v * 32).set(new Uint8Array(bin, g.vo, g.v * 32)); const mi = MAT.indexOf(g.mat), ri = ROOMI[g.room], cu = CUT[g.grp] || 0; for (let k = 0; k < g.v; k++) info.set([mi, ri, cu, g.grp === 'slab' ? 1 : 0], (v0 + k) * 4);
      const src = new Uint32Array(bin, g.io, g.i); for (let k = 0; k < g.i; k++) idx[i0 + k] = src[k] + v0;
      if (rm && g.grp === 'base' && ['carpet', 'lino', 'concrete', 'tile'].includes(g.mat)) { const f = new Float32Array(bin, g.vo, g.v * 8), u = new Uint16Array(bin, g.vo, g.v * 16); for (let k = 0; k < g.v; k++) if (Math.abs(f[k * 8 + 1]) < 0.004) { const x = Math.round(f[k * 8] * 0.98 + 12.5), z = Math.round(f[k * 8 + 2] * 0.98 + 6.5), px = Math.min(lmw - 1, Math.round(u[k * 16 + 12] / 65535 * lmw)), py = Math.min(lmw - 1, Math.round((1 - u[k * 16 + 13] / 65535) * lmw)), o = (py * lmw + px) * 4, T = A.tile[x + ',' + z] ||= { n: 0, c: [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]] }; T.n++; for (let s = 0; s < 4; s++) for (let q = 0; q < 3; q++) T.c[s][q] += (LP[s][o + q] / 255) ** 2 * LS[s]; } }
      v0 += g.v; i0 += g.i;
    }
    const G = new THREE.BufferGeometry(), F = new THREE.InterleavedBuffer(new Float32Array(buf), 8), I8 = new THREE.InterleavedBuffer(new Int8Array(buf), 32), U16 = new THREE.InterleavedBuffer(new Uint16Array(buf), 16), U8 = new THREE.InterleavedBuffer(new Uint8Array(buf), 32);
    G.setAttribute('position', new THREE.InterleavedBufferAttribute(F, 3, 0)); G.setAttribute('normal', new THREE.InterleavedBufferAttribute(I8, 3, 12, true)); G.setAttribute('uv', new THREE.InterleavedBufferAttribute(F, 2, 4)); G.setAttribute('lm', new THREE.InterleavedBufferAttribute(U16, 2, 12, true)); G.setAttribute('col', new THREE.InterleavedBufferAttribute(U8, 3, 28, true)); G.setAttribute('info', new THREE.BufferAttribute(info, 4)); G.setIndex(new THREE.BufferAttribute(idx, 1)); out[name] = G;
  }
  if (rm) for (const T of Object.values(A.tile)) for (const c of T.c) for (let q = 0; q < 3; q++) c[q] /= T.n;
  return out;
}
export const loadFaces = () => { for (const [p, ms] of Object.entries({ graham: 5, priya: 5, callum: 5, you: 5, maureen: 3, wendy: 3, dez: 3, ellen: 3, joan: 3, tom: 3, gordon: 3, keith: 2, verity: 1, pax1: 0, pax2: 0, pax3: 0, pax4: 0, len: 1, ivy: 1, kit: 1, hanne: 1, catt: 1, lisle: 1, joel: 1, robin: 1, dunmore: 1, bea: 1, tannoy: 4 })) for (const m of (ms === 4 ? ['calm', 'cold', 'calmblink'] : ms === 0 ? ['calm', 'wrong'] : ms === 5 ? ['calm', 'unsure', 'scared', 'cold', 'talk', 'wrong', 'calmblink', 'calmlook', 'unsureblink', 'scaredblink', 'coldblink', 'scaredlook', 'coldlook'].filter(m => p !== 'you' || m !== 'x')  : ms === 1 ? ['calm', 'cold', 'wrong', 'calmblink', 'calmlook'] : ms === 2 ? ['calm', 'cold', 'scared', 'calmblink', 'calmlook'] : ['calm', 'cold', 'scared', 'wrong', 'calmblink', 'calmlook'])) img(`art/faces/${p}_${m}.webp`).then(i => { FACES[p + '_' + m] = i.src; }).catch(() => { }); };

const NOISE = `float h21(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);} float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
export const shared = { uTime: { value: 0 }, uRot: { value: 0 }, uRooms: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector4(1, 0, 0, 1)) }, uNV: { value: 0 }, uTorch: { value: new THREE.Vector4(0, 0, 0, 0) }, uEye: { value: new THREE.Vector3() }, uMen: { value: Array.from({ length: 8 }, () => new THREE.Vector4(99, 0, 0, 0)) }, uCut: { value: new Array(12).fill(9) }, uOn: { value: 1 }, uScreens: { value: 1 }, uVM: { value: new THREE.Matrix4() }, uTD: { value: new THREE.Vector3(0, 0, 1) }, uShM: { value: new THREE.Matrix4() }, uShT: { value: null }, uShK: { value: 0 }, uMir: { value: 0 }, uMirT: { value: null }, uMirK: { value: 0 }, uWet: { value: 0 }, uYard: { value: 1 }, uDet: { value: 1 }, uRes: { value: new THREE.Vector2(1, 1) } };
export function roomMaterial(A, scr, cctv, line) {
  return new THREE.ShaderMaterial({
    defines: line ? { LINE: 1, ...(line === 'world' ? { WORLD: 1 } : {}) } : {}, side: THREE.DoubleSide, transparent: line === 'world', uniforms: { ...shared, uSleep: { value: 0.1 }, uTex: { value: A.surf }, uLA: { value: A.la }, uLB: { value: A.lb }, uLC: { value: A.lc }, uLS: { value: new THREE.Vector3(A.light.main, A.light.emer, A.light.dark) }, uScr: { value: scr }, uCC: { value: cctv }, ...(line ? { uLA: { value: A.line.la }, uLB: { value: A.line.lb }, uLC: { value: A.line.lb }, uLS: { value: new THREE.Vector3(A.line.ls[0] * 2.1, A.line.ls[1] * 1.6, 0) }, uRooms: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector4(1, 0, 0, 1)) }, uCut: { value: new Array(12).fill(99) }, uTorch: { value: new THREE.Vector4() }, uNV: line === 'world' ? shared.uNV : { value: 0 }, uNear: { value: 0 }, uWS: shared.uWet } : {}) },
    vertexShader: `attribute vec2 lm;attribute vec3 col;attribute vec4 info;varying vec2 vU,vL;varying vec3 vC,vN,vW;flat varying vec4 vI;
      void main(){vU=uv;
      #ifdef WORLD
      if(info.x<11.5||info.x>12.5)vU*=3.;
      #endif
      vL=vec2(lm.x,1.-lm.y);vC=col*col;vI=info;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `precision highp float;precision highp sampler2DArray;uniform sampler2DArray uTex;uniform sampler2D uLA,uLB,uLC,uScr,uCC;uniform vec3 uLS,uEye;uniform vec4 uRooms[5],uTorch,uMen[8];uniform float uCut[12],uRot,uTime,uNV,uOn,uScreens,uSleep,uShK,uMir,uMirK,uWet,uDet,uYard;uniform vec3 uTD;uniform mat4 uShM;uniform sampler2D uShT,uMirT;uniform vec2 uRes;
      #ifdef WORLD
      uniform float uNear;
      #endif
      varying vec2 vU,vL;varying vec3 vC,vN,vW;flat varying vec4 vI;${NOISE}
      void main(){int m=int(vI.x+.5),r=int(vI.y+.5),k=int(vI.z+.5);if(vW.y>uCut[k])discard;
        #ifdef WORLD
        if(uNV<.5&&distance(vW,uEye)<uNear*(m==12?1.35:.97)+uNear*.05*h21(gl_FragCoord.xy))discard;
        #endif
        #ifndef LINE
        if(k==11&&(vW.y<-2.66||vW.z>7.4||vW.z<-7.||vW.x>14.2||vW.x<-13.2))discard; // the yard is part of the world now
        if(uMir>.5&&vW.y<.02)discard;
        #endif
        if(gl_FrontFacing==(uMir>.5)){gl_FragColor=vec4(vec3(.012,.010,.014),1.);return;}
        vec3 N=normalize(vN),V=normalize(uEye-vW);vec4 R=uRooms[r];vec3 a=texture(uLA,vL).rgb,b=texture(uLB,vL).rgb,c=texture(uLC,vL).rgb;a*=a*uLS.x;b*=b*uLS.y;c*=c*uLS.z;
        vec3 L=a*R.x+b*R.y+c*R.z;if(uNV>.5)L=vec3(dot(a,vec3(.4,.4,.3)))*1.7+.07;
        #ifdef WORLD
        if(uNV>.5)L=L*.34+vec3(3.4)*smoothstep(3.2,.2,distance(vW.xz,vec2(-9.5,13.0)))*step(.8,N.y);
        #endif
        #ifndef LINE
        if(vW.y<-.35){vec3 yl=vec3(0.);for(int i=0;i<2;i++){vec3 d=(i==0?vec3(-7.95,.85,8.5):vec3(8.85,.85,8.1))-vW;float l2=dot(d,d),l1=sqrt(l2);yl+=vec3(1.,.52,.18)*max(dot(N,d/l1)*.9+.1,0.)*smoothstep(17.,3.,l1)*22./(3.+l2);}yl=yl*uYard+vec3(.05,.065,.10)*(N.y*.4+.6);L+=uNV>.5?vec3(dot(yl,vec3(.4,.4,.3)))*1.6:yl;}
        #endif
        vec2 wu=abs(N.y)>.6?vW.xz:vec2(vW.x+vW.z,vW.y);vec4 mk=texture(uTex,vec3(wu*.13,30.));float th=mk.r*.8+.1+.1*mk.b;float rot=smoothstep(th-.05,th+.05,uRot*1.25-.02);float edge=uRot>.01&&uRot<.99?smoothstep(.09,.0,abs(uRot*1.25-.02-th)):0.;
        vec3 t0=texture(uTex,vec3(vU,float(m*2))).rgb,t1=texture(uTex,vec3(vU,float(m*2+1))).rgb;vec3 al=vC*pow(mix(t0,t1,rot)*2.,vec3(1.75));if(uDet>.5&&m!=11&&m!=12&&m!=7){float dl=float(m*2)+step(.5,rot);vec3 d1=texture(uTex,vec3(vU*4.7+.31,dl)).rgb,d2=texture(uTex,vec3(vU.yx*11.3+.77,dl)).rgb;float dd=dot(d1-.5,vec3(.33))*.9+dot(d2-.5,vec3(.33))*.55;al*=clamp(1.+dd*1.5,.45,1.7);}al=mix(al,al*vec3(.35,.12,.10),edge*.85);
        float g=m==1?.5:m==13?.55:m==5?.4:m==6?.22:m==4?.16:m==10?1.:.05;g+=rot*.35*mk.g;float nv=clamp(dot(N,V),0.,1.),fr=pow(1.-nv,3.);
        vec3 em=vec3(0.);
        #ifndef LINE
        if(N.y>.5&&vW.y<1.)for(int i=0;i<8;i++){vec4 q=uMen[i];float d=distance(vW.xz,q.xy);L*=1.-q.z*.62*smoothstep(q.w,q.w*.15,d);}
        #endif
        if(uTorch.w>0.){vec3 d=uTorch.xyz-vW;float l=length(d);vec3 dn=d/l;if(uShK<.5)L+=vec3(1.,.8,.52)*uTorch.w*max(dot(N,dn),0.)*smoothstep(6.5,0.,l)/(1.+l*l*.5);
          #ifndef LINE
          else{float cn=dot(-dn,uTD),sh=1.;if(cn>.45){vec4 q=uShM*vec4(vW+N*.02,1.);vec2 p=q.xy/q.w*.5+.5;float bias=.035+.07*(1.-max(dot(N,dn),0.)),pr=(.7+l*.35)/1024.;sh=0.;for(int i=0;i<12;i++){float an=float(i)*2.4+h21(gl_FragCoord.xy)*6.28;vec2 o2=vec2(cos(an),sin(an))*sqrt(float(i)+.5)*pr*1.1;float z=texture(uShT,p+o2).r;sh+=(z<.001||z>l-bias)?1.:0.;}sh/=12.;}
            float spot=smoothstep(.80,.955,cn)*(.85+.35*smoothstep(.93,.99,cn))+.10*smoothstep(.45,.85,cn);L+=vec3(1.,.8,.52)*uTorch.w*max(dot(N,dn)*.85+.15,0.)*(spot*sh*2.6*smoothstep(9.5,1.,l)/(1.+l*l*.16)+.34*max(dot(N,dn),0.)*smoothstep(4.2,0.,l)/(1.+l*l*.5));}
          #endif
          }
        if(m==11){float wl=vC.z<.9?1.:0.;float id=wl>.5?floor((vC.z-.45)*10.+.02):floor(h21(floor(vW.xz*1.9))*5.);vec2 u=vU;vec3 s;bool cc=id>1.5&&id<2.5;
          if(cc){float roll=smoothstep(.06,0.,abs(fract(u.y-uTime*.07)-.5));vec2 q=vec2(u.x+roll*.03+(h21(vec2(floor(u.y*90.),floor(uTime*24.)))-.5)*.006,u.y);s=texture(uCC,q).rgb;s=vec3(dot(s,vec3(.4,.5,.1)));s=s*vec3(.62,1.,.78)*1.5+h21(u*vec2(311.,177.)+uTime)*.10+roll*.06;}
          else{vec2 cell=wl>.5?vec2(mod(id,2.),0.):vec2(mod(id,4.),1.+floor(id/4.));s=wl>.5?texture(uScr,vec2((cell.x+u.x)*.5,1.-(.5*(1.-u.y)))).rgb:texture(uScr,vec2((cell.x+u.x)*.25,1.-(.5+(cell.y-1.+1.-u.y)*.25))).rgb;}
          s*=.86+.14*sin(u.y*620.);if(wl<.5)s*=.85;float bad=step(.985-uRot*.05,h21(vec2(floor(uTime*9.),id+2.)));s=mix(s,vec3(h21(u*vec2(90.,60.)+uTime)),bad*uRot);em=s*uScreens*(1.7+fr);al=vec3(.01);g=.6;}
        #ifdef LINE
        if(m==12){bool lp=vC.r>.965||abs(vU.x-3.3)<.02;float hh=h21(floor(vU*37.)+3.),on=lp?1.:smoothstep(uSleep-.01,uSleep+.01,hh);float fl=hh>.93?step(.2,h21(vec2(floor(uTime*7.),hh*91.))):1.;em=vC*vC*on*fl*(lp?4.2*R.x:2.1);if(uNV>.5)em*=.3;al=vec3(.02);}
        if(m==10){float w=vn(vW.xz*vec2(5.,9.)+uTime*vec2(.25,.12))*vn(vW.xz*vec2(3.,4.)-uTime*.1);al=vC;if(vW.y<-.2){em=vec3(.005,.009,.014)*(.4+w*2.4)+vec3(.018,.023,.028)*smoothstep(.44,.62,w);g=.25;}else g=.5;}
        #else
        if(m==12){bool lampy=vC.r>.9&&vC.b<.6;em=vC*(lampy?uOn*7.:2.6*(.55+.45*step(.25,h21(vec2(floor(uTime*(2.+3.*h21(vW.yz*7.))),floor(vW.z*40.+vW.y*31.))))));if(uNV>.5)em*=.2;}
        if(m==10&&vC.r>.5){vec2 u=vU*vec2(7.,1.);float cx=floor(u.x*3.);float sp=.25+h21(vec2(cx,2.))*.5;float y=fract(u.y*1.4+uTime*sp+h21(vec2(cx,7.)));float dr=smoothstep(.04,0.,abs(fract(u.x*3.)-.5-.12*sin(u.y*9.+cx)))*smoothstep(0.,.3,y)*smoothstep(1.,.93,y);em=mix(vec3(.012,.02,.036),vec3(.03,.045,.07),vU.y)+dr*vec3(.09,.13,.18);al=vec3(.02);g=.5;}
        if(m==10&&vC.r<.5){al=vec3(.02,.022,.024);g=1.2;}
        if(uNV<.5&&uMir<.5&&(m==10||m==11)){vec2 q=m==11?vec2(1.-fract(vU.x),fract(vU.y)):vec2(1.-fract(vU.x*1.0),clamp(vU.y,0.,1.));em+=texture(uCC,q).rgb*vec3(.8,1.,.95)*(m==11?.20*(1.-uScreens):.10)*(.4+fr*2.);}
        #endif
        vec3 o=al*L/3.14159*3.0+em;o+=L*(.10+fr*1.5)*g*.22*(.6+.4*mk.r);
        #ifndef LINE
        if(uMirK>.5&&uNV<.5&&uMir<.5&&N.y>.9&&vW.y<.03&&vW.y>-.02){float pud=smoothstep(.42,.55,fbm(vW.xz*.42+vec2(3.1,7.7))+.08*vn(vW.xz*3.))*uWet,base=(m==1?.42:m==13?.50:m==2?.16:.20)*(.75+.5*mk.b),gl=max(base*(.55+uWet*.45),pud*1.25);vec2 su=gl_FragCoord.xy/uRes,rp=(vec2(vn(vW.xz*7.+uTime*.13),vn(vW.xz*7.+31.-uTime*.11))-.5)*mix(.012,.004,pud);float br=mix(.010,.0012,clamp(pud*1.3,0.,1.));vec3 rf=vec3(0.);for(int i=0;i<8;i++){float an=float(i)*2.4+h21(gl_FragCoord.xy+float(i))*2.;rf+=texture(uMirT,su+rp+vec2(cos(an),sin(an)*1.8)*sqrt(float(i)+.5)*.36*br).rgb;}rf/=8.;o*=1.-.5*pud;o+=rf*gl*(.42+.58*pow(1.-nv,2.));}
        #endif
        #ifdef WORLD
        if(N.y>.9&&(m==2||m==0)){float pud=smoothstep(m==2?.40:.56,.66,fbm(vW.xz*.31+vec2(9.1,2.7)));o*=1.-.35*pud;o+=(min(L,vec3(.9))*.16+vec3(.008,.011,.018))*pud*(.25+1.6*pow(1.-nv,2.))*(.8+.4*vn(vW.xz*6.+uTime*.6));}
        gl_FragColor=vec4(o,1.-smoothstep(40.,74.,length(vW.xz*vec2(.86,1.))));
        #else
        gl_FragColor=vec4(o,1.);
        #endif
        }`,
  });
}
// People are flat paintings. They lean to face the lens, but sort by where they really stand.
const FW = 1.515, FH = 2.02, FOOT = 0.352;
export function personMaterial(tex) {
  return new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { uTime: shared.uTime, uNV: shared.uNV, uVM: shared.uVM, uMap: { value: tex }, uCell: { value: new THREE.Vector2() }, uL: { value: new THREE.Color(1, 1, 1) }, uA: { value: 1 }, uGone: { value: 0 }, uHot: { value: 0 }, uTilt: { value: new THREE.Vector2(0.7, 0.7) }, uDrop: { value: 0 }, uFwd: { value: new THREE.Vector3() }, uS: { value: 0.96 }, uWob: { value: 0 }, uRim: { value: 1 } }, // uRim: a thin edge of light down one side, so that people don't sink into the dark
    vertexShader: `uniform vec2 uTilt;uniform mat4 uVM;uniform float uDrop,uS,uWob,uTime;uniform vec3 uFwd;varying vec2 vU;void main(){vU=uv;vec3 R=vec3(uVM[0][0],uVM[1][0],uVM[2][0]),U=vec3(uVM[0][1],uVM[1][1],uVM[2][1]);vec3 b=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;float x=position.x*uS+uWob*sin(uTime*31.+position.y*3.)*.012,y=position.y*uS;vec3 P=b+R*x+U*(y)+vec3(0.,-uDrop,0.);float yy=y-uDrop*uTilt.x;vec3 Q=b+R*x+(yy>0.?vec3(0.,yy/max(uTilt.x,.3),0.):uFwd*(-yy/max(uTilt.y,.25)))+uFwd*.10;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);vec4 q=projectionMatrix*viewMatrix*vec4(Q,1.);gl_Position.z=q.z/q.w*gl_Position.w;}`,
    fragmentShader: `precision highp float;uniform sampler2D uMap;uniform vec2 uCell;uniform vec3 uL;uniform float uA,uGone,uHot,uTime,uNV,uRim;varying vec2 vU;${NOISE}
      void main(){vec2 p=vec2(vU.x,1.-vU.y);if(uGone>0.)p.x+=(vn(vec2(p.y*22.,uTime*3.))-.5)*.05*uGone;p=clamp(p,.004,.996);vec4 t=texture2D(uMap,(uCell+p)/8.);if(t.a<.35)discard;vec3 c=pow(t.rgb,vec3(2.2));if(uNV>.5){gl_FragColor=vec4(vec3(dot(c,vec3(.4)))*1.7+.10,1.);return;}
      float g=fbm(vU*vec2(9.,13.)+vec2(0.,-uTime*.25));if(uGone>0.&&g<uGone*.62)discard;float e=uGone>0.?smoothstep(uGone*.62+.07,uGone*.62,g):0.;c=c*uL*1.15;if(uRim>0.){float q=1.-smoothstep(.15,.75,texture2D(uMap,(uCell+clamp(p+vec2(-.013,-.012),.004,.996))/8.).a);c+=uRim*q*(vec3(.030,.034,.042)+uL*.13);}c=mix(c,vec3(0.),e);c*=1.+uHot*vec3(.34,.28,.16);c+=vec3(1.,.72,.35)*uHot*.006;gl_FragColor=vec4(c,uA*smoothstep(.35,.6,t.a));}` });
}
export const personGeometry = () => { const g = new THREE.PlaneGeometry(FW, FH); g.translate(0, FH / 2 - FOOT, 0); return g; };
export function reliefMaterial(tex) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: shared.uTime, uMap: { value: tex }, uA: { value: 1 } }, vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `precision highp float;uniform sampler2D uMap;uniform float uTime,uA;varying vec2 vU;${NOISE} void main(){vec2 u=(vU-.5)*vec2(1.7,1.25)+.5;float n=fbm(vU*vec2(6.,9.)+vec2(uTime*.15,-uTime*.5));vec2 d=vec2(n-.5,fbm(vU*7.+uTime*.3)-.5)*.10;float a=texture2D(uMap,clamp(u+d,.001,.999)).a*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);float s=texture2D(uMap,clamp(u+d*3.2,.001,.999)).a*.35;float rim=smoothstep(.05,.5,a)*smoothstep(1.,.55,a);gl_FragColor=vec4(vec3(.05,.066,.075)*rim*(.6+n),max(a,s)*uA);}` });
}

// ---------- the lens ----------
const FS = `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Lens {
  constructor(r, low) {
    this.r = r; this.low = low; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.quad); const P = (f, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: FS, fragmentShader: 'precision highp float;varying vec2 vU;' + f, uniforms: u }), t = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() });
    this.down = P(`uniform sampler2D uT;uniform vec2 uP;uniform float uK;void main(){vec3 c=texture2D(uT,vU+uP*vec2(-1.,-1.)).rgb+texture2D(uT,vU+uP*vec2(1.,-1.)).rgb+texture2D(uT,vU+uP*vec2(-1.,1.)).rgb+texture2D(uT,vU+uP).rgb;c*=.25;c=min(c,vec3(12.));if(uK>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uK,uK*2.6,l);}gl_FragColor=vec4(c,1.);}`, { uT: t(), uP: v2(), uK: { value: 0 } });
    this.up = P(`uniform sampler2D uT,uB;uniform vec2 uP;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(uT,vU+uP*vec2(x,y)).rgb*(x==0&&y==0?4.:x==0||y==0?2.:1.);gl_FragColor=vec4(c/16.+texture2D(uB,vU).rgb,1.);}`, { uT: t(), uB: t(), uP: v2() });
    const DEP = `uniform sampler2D uD;uniform vec2 uNF;float lin(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}`;
    this.dof = P(`uniform sampler2D uT;uniform vec2 uP;uniform float uF,uAp;${DEP} float coc(vec2 u){float z=lin(texture2D(uD,u).r);return clamp(abs(z-uF)/z*uAp,0.,1.)*(z>uF*1.7?.22:1.);}void main(){float c0=coc(vU);vec3 s=texture2D(uT,vU).rgb;float w=1.;for(int i=1;i<22;i++){float a=float(i)*2.39996,r=sqrt(float(i)/22.);vec2 u=vU+vec2(cos(a),sin(a))*r*uP*9.*max(c0,.15);float k=max(coc(u),.02)*step(.02,c0)+.02;s+=min(texture2D(uT,u).rgb,vec3(6.))*k*8.;w+=k*8.;}gl_FragColor=vec4(s/w,c0);}`, { uT: t(), uD: t(), uP: v2(), uNF: v2(), uF: { value: 25 }, uAp: { value: 3 } });
    this.fin = P(`uniform sampler2D uT,uB,uDf,uD,uCC;uniform vec2 uNF,uR;uniform mat4 uIV;uniform vec3 uE,uFogC,uGrade;uniform vec4 uVoid,uPip;uniform float uTime,uFog,uExp,uGrain,uDark,uCrunch,uSick,uAb,uBloom,uHaveDof,uFadeK,uPipL;${NOISE} float lin(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
      float bay(vec2 p){ivec2 i=ivec2(mod(p,4.));int k=i.x+i.y*4;float m=k==0?0.:k==1?8.:k==2?2.:k==3?10.:k==4?12.:k==5?4.:k==6?14.:k==7?6.:k==8?3.:k==9?11.:k==10?1.:k==11?9.:k==12?15.:k==13?7.:k==14?13.:5.;return m/16.-.47;}
      void main(){vec2 u=vU;if(uPip.z>0.){vec2 q=(u-uPip.xy)/uPip.zw;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){if(uPipL>.5){vec3 s=texture2D(uCC,q).rgb*1.5;s=(s*(2.51*s+.03))/(s*(2.43*s+.59)+.14);s=pow(clamp(s,0.,1.),vec3(1./2.2));float l=dot(s,vec3(.3,.55,.15));s=mix(s,vec3(l)*uGrade,uSick*.5);s=mix(s,s*s*(3.-2.*s),.3);s*=1.-.9*dot(q-.5,q-.5);s+=(h21(q*431.+uTime)-.5)*.045;gl_FragColor=vec4(s*uFadeK,1.);return;}float roll=smoothstep(.05,0.,abs(fract(q.y-uTime*.09)-.5));q.x+=roll*.02+(h21(vec2(floor(q.y*120.),floor(uTime*24.)))-.5)*.005;vec3 s=vec3(dot(texture2D(uCC,q).rgb,vec3(.4,.5,.1)));s=pow(s,vec3(.75))*vec3(.66,1.,.8)*1.15;s+=h21(q*431.+uTime)*.11+roll*.05;s*=.8+.2*sin(q.y*420.);s*=1.-.5*dot(q-.5,q-.5)*2.;gl_FragColor=vec4(s,1.);return;}}
        float px=mix(1.,4.,uCrunch);if(uCrunch>.02){vec2 g=uR/px;u=(floor(u*g)+.5)/g;}
        vec2 vd=(u-uVoid.xy)*vec2(uR.x/uR.y,1.);float vr=length(vd),vk=uVoid.w*smoothstep(uVoid.z*3.2,0.,vr);u-=vd/max(vr,.001)*vk*.018*sin(vr*70.-uTime*5.);
        vec2 c2=u-.5;float ab=uAb*dot(c2,c2)*.012+vk*.004;vec3 c=vec3(texture2D(uT,u+c2*ab).r,texture2D(uT,u).g,texture2D(uT,u-c2*ab).b);if(uHaveDof>.5){vec4 d=texture2D(uDf,u);c=mix(c,d.rgb,smoothstep(.06,.4,d.a));}
        float dz=texture2D(uD,u).r;vec4 wp=uIV*vec4(u*2.-1.,dz*2.-1.,1.);wp/=wp.w;vec3 dir=normalize(wp.xyz-uE);float far=min(length(wp.xyz-uE),70.);float fog=0.;if(uFog>0.){for(int i=0;i<7;i++){float hh=2.1-float(i)*.62;float t=(hh-uE.y)/min(dir.y,-.02);if(t<far&&t>0.){vec3 p=uE+dir*t;float n=fbm(p.xz*.23+vec2(uTime*.045,float(i)*3.1-uTime*.03));fog+=smoothstep(.34,.85,n)*.20*(hh<.2?1.5:.75)*(1.+smoothstep(8.,18.,length(p.xz*vec2(.75,1.2)))*2.2);}}fog=1.-exp(-fog*uFog*(wp.y<-3.?.18:1.));}
        float lum=dot(c,vec3(.3,.5,.2));c=mix(c,uFogC*(.35+min(lum,1.2)*.9)+texture2D(uB,u).rgb*.05,fog);
        c+=texture2D(uB,u).rgb*uBloom;c*=uExp;c*=1.-vk*.5;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
        float l=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(l)*uGrade,uSick);c=mix(c,c*c*(3.-2.*c),.35);c+=vec3(-.010,.004,.014)*(1.-l)+vec3(.016,.006,-.016)*l;
        float v=dot(c2*vec2(1.05,1.15),c2*vec2(1.05,1.15));c*=1.-smoothstep(.10,.62,v)*(.72+.28*uDark);float gr=(h21(vU*uR+fract(uTime)*91.7)-.5)*uGrain*(.45+l*1.1);c+=gr;float lv=mix(64.,18.,uCrunch);c=floor(c*lv+.5+bay(gl_FragCoord.xy/max(1.,floor(px*.5)))*.55)/lv;c*=uFadeK;gl_FragColor=vec4(c,1.);}`,
      { uT: t(), uB: t(), uDf: t(), uD: t(), uCC: t(), uNF: v2(), uR: v2(), uIV: { value: new THREE.Matrix4() }, uE: { value: new THREE.Vector3() }, uFogC: { value: new THREE.Color(.10, .115, .13) }, uGrade: { value: new THREE.Color(1.02, 1.0, .9) }, uVoid: { value: new THREE.Vector4(0, 0, .1, 0) }, uPip: { value: new THREE.Vector4() }, uTime: shared.uTime, uFog: { value: .6 }, uExp: { value: 1 }, uGrain: { value: .06 }, uDark: { value: 0 }, uCrunch: { value: 0 }, uSick: { value: .25 }, uAb: { value: 1 }, uBloom: { value: .16 }, uHaveDof: { value: 0 }, uFadeK: { value: 1 }, uPipL: { value: 0 } });
    this.u = this.fin.uniforms;
  }
  size(w, h) {
    const H = THREE.HalfFloatType, rt = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, a | 0), Math.max(1, b | 0), { type: H, depthBuffer: false, ...o }); for (const k of ['main', 'half', ...(this.bl || [])]) (typeof k === 'string' ? this[k] : k)?.dispose?.(); for (const x of this.bu || []) x.dispose();
    this.main = rt(w, h, { depthBuffer: true, samples: this.low ? 0 : 4 }); this.main.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.half = rt(w / 2, h / 2); this.bl = []; this.bu = []; for (let i = 0; i < 5; i++) { const s = 2 ** (i + 1); this.bl.push(rt(w / s, h / s)); this.bu.push(rt(w / s, h / s)); } this.w = w; this.h = h; this.u.uR.value.set(w, h);
  }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  render(scene, cam, focus, ap) {
    const r = this.r; r.setRenderTarget(this.main); r.clear(); r.render(scene, cam); let src = this.main.texture, w = this.w, h = this.h; const d = this.down.uniforms, up = this.up.uniforms;
    for (let i = 0; i < 5; i++) { d.uT.value = src; d.uP.value.set(.5 / w, .5 / h); d.uK.value = i ? 0 : .75; this.pass(this.down, this.bl[i]); src = this.bl[i].texture; w = this.bl[i].width; h = this.bl[i].height; }
    let acc = this.bl[4].texture; for (let i = 3; i >= 0; i--) { up.uT.value = acc; up.uB.value = this.bl[i].texture; up.uP.value.set(1 / this.bl[i + 1].width, 1 / this.bl[i + 1].height); this.pass(this.up, this.bu[i]); acc = this.bu[i].texture; }
    const u = this.u; if (!this.low) { const f = this.dof.uniforms; f.uT.value = this.main.texture; f.uD.value = this.main.depthTexture; f.uP.value.set(1 / this.half.width, 1 / this.half.height); f.uNF.value.set(cam.near, cam.far); f.uF.value = focus; f.uAp.value = ap; this.pass(this.dof, this.half); u.uDf.value = this.half.texture; } u.uHaveDof.value = this.low ? 0 : 1;
    u.uT.value = this.main.texture; u.uB.value = acc; u.uD.value = this.main.depthTexture; u.uNF.value.set(cam.near, cam.far); u.uIV.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); u.uE.value.setFromMatrixPosition(cam.matrixWorld); this.pass(this.fin, null);
  }
}
// What's on the screens: two big ones, and five little ones for the desks.
export function drawScreens(c, g, clockText) {
  const k = c.getContext('2d'); k.fillStyle = '#04100f'; k.fillRect(0, 0, 1024, 1024); const s = g?.s, T = (t, x, y, z = 18, col = '#8fd8c4', al = 'left') => { k.fillStyle = col; k.font = `600 ${z}px "Alegreya Sans",sans-serif`; k.textAlign = al; k.fillText(t, x, y); };
  // The Line
  k.strokeStyle = '#4fae98'; k.lineWidth = 7; k.beginPath(); k.moveTo(24, 150); k.lineTo(488, 150); k.moveTo(24, 176); k.lineTo(488, 176); k.moveTo(196, 176); k.lineTo(240, 250); k.stroke(); ['PELL ST', 'VENNOR RD', 'SALTRY JN', 'COLD ASHING', 'THORNHOLT', 'MERROWBY'].forEach((n, i) => { const x = 40 + i * 86; k.fillStyle = '#d8f0e4'; k.fillRect(x - 9, 140, 18, 46); T(n, x, 122, 14, '#9fd8c8', 'center'); });
  const roads = s?.line.roads || {}, nR = roads[13] ? 13 : 12; for (let i = 1; i <= nR; i++) { const y = 262 + (i - 1) * (232 / nR); k.fillStyle = i === 13 ? '#ff5a48' : '#2f7a6a'; k.fillRect(246, y, 236, 4); if (roads[i]) { k.fillStyle = roads[i] === '019' ? '#ff5a48' : '#bfe8d8'; k.fillRect(272, y - 5, 184, 12); k.fillStyle = '#06231e'; k.font = '700 12px sans-serif'; k.textAlign = 'left'; k.fillText('368 ' + roads[i], 330, y + 5); } } T('EASTMERE', 40, 300, 26); T(clockText || '', 40, 344, 40, '#e8fff4'); (s?.line.trains || []).forEach(t => { const x = 40 + t.at * 86; k.fillStyle = t.unit === '019' ? '#ff3a28' : t.state === 'fault' ? '#ffb03a' : '#f4fff8'; k.fillRect(x - 24, 156, 48, 14); T(t.id, x, 208, 18, k.fillStyle, 'center'); }); T('THE LINE', 40, 60, 34, '#e8fff4');
  // log
  T('CONTROL LOG', 552, 60, 34, '#e8fff4'); const lines = (s?.said || []).slice(-8); lines.forEach((l, i) => { const ghost = s && s.chapter >= 4 && i === 5; T((clockText || '') + '  ' + (ghost ? 'NO CONTROLLER ON DUTY' : l.text.slice(0, 38)), 552, 110 + i * 46, 19, ghost ? '#ff6a58' : '#8fd8c4'); });
  // desk screens
  const cell = (i, f) => { k.save(); k.beginPath(); k.rect((i % 4) * 256, 512 + Math.floor(i / 4) * 256, 256, 256); k.clip(); k.translate((i % 4) * 256, 512 + Math.floor(i / 4) * 256); f(); k.restore(); };
  cell(0, () => { k.fillStyle = '#0a1c22'; k.fillRect(0, 0, 256, 256); for (let i = 0; i < 11; i++) { k.fillStyle = i % 3 ? '#4f8f96' : '#c8e0d0'; k.fillRect(14, 20 + i * 21, 50, 9); k.fillRect(74, 20 + i * 21, 40 + (i * 37) % 120, 9); } }); cell(1, () => { k.fillStyle = '#101c14'; k.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { k.fillStyle = (x * 7 + y * 5) % 9 < 1 ? '#c86a48' : (x + y) % 2 ? '#5a9a78' : '#3a6a54'; k.fillRect(12 + x * 40, 14 + y * 29, 35, 24); } }); cell(2, () => { k.fillStyle = '#0c1014'; k.fillRect(0, 0, 256, 256); }); cell(3, () => { k.fillStyle = '#10141c'; k.fillRect(0, 0, 256, 256); k.strokeStyle = '#5fc0b0'; k.lineWidth = 4; for (let j = 0; j < 4; j++) { k.beginPath(); for (let x = 0; x <= 256; x += 8) k.lineTo(x, 50 + j * 50 + Math.sin(x * .06 + j * 2) * 14); k.stroke(); } }); cell(4, () => { k.fillStyle = '#14201c'; k.fillRect(0, 0, 256, 256); k.fillStyle = '#9fd8c8'; k.font = '700 86px Georgia'; k.textAlign = 'center'; k.fillText((clockText || '00:00'), 128, 156); });
}
