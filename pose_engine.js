// 凪ヨガ — ポーズエンジン（Mixamo骨格をワールド軸デルタで駆動する）
// 検証で判明: Meshy SmartRig の腕骨はローカル軸が世界軸と大きくずれるため、
// ローカルEuler合成では腕がねじれる。そこで全骨を「静止時ワールド姿勢 × ワールド軸デルタ」で駆動する。
// ポーズ値の語彙は従来の poseTgt 系（torso/head/lSh/rSh/lEl/rEl/lHip/rHip/lKnee/rKnee、ワールド軸ラジアン）。
'use strict';

const CONTROL_MAP = {
  torso: [['Spine', 0.30], ['Spine1', 0.40], ['Spine2', 0.30]],
  head: [['Neck', 0.35], ['Head', 0.65]],
  lSh: [['LeftShoulder', 0.30], ['LeftArm', 1.0]],
  rSh: [['RightShoulder', 0.30], ['RightArm', 1.0]],
  lEl: [['LeftForeArm', 1.0]],
  rEl: [['RightForeArm', 1.0]],
  lHip: [['LeftUpLeg', 1.0]],
  rHip: [['RightUpLeg', 1.0]],
  lKnee: [['LeftLeg', 1.0]],
  rKnee: [['RightLeg', 1.0]],
  lFoot: [['LeftFoot', 1.0]],
  rFoot: [['RightFoot', 1.0]],
  lHand: [['LeftHand', 1.0]],
  rHand: [['RightHand', 1.0]],
  lScap: [['LeftScapula', 1.0]],
  rScap: [['RightScapula', 1.0]]
};

class PoseEngine {
  constructor(modelRoot, pivot) {
    this.root = modelRoot;
    this.pivot = pivot;
    this.bones = {};
    this.restLocal = {};
    this.restWorld = {};
    this.restPos = {};
    modelRoot.updateMatrixWorld(true);
    modelRoot.traverse(o => {
      if (o.isBone) {
        const short = o.name.replace(/^mixamorig:?/, '');
        this.bones[short] = o;
        this.restLocal[short] = o.quaternion.clone();
        this.restPos[short] = o.position.clone();
        this.restWorld[short] = o.getWorldQuaternion(new THREE.Quaternion());
      }
    });
    this.hips = this.bones['Hips'];
    const wp = new THREE.Vector3();
    this.hips.getWorldPosition(wp);
    this.restHipWorldY = wp.y;
    // 駆動骨を階層の浅い順に並べる（親のワールド姿勢を先に確定させるため）
    const depth = o => { let d = 0; while (o.parent) { d++; o = o.parent; } return d; };
    this.driven = [];
    const seen = new Set();
    for (const targets of Object.values(CONTROL_MAP)) {
      for (const [name] of targets) {
        if (this.bones[name] && !seen.has(name)) { seen.add(name); this.driven.push(name); }
      }
    }
    this.driven.sort((a, b) => depth(this.bones[a]) - depth(this.bones[b]));
    // 駆動骨の「親骨」対応表（デルタ累積用）。親が駆動対象でない場合は null（=単位デルタ）
    this._parentBoneName = {};
    for (const name of this.driven) {
      let p = this.bones[name].parent;
      let found = null;
      while (p) {
        if (p.isBone) {
          const ps = p.name.replace(/^mixamorig:?/, '');
          if (this.driven.includes(ps)) found = ps;
          break;
        }
        p = p.parent;
      }
      this._parentBoneName[name] = found;
    }
    this.cur = {}; this.tgt = {};
    for (const c of Object.keys(CONTROL_MAP)) { this.cur[c] = [0, 0, 0]; this.tgt[c] = [0, 0, 0]; }
    this.curHipsY = this.restHipWorldY; this.tgtHipsY = this.restHipWorldY;
    this.curPitch = 0; this.tgtPitch = 0;
    this.curRootZ = 0; this.tgtRootZ = 0;
    this.motion = null;
    this.breathAmp = 1;
    // 足裏の床めり込み防止用: 足・足指が主ウェイトの頂点リストを用意する
    this.mesh = null; this.footVerts = []; this._lift = 0; this._liftFrames = 0;
    this.basePivotY = pivot ? pivot.position.y : 0;
    modelRoot.traverse(o => { if (o.isSkinnedMesh && !this.mesh) this.mesh = o; });
    if (this.mesh && this.mesh.skeleton) {
      const si = this.mesh.geometry.attributes.skinIndex, sw = this.mesh.geometry.attributes.skinWeight;
      const names = this.mesh.skeleton.bones.map(b => b.name.replace(/^mixamorig:?/, ''));
      // 足＋脛（踵は脛ウェイトのことがある／遷移中に脛が床を割るのも防ぐ）。大腿は座位で接地するのが正常なので含めない
      const FOOT = new Set(['LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase', 'LeftLeg', 'RightLeg']);
      for (let i = 0; i < si.count; i++) {
        let best = -1, bw = 0;
        for (let k = 0; k < 4; k++) { const w = sw.array[i * 4 + k]; if (w > bw) { bw = w; best = si.array[i * 4 + k]; } }
        if (best >= 0 && FOOT.has(names[best])) this.footVerts.push(i);
      }
    }
  }

  setPose(pose, motion) {
    for (const c of Object.keys(CONTROL_MAP)) {
      const v = pose[c] || [0, 0, 0];
      this.tgt[c] = [v[0], v[1], v[2]];
    }
    if (typeof pose.hipsY === 'number') this.tgtHipsY = pose.hipsY;
    else if (typeof pose.hipsDrop === 'number') this.tgtHipsY = this.restHipWorldY - pose.hipsDrop;
    else this.tgtHipsY = this.restHipWorldY;
    this.tgtPitch = pose.rootPitch || 0;
    this.tgtRootZ = pose.rootZ || 0;
    this.motion = motion || null;
    this.breathAmp = (pose === POSES.rest_eyes) ? 1.6 : 1.0;
    this._liftFrames = 4; // snap直後は骨格が1フレーム遅れで歪むため数フレーム測り直す
  }

  snap() { // 検証用: 補間を飛ばして目標ポーズへ即時移動
    for (const c of Object.keys(CONTROL_MAP)) this.cur[c] = [...this.tgt[c]];
    this.curHipsY = this.tgtHipsY; this.curPitch = this.tgtPitch; this.curRootZ = this.tgtRootZ;
    this._liftFrames = 4;
  }

  // モデル切替時にポーズの途中状態ごと引き継ぐための入出力
  exportState() {
    const cur = {}, tgt = {};
    for (const c of Object.keys(CONTROL_MAP)) { cur[c] = [...this.cur[c]]; tgt[c] = [...this.tgt[c]]; }
    return { cur, tgt, curHipsY: this.curHipsY, tgtHipsY: this.tgtHipsY,
             curPitch: this.curPitch, tgtPitch: this.tgtPitch,
             curRootZ: this.curRootZ, tgtRootZ: this.tgtRootZ,
             motion: this.motion, restHipWorldY: this.restHipWorldY };
  }

  importState(s) {
    const dy = this.restHipWorldY - s.restHipWorldY; // モデル間の腰の高さの差を吸収
    for (const c of Object.keys(CONTROL_MAP)) { this.cur[c] = [...s.cur[c]]; this.tgt[c] = [...s.tgt[c]]; }
    this.curHipsY = s.curHipsY + dy; this.tgtHipsY = s.tgtHipsY + dy;
    this.curPitch = s.curPitch; this.tgtPitch = s.tgtPitch;
    this.curRootZ = s.curRootZ; this.tgtRootZ = s.tgtRootZ;
    this.motion = s.motion;
  }

  motionOffset(t) {
    const off = {};
    const add = (c, x, y, z) => { off[c] = [x, y, z]; };
    if (this.motion === 'neck_roll') {
      const a = t * (Math.PI * 2 / 6);
      add('head', Math.sin(a) * 0.28, 0, Math.cos(a) * 0.28);
    } else if (this.motion === 'shoulder_roll') {
      const a = t * (Math.PI * 2 / 5);
      add('lSh', Math.sin(a) * 0.22, 0, Math.cos(a) * 0.18);
      add('rSh', Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.18);
    } else if (this.motion === 'cat_cow') {
      const s = Math.sin(t * (Math.PI * 2 / 5.5));
      add('torso', s * 0.17, 0, 0);
      add('head', -s * 0.10, 0, 0);
    } else if (this.motion === 'breath_arms') {
      const s = (Math.sin(t * (Math.PI * 2 / 6) - Math.PI / 2) + 1) / 2;
      add('lSh', -1.55 * s, 0, 0.10 * s);
      add('rSh', -1.55 * s, 0, -0.10 * s);
      add('lEl', 1.55 * s, 0, 0);
      add('rEl', 1.55 * s, 0, 0);
    }
    return off;
  }

  update(dt, t) {
    const k = 1 - Math.exp(-dt / 0.55);
    const TAU = Math.PI * 2;
    for (const c of Object.keys(CONTROL_MAP)) {
      for (let i = 0; i < 3; i++) {
        // 差分を [-π, π] に丸めて最短経路で寄せる（左右対称ポーズ間の切替で腕が大回りするのを防ぐ）
        let d = this.tgt[c][i] - this.cur[c][i];
        d -= Math.round(d / TAU) * TAU;
        this.cur[c][i] += d * k;
      }
    }
    this.curHipsY += (this.tgtHipsY - this.curHipsY) * k;
    this.curPitch += (this.tgtPitch - this.curPitch) * k;
    this.curRootZ += (this.tgtRootZ - this.curRootZ) * k;

    const off = this.motionOffset(t);
    const breath = Math.sin(t * (Math.PI * 2 / 4.2)) * 0.018 * this.breathAmp;

    // 骨ごとのワールドデルタ（Euler）を合成
    const deltaOf = {};
    for (const c of Object.keys(CONTROL_MAP)) {
      let [x, y, z] = this.cur[c];
      if (off[c]) { x += off[c][0]; y += off[c][1]; z += off[c][2]; }
      if (c === 'torso') x += breath * 0.6;
      for (const [boneName, w] of CONTROL_MAP[c]) {
        if (!deltaOf[boneName]) deltaOf[boneName] = [0, 0, 0];
        deltaOf[boneName][0] += x * w; deltaOf[boneName][1] += y * w; deltaOf[boneName][2] += z * w;
      }
    }
    // 肩甲骨の上方回旋: 腕を上げるほど肩甲骨ボーン（ある衣装のみ）が前後軸まわりに回り、
    // 肩が肩甲骨から動く見た目にする。比率は腕の上げ角に対する実測の効き具合で決めた
    const SCAP_RATIO = 0.22;
    if (deltaOf['LeftScapula'] && deltaOf['LeftArm']) deltaOf['LeftScapula'][2] += -deltaOf['LeftArm'][0] * SCAP_RATIO;
    if (deltaOf['RightScapula'] && deltaOf['RightArm']) deltaOf['RightScapula'][2] += deltaOf['RightArm'][0] * SCAP_RATIO;
    // ワールドデルタをルート側から累積する（親の回転を子が継承するのが正しいチェーン挙動）
    // A(bone) = 自分のデルタ × A(親) / 目標ワールド = A(bone) × 静止ワールド
    const e = new THREE.Euler();
    const qDelta = new THREE.Quaternion();
    const qTarget = new THREE.Quaternion();
    const qParent = new THREE.Quaternion();
    if (!this._acc) this._acc = {};
    for (const name of this.driven) {
      const bone = this.bones[name];
      const parentName = this._parentBoneName[name];
      const accParent = parentName && this._acc[parentName] ? this._acc[parentName] : null;
      const d = deltaOf[name];
      const acc = new THREE.Quaternion();
      if (d) {
        e.set(d[0], d[1], d[2], 'XYZ');
        qDelta.setFromEuler(e);
        acc.copy(qDelta);
        if (accParent) acc.multiply(accParent);
      } else if (accParent) {
        acc.copy(accParent);
      }
      this._acc[name] = acc;
      qTarget.copy(acc).multiply(this.restWorld[name]);
      bone.parent.getWorldQuaternion(qParent);
      bone.quaternion.copy(qParent.invert().multiply(qTarget));
    }
    if (this.hips) {
      const s = this.root.scale.y || 1;
      this.hips.position.y = this.restPos['Hips'].y + (this.curHipsY - this.restHipWorldY) / s;
    }
    if (this.pivot) {
      this.pivot.rotation.x = this.curPitch;
      this.pivot.position.z = this.curRootZ;
      // 足裏が床 (y=0) より下に出る分だけ全体を持ち上げる（しゃがみ遷移などのめり込み防止、上限10cm）
      let moving = Math.abs(this.tgtHipsY - this.curHipsY) > 0.0005;
      if (!moving) for (const c of Object.keys(CONTROL_MAP)) {
        for (let i = 0; i < 3; i++) if (Math.abs(this.tgt[c][i] - this.cur[c][i]) > 0.001) { moving = true; break; }
        if (moving) break;
      }
      if ((moving || this._liftFrames > 0) && this.mesh && this.footVerts.length) {
        if (this._liftFrames > 0) this._liftFrames--;
        this.pivot.position.y = this.basePivotY; // 前回のリフト分を含めて測らないよう、いったん素の高さで測る
        let top = this.pivot; while (top.parent) top = top.parent; // pivot の matrixWorld まで確実に更新する（root からでは pivot が古いまま残る）
        top.updateMatrixWorld(true);
        this.mesh.skeleton.update();
        const v = new THREE.Vector3();
        let minY = Infinity;
        for (const i of this.footVerts) { this.mesh.boneTransform(i, v); v.applyMatrix4(this.mesh.matrixWorld); if (v.y < minY) minY = v.y; }
        this._lift = minY < 0.004 ? Math.min(0.10, 0.004 - minY) : 0;
      }
      this.pivot.position.y = this.basePivotY + this._lift;
    }
  }
}
