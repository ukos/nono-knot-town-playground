/**
 * src/core/socialCore.js
 * ④ KNOT TOWN / ⑤ BORDER BLADE 共通コア（統合仕様書 v1.8 準拠）
 * DOM・描画ゼロの純粋 ES モジュール
 *
 * パラメータ化（仕様書 v1.6、2026-12-13 ユーザー決定）：勢力の数は固定
 * ではなく、カートリッジごとにデータで決める。勢力数・人物数・境界数・
 * 勢力間関係のペアは全てカートリッジデータ（world.factions / actors /
 * rooms / relations）の定義に従い、コア側に数の前提は置かない。drift の
 * 相手は各境界の rivalFactionId、裏切りの候補抽出と寝返り先の選定は
 * 全勢力を走査して決まる。勢力あたりの構成（長1名＋幹部2名）はデータ
 * 側の作法として現行どおり。既存の3勢力カートリッジとは実測互換
 * （review/core-generalization-v160-measurement-2026-12-13.md）。
 *
 * 軽量AI推論（仕様書 v1.7、2026-12-13 ユーザー命令）：判断のうち drift
 * の補正係数と裏切りの行き先スコアを、非言語・ブラウザ内軽量AI推論の
 * 作法による小型 MLP（手作業の疎な重み・勾配学習なし）へ置き換えた。
 * 重みは固定データとしてコア内に同梱し、引き金の閾値・浸食量・挑戦の
 * 決着などの外形判断はルールのまま残す。推論の出力はルール側のクラ
 * ンプを安全弁として必ず現行の範囲へ収める。実測と監査の記録は
 * review/core-mlp-v170-measurement-2026-12-13.md。
 *
 * フックと追加機能（仕様書 v1.8、2026-12-13 ユーザー発注書
 * knot-town-core-hooks-order-2026-12-13.md）：プラグイン式フック
 * （A-1〜A-6）、関係値の判断への使用と同盟（B-1）、弱体判定の
 * aiProfile 化（B-2）、対抗勢力の動的付け替え（B-3）、人物間
 * affinity（B-4）、幕末固定値の切り離し（C-1）、出来事ごとの必須
 * スロット保証と BETRAYAL_DEFEATED の独立（C-2）、全境界喪失勢力
 * の扱い（C-3）、判断確率の内部ログ（D-1）、実測用関数（D-2）を
 * 追加した。プラグインを渡さず、新しいデータ項目を持たない既存
 * カートリッジでは、従来（v1.7）と同一の判断になる。実測は
 * review/core-hooks-v180-measurement-2026-12-13.md。
 */

export const CURRENT_SCHEMA_VERSION = 2;

// セーブキーは cartridgeId から作る（C-1）。既存カートリッジでは
// 従来の固定キー（"<cartridgeId>_save"）と一致する。
export function saveKeyFor(cartridgeId) {
  return `${cartridgeId}_save`;
}

// シード付き乱数（D-2）。画面側と実測で同じものを使う。
export function createSeededRng(seed = 1) {
  let s = seed | 0;
  return function () {
    s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// 旧セーブのログ項目の読み替え（A-6 の一部）。挑戦敗北は v1.8 から
// 独立種別 BETRAYAL_DEFEATED になったため、旧形式の
// { kind: 'BETRAYAL', form: 'challenge_failed' } を読み替える。
// 瓦版など world 本体の外にログを保存するラッパーからも使う。
export function upgradeLogEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  if (entry.kind === 'BETRAYAL' && entry.form === 'challenge_failed') {
    const { form, ...rest } = entry;
    return { ...rest, kind: 'BETRAYAL_DEFEATED' };
  }
  return entry;
}

// コア組み込みの移行（A-6）。版は schemaVersion で管理し、未設定の
// セーブは版1（v1.7 以前）として扱う。プラグインの migrations は
// 同じ版番号に対してコアの移行の後に登録順で適用される。
const CORE_MIGRATIONS = {
  1: (save) => {
    // 関係値の旧スケール（-1〜+1）で書かれたセーブの換算（v0.10.1
    // でラッパー側に入れた migrateRelationScale と同じ換算）。
    if (save.relations && Object.values(save.relations).some((v) => typeof v === 'number' && v < 0)) {
      for (const k of Object.keys(save.relations)) {
        save.relations[k] = Math.round(((save.relations[k] + 1) / 2) * 1000) / 1000;
      }
    }
    if (Array.isArray(save.kawa)) save.kawa = save.kawa.map(upgradeLogEntry);
    if (Array.isArray(save.log)) save.log = save.log.map(upgradeLogEntry);
    if (!save.alliances || typeof save.alliances !== 'object') save.alliances = {};
    if (!save.affinity || typeof save.affinity !== 'object') save.affinity = {};
    if (!Array.isArray(save.decisionLog)) save.decisionLog = [];
    save.schemaVersion = 2;
    return save;
  },
};

export function migrateSave(save, plugins = []) {
  if (!save || typeof save !== 'object') return save;
  const pls = pluginList(plugins);
  let v = typeof save.schemaVersion === 'number' ? save.schemaVersion : 1;
  while (v < CURRENT_SCHEMA_VERSION) {
    const coreMig = CORE_MIGRATIONS[v];
    if (coreMig) coreMig(save);
    for (const pl of pls) {
      const pm = pl.migrations?.[v];
      if (typeof pm === 'function') pm(save);
    }
    v += 1;
    save.schemaVersion = v;
  }
  return save;
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ===== 軽量AI推論層（仕様書 v1.7） =====
// 非言語・ブラウザ内軽量AI推論（nonlinguistic-ai-inference-memo）の
// 作法に従い、判断のうち次の2点を素の JavaScript の小型 MLP へ置き
// 換えた：(1) drift の補正係数、(2) 裏切りの行き先スコア。重みは
// 固定データとして本節に同梱し、両タイトルで同一のものを使う（カー
// トリッジでは差し替えない）。重みは手作業の疎な対応付けで設定し、
// 勾配学習は行わない。推論は状態を持たない純関数であり、セーブの
// スナップショット形式には影響しない。
//
// drift ネットの出力段は2段構成である。主経路が戦力均衡から決定項
// の素を出し、補助経路（両側の勢い・支配の根付き・風土）が「街の
// 安定度」として補正係数 1 - 0.30 * firmness ∈ [0.70, 1.30] を作り、
// 素へ乗じる。補正係数は常時正のため、決定項の符号は主経路とルー
// ル側固定項（対抗圧 -0.002）だけで決まる。とりわけ戦力均衡が 0 の
// 境界では決定項は必ず負となり（支配は必ず緩む）、v1.3 以来の
// 「control が張り付いて街が止まらない」性質を、推論側の重み付け
// では構造的に壊せない。これが本層の安全弁の要であり、加えて出力
// はルール側のクランプ [-0.05, 0.05] で必ず現行の範囲へ収める。
// 入力空間のサンプリング監査で、極端値でも出力が有限値に収まり、
// 主特徴に対して単調であることを確認済み
// （review/core-mlp-v170-audit-2026-12-13.md）。

export const INFERENCE_WEIGHTS = {
  // drift 補正ネット：入力8 → 隠れ4（tanh）→ 主経路＋補正係数
  // 入力ベクトル（全て [-1, 1] に正規化）：
  //   [0] 戦力均衡 clamp((ownerPower - rivalPower) / 0.15, -1, 1)
  //   [1] 支配の根付き (control - 0.5) * 2
  //   [2] 所有側の勢い 保有シェア * 2 - 1
  //   [3] 対抗側の勢い 保有シェア * 2 - 1
  //   [4] 所有側の長の wrath * 2 - 1
  //   [5] 所有側の長の fear * 2 - 1
  //   [6] 両勢力の関係 (relation ?? 0.4) * 2 - 1
  //   [7] 所有側の結束 幹部の loyalty 平均 * 2 - 1
  // 隠れユニットは MAGI topos と同じ疎ペア方式（1ユニットにつき
  // 非ゼロは主特徴1つと補助特徴1つまで）で人手で対応付けた。
  //   隠れ0＝主経路（戦力均衡のみ）
  //   隠れ1..3＝安定度（勢いの差／根付き＋結束／関係と長の気分）
  drift: {
    w1: [
      [0.60, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],     // 主経路：戦力均衡
      [0.0, 0.0, 0.50, -0.50, 0.0, 0.0, 0.0, 0.0],   // 安定度：両側の勢いの差
      [0.0, 0.50, 0.0, 0.0, 0.0, 0.0, 0.0, 0.35],    // 安定度：根付き＋結束
      [0.0, 0.0, 0.0, 0.0, 0.25, -0.40, 0.45, 0.0],  // 安定度：関係と長の気分
    ],
    b1: [0, 0, 0, 0],
    wMain: 0.010,          // 主経路の出力重み（戦力差への応答は旧式 0.04 係数と同傾き）
    firm: [0.40, 0.35, 0.25], // 安定度の重み（隠れ1..3 へ。合計 1.0）
    firmGain: 0.30,        // 補正係数 = 1 - firmGain * 安定度 ∈ [0.70, 1.30]
    pressureBias: -0.002,  // 対抗圧：v1.3 圧力モデルから引き継ぐルール側固定項
  },
  // 寝返り先スコアネット：入力6 → 隠れ3（tanh）→ 出力1（線形）
  // 入力ベクトル（候補勢力 g ごとに算出、全て [-1, 1]）：
  //   [0] 領地の誘引 (保有数(g) - 保有数(自勢力)) / 全境界数 * 2
  //   [1] 戦力の誘引 clamp((power(g) - power(自勢力)) / 0.15, -1, 1)
  //   [2] 縁 (relation(自勢力, g) ?? 0.4) * 2 - 1
  //   [3] 行き先の穏やかさ -(行き先の長の wrath * 2 - 1)
  //   [4] 本人の野心 ambition * 2 - 1
  //   [5] 行き先の勢い 保有シェア(g) * 2 - 1
  defection: {
    w1: [
      [0.90, 0.0, 0.0, 0.0, 0.0, 0.50],  // 覇権：領地差＋勢い
      [0.0, 0.70, 0.40, 0.0, 0.0, 0.0],  // 実利：戦力差＋縁
      [0.0, 0.0, 0.0, 0.50, 0.30, 0.0],  // 風土：穏やかさ＋本人の野心
    ],
    b1: [0, 0, 0],
    w2: [1.1, 0.8, 0.5],
  },
};

function mlpHidden(net, x) {
  return net.w1.map((row, i) => {
    let s = net.b1[i];
    for (let j = 0; j < x.length; j++) s += row[j] * x[j];
    return Math.tanh(s);
  });
}

function mlpOutput(net, x) {
  const hidden = mlpHidden(net, x);
  let out = 0;
  for (let i = 0; i < hidden.length; i++) out += net.w2[i] * hidden[i];
  return out;
}

function relationCentered(world, fidA, fidB) {
  const key = [fidA, fidB].sort().join(':');
  return (world.relations?.[key] ?? 0.4) * 2 - 1;
}

function roomShare(world, fid) {
  const total = Math.max(1, world.rooms.length);
  return world.rooms.reduce((n, r) => n + (r.ownerFactionId === fid ? 1 : 0), 0) / total;
}

// drift ネットの純関数部：正規化済み特徴ベクトル → 決定項。
// (主経路の素) × (補正係数) の2段構成で、補正係数は常時正。
export function inferDriftFromFeatures(x) {
  const net = INFERENCE_WEIGHTS.drift;
  const h = mlpHidden(net, x);
  const firmness = net.firm[0] * h[1] + net.firm[1] * h[2] + net.firm[2] * h[3];
  const correction = 1 - net.firmGain * firmness;
  return (net.wMain * h[0] + net.pressureBias) * correction;
}

// 寝返り先スコアネットの純関数部：正規化済み特徴ベクトル → スコア。
export function inferDefectionFromFeatures(x) {
  return mlpOutput(INFERENCE_WEIGHTS.defection, x);
}

// drift の決定項：境界1件の状態ベクトルを作って推論する。rng の
// 揺らぎと安全弁クランプは呼び出し側（stepSocialWorld）が担う。
export function inferDriftCorrection(world, room) {
  const owner = world.factions[room.ownerFactionId];
  const rival = world.factions[room.rivalFactionId];
  const boss = world.actors[owner?.bossId] ?? {};
  const lts = (owner?.lieutenantIds ?? []).map((id) => world.actors[id]).filter(Boolean);
  const cohesion = lts.length ? lts.reduce((s, a) => s + (a.loyalty ?? 0), 0) / lts.length : 0.5;
  const x = [
    clamp(((owner?.power ?? 1) - (rival?.power ?? 1)) / 0.15, -1, 1),
    ((room.control ?? 0.5) - 0.5) * 2,
    roomShare(world, room.ownerFactionId) * 2 - 1,
    roomShare(world, room.rivalFactionId) * 2 - 1,
    (boss.wrath ?? 0) * 2 - 1,
    (boss.fear ?? 0) * 2 - 1,
    relationCentered(world, room.ownerFactionId, room.rivalFactionId),
    cohesion * 2 - 1,
  ];
  return inferDriftFromFeatures(x);
}

// 寝返り先のスコア：候補勢力1つぶんの状態ベクトルを作って推論する。
// 候補の資格（自勢力より保有境界が多いこと）と寝返りの確率 0.40 は
// ルール側に残し、ここは順位付けだけを担う。
export function inferDefectionScore(world, fromFaction, rebel, candidate) {
  const total = Math.max(1, world.rooms.length);
  const count = (fid) => world.rooms.reduce((n, r) => n + (r.ownerFactionId === fid ? 1 : 0), 0);
  const gBoss = world.actors[candidate.bossId] ?? {};
  const x = [
    clamp(((count(candidate.id) - count(fromFaction.id)) / total) * 2, -1, 1),
    clamp((candidate.power - fromFaction.power) / 0.15, -1, 1),
    relationCentered(world, fromFaction.id, candidate.id),
    -((gBoss.wrath ?? 0) * 2 - 1),
    (rebel.ambition ?? 0) * 2 - 1,
    roomShare(world, candidate.id) * 2 - 1,
  ];
  return inferDefectionFromFeatures(x);
}

// ===== フックと追加機能の土台（仕様書 v1.8） =====

function pluginList(plugins) {
  if (Array.isArray(plugins)) return plugins.filter((pl) => pl && typeof pl === 'object');
  if (plugins && typeof plugins === 'object') return [plugins];
  return [];
}

function hasAdjustDecision(pls) {
  return pls.some((pl) => typeof pl.adjustDecision === 'function');
}

// フックへ渡す ctx。乱数はここにある rng だけを使う約束。
function makeCtx(world, rng, phase) {
  return {
    rng,
    tick: world.tick,
    phase: phase ?? world._phase ?? null,
    clamp,
    cartridgeId: world.cartridgeId,
  };
}

// A-4 の安全弁：プラグインが返した分布を、非有限値と負値を 0 に
// 落として 0〜1 に収め、正規化する。総和が 0 になった場合は元の
// 分布へ戻す（判断が消えるよりは安全なため）。
function applyAdjustDecision(pls, ctx, kind, actorId, probs) {
  let p = { ...probs };
  for (const pl of pls) {
    if (typeof pl.adjustDecision !== 'function') continue;
    const r = pl.adjustDecision(kind, actorId, { ...p }, ctx);
    if (r && typeof r === 'object') p = { ...r };
  }
  let sum = 0;
  for (const k of Object.keys(p)) {
    const v = typeof p[k] === 'number' && Number.isFinite(p[k]) ? clamp(p[k], 0, 1) : 0;
    p[k] = v;
    sum += v;
  }
  if (sum <= 0) return { ...probs };
  if (Math.abs(sum - 1) < 1e-12) return p;
  for (const k of Object.keys(p)) p[k] = p[k] / sum;
  return p;
}

// D-1：判断の確率分布を内部ログへ残す（瓦版には混ぜない）。
// world.decisionLog は直近 300 件のリングとして保持する。
function pushDecision(world, entry) {
  if (!Array.isArray(world.decisionLog)) world.decisionLog = [];
  world.decisionLog.push({ kind: 'DECISION', tick: world.tick, ...entry });
  if (world.decisionLog.length > 300) world.decisionLog.splice(0, world.decisionLog.length - 300);
}

function relationKey(a, b) {
  return [a, b].sort().join(':');
}

function relationOf(world, a, b) {
  return world.relations?.[relationKey(a, b)] ?? 0.4;
}

function isAllied(world, a, b) {
  return !!(world.alliances && world.alliances[relationKey(a, b)]);
}

// B-1：関係値が閾値（aiProfile.allianceThreshold、既定 0.65）以上に
// なった組で同盟を成立させ、閾値−0.15 を割ったら解消する。同盟中
// の組は互いの境界で対抗しない（drift の対象から外れる）。
function updateAlliances(world, log) {
  const threshold = world.aiProfile?.allianceThreshold ?? 0.65;
  if (!world.alliances || typeof world.alliances !== 'object') world.alliances = {};
  for (const [key, v] of Object.entries(world.relations ?? {})) {
    const [a, b] = key.split(':');
    if (!world.factions[a] || !world.factions[b]) continue;
    if (!world.alliances[key] && v >= threshold) {
      world.alliances[key] = true;
      log.push({ kind: 'ALLIANCE', factionA: a, factionB: b });
    } else if (world.alliances[key] && v < threshold - 0.15) {
      delete world.alliances[key];
      log.push({ kind: 'ALLIANCE', form: 'dissolved', factionA: a, factionB: b });
    }
  }
}

// B-4：人物間の好き嫌い。未定義の組は中立 0.5。
export function affinityOf(world, a, b) {
  if (!a || !b) return 0.5;
  if (a === b) return 1;
  const v = world.affinity?.[relationKey(a, b)];
  return typeof v === 'number' ? clamp(v, 0, 1) : 0.5;
}

function affinityRates(world) {
  const r = world.aiProfile?.affinityRates ?? {};
  return {
    coFaction: r.coFaction ?? 0.0008,
    allyAssist: r.allyAssist ?? 0.05,
    rumorTarget: r.rumorTarget ?? 0.03,
  };
}

function bumpAffinity(world, a, b, delta) {
  if (!a || !b || a === b || !delta) return;
  if (!world.affinity || typeof world.affinity !== 'object') world.affinity = {};
  const key = relationKey(a, b);
  world.affinity[key] = clamp((world.affinity[key] ?? 0.5) + delta, 0, 1);
}

// B-2：弱体判定。aiProfile.weakShareRatio があれば割合判定（保有数
// が「全境界数÷勢力数×倍率」以下）、なければ weakMaxRooms（既定 1、
// 従来の絶対定義）で判定する。
function isWeakFaction(world, fid, ownedCount) {
  const profile = world.aiProfile ?? {};
  if (typeof profile.weakShareRatio === 'number') {
    const per = Math.max(1, world.rooms.length) / Math.max(1, Object.keys(world.factions).length);
    return ownedCount(fid) <= per * profile.weakShareRatio;
  }
  return ownedCount(fid) <= (profile.weakMaxRooms ?? 1);
}

// C-3：休眠中の勢力は裏切りと対抗の判定から外れる。
function isDormant(world, f) {
  return !!f && (f.dormantUntil ?? 0) > world.tick;
}

function firstRoomPlace(world, fid, preferRivalId) {
  const room = world.rooms.find((r) => r.ownerFactionId === fid && (!preferRivalId || r.rivalFactionId === preferRivalId))
    ?? world.rooms.find((r) => r.ownerFactionId === fid)
    ?? world.rooms.find((r) => r.rivalFactionId === fid);
  return room?.place ?? '';
}

// C-2：出来事ごとの必須スロットをコアが保証する。ラッパーの
// namesFor はこれらの項目から名前を埋める。
function finalizeEntry(world, e) {
  if (!e || typeof e !== 'object') return e;
  const f = e.factionId ? world.factions[e.factionId] : null;
  switch (e.kind) {
    case 'COUP':
      if (e.place === undefined) e.place = firstRoomPlace(world, e.factionId);
      if (e.item === undefined) e.item = world.actors[e.newBossId]?.itemId;
      break;
    case 'BETRAYAL':
      if (e.place === undefined) e.place = firstRoomPlace(world, e.factionId, e.toFactionId);
      break;
    case 'BETRAYAL_DEFEATED':
      if (e.bossId === undefined) e.bossId = f?.bossId;
      if (e.place === undefined) e.place = firstRoomPlace(world, e.factionId);
      break;
    case 'PEACE_GIFT':
      if (e.bossId === undefined) e.bossId = f?.bossId;
      if (e.place === undefined) e.place = firstRoomPlace(world, e.factionId);
      break;
    case 'BOSS_WRATH':
    case 'BOSS_HIDE':
      if (e.bossId === undefined) e.bossId = f?.bossId;
      if (e.place === undefined) e.place = firstRoomPlace(world, e.factionId);
      if (e.kind === 'BOSS_HIDE') {
        if (e.lieutenantId === undefined) e.lieutenantId = f?.lieutenantIds?.[0];
        if (e.item === undefined) e.item = world.actors[f?.bossId]?.itemId;
      }
      break;
    case 'OMEN_COUP':
      if (e.bossId === undefined) e.bossId = f?.bossId;
      if (e.place === undefined) e.place = firstRoomPlace(world, e.factionId);
      break;
  }
  return e;
}

// B-3：contenderFactionIds を持つ境界は、毎ティック圧力（戦力＋
// 関係値）が最も強い候補を対抗勢力に置き直す。C-3 の留保として、
// 保有境界 0 の勢力の唯一の足場（対抗枠）は奪わない。
function refreshRivals(world, ownedCount) {
  for (const room of world.rooms) {
    const conts = room.contenderFactionIds;
    if (!Array.isArray(conts) || conts.length === 0) continue;
    if (!world.factions[room.ownerFactionId]) continue;
    let best = null;
    let bestP = -Infinity;
    for (const gid of conts) {
      if (gid === room.ownerFactionId) continue;
      const g = world.factions[gid];
      if (!g || isDormant(world, g)) continue;
      const pressure = g.power + 0.2 * relationOf(world, room.ownerFactionId, gid);
      if (pressure > bestP) { bestP = pressure; best = gid; }
    }
    if (!best || best === room.rivalFactionId) continue;
    const cur = room.rivalFactionId;
    if (cur && ownedCount(cur) === 0) {
      const otherFoothold = world.rooms.some((r) => r !== room
        && (r.rivalFactionId === cur || (Array.isArray(r.contenderFactionIds) && r.contenderFactionIds.includes(cur))));
      if (!otherFoothold) continue;
    }
    room.rivalFactionId = best;
  }
}

// D-2：画面なしで指定日数を回す実測用関数。集計の指標は従来の
// 実測ハーネス（review/simulate*.mjs）と同じものに揃えてある。
export function simulateDays(cartridge, options = {}) {
  const days = options.days ?? 200;
  const rng = options.rng ?? createSeededRng(options.seed ?? 1);
  const plugins = options.plugins ?? [];
  const world = createInitialWorld(cartridge);
  const eventCounts = {};
  const firstEventDay = {};
  const roomFlips = {};
  for (const r of world.rooms) roomFlips[r.id] = 0;
  const factionRoomsSeries = {};
  for (const fid of Object.keys(world.factions)) factionRoomsSeries[fid] = [];
  const omenDaysByLieutenant = {};
  let omenTotal = 0;
  for (let d = 1; d <= days; d++) {
    const action = typeof options.actionPolicy === 'function' ? options.actionPolicy(world, d) : { type: 'OBSERVE' };
    const res = runTownDay(world, action, rng, plugins);
    for (const e of res.log) {
      eventCounts[e.kind] = (eventCounts[e.kind] ?? 0) + 1;
      if (firstEventDay[e.kind] === undefined) firstEventDay[e.kind] = d;
      if (e.kind === 'FLIP' && e.roomId) roomFlips[e.roomId] = (roomFlips[e.roomId] ?? 0) + 1;
    }
    for (const o of res.omens) {
      omenTotal += 1;
      if (o.lieutenantId) omenDaysByLieutenant[o.lieutenantId] = (omenDaysByLieutenant[o.lieutenantId] ?? 0) + 1;
    }
    for (const fid of Object.keys(world.factions)) {
      factionRoomsSeries[fid].push(world.rooms.reduce((n, r) => n + (r.ownerFactionId === fid ? 1 : 0), 0));
    }
  }
  return {
    days, seed: options.seed ?? 1, eventCounts, firstEventDay, roomFlips,
    factionRoomsSeries, omenDaysByLieutenant, omenTotal, world,
  };
}

export function createInitialWorld(cartridge) {
  if (!cartridge || typeof cartridge !== 'object') {
    throw new TypeError('createInitialWorld: cartridge is required (v1.8: the core holds no built-in cartridge)');
  }
  const world = JSON.parse(JSON.stringify(cartridge));
  world.schemaVersion = CURRENT_SCHEMA_VERSION;
  if (!world.alliances || typeof world.alliances !== 'object') world.alliances = {};
  if (!world.affinity || typeof world.affinity !== 'object') world.affinity = {};
  if (!Array.isArray(world.decisionLog)) world.decisionLog = [];
  return world;
}


export function renderDiffLine(templates, event, names = {}) {
  const tpl = templates?.[event?.kind] ?? '{area}で小さな騒ぎがあった。';
  return tpl.replace(/\{(\w+)\}/g, (_, k) => names[k] ?? event?.[k] ?? '');
}

export function stepSocialWorld(world, events = [], rng = Math.random, plugins = []) {
  const pls = pluginList(plugins);
  const adjusters = hasAdjustDecision(pls);
  const ctx = makeCtx(world, rng, null);
  const log = [];

  // A-1：ティック前フック（登録順に呼ぶ）
  for (const pl of pls) if (typeof pl.beforeTick === 'function') pl.beforeTick(world, ctx);

  // 1. 外部イベント反映（④のプレイヤー介入・⑤の戦闘／通報結果）
  // 組み込みでない種別はプラグインの events ハンドラへ回す（A-3）。
  const BUILTIN_EVENTS = new Set(['SQUAD_REPORTED', 'SQUAD_SPARED', 'ALLY_ASSISTED', 'FACTION_DEFEATED']);
  for (const ev of events) {
    if (!BUILTIN_EVENTS.has(ev?.type)) {
      for (const pl of pls) {
        const h = pl.events?.[ev?.type];
        if (typeof h === 'function') {
          const r = h(world, ev, ctx);
          if (Array.isArray(r)) log.push(...r); else if (r) log.push(r);
        }
      }
      continue;
    }
    const f = world.factions[ev.factionId];
    if (!f) continue;
    const boss = world.actors[f.bossId];

    if (ev.type === 'SQUAD_REPORTED') {
      boss.wrath = clamp(boss.wrath + (ev.witnessedMerciless ? 0.32 : 0.18), 0, 1);
      boss.fear = clamp(boss.fear + 0.10, 0, 1);
      for (const lid of f.lieutenantIds) {
        const lt = world.actors[lid];
        lt.wrath = clamp(lt.wrath + 0.09, 0, 1);
        lt.fear = clamp(lt.fear + 0.06, 0, 1);
      }
      f.stance = boss.fear > boss.wrath + 0.15 ? 'HIDE' : boss.wrath >= 0.65 ? 'CHALLENGE' : 'GUARD';
      log.push({ kind: f.stance === 'HIDE' ? 'BOSS_HIDE' : 'BOSS_WRATH', factionId: f.id });
    }

    if (ev.type === 'SQUAD_SPARED') {
      boss.fear = clamp(boss.fear + 0.08, 0, 1);
      boss.wrath = clamp(boss.wrath - 0.06, 0, 1);
      log.push({ kind: 'SQUAD_SPARED', factionId: f.id });
    }

    if (ev.type === 'ALLY_ASSISTED') {
      boss.respect = clamp(boss.respect + 0.28, 0, 1);
      boss.wrath = clamp(boss.wrath - 0.15, 0, 1);
      const rivalBossSeen = new Set();
      for (const room of world.rooms) {
        if (room.ownerFactionId !== f.id || !room.rivalFactionId) continue;
        room.control = clamp(room.control + 0.22, 0, 1);
        const rival = world.factions[room.rivalFactionId];
        if (rival && !rivalBossSeen.has(rival.bossId)) {
          rivalBossSeen.add(rival.bossId);
          const rb = world.actors[rival.bossId];
          rb.wrath = clamp(rb.wrath + 0.16, 0, 1);
        }
      }
      // B-4：ともに加勢した面々は馴染む
      const ratesA = affinityRates(world);
      const members = [f.bossId, ...(f.lieutenantIds ?? [])].filter(Boolean);
      for (let i = 0; i < members.length; i++) {
        for (let j = i + 1; j < members.length; j++) bumpAffinity(world, members[i], members[j], ratesA.allyAssist);
      }
      if (boss.respect >= 0.75 && !boss.giftedItem) {
        boss.giftedItem = true;
        log.push({ kind: 'PEACE_GIFT', factionId: f.id, item: boss.itemId });
      }
    }

    if (ev.type === 'FACTION_DEFEATED') {
      boss.fear = clamp(boss.fear + 0.20, 0, 1);
      for (const lid of f.lieutenantIds) {
        const lt = world.actors[lid];
        lt.loyalty = clamp(lt.loyalty - 0.22, 0, 1);
        lt.ambition = clamp(lt.ambition + 0.16, 0, 1);
      }
      const frontRoom = world.rooms.find((r) => r.ownerFactionId === f.id && r.rivalFactionId);
      if (frontRoom) {
        frontRoom.control = clamp(frontRoom.control - 0.45, 0, 1);
      }
    }
  }

  // B-1：同盟の成立・解消（drift より前に判定し、同盟組は対抗させない）
  updateAlliances(world, log);

  const totalRooms = Math.max(1, world.rooms.length);
  const ownedCount = (fid) => world.rooms.reduce((n, r) => n + (r.ownerFactionId === fid ? 1 : 0), 0);

  // B-3：対抗勢力の動的付け替え（contenderFactionIds を持つ境界のみ）
  refreshRivals(world, ownedCount);

  // 2. 境界 control の緩やかな揺らぎと管轄反転
  // 推論モデル（仕様書 v1.7）：drift の決定項は推論層 inferDriftCorrection
  // が境界ごとの状態ベクトルから出す。rng の揺らぎ ±0.005 と安全弁
  // [-0.05, 0.05]、反転後 control 0.62 は従来どおり。v1.8 の追加：
  // 同盟中の組は対抗しないため対象外。仲介の凍結は、関係値から決まる
  // 効き目（freezeEffectiveness）ぶんだけ弱まる部分凍結になった
  // （未設定なら完全凍結で従来どおり）。A-4 の補正は確率分布
  // （loosen/tighten）経由で決定項へ反映し、D-1 の内部ログへ残す。
  for (const room of world.rooms) {
    if (!room.rivalFactionId) continue;
    if (isAllied(world, room.ownerFactionId, room.rivalFactionId)) continue;
    const net = inferDriftCorrection(world, room);
    let probs = { loosen: clamp((0.05 - net) / 0.1, 0, 1), tighten: 0 };
    probs.tighten = 1 - probs.loosen;
    let base = net;
    if (adjusters) {
      const origLoosen = probs.loosen;
      probs = applyAdjustDecision(pls, ctx, 'drift', world.factions[room.ownerFactionId]?.bossId, probs);
      base = probs.loosen === origLoosen ? net : 0.05 - (probs.loosen ?? 0) * 0.1;
    }
    pushDecision(world, {
      decisionKind: 'drift', roomId: room.id,
      actorId: world.factions[room.ownerFactionId]?.bossId,
      decision: base < 0 ? 'loosen' : 'tighten', probs,
    });
    let drift = base + (rng() * 2 - 1) * 0.005;
    if (world.controlFrozen) drift *= 1 - clamp(world.freezeEffectiveness ?? 1, 0, 1);
    drift = clamp(drift, -0.05, 0.05);
    room.control = clamp(room.control + drift, 0, 1);
    if (room.control < 0.5) {
      const prev = room.ownerFactionId;
      room.ownerFactionId = room.rivalFactionId;
      room.rivalFactionId = prev;
      room.control = 0.62;
      log.push({
        kind: 'FLIP',
        roomId: room.id,
        place: room.place,
        ownerFactionId: room.ownerFactionId,
        rivalFactionId: room.rivalFactionId,
      });
    }
  }

  // C-3：全境界を失った勢力の扱い。既定（recover）は従来どおり残って
  // 取り返しを狙う。aiProfile.factionDownMode = 'dormant' のときだけ、
  // 喪失のたびに dormantDays 日ぶん休眠に入る（判定は isDormant）。
  if (world.aiProfile?.factionDownMode === 'dormant') {
    const dormantTicks = (world.aiProfile?.dormantDays ?? 5) * 3;
    for (const f of Object.values(world.factions)) {
      if (ownedCount(f.id) === 0) {
        if (!f._downFlag) {
          f._downFlag = true;
          if (!isDormant(world, f)) f.dormantUntil = world.tick + dormantTicks;
        }
      } else if (f._downFlag) {
        f._downFlag = false;
      }
    }
  }

  // 3. 裏切り（寝返り／挑戦）と下克上（仕様書 v1.4、2026-12-12 ユーザー設計）
  // 「ボスが弱ったり悪に染まった時に、幹部の誰かがボスを裏切り、
  // 自分がボスになろうとする。敵対組織に寝返るか、ボスを倒そうとし、
  // ボスを倒せばその幹部がボスに、負ければボスに従順になる。」
  // 既存の下克上（COUP）はこの「挑戦が成功した結末」として統合し、
  // 引き金（忠誠の浸食）・寝返り型・決着判定・敗北時の従順化を補った。
  const coupProb = world.aiProfile?.coupProbability ?? 0.18;
  const coupCd = world.aiProfile?.coupCooldownTicks ?? 12;

  // 3a. 引き金：弱体または悪化（長の wrath >= 0.70＝暴君化）した勢力
  // では、幹部の忠誠が毎ティックわずかに削れていく。弱体の定義は
  // B-2 で aiProfile 化した（既定は従来どおり「保有境界が1以下」）。
  // 休眠中の勢力は対象外（C-3）。
  for (const f of Object.values(world.factions)) {
    if (isDormant(world, f)) continue;
    const boss = world.actors[f.bossId];
    const weak = isWeakFaction(world, f.id, ownedCount);
    const corrupt = (boss?.wrath ?? 0) >= 0.70;
    if (!weak && !corrupt) continue;
    for (const lid of f.lieutenantIds) {
      const lt = world.actors[lid];
      lt.loyalty = clamp(lt.loyalty - 0.006, 0, 1);
    }
  }

  // 3b. 裏切りの解決：予兆の条件（loyalty <= 0.30 かつ ambition >= 0.70）を
  // 満たす幹部が候補。候補が複数いれば ambition − loyalty が最大の者。
  // 本人の冷却期間（betrayalCooldown、ティック数）中は候補にならない。
  for (const f of Object.values(world.factions)) {
    if (f.coupCooldown > 0) {
      f.coupCooldown -= 1;
      continue;
    }
    if (isDormant(world, f)) continue;
    let rebelId = null;
    let rebelScore = -Infinity;
    for (const lid of f.lieutenantIds) {
      const lt = world.actors[lid];
      if ((lt.betrayalCooldown ?? 0) > 0) continue;
      if (lt.loyalty <= 0.30 && lt.ambition >= 0.70 && lt.ambition - lt.loyalty > rebelScore) {
        rebelId = lid;
        rebelScore = lt.ambition - lt.loyalty;
      }
    }
    if (!rebelId || rng() >= coupProb) continue;
    const rebel = world.actors[rebelId];
    const share = ownedCount(f.id) / totalRooms;

    // 形態の選択：自勢力より保有境界の多い敵対勢力があれば、そちらへの
    // 寝返りが起こり得る（確率 0.40）。なければ長への挑戦のみ。
    // 確率は A-4 の補正対象（kind: 'betrayalForm'）で、D-1 の内部
    // ログへ残す。休眠中の勢力は行き先の候補にもならない（C-3）。
    const stronger = Object.values(world.factions)
      .filter((g) => g.id !== f.id && !isDormant(world, g) && ownedCount(g.id) > ownedCount(f.id))
      .sort((a, b) => ownedCount(b.id) - ownedCount(a.id) || b.power - a.power);
    if (stronger.length) {
      let formProbs = { defect: 0.4, challenge: 0.6 };
      if (adjusters) formProbs = applyAdjustDecision(pls, ctx, 'betrayalForm', rebelId, formProbs);
      const defectProb = adjusters ? (formProbs.defect ?? 0.4) : 0.4;
      const isDefect = rng() < defectProb;
      pushDecision(world, {
        decisionKind: 'betrayalForm', actorId: rebelId,
        decision: isDefect ? 'defect' : 'challenge', probs: formProbs,
      });
      if (isDefect) {
        // 寝返り：幹部が敵対勢力の幹部枠へ移る。元の勢力は幹部を1人失う。
        // 行き先は推論層 inferDefectionScore（仕様書 v1.7）が候補ごとに
        // スコア付けして選ぶ。同点の場合は従来規則（保有境界の多い順、
        // 同数なら power の高い順）の先頭を保つよう、ソート済みの候補を
        // 走査して最大スコアの最初のものを採る。B-1／B-4 の加味：
        // 推論の入力に関係値（入力[2]）が既に入っていることに加え、
        // 行き先の長との affinity をスコアへ小さく加える（係数は
        // aiProfile.defectionAffinityWeight、既定 0.3。中立 0.5 では 0）。
        // A-4 の補正はスコアの softmax 分布（kind: 'defection'）へ掛ける。
        const affW = world.aiProfile?.defectionAffinityWeight ?? 0.3;
        const scored = stronger.map((g) => ({
          g,
          s: inferDefectionScore(world, f, rebel, g) + (affinityOf(world, rebelId, g.bossId) - 0.5) * affW,
        }));
        const mx = Math.max(...scored.map((o) => o.s));
        const exps = scored.map((o) => Math.exp(o.s - mx));
        const sum = exps.reduce((a, b) => a + b, 0);
        let probs = {};
        scored.forEach((o, i) => { probs[o.g.id] = exps[i] / sum; });
        let target = scored[0].g;
        if (adjusters) {
          probs = applyAdjustDecision(pls, ctx, 'defection', rebelId, probs);
          let bestP = -Infinity;
          for (const o of scored) {
            const pv = probs[o.g.id] ?? 0;
            if (pv > bestP) { bestP = pv; target = o.g; }
          }
        } else {
          let targetScore = -Infinity;
          for (const o of scored) {
            if (o.s > targetScore) { target = o.g; targetScore = o.s; }
          }
        }
        pushDecision(world, { decisionKind: 'defection', actorId: rebelId, decision: target.id, probs });
        f.lieutenantIds = f.lieutenantIds.filter((id) => id !== rebelId);
        target.lieutenantIds = [...target.lieutenantIds, rebelId];
        rebel.loyalty = 0.55;
        rebel.betrayalCooldown = 45;
        f.coupCooldown = coupCd;
        const key = [f.id, target.id].sort().join(':');
        if (world.relations[key] !== undefined) {
          world.relations[key] = clamp(world.relations[key] - 0.12, 0, 1);
        }
        log.push({ kind: 'BETRAYAL', form: 'defect', factionId: f.id, actorId: rebelId, toFactionId: target.id });
        continue;
      }
    }

    // 挑戦の決着：挑戦者側＝野心＋長の支配の弱さ＋rng の揺らぎ、
    // 長側＝勢力の power と支配シェア＋忠実な幹部の忠誠の平均。
    const others = f.lieutenantIds.filter((id) => id !== rebelId).map((id) => world.actors[id]);
    const support = others.length ? others.reduce((s, a) => s + a.loyalty, 0) / others.length : 0.3;
    const challengerScore = rebel.ambition * 0.8 + (1 - share) * 0.3 + rng() * 0.4;
    const bossScore = f.power * 0.55 + share * 0.5 + support * 0.4;
    if (challengerScore > bossScore) {
      // 勝利：幹部が新しい長に就く（loyalty は長の値 1.0）。旧長は幹部へ
      // 降格し、野心を下げ、忠誠は中程度に置く。ログ種別は既存の COUP。
      const oldBossId = f.bossId;
      const oldBoss = world.actors[oldBossId];
      f.bossId = rebelId;
      f.lieutenantIds = f.lieutenantIds.map((id) => (id === rebelId ? oldBossId : id));
      f.coupCooldown = coupCd;
      rebel.loyalty = 1.0;
      oldBoss.ambition = clamp(oldBoss.ambition - 0.25, 0, 1);
      oldBoss.loyalty = 0.5;
      log.push({ kind: 'COUP', factionId: f.id, oldBossId, newBossId: rebelId });
    } else {
      // 敗北：幹部は従順になる（忠誠を大きく上げ、野心を下げ、恐怖を
      // 上げる）。冷却期間のあいだ再挑戦の候補にはならない。ログ種別
      // は v1.8 から独立種別 BETRAYAL_DEFEATED（C-2）。
      rebel.loyalty = Math.max(rebel.loyalty, 0.78);
      rebel.ambition = clamp(rebel.ambition - 0.20, 0, 1);
      rebel.fear = clamp(rebel.fear + 0.20, 0, 1);
      rebel.betrayalCooldown = 60;
      f.coupCooldown = Math.ceil(coupCd / 2);
      log.push({ kind: 'BETRAYAL_DEFEATED', factionId: f.id, actorId: rebelId, bossId: f.bossId });
    }
  }

  // 4. 自然減衰（感情の永久張り付き防止）と裏切りの冷却期間の経過
  // betrayalCooldown は v1.4 で追加した任意項目。旧セーブ（スナップ
  // ショット）には存在しないため、未定義は 0 として扱う（後方互換）。
  for (const actor of Object.values(world.actors)) {
    actor.wrath = clamp(actor.wrath * 0.96, 0, 1);
    actor.fear = clamp(actor.fear * 0.96, 0, 1);
    if ((actor.betrayalCooldown ?? 0) > 0) actor.betrayalCooldown -= 1;
  }

  // B-4：同じ勢力にいる人物どうしは少しずつ馴染む（係数は
  // aiProfile.affinityRates.coFaction、既定 0.0008/ティック）。
  const rates = affinityRates(world);
  if (rates.coFaction) {
    for (const f of Object.values(world.factions)) {
      const members = [f.bossId, ...(f.lieutenantIds ?? [])].filter(Boolean);
      for (let i = 0; i < members.length; i++) {
        for (let j = i + 1; j < members.length; j++) bumpAffinity(world, members[i], members[j], rates.coFaction);
      }
    }
  }

  // 安全弁：フックや推論の後にも、感情値・関係値・支配率・affinity
  // を必ず 0〜1 に収める（発注書の互換条件）。
  for (const actor of Object.values(world.actors)) {
    for (const axis of ['wrath', 'fear', 'loyalty', 'ambition', 'respect']) {
      if (typeof actor[axis] === 'number') actor[axis] = clamp(actor[axis], 0, 1);
    }
  }
  for (const k of Object.keys(world.relations ?? {})) world.relations[k] = clamp(world.relations[k], 0, 1);
  if (world.affinity) for (const k of Object.keys(world.affinity)) world.affinity[k] = clamp(world.affinity[k], 0, 1);
  for (const room of world.rooms) if (typeof room.control === 'number') room.control = clamp(room.control, 0, 1);

  // C-2 のスロット保証 → A-1 のティック後フック → 再保証 →
  // A-5 のログ装飾（登録順に全プラグインを適用する）
  for (const e of log) finalizeEntry(world, e);
  for (const pl of pls) if (typeof pl.afterTick === 'function') pl.afterTick(world, log, ctx);
  for (const e of log) finalizeEntry(world, e);
  for (const pl of pls) {
    if (typeof pl.decorateLog !== 'function') continue;
    for (let i = 0; i < log.length; i++) {
      const r = pl.decorateLog(log[i], world, ctx);
      if (r && typeof r === 'object') log[i] = r;
    }
  }

  world.tick += 1;
  return log;
}

export function runTownDay(world, action, rng = Math.random, plugins = []) {
  const pls = pluginList(plugins);
  const dayLog = [];

  // 朝：自律進行＋予兆スキャン
  world._phase = 'morning';
  dayLog.push(...stepSocialWorld(world, [], rng, pls));
  const omens = [];
  if (action?.type === 'OBSERVE') {
    for (const f of Object.values(world.factions)) {
      const risky = f.lieutenantIds.find((lid) => {
        const lt = world.actors[lid];
        return lt.loyalty <= 0.30 && lt.ambition >= 0.70;
      });
      if (risky) omens.push(finalizeEntry(world, { kind: 'OMEN_COUP', factionId: f.id, lieutenantId: risky }));
    }
  }

  // 昼：プレイヤーの1手をイベントへ変換して投入
  world._phase = 'noon';
  const noonCtx = makeCtx(world, rng, 'noon');
  const noonEvents = [];
  if (action?.type === 'RUMOR') {
    const f = world.factions[action.factionId];
    if (f) {
      f.rumorStreak = (f.rumorStreak ?? 0) + 1;
      const lt = world.actors[action.lieutenantId ?? f.lieutenantIds[0]];
      if (lt) {
        lt.ambition = clamp(lt.ambition + 0.14, 0, 1);
        lt.loyalty = clamp(lt.loyalty - 0.10, 0, 1);
        // B-4：噂の対象になった幹部と長の間は少し冷える
        bumpAffinity(world, f.bossId, lt.id, -affinityRates(world).rumorTarget);
      }
      if (f.rumorStreak >= 3) {
        const boss = world.actors[f.bossId];
        boss.wrath = clamp(boss.wrath + 0.12, 0, 1);
        f.rumorStreak = 0;
        dayLog.push({ kind: 'BOSS_WRATH', factionId: f.id });
      }
    }
  } else if (action?.type === 'MEDIATE') {
    world.controlFrozen = true;
    const key = [action.factionA, action.factionB].sort().join(':');
    const cur = world.relations[key] ?? 0.4;
    // B-1：関係値が低い組ほど仲介が効きにくい。効き目 eff は関係値の
    // 上がり幅と、その日の凍結の強さ（部分凍結）の両方へ反映する。
    const eff = 0.4 + 0.6 * clamp(cur, 0, 1);
    world.freezeEffectiveness = eff;
    world.relations[key] = clamp(cur + 0.18 * eff, 0, 1);
    dayLog.push({ kind: 'MEDIATED', factionA: action.factionA, factionB: action.factionB });
  } else if (action?.type === 'ASSIST') {
    noonEvents.push({ type: 'ALLY_ASSISTED', factionId: action.factionId });
  } else if (action && typeof action.type === 'string') {
    // A-2：組み込みでない手はプラグインの actions へ回す。組み込みの
    // RUMOR / MEDIATE / ASSIST / OBSERVE は上書きできない。
    for (const pl of pls) {
      const h = pl.actions?.[action.type];
      if (typeof h === 'function') {
        const r = h(world, action, noonCtx);
        if (Array.isArray(r)) dayLog.push(...r); else if (r) dayLog.push(r);
      }
    }
  }

  dayLog.push(...stepSocialWorld(world, noonEvents, rng, pls));

  // 夜：決着ティック
  world._phase = 'night';
  dayLog.push(...stepSocialWorld(world, [], rng, pls));
  delete world.controlFrozen;
  delete world.freezeEffectiveness;
  delete world._phase;

  for (const e of dayLog) finalizeEntry(world, e);
  return { day: Math.floor(world.tick / 3), omens, log: dayLog };
}
