// 凪ヨガ — ポーズ定義とルーティーン（Mixamo骨格向け）
// ポーズ値の語彙は従来の poseTgt 系（torso/head/lSh/rSh/lEl/rEl/lHip/rHip/lKnee/rKnee）を踏襲し、
// ページ側エンジンが Mixamo 骨名へ割り当てる（torso は Spine/Spine1/Spine2 へ分配）。
// hipsY は「立位時の腰の高さに対する目標の腰の高さ（m）」。未指定は立位のまま。
// rootPitch はモデル全体の前傾（四つ這い・チャイルド用）。数値は検証レンダーで調整する前提の初版。
'use strict';

// 左右ミラー: l/r を入れ替え、y・z 回転の符号を反転する
function mirrorPose(p) {
  const swap = { lSh: 'rSh', rSh: 'lSh', lEl: 'rEl', rEl: 'lEl', lHip: 'rHip', rHip: 'lHip', lKnee: 'rKnee', rKnee: 'lKnee', lFoot: 'rFoot', rFoot: 'lFoot', lHand: 'rHand', rHand: 'lHand', lScap: 'rScap', rScap: 'lScap' };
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
  mountain: { // 山のポーズ（合掌）※指が上を向き掌が向き合う実測値
    torso: [0, 0, 0], head: [0, 0, 0],
    lSh: [-0.289, 0.451, -1.214], rSh: [-0.289, -0.451, 1.214], lEl: [-2.166, -0.69, 0.255], rEl: [-2.166, 0.69, -0.255],
    lHip: [0, 0, -0.23], rHip: [0, 0, 0.23], lKnee: [0, 0, 0], rKnee: [0, 0, 0]
  },
  urdhva: { // 上向き礼拝 ※第10次: 鎖骨配分1.5倍＋肩甲骨のZ連動で腕の付け根を肩側から持ち上げる
    clav: 1.5,
    torso: [-0.05, 0, 0], head: [-0.12, 0, 0],
    lSh: [-1.74, -0.42, -1.03], rSh: [-1.74, 0.42, 1.03], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [0, 0, -0.23], rHip: [0, 0, 0.23], lKnee: [0, 0, 0], rKnee: [0, 0, 0]
  },
  sidebend_l: { // 体側伸ばし（彼女の左へ倒す: 上体は+X側へ、右腕が頭上へ）※第10次: clav 1.5
    clav: 1.5,
    torso: [0, 0, -0.44], head: [0, 0, -0.48],
    lSh: [-0.146, 0.16, -0.769], rSh: [-0.17, 0, -1.19], lEl: [-0.066, 0.1, 0.025], rEl: [0, 0, 0],
    lHip: [0, 0, -0.23], rHip: [0, 0, 0.23], lKnee: [0, 0, 0], rKnee: [0, 0, 0]
  },
  forward_fold: { // 立位前屈 ※第10次: 疑似ヒンジ（骨盤前傾1.0）＋脊柱1.3に分担し、折れ点を股関節へ
    hinge: [1.0, 0, 0],
    torso: [1.3, 0, 0], head: [0.5, 0, 0],
    lSh: [-1.2, 0.3, -1.36], rSh: [-1.2, -0.3, 1.36], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [-0.12, 0, -0.23], rHip: [-0.12, 0, 0.23], lKnee: [0.1, 0, 0], rKnee: [0.1, 0, 0]
  },
  chair: { // 椅子のポーズ ※hipsDrop 0.24 で足裏が接地する実測値
    torso: [0.25, 0, 0], head: [-0.1, 0, 0], hipsDrop: 0.24,
    lSh: [-1.9, -0.5, -1.01], rSh: [-1.9, 0.5, 1.01], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [-1.25, 0, -0.23], rHip: [-1.25, 0, 0.23], lKnee: [1.35, 0, 0], rKnee: [1.35, 0, 0]
  },
  warrior2_l: { // 戦士II（左脚前）※両足接地・前膝約120°の実測値
    torso: [0, 0, 0], head: [0, 0.55, 0], hipsDrop: 0.18,
    lSh: [0, 0.18, -0.26], rSh: [0, -0.18, 0.26], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [-0.65, 0, 0.32], rHip: [0.35, 0, -0.37], lKnee: [1.2, 0, 0], rKnee: [0.05, 0, 0]
  },
  triangle_l: { // 三角のポーズ（左）※骨盤ロールが無い制約で、手は腿の横が到達限界 ※第10次: clav 1.5
    clav: 1.5,
    torso: [0, 0, 0.7], head: [0, -0.4, 0.32], hipsDrop: 0.12,
    lSh: [-0.1, 0.3, -1.84], rSh: [0, -0.4, -1.35], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [-0.1, 0, 0.19], rHip: [0.2, 0, -0.15], lKnee: [0.12, 0, 0], rKnee: [0.05, 0, 0]
  },
  tree: { // 木のポーズ（左脚を軸、右脚を内腿へ）※右足が左腿に付く実測値
    torso: [0, 0, 0], head: [0, 0, 0],
    lSh: [-0.289, 0.451, -1.214], rSh: [-0.289, -0.451, 1.214], lEl: [-2.166, -0.69, 0.255], rEl: [-2.166, 0.69, -0.255],
    lHip: [0, 0, -0.23], rHip: [0.1, 2, -1.02], lKnee: [0, 0, 0], rKnee: [2.05, 0, 0]
  },
  twist_stand_l: { // 立位ねじり（左）
    torso: [0, 0.5, 0], head: [0, 0.25, 0],
    lSh: [-0.289, 0.451, -1.214], rSh: [-0.289, -0.451, 1.214], lEl: [-2.166, -0.69, 0.255], rEl: [-2.166, 0.69, -0.255],
    lHip: [0, 0, -0.23], rHip: [0, 0, 0.23], lKnee: [0, 0, 0], rKnee: [0, 0, 0]
  },
  // ---- 床ポーズ ----
  sukasana: { // 正座（あぐらはこのリグの膝屈曲軸では脛が床下に潜るため正座ベースに変更）※手が腿に乗る実測値
    torso: [0.06, 0, 0], head: [0, 0, 0], hipsY: 0.17,
    lSh: [-0.339, -0.22, -0.458], rSh: [-0.339, 0.22, 0.458], lEl: [0.563, -2.123, -0.298], rEl: [0.563, 2.123, 0.298],
    lHip: [-1.53, 1.41, -0.15], rHip: [-1.53, -1.41, 0.15], lKnee: [3.112, 0, 0], rKnee: [3.112, 0, 0],
    lFoot: [0.9, 0, -0.7], rFoot: [0.9, 0, 0.7]
  },
  seat_twist_l: { // 座位ねじり（左）※脚は正座ベース
    torso: [0.04, 0.55, 0], head: [0, 0.3, 0], hipsY: 0.17,
    lSh: [-0.35, 0, -0.91], rSh: [-0.5, 0, 1.06], lEl: [-0.5, 0, 0], rEl: [-0.9, 0, 0],
    lHip: [-1.53, 1.41, -0.15], rHip: [-1.53, -1.41, 0.15], lKnee: [3.112, 0, 0], rKnee: [3.112, 0, 0],
    lFoot: [0.9, 0, -0.7], rFoot: [0.9, 0, 0.7]
  },
  seat_sidebend_l: { // 座位体側（左へ倒す、右腕が頭上へ）※脚は正座ベース
    torso: [0, 0, -0.4], head: [0, 0, -0.4], hipsY: 0.17,
    lSh: [-0.2, 0.7, -1.01], rSh: [-0.25, 0, -1.49], lEl: [-0.55, 0, 0], rEl: [0, 0, 0],
    lHip: [-1.53, 1.41, -0.15], rHip: [-1.53, -1.41, 0.15], lKnee: [3.112, 0, 0], rKnee: [3.112, 0, 0],
    lFoot: [0.9, 0, -0.7], rFoot: [0.9, 0, 0.7]
  },
  butterfly: { // 開脚座 (旧バタフライ: 裏表が合う脚はこのリグでは組めないため開脚に変更)
    torso: [0.15, 0, 0], head: [0.08, 0, 0], hipsY: 0.11,
    lSh: [-0.5, 0, -1.06], rSh: [-0.5, 0, 1.06], lEl: [-0.35, 0, 0], rEl: [-0.35, 0, 0],
    lHip: [-1.69, -0.14, 0.69], rHip: [-1.69, 0.14, -0.69], lKnee: [0.27, 0, 0], rKnee: [0.27, 0, 0],
    lFoot: [-0.3, 0, 0], rFoot: [-0.3, 0, 0]
  },
  seat_forward: { // 座位前屈（両脚伸ばし）※第10次: 疑似ヒンジ0.55＋脊柱1.65で背中を平らに（指先が床を割らない腕角で調整）
    hinge: [0.55, 0, 0],
    torso: [1.65, 0, 0], head: [0.3, 0, 0], hipsY: 0.20,
    lSh: [-1.43, 1.13, -0.91], rSh: [-1.43, -1.13, 0.91], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [-1.65, 0, -0.23], rHip: [-1.65, 0, 0.23], lKnee: [0.05, 0, 0], rKnee: [0.05, 0, 0],
    lFoot: [0.9, 0, 0], rFoot: [0.9, 0, 0]
  },
  cat: { // 四つ這い近似（骨盤回転が無いエンジン制約のため、膝立ち+脊柱前屈で構成）※膝・手・足先が床に付く実測値（メッシュ最低点で検証）
    torso: [3.55, 0, 0], head: [-0.3, 0, 0], hipsY: 0.52,
    lSh: [-1.15, 1.2, -0.51], rSh: [-1.15, -1.2, 0.51], lEl: [0, 0, 0], rEl: [0, 0, 0],
    lHip: [-0.08, 0, -0.23], rHip: [-0.08, 0, 0.23], lKnee: [1.58, 0, 0], rKnee: [1.58, 0, 0],
    lFoot: [1.3, 0, 0], rFoot: [1.3, 0, 0], lHand: [-0.9, 0, 0], rHand: [-0.9, 0, 0]
  },
  child: { // チャイルドポーズ（膝立ちで踵に座り、前屈して腕を前方へ）※手・足が床に付く実測値（メッシュ最低点で検証）
    torso: [3.4, 0, 0], head: [0.3, 0, 0], hipsY: 0.375,
    lSh: [-1.15, 0.83, -1.16], rSh: [-1.15, -0.83, 1.16], lEl: [-0.45, 0, 0], rEl: [-0.45, 0, 0],
    lHip: [-0.85, 0, -0.28], rHip: [-0.85, 0, 0.28], lKnee: [2.35, 0, 0], rKnee: [2.35, 0, 0],
    lFoot: [1.3, 0, 0], rFoot: [1.3, 0, 0], lHand: [-1.2, 0, 0], rHand: [-1.2, 0, 0]
  },
  neck_stretch_l: { // 首ストレッチ（左）※脚は正座ベース、手は腿の上
    torso: [0.06, 0, 0], head: [0, 0, 0.35], hipsY: 0.17,
    lSh: [-0.339, -0.22, -0.458], rSh: [-0.339, 0.22, 0.458], lEl: [0.563, -2.123, -0.298], rEl: [0.563, 2.123, 0.298],
    lHip: [-1.53, 1.41, -0.15], rHip: [-1.53, -1.41, 0.15], lKnee: [3.112, 0, 0], rKnee: [3.112, 0, 0],
    lFoot: [0.9, 0, -0.7], rFoot: [0.9, 0, 0.7]
  },
  chest_open: { // 肩・胸開き（腕を後ろで組む近似）※脚は正座ベース
    torso: [-0.12, 0, 0], head: [-0.15, 0, 0], hipsY: 0.17,
    lSh: [0.4, 0, -1.56], rSh: [0.4, 0, 1.56], lEl: [-0.45, 0, 0], rEl: [-0.45, 0, 0], lHand: [-1.1, 0, 0], rHand: [-1.1, 0, 0],
    lHip: [-1.53, 1.41, -0.15], rHip: [-1.53, -1.41, 0.15], lKnee: [3.112, 0, 0], rKnee: [3.112, 0, 0],
    lFoot: [0.9, 0, -0.7], rFoot: [0.9, 0, 0.7]
  },
  rest_eyes: { // 締めの正座（目を閉じる雰囲気、頭を少し下げる）
    torso: [0.08, 0, 0], head: [0.22, 0, 0], hipsY: 0.17,
    lSh: [-0.339, -0.22, -0.458], rSh: [-0.339, 0.22, 0.458], lEl: [0.563, -2.123, -0.298], rEl: [0.563, 2.123, 0.298],
    lHip: [-1.53, 1.41, -0.15], rHip: [-1.53, -1.41, 0.15], lKnee: [3.112, 0, 0], rKnee: [3.112, 0, 0],
    lFoot: [0.9, 0, -0.7], rFoot: [0.9, 0, 0.7]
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
