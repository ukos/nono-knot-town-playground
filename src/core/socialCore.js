/**
 * src/core/socialCore.js
 * ④ KNOT TOWN / ⑤ BORDER BLADE 共通コア（統合仕様書 v1.4 準拠）
 * DOM・描画ゼロの純粋 ES モジュール
 */

export const SAVE_KEY = 'bakumatsu_port_v01_save';

export const CARTRIDGE = {
  "actors": {
    "enomoto_h": {
      "ambition": 0.74,
      "fear": 0.15,
      "giftedItem": false,
      "id": "enomoto_h",
      "itemId": "blade_wave",
      "loyalty": 0.34,
      "name": "榎本 隼人",
      "respect": 0.35,
      "wrath": 0.15
    },
    "graham": {
      "ambition": 0.62,
      "fear": 0.2,
      "giftedItem": false,
      "id": "graham",
      "itemId": "coil_spring",
      "loyalty": 0.52,
      "name": "グレアム技師",
      "respect": 0.25,
      "wrath": 0.2
    },
    "ito_s": {
      "ambition": 0.48,
      "fear": 0.25,
      "giftedItem": false,
      "id": "ito_s",
      "itemId": "seal_cipher",
      "loyalty": 0.72,
      "name": "伊藤 静",
      "respect": 0.35,
      "wrath": 0.1
    },
    "katsura_m": {
      "ambition": 0.55,
      "fear": 0.2,
      "giftedItem": false,
      "id": "katsura_m",
      "itemId": "key_floodgate",
      "loyalty": 1.0,
      "name": "桂 宗一郎",
      "respect": 0.3,
      "wrath": 0.15
    },
    "kuroda": {
      "ambition": 0.45,
      "fear": 0.1,
      "giftedItem": false,
      "id": "kuroda",
      "itemId": "pass_iron",
      "loyalty": 1.0,
      "name": "黒田 鉄斎",
      "respect": 0.2,
      "wrath": 0.25
    },
    "saito_r": {
      "ambition": 0.28,
      "fear": 0.1,
      "giftedItem": false,
      "id": "saito_r",
      "itemId": "sheath_cold",
      "loyalty": 0.84,
      "name": "斉藤 律",
      "respect": 0.3,
      "wrath": 0.15
    },
    "serizawa_k": {
      "ambition": 0.76,
      "fear": 0.05,
      "giftedItem": false,
      "id": "serizawa_k",
      "itemId": "hook_lantern",
      "loyalty": 0.38,
      "name": "芹沢 源吾",
      "respect": 0.15,
      "wrath": 0.35
    },
    "takasugi_j": {
      "ambition": 0.8,
      "fear": 0.05,
      "giftedItem": false,
      "id": "takasugi_j",
      "itemId": "boots_salt",
      "loyalty": 0.44,
      "name": "高杉 甚内",
      "respect": 0.25,
      "wrath": 0.3
    },
    "vane": {
      "ambition": 0.7,
      "fear": 0.3,
      "giftedItem": false,
      "id": "vane",
      "itemId": "lens_prism",
      "loyalty": 1.0,
      "name": "ヴェイン商館長",
      "respect": 0.15,
      "wrath": 0.1
    }
  },
  "aiProfile": {
    "adaptationCap": {
      "boss": 0.72,
      "grunt": 0.25,
      "lieutenant": 0.5
    },
    "coupCooldownTicks": 12,
    "coupProbability": 0.18
  },
  "cartridgeId": "bakumatsu_port_v01",
  "display": {
    "actorLabel": "浪人",
    "currencyLabel": "両",
    "title": "幕末・霧の湊"
  },
  "era": "bakumatsu",
  "factions": {
    "choshu_guild": {
      "bossId": "katsura_m",
      "color": "#8c3b32",
      "coupCooldown": 0,
      "id": "choshu_guild",
      "lieutenantIds": [
        "takasugi_j",
        "ito_s"
      ],
      "name": "長州廻船組",
      "power": 1.0,
      "stance": "GUARD"
    },
    "kurofune_syndicate": {
      "bossId": "vane",
      "color": "#4f5a46",
      "coupCooldown": 0,
      "id": "kurofune_syndicate",
      "lieutenantIds": [
        "graham",
        "enomoto_h"
      ],
      "name": "黒船商館",
      "power": 1.05,
      "stance": "GUARD"
    },
    "shinsengai": {
      "bossId": "kuroda",
      "color": "#2f5d7c",
      "coupCooldown": 0,
      "id": "shinsengai",
      "lieutenantIds": [
        "serizawa_k",
        "saito_r"
      ],
      "name": "新撰会",
      "power": 1.15,
      "stance": "GUARD"
    }
  },
  "relations": {
    "choshu_guild:kurofune_syndicate": 0.52,
    "choshu_guild:shinsengai": 0.22,
    "kurofune_syndicate:shinsengai": 0.46
  },
  "rooms": [
    {
      "control": 0.68,
      "id": "north_gate",
      "ownerFactionId": "shinsengai",
      "place": "北の番所",
      "rivalFactionId": "choshu_guild"
    },
    {
      "control": 0.58,
      "id": "wharf_west",
      "ownerFactionId": "choshu_guild",
      "place": "西波止場",
      "rivalFactionId": "kurofune_syndicate"
    },
    {
      "control": 0.54,
      "id": "canal_lock",
      "ownerFactionId": "choshu_guild",
      "place": "運河の水門",
      "rivalFactionId": "shinsengai"
    },
    {
      "control": 0.62,
      "id": "concession",
      "ownerFactionId": "kurofune_syndicate",
      "place": "居留地石橋",
      "rivalFactionId": "shinsengai"
    }
  ],
  "templates": {
    "BETRAYAL": "{boss}が劣勢の{oldAlly}から手を引き、{newAlly}の荷揚げを黙認した。",
    "BOSS_HIDE": "{area}の{boss}は{place}の奥蔵へ引き、{lieutenant}に木戸を閉じさせた。",
    "BOSS_WRATH": "{area}の{boss}が刀の鯉口を切る。「{actor}の峰打ち、次は{place}で受けて立つ」",
    "COUP": "夜半の政変。{lieutenant}が{boss}を退け、{area}の印章を奪った。",
    "MEDIATED": "{factionA}と{factionB}の使いが茶屋で顔を合わせ、今宵の抜刀を見送った。",
    "OMEN_COUP": "{area}の詰所で{lieutenant}が{boss}の采配に眉をひそめた。",
    "PEACE_GIFT": "{area}の{boss}が礼を述べる。「{item}を預けよう。{place}は顔パスだ」"
  },
  "tick": 0
};

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function createInitialWorld(cartridge = CARTRIDGE) {
  return JSON.parse(JSON.stringify(cartridge));
}

export function renderDiffLine(templates, event, names = {}) {
  const tpl = templates?.[event?.kind] ?? '{area}で小さな騒ぎがあった。';
  return tpl.replace(/\{(\w+)\}/g, (_, k) => names[k] ?? event?.[k] ?? '');
}

export function stepSocialWorld(world, events = [], rng = Math.random) {
  const log = [];

  // 1. 外部イベント反映（④のプレイヤー介入・⑤の戦闘／通報結果）
  for (const ev of events) {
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

  // 2. 境界 control の緩やかな揺らぎと管轄反転
  // 圧力モデル（仕様書 v1.3、2026-12-12 ユーザー決定「共通コアに入れる」）：
  // 戦力差ドリフトへ、対抗勢力の圧力 -0.002/tick と rng による ±0.005 の
  // 揺らぎを加える。圧力が支配を少しずつ緩めるため、control が 1.0 に
  // 張り付いて街の動きが止まることがない。反転後は control 0.62 から
  // 再出発し、境界の攻防に周期が生まれる。rng は runTownDay へ渡された
  // ものをそのまま使い、同一シードでは再現可能（Math.random は使わない）。
  for (const room of world.rooms) {
    if (world.controlFrozen) continue;
    if (!room.rivalFactionId) continue;
    const ownerPower = world.factions[room.ownerFactionId]?.power ?? 1;
    const rivalPower = world.factions[room.rivalFactionId]?.power ?? 1;
    const drift = clamp((ownerPower - rivalPower) * 0.04 - 0.002 + (rng() * 2 - 1) * 0.005, -0.05, 0.05);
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

  // 3. 裏切り（寝返り／挑戦）と下克上（仕様書 v1.4、2026-12-12 ユーザー設計）
  // 「ボスが弱ったり悪に染まった時に、幹部の誰かがボスを裏切り、
  // 自分がボスになろうとする。敵対組織に寝返るか、ボスを倒そうとし、
  // ボスを倒せばその幹部がボスに、負ければボスに従順になる。」
  // 既存の下克上（COUP）はこの「挑戦が成功した結末」として統合し、
  // 引き金（忠誠の浸食）・寝返り型・決着判定・敗北時の従順化を補った。
  const coupProb = world.aiProfile?.coupProbability ?? 0.18;
  const coupCd = world.aiProfile?.coupCooldownTicks ?? 12;
  const totalRooms = Math.max(1, world.rooms.length);
  const ownedCount = (fid) => world.rooms.reduce((n, r) => n + (r.ownerFactionId === fid ? 1 : 0), 0);

  // 3a. 引き金：弱体（保有境界が1以下）または悪化（長の wrath >= 0.70＝
  // 暴君化）した勢力では、幹部の忠誠が毎ティックわずかに削れていく。
  // 削れた幹部はやがて予兆（OMEN_COUP）の条件へ近づき、裏切りの候補になる。
  for (const f of Object.values(world.factions)) {
    const boss = world.actors[f.bossId];
    const weak = ownedCount(f.id) <= 1;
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
    const stronger = Object.values(world.factions)
      .filter((g) => g.id !== f.id && ownedCount(g.id) > ownedCount(f.id))
      .sort((a, b) => ownedCount(b.id) - ownedCount(a.id) || b.power - a.power);
    if (stronger.length && rng() < 0.40) {
      // 寝返り：幹部が敵対勢力の幹部枠へ移る。元の勢力は幹部を1人失う。
      const target = stronger[0];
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
      // 上げる）。冷却期間のあいだ再挑戦の候補にはならない。
      rebel.loyalty = Math.max(rebel.loyalty, 0.78);
      rebel.ambition = clamp(rebel.ambition - 0.20, 0, 1);
      rebel.fear = clamp(rebel.fear + 0.20, 0, 1);
      rebel.betrayalCooldown = 60;
      f.coupCooldown = Math.ceil(coupCd / 2);
      log.push({ kind: 'BETRAYAL', form: 'challenge_failed', factionId: f.id, actorId: rebelId });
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

  world.tick += 1;
  return log;
}

export function runTownDay(world, action, rng = Math.random) {
  const dayLog = [];

  // 朝：自律進行＋予兆スキャン
  dayLog.push(...stepSocialWorld(world, [], rng));
  const omens = [];
  if (action?.type === 'OBSERVE') {
    for (const f of Object.values(world.factions)) {
      const risky = f.lieutenantIds.find((lid) => {
        const lt = world.actors[lid];
        return lt.loyalty <= 0.30 && lt.ambition >= 0.70;
      });
      if (risky) omens.push({ kind: 'OMEN_COUP', factionId: f.id, lieutenantId: risky });
    }
  }

  // 昼：プレイヤーの1手をイベントへ変換して投入
  const noonEvents = [];
  if (action?.type === 'RUMOR') {
    const f = world.factions[action.factionId];
    if (f) {
      f.rumorStreak = (f.rumorStreak ?? 0) + 1;
      const lt = world.actors[action.lieutenantId ?? f.lieutenantIds[0]];
      if (lt) {
        lt.ambition = clamp(lt.ambition + 0.14, 0, 1);
        lt.loyalty = clamp(lt.loyalty - 0.10, 0, 1);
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
    world.relations[key] = clamp((world.relations[key] ?? 0.4) + 0.18, 0, 1);
    dayLog.push({ kind: 'MEDIATED', factionA: action.factionA, factionB: action.factionB });
  } else if (action?.type === 'ASSIST') {
    noonEvents.push({ type: 'ALLY_ASSISTED', factionId: action.factionId });
  }

  dayLog.push(...stepSocialWorld(world, noonEvents, rng));

  // 夜：決着ティック
  dayLog.push(...stepSocialWorld(world, [], rng));
  delete world.controlFrozen;

  return { day: Math.floor(world.tick / 3), omens, log: dayLog };
}
