// The Line, as a small picture in the corner of the room. The story uses this to show you something out there without taking you away from everybody.
// The whole-screen Line is still there on Tab, and for the last few big moments of a night.
import * as THREE from '../../vendor/three.min.js';
import { shared } from './look.js';
const YAW = Math.PI * 0.2;
export const InsetScene = {
  // st: which station to look at. 3.6 is a bit past the fourth one.
  openInset(st, z = 13.5) {
    if (!this.inRT) { this.inRT = new THREE.WebGLRenderTarget(560, 315, { type: THREE.HalfFloatType, samples: this.opts.quality === 'low' ? 0 : 4 }); this.inCam = new THREE.PerspectiveCamera(this.fov0, 16 / 9, 0.3, 160); }
    this.inset = { st, z, x: this.inset ? this.inset.x : st + 0.5, n: 0 };
  },
  // The room shuffles over a bit, so that the picture isn't on top of your desk.
  insetShift(dt) { const k = this.inK = (this.inK || 0) + ((this.inset && this.map === 'room' && !this.fp ? 1 : 0) - (this.inK || 0)) * (1 - Math.pow(0.01, dt)); if (k > 0.003) this.cam.setViewOffset(this.w, this.h, this.w * 0.15 * k, this.h * 0.09 * k, this.w, this.h); else if (this.cam.view?.enabled) this.cam.clearViewOffset(); },
  insetFrame(dt) {
    const I = this.inset; if (!I || this.map !== 'room') return; I.x += (I.st - I.x) * (1 - Math.pow(0.05, dt)); if (I.n++ % (this.opts.quality === 'low' ? 5 : 2)) return;
    const U = shared, c = this.inCam, tl = 0.6, t = new THREE.Vector3(this.stationX(I.x), 0, 1.2), y = YAW + Math.sin(this.t * 0.2) * 0.02; c.position.set(Math.sin(y) * Math.cos(tl), Math.sin(tl), Math.cos(y) * Math.cos(tl)).multiplyScalar(I.z).add(t); c.lookAt(t); c.updateMatrixWorld();
    const eye = U.uEye.value.clone(), cut = [...U.uCut.value], rain = this.rain.visible, mir = U.uMirK?.value; U.uEye.value.copy(c.position); U.uCut.value.fill(9); if (U.uMirK) U.uMirK.value = 0; this.rain.visible = false; this.room.visible = false; this.line.visible = true;
    this.r.setRenderTarget(this.inRT); this.r.clear(); this.r.render(this.scene, c); this.r.setRenderTarget(null);
    this.room.visible = true; this.line.visible = false; this.rain.visible = rain; U.uEye.value.copy(eye); cut.forEach((v, i) => { U.uCut.value[i] = v; }); if (U.uMirK) U.uMirK.value = mir;
  },
};
export const InsetUI = {
  async showLine(st) { clearTimeout(this._inT); const was = !!this.sc.inset; this.sc.openInset(st); this.pipBox(); if (!was) { this.snd.burst(2100, 0.03, 0.04); this.snd.burst(900, 0.12, 0.02, 0.03, 'lowpass'); } await new Promise(r => setTimeout(r, 260)); },
  hideLine(ms = 900) { clearTimeout(this._inT); if (!this.sc.inset) return; const off = () => { this.sc.inset = null; this.pipBox(); }; if (ms) this._inT = setTimeout(off, ms); else off(); },
  insetName() { const s = this.sc.inset.st, r = Math.round(s); return Math.abs(s - r) < 0.3 ? this.sc.stationName(Math.max(0, Math.min(5, r))) : 'The Line'; },
};
