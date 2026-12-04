// Mini: 1/100 olcekli beyaz maket insan figuru (ozgun, basit geometri).
// Masada yurur, secilen maketin onune gider, konusurken minik ziplar.
import * as THREE from 'three';

const WHITE = new THREE.MeshStandardMaterial({ color: 0xf7f6f1, roughness: 0.7 });
const HAT = new THREE.MeshStandardMaterial({ color: 0xc34f2a, roughness: 0.55 });
const EYE = new THREE.MeshStandardMaterial({ color: 0x1d2420, roughness: 0.4 });
const SCARF = new THREE.MeshStandardMaterial({ color: 0x113f31, roughness: 0.8 });

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}

export class Mini {
  constructor() {
    const root = new THREE.Group();
    const body = new THREE.Group(); // ziplama/egilme
    root.add(body);

    // bacaklar (kalcadan donen)
    const legGeo = new THREE.CylinderGeometry(0.045, 0.04, 0.34, 10); legGeo.translate(0, -0.17, 0);
    this.legL = new THREE.Group(); this.legL.position.set(-0.06, 0.36, 0); this.legL.add(mesh(legGeo, WHITE));
    this.legR = new THREE.Group(); this.legR.position.set(0.06, 0.36, 0); this.legR.add(mesh(legGeo, WHITE));
    const foot = new THREE.BoxGeometry(0.08, 0.035, 0.12); foot.translate(0, -0.34, 0.025);
    this.legL.add(mesh(foot, WHITE)); this.legR.add(mesh(foot, WHITE));
    // govde
    const torso = mesh(new THREE.CapsuleGeometry(0.115, 0.2, 6, 14), WHITE, 0, 0.55, 0);
    // atki (tek renk vurgu)
    const scarf = mesh(new THREE.TorusGeometry(0.085, 0.028, 8, 18), SCARF, 0, 0.7, 0); scarf.rotation.x = Math.PI / 2;
    // kollar
    const armGeo = new THREE.CylinderGeometry(0.032, 0.028, 0.28, 8); armGeo.translate(0, -0.14, 0);
    this.armL = new THREE.Group(); this.armL.position.set(-0.15, 0.66, 0); this.armL.add(mesh(armGeo, WHITE)); this.armL.rotation.z = -0.12;
    this.armR = new THREE.Group(); this.armR.position.set(0.15, 0.66, 0); this.armR.add(mesh(armGeo, WHITE)); this.armR.rotation.z = 0.12;
    // bas + baret
    this.head = new THREE.Group(); this.head.position.set(0, 0.84, 0);
    this.head.add(mesh(new THREE.SphereGeometry(0.115, 20, 16), WHITE));
    const dome = mesh(new THREE.SphereGeometry(0.122, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), HAT, 0, 0.03, 0);
    const brim = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.014, 22), HAT, 0, 0.03, 0.02);
    const ridge = mesh(new THREE.BoxGeometry(0.03, 0.03, 0.2), HAT, 0, 0.145, 0);
    this.eyes = new THREE.Group();
    const eg = new THREE.SphereGeometry(0.017, 10, 8);
    this.eyes.add(mesh(eg, EYE, -0.045, -0.01, 0.105), mesh(eg, EYE, 0.045, -0.01, 0.105));
    this.head.add(dome, brim, ridge, this.eyes);

    body.add(this.legL, this.legR, torso, scarf, this.armL, this.armR, this.head);
    root.scale.setScalar(1.15);
    this.root = root; this.body = body;

    this.path = []; this.speed = 2.6; this.walkT = 0; this.heading = 0; this.targetHeading = 0;
    this.talking = false; this.talkT = 0; this.blinkIn = 2.5; this.lookAt = null; this.onStep = null;
    this._resolve = null; this._stepPhase = 0;
  }

  place(x, z, heading = 0) {
    this.root.position.set(x, 0, z); this.path = []; this.heading = this.targetHeading = heading; this.root.rotation.y = heading;
    if (this._resolve) { this._resolve(); this._resolve = null; }
  }

  /** Nokta listesi boyunca yuru. Varinca cozulur. */
  walk(points, speed = 2.6) {
    if (this._resolve) { this._resolve(); this._resolve = null; }
    this.path = points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    this.speed = speed;
    return new Promise((r) => { this._resolve = r; });
  }

  /** Yolu aninda bitir. */
  finish() {
    if (!this.path.length) return;
    const last = this.path[this.path.length - 1];
    this.root.position.set(last.x, 0, last.z); this.path = [];
    if (this._resolve) { this._resolve(); this._resolve = null; }
  }

  /** Kalan yol uzunlugu. */
  remaining() {
    let d = 0; let p = this.root.position;
    for (const q of this.path) { d += Math.hypot(q.x - p.x, q.z - p.z); p = q; }
    return d;
  }

  face(x, z) { this.targetHeading = Math.atan2(x - this.root.position.x, z - this.root.position.z); }

  update(dt, still = false) {
    const pos = this.root.position;
    let moving = false;
    if (this.path.length) {
      const tgt = this.path[0];
      const dx = tgt.x - pos.x; const dz = tgt.z - pos.z; const d = Math.hypot(dx, dz);
      const step = this.speed * dt;
      if (d <= step) {
        pos.x = tgt.x; pos.z = tgt.z; this.path.shift();
        if (!this.path.length) {
          if (this.lookAt) this.face(this.lookAt.x, this.lookAt.z);
          if (this._resolve) { this._resolve(); this._resolve = null; }
        }
      } else {
        pos.x += (dx / d) * step; pos.z += (dz / d) * step;
        this.targetHeading = Math.atan2(dx, dz);
      }
      moving = true;
    }
    // yon (en kisa aci)
    let dh = this.targetHeading - this.heading;
    dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    this.heading += dh * Math.min(1, dt * 10);
    this.root.rotation.y = this.heading;

    // yurume salinimi
    if (moving && !still) {
      this.walkT += dt * this.speed * 3.4;
      const s = Math.sin(this.walkT);
      this.legL.rotation.x = s * 0.6; this.legR.rotation.x = -s * 0.6;
      this.armL.rotation.x = -s * 0.5; this.armR.rotation.x = s * 0.5;
      this.body.position.y = Math.abs(Math.cos(this.walkT)) * 0.04;
      const ph = Math.floor(this.walkT / Math.PI);
      if (ph !== this._stepPhase) { this._stepPhase = ph; this.onStep?.(); }
    } else {
      const k = Math.min(1, dt * 10);
      this.legL.rotation.x *= 1 - k; this.legR.rotation.x *= 1 - k;
      this.armL.rotation.x *= 1 - k; this.armR.rotation.x *= 1 - k;
      if (this.talking && !still) {
        this.talkT += dt * 9;
        this.body.position.y = Math.abs(Math.sin(this.talkT)) * 0.06;
        this.armR.rotation.x = -0.4 - Math.sin(this.talkT * 0.5) * 0.25;
      } else {
        this.body.position.y *= 1 - k;
      }
    }
    // nefes + goz kirpma
    if (!still) {
      const tt = performance.now() / 1000;
      this.head.rotation.z = Math.sin(tt * 1.3) * 0.04;
      this.blinkIn -= dt;
      const blink = this.blinkIn < 0.12 && this.blinkIn > 0;
      this.eyes.scale.y = blink ? 0.15 : 1;
      if (this.blinkIn <= 0) this.blinkIn = 2.2 + Math.random() * 3;
    }
    return moving;
  }
}
