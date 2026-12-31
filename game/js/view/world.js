// THE WORLD OUTSIDE. The street, the houses, the running lines behind the building, and whatever's passing on them.
import * as THREE from '../../vendor/three.min.js';
import { roomMaterial, shared } from './look.js';
const Y0 = -2.72, S = 9, TRACKS = [[-16.5, 1], [-20.5, -1]];
export const World = {
  buildWorld() {
    const W = this.art.world; if (!W) return; const m = this.worldMat = roomMaterial({ ...this.art, line: W }, this.scrT, this.scrT, 'world'), g = this.world = new THREE.Group(), mesh = new THREE.Mesh(W.geo, m); mesh.frustumCulled = false; mesh.renderOrder = -3; mesh.scale.setScalar(S); mesh.position.y = Y0 + 0.05 * S; g.add(mesh);
    this.wT = new THREE.Group(); g.add(this.wT); this.passing = TRACKS.map(([z, dir]) => { const t = this.train(this.wT, 6.6); t.scale.setScalar(S); t.position.set(-200, Y0 + 0.14, z); t.rotation.y = dir < 0 ? Math.PI : 0; t.visible = false; t.traverse(o => { if (o.material && !o.userData.fix && !o.userData.win) o.material.color.set('#7d3040'); }); return { t, z, dir, x: 0, wait: dir > 0 ? 9 : 26, on: false }; });
    const st = this.train(this.wT, 6.6, true); st.scale.setScalar(S); st.position.set(16, Y0 + 0.14, -29.5); st.traverse(o => { if (o.material && !o.userData.fix && !o.userData.win) o.material.color.set('#4a5358'); if (o.userData.win) o.visible = false; });
    // Later on, there's one standing out there that nobody's put in a log.
    this.dead = this.train(this.wT, 6.6, true); this.dead.scale.setScalar(S); this.dead.position.set(-9, Y0 + 0.14, -16.5); this.dead.visible = false; this.dead.traverse(o => { if (o.userData.win) o.visible = false; else if (o.material) o.material.color.multiplyScalar(0.22); });
    this.room.add(g);
  },
  // How awake the street is, how light the sky is, and how close the camera can get before a wall gets out of the way.
  worldFrame(dt) {
    const g = this.world; if (!g) return; const s = this.g?.s, U = this.worldMat.uniforms, dn = s?.dawn || 0, h = Math.max(0, s?.t || 0) / 60, dark = s?.power === 'off' || s?.power === 'emergency'; g.visible = !this.fp && this.map === 'room'; if (!g.visible) return;
    U.uSleep.value += (Math.min(0.94, 0.42 + h * 0.10) * (1 - dn * 0.35) - U.uSleep.value) * 0.05; U.uNear.value = this.zoom * (this.inYard ? 0.42 : 0.52); const W = this.art.world, dw = dn > 0; U.uLB.value = U.uLC.value = dw ? W.ld : W.lb; U.uLS.value.y = dw ? W.ls[2] * (s?.flags.early ? 3.1 : 2.0) : W.ls[1] * 1.6;
    const k = dark ? (this.opts.flash ? 0.35 : Math.sin(this.t * 13) + Math.sin(this.t * 7.3) > 1.8 ? 0.7 : 0.22) : 1; shared.uYard.value += ((dn ? 0.7 - dn * 0.6 : k) - shared.uYard.value) * 0.05; for (const v of U.uRooms.value) { v.x += ((dn ? 0.75 - dn * 0.7 : k) - v.x) * (dark ? 0.2 : 0.03); v.y += ((dn ? 0.45 + dn * 0.8 : 1) - v.y) * 0.03; }
    // trains: often in the evening, hardly ever in the small hours, back again with the light
    const late = !this.titleOff && s ? (s.t > 118 && !dn ? 1 : 0) : 0, stop = dark || s?.flags?.flood === 'stop' && s.chapter === 2 && s.night === 2;
    for (const p of this.passing) {
      if (!p.on) { p.wait -= dt; if (p.wait > 0 || stop) continue; p.on = true; p.x = -p.dir * 118; p.v = 15 + Math.random() * 6; p.lit = late ? Math.random() < 0.35 : true; p.t.visible = true; p.t.traverse(o => { if (o.userData.win) o.visible = p.lit; else if (o.material && !o.userData.fix) o.material.color.set(late && !p.lit ? '#3d4a44' : '#7d3040'); }); this.onPass?.(p); }
      p.x += p.dir * p.v * dt; p.t.position.x = p.x; if (Math.abs(p.x) > 120 && p.x * p.dir > 0) { p.on = false; p.t.visible = false; p.wait = (late ? 95 : 24) + Math.random() * (late ? 130 : 42); }
    }
    const want = !!s && s.relief?.on && (s.night || 1) === 1 && s.chapter >= 4 && !this.passing[0].on; if (!want) this.dead.visible = false; else { const away = Math.cos(this.yaw) < -0.2; if (away && !this._away) { this._away = 1; this.dead.visible = !this.dead.visible; this.dead.position.x = [-9, 2, 9, -22][Math.floor(Math.random() * 4)]; } else if (!away) this._away = 0; }
  },
};
