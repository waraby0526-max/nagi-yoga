// 凪ヨガ — ポーズ定義とルーティーン（Mixamo骨格向け）
// ポーズ値の語彙は従来の poseTgt 系（torso/head/lSh/rSh/lEl/rEl/lHip/rHip/lKnee/rKnee）を踏襲し、
// ページ側エンジンが Mixamo 骨名へ割り当てる（torso は Spine/Spine1/Spine2 へ分配）。
// hipsY は「立位時の腰の高さに対する目標の腰の高さ（m）」。未指定は立位のまま。
// rootPitch はモデル全体の前傾（四つ這い・チャイルド用）。数値は検証レンダーで調整する前提の初版。
'use strict';

// 左右ミラー: l/r を入れ替え、y・z 回転の符号を反転する
function mirrorPose(p) {
  const swap = { lSh: 'rSh', rSh: 'lSh', lEl: 'rEl', rEl: 'lEl', lHip: 'rHip', rHip: 'lHip', lKnee: 'rKnee', rKnee: 'lKnee' };
  const out = {};
  for (const k of Object.keys(p)) {
    const nk = swap[k] || k;
    const v = p[k];
    if (Array.isArray(v)) out[nk] = [v[0], -v[1], -v[2]];
    else out[nk] = v;
  }
  return out;
}

const POSES = {
  // ---- 立ちポーズ ----
  mountain: { // 山のポーズ（合掌）
    torso: [0, 0, 0], head: [0, 0, 0],
    lSh: [-0.55, 0.3, 0.05], rSh: [-0.55, -0.3, -0.05], lEl: [-1.75, 0, -0.55], rEl: [-1.75, 0, 0.55],
    lHip: [0, 0, 0], rHip: [0, 0, 0], lKnee: [0, 0, 0], rKnee: [0, 0, 0]
  },
  urdhva: { // 上向き礼拝
    torso: [-0.05, 0, 0], head: [-0.12, 0, 0],
    lSh: [-2.45, 0, 0.18], rSh: [-2.45, 0, -0.18], lEl: [-0.12, 0, 0], rEl: [-0.12, 0, 0],
    lHip: [0, 0, 0], rHip: [0, 0, 0], lKnee: [0, 0, 0], rKnee: [0, 0, 0]
  },
  sidebend_l: { // 体側伸ばし（彼女の左へ倒す: 上体は+X側へ、右腕が頭上へ）
    torso: [0, 0, -0.34], head: [0, 0, -0.38],
    lSh: [-0.15, 0, 0.1], rSh: [-0.25, 0, -2.85], lEl: [-0.2, 0, 0], rEl: [0, 0, 0],
    lHip: [0, 0, 0], rHip: [0, 0, 0], lKnee: [0, 0, 0], rKnee: [0, 0, 0]
  },
  forward_fold: { // 立位前屈
    torso: [0.88, 0, 0], head: [0.35, 0, 0],
    lSh: [-0.55, 0, 0.1], rSh: [-0.55, 0, -0.1], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [-0.12, 0, 0], rHip: [-0.12, 0, 0], lKnee: [0.1, 0, 0], rKnee: [0.1, 0, 0]
  },
  chair: { // 椅子のポーズ
    torso: [0.25, 0, 0], head: [-0.1, 0, 0], hipsDrop: 0.34,
    lSh: [-2.45, 0, 0.18], rSh: [-2.45, 0, -0.18], lEl: [-0.12, 0, 0], rEl: [-0.12, 0, 0],
    lHip: [-1.25, 0, 0], rHip: [-1.25, 0, 0], lKnee: [1.35, 0, 0], rKnee: [1.35, 0, 0]
  },
  warrior2_l: { // 戦士II（左脚前）
    torso: [0, 0, 0], head: [0, 0.55, 0], hipsDrop: 0.15,
    lSh: [0, 0, 1.02], rSh: [0, 0, -1.02], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [-0.15, 0, 0.5], rHip: [0.35, 0, -0.45], lKnee: [0.7, 0, 0], rKnee: [0.05, 0, 0]
  },
  triangle_l: { // 三角のポーズ（左）
    torso: [0, 0, 0.4], head: [0, -0.4, 0.32], hipsDrop: 0.08,
    lSh: [0.15, 0, 0.25], rSh: [-0.15, 0, -2.85], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [-0.1, 0, 0.5], rHip: [0.2, 0, -0.45], lKnee: [0.12, 0, 0], rKnee: [0.05, 0, 0]
  },
  tree: { // 木のポーズ（左脚を軸、右脚を内腿へ）
    torso: [0, 0, 0], head: [0, 0, 0],
    lSh: [-0.55, 0.3, 0.35], rSh: [-0.55, -0.3, -0.35], lEl: [-1.75, 0, 0], rEl: [-1.75, 0, 0],
    lHip: [0, 0, 0], rHip: [0.3, 0.9, -0.75], lKnee: [0, 0, 0], rKnee: [1.35, 0, 0]
  },
  twist_stand_l: { // 立位ねじり（左）
    torso: [0, 0.5, 0], head: [0, 0.25, 0],
    lSh: [-0.55, 0.3, 0.35], rSh: [-0.55, -0.3, -0.35], lEl: [-1.75, 0, 0], rEl: [-1.75, 0, 0],
    lHip: [0, 0, 0], rHip: [0, 0, 0], lKnee: [0, 0, 0], rKnee: [0, 0, 0]
  },
  // ---- 床ポーズ ----
  sukasana: { // 安楽座（あぐら）
    torso: [0.04, 0, 0], head: [0, 0, 0], hipsY: 0.16,
    lSh: [-0.25, 0, 0.2], rSh: [-0.25, 0, -0.2], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0],
    lHip: [-1.5, 0, -0.7], rHip: [-1.5, 0, 0.7], lKnee: [1.5, 0, 0], rKnee: [1.5, 0, 0]
  },
  seat_twist_l: { // 座位ねじり（左）
    torso: [0.04, 0.55, 0], head: [0, 0.3, 0], hipsY: 0.16,
    lSh: [-0.35, 0, 0.3], rSh: [-0.5, 0, -0.15], lEl: [-0.5, 0, 0], rEl: [-0.9, 0, 0],
    lHip: [-1.5, 0, -0.7], rHip: [-1.5, 0, 0.7], lKnee: [1.5, 0, 0], rKnee: [1.5, 0, 0]
  },
  seat_sidebend_l: { // 座位体側（左へ倒す、右腕が頭上へ）
    torso: [0, 0, -0.3], head: [0, 0, -0.32], hipsY: 0.16,
    lSh: [-0.2, 0, 0.2], rSh: [-0.25, 0, -2.8], lEl: [-0.15, 0, 0], rEl: [0, 0, 0],
    lHip: [-1.5, 0, -0.7], rHip: [-1.5, 0, 0.7], lKnee: [1.5, 0, 0], rKnee: [1.5, 0, 0]
  },
  butterfly: { // 蝶のポーズ
    torso: [0.15, 0, 0], head: [0.08, 0, 0], hipsY: 0.14,
    lSh: [-0.5, 0, 0.15], rSh: [-0.5, 0, -0.15], lEl: [-0.35, 0, 0], rEl: [-0.35, 0, 0],
    lHip: [-1.35, 0, -0.55], rHip: [-1.35, 0, 0.55], lKnee: [1.35, 0, 0], rKnee: [1.35, 0, 0]
  },
  seat_forward: { // 座位前屈（両脚伸ばし）
    torso: [0.8, 0, 0], head: [0.3, 0, 0], hipsY: 0.13,
    lSh: [-0.9, 0, 0.1], rSh: [-0.9, 0, -0.1], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [-1.35, 0, 0], rHip: [-1.35, 0, 0], lKnee: [0.05, 0, 0], rKnee: [0.05, 0, 0]
  },
  cat: { // 四つ這い近似（骨盤回転が無いエンジン制約のため、膝立ち+脊柱前屈で構成）
    torso: [1.75, 0, 0], head: [0.55, 0, 0], hipsY: 0.48,
    lSh: [-1.15, 0, 0.06], rSh: [-1.15, 0, -0.06], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [-0.08, 0, 0], rHip: [-0.08, 0, 0], lKnee: [1.58, 0, 0], rKnee: [1.58, 0, 0]
  },
  child: { // チャイルドポーズ（膝立ちで踵に座り、前屈して腕を前方へ）
    torso: [1.4, 0, 0], head: [0.45, 0, 0], hipsY: 0.36,
    lSh: [-1.88, 0, 0.06], rSh: [-1.88, 0, -0.06], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [-0.85, 0, -0.05], rHip: [-0.85, 0, 0.05], lKnee: [2.35, 0, 0], rKnee: [2.35, 0, 0]
  },
  neck_stretch_l: { // 首ストレッチ（左）
    torso: [0.04, 0, 0], head: [0, 0, 0.35], hipsY: 0.16,
    lSh: [-0.25, 0, 0.2], rSh: [-0.25, 0, -0.2], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0],
    lHip: [-1.5, 0, -0.7], rHip: [-1.5, 0, 0.7], lKnee: [1.5, 0, 0], rKnee: [1.5, 0, 0]
  },
  chest_open: { // 肩・胸開き（腕を後ろで組む近似）
    torso: [-0.12, 0, 0], head: [-0.15, 0, 0], hipsY: 0.16,
    lSh: [0.4, 0, -0.35], rSh: [0.4, 0, 0.35], lEl: [-0.45, 0, 0], rEl: [-0.45, 0, 0],
    lHip: [-1.5, 0, -0.7], rHip: [-1.5, 0, 0.7], lKnee: [1.5, 0, 0], rKnee: [1.5, 0, 0]
  },
  rest_eyes: { // 締めの安楽座（目を閉じる雰囲気、頭を少し下げる）
    torso: [0.08, 0, 0], head: [0.22, 0, 0], hipsY: 0.16,
    lSh: [-0.25, 0, 0.2], rSh: [-0.25, 0, -0.2], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0],
    lHip: [-1.5, 0, -0.7], rHip: [-1.5, 0, 0.7], lKnee: [1.5, 0, 0], rKnee: [1.5, 0, 0]
  }
};
POSES.sidebend_r = mirrorPose(POSES.sidebend_l);
POSES.warrior2_r = mirrorPose(POSES.warrior2_l);
POSES.triangle_r = mirrorPose(POSES.triangle_l);
POSES.tree_r = mirrorPose(POSES.tree);
POSES.twist_stand_r = mirrorPose(POSES.twist_stand_l);
POSES.seat_twist_r = mirrorPose(POSES.seat_twist_l);
POSES.seat_sidebend_r = mirrorPose(POSES.seat_sidebend_l);
POSES.neck_stretch_r = mirrorPose(POSES.neck_stretch_l);

// ルーティーン: steps は { pose, hold(秒), motion? } 。motion は動的ステップの種別。
const ROUTINES = {
  morning_a: {
    label: '朝A 目覚めのフロー', light: 'morning',
    steps: [
      { pose: 'mountain', hold: 12 }, { pose: 'urdhva', hold: 10 },
      { pose: 'sidebend_l', hold: 10 }, { pose: 'sidebend_r', hold: 10 },
      { pose: 'forward_fold', hold: 12 }, { pose: 'chair', hold: 10 },
      { pose: 'warrior2_l', hold: 10 }, { pose: 'warrior2_r', hold: 10 },
      { pose: 'triangle_l', hold: 10 }, { pose: 'triangle_r', hold: 10 },
      { pose: 'tree', hold: 12 }, { pose: 'tree_r', hold: 12 },
      { pose: 'mountain', hold: 10 }
    ]
  },
  morning_b: {
    label: '朝B すっきりストレッチ', light: 'morning',
    steps: [
      { pose: 'mountain', hold: 8 },
      { pose: 'mountain', hold: 12, motion: 'neck_roll' },
      { pose: 'mountain', hold: 12, motion: 'shoulder_roll' },
      { pose: 'twist_stand_l', hold: 10 }, { pose: 'twist_stand_r', hold: 10 },
      { pose: 'forward_fold', hold: 12 },
      { pose: 'sidebend_l', hold: 10 }, { pose: 'sidebend_r', hold: 10 },
      { pose: 'tree_r', hold: 12 }, { pose: 'tree', hold: 12 },
      { pose: 'mountain', hold: 14, motion: 'breath_arms' },
      { pose: 'mountain', hold: 8 }
    ]
  },
  night_a: {
    label: '夜A ほぐしフロー', light: 'night',
    steps: [
      { pose: 'sukasana', hold: 15 },
      { pose: 'seat_twist_l', hold: 15 }, { pose: 'seat_twist_r', hold: 15 },
      { pose: 'butterfly', hold: 18 }, { pose: 'seat_forward', hold: 18 },
      { pose: 'cat', hold: 24, motion: 'cat_cow' },
      { pose: 'child', hold: 20 },
      { pose: 'sukasana', hold: 15 }
    ]
  },
  night_b: {
    label: '夜B 眠る前の深呼吸', light: 'night',
    steps: [
      { pose: 'sukasana', hold: 20 },
      { pose: 'neck_stretch_l', hold: 15 }, { pose: 'neck_stretch_r', hold: 15 },
      { pose: 'chest_open', hold: 15 },
      { pose: 'seat_sidebend_l', hold: 15 }, { pose: 'seat_sidebend_r', hold: 15 },
      { pose: 'seat_twist_l', hold: 15 }, { pose: 'seat_twist_r', hold: 15 },
      { pose: 'seat_forward', hold: 18 },
      { pose: 'child', hold: 20 },
      { pose: 'rest_eyes', hold: 24 }
    ]
  }
};
