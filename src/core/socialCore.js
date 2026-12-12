/**
 * src/core/socialCore.js
 * ④ KNOT TOWN / ⑤ BORDER BLADE 共通コア（統合仕様書 v1.3 準拠）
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

  // 3. 稀な下克上判定（クールダウン付き）
  const coupProb = world.aiProfile?.coupProbability ?? 0.18;
  const coupCd = world.aiProfile?.coupCooldownTicks ?? 12;
  for (const f of Object.values(world.factions)) {
    if (f.coupCooldown > 0) {
      f.coupCooldown -= 1;
      continue;
    }
    const rebelId = f.lieutenantIds.find((lid) => {
      const lt = world.actors[lid];
      return lt.loyalty <= 0.22 && lt.ambition >= 0.78;
    });
    if (rebelId && rng() < coupProb) {
      const oldBossId = f.bossId;
      f.bossId = rebelId;
      f.lieutenantIds = f.lieutenantIds.map((id) => (id === rebelId ? oldBossId : id));
      f.coupCooldown = coupCd;
      world.actors[rebelId].loyalty = 0.65;
      log.push({ kind: 'COUP', factionId: f.id, oldBossId, newBossId: rebelId });
    }
  }

  // 4. 自然減衰（感情の永久張り付き防止）
  for (const actor of Object.values(world.actors)) {
    actor.wrath = clamp(actor.wrath * 0.96, 0, 1);
    actor.fear = clamp(actor.fear * 0.96, 0, 1);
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
