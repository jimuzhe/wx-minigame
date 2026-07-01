import {
  CharacterId,
  ITEM_IDS,
  ItemId,
  PlayerProfile,
  createDefaultProfile,
  getCharacter,
  todayKey,
} from '../systems/progression';

const STORAGE_KEY = 'pve_stage_stars';
const PROFILE_KEY = 'candy_duel_profile_v1';
const VOLUME_KEY = 'candy_volume_v1';
const VIBRATION_KEY = 'candy_vibration_v1';

export function getSavedStars(stageId: number): number {
  try {
    const raw = wx.getStorageSync<string>(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw as string);
      return data[stageId] ?? 0;
    }
  } catch (e) {
    // ignore
  }
  return 0;
}

export function saveStars(stageId: number, stars: number): void {
  try {
    let raw = wx.getStorageSync<string>(STORAGE_KEY) || '{}';
    const data = JSON.parse(raw as string);
    const existing = data[stageId] ?? 0;
    if (stars > existing) {
      data[stageId] = stars;
      wx.setStorageSync(STORAGE_KEY, JSON.stringify(data));
    }
  } catch (e) {
    // ignore
  }
}

export function getTotalStars(): number {
  try {
    const raw = wx.getStorageSync<string>(STORAGE_KEY);
    if (!raw) return 0;
    const data = JSON.parse(raw as string);
    return Object.keys(data).reduce((sum, key) => sum + (Number(data[key]) || 0), 0);
  } catch (e) {
    return 0;
  }
}

function normalizeProfile(raw: Partial<PlayerProfile> | null): PlayerProfile {
  const fallback = createDefaultProfile();
  const merged: PlayerProfile = {
    ...fallback,
    ...(raw || {}),
    daily: {
      ...fallback.daily,
      ...(raw?.daily || {}),
    },
    inventory: {
      ...fallback.inventory,
      ...(raw?.inventory || {}),
    },
  };
  merged.ownedCharacters = Array.from(new Set([...(merged.ownedCharacters || []), 'sugarBear'])) as CharacterId[];
  if (!merged.ownedCharacters.includes(merged.selectedCharacterId)) {
    merged.selectedCharacterId = 'sugarBear';
  }
  for (const id of ITEM_IDS) {
    merged.inventory[id] = Math.max(0, Math.floor(Number(merged.inventory[id] || 0)));
  }
  merged.coins = Math.max(0, Math.floor(Number(merged.coins || 0)));
  merged.rankPoints = Math.max(0, Math.floor(Number(merged.rankPoints || 0)));
  merged.rankedWins = Math.max(0, Math.floor(Number(merged.rankedWins || 0)));
  merged.rankedLosses = Math.max(0, Math.floor(Number(merged.rankedLosses || 0)));
  merged.casualMatches = Math.max(0, Math.floor(Number(merged.casualMatches || 0)));
  return merged;
}

export function loadProfile(): PlayerProfile {
  try {
    const raw = wx.getStorageSync<string>(PROFILE_KEY);
    if (raw) return normalizeProfile(JSON.parse(raw as string));
  } catch (e) {
    // ignore invalid old profile
  }
  const profile = createDefaultProfile();
  saveProfile(profile);
  return profile;
}

export function saveProfile(profile: PlayerProfile): PlayerProfile {
  const normalized = normalizeProfile(profile);
  try {
    wx.setStorageSync(PROFILE_KEY, JSON.stringify(normalized));
  } catch (e) {
    // ignore
  }
  return normalized;
}

export function updateProfile(mutator: (profile: PlayerProfile) => void): PlayerProfile {
  const profile = loadProfile();
  mutator(profile);
  return saveProfile(profile);
}

export function claimDailyReward(): { claimed: boolean; coins: number; items: Partial<Record<ItemId, number>>; profile: PlayerProfile } {
  const key = todayKey();
  const profile = loadProfile();
  if (profile.daily.lastCheckIn === key) {
    return { claimed: false, coins: 0, items: {}, profile };
  }

  const nextStreak = profile.daily.streak + 1;
  const coins = 120 + Math.min(6, nextStreak - 1) * 20;
  const items: Partial<Record<ItemId, number>> = nextStreak % 3 === 0
    ? { candyBomb: 1, rainbowDrop: 1 }
    : { heartGummy: 1, shieldPop: 1 };

  profile.daily.lastCheckIn = key;
  profile.daily.streak = nextStreak;
  profile.coins += coins;
  for (const id of Object.keys(items) as ItemId[]) {
    profile.inventory[id] += items[id] || 0;
  }

  return { claimed: true, coins, items, profile: saveProfile(profile) };
}

export function unlockCharacter(id: CharacterId): { ok: boolean; reason: string; profile: PlayerProfile } {
  const profile = loadProfile();
  const character = getCharacter(id);
  if (profile.ownedCharacters.includes(id)) {
    profile.selectedCharacterId = id;
    return { ok: true, reason: '已切换角色', profile: saveProfile(profile) };
  }
  if (getTotalStars() < character.requiredStars) {
    return { ok: false, reason: `需要 ${character.requiredStars} 颗星星解锁`, profile };
  }
  if (profile.coins < character.unlockCost) {
    return { ok: false, reason: `金币不足，还差 ${character.unlockCost - profile.coins}`, profile };
  }
  profile.coins -= character.unlockCost;
  profile.ownedCharacters.push(id);
  profile.selectedCharacterId = id;
  return { ok: true, reason: '角色已解锁并出战', profile: saveProfile(profile) };
}

export function selectCharacter(id: CharacterId): { ok: boolean; reason: string; profile: PlayerProfile } {
  const profile = loadProfile();
  if (!profile.ownedCharacters.includes(id)) {
    return { ok: false, reason: '请先解锁角色', profile };
  }
  profile.selectedCharacterId = id;
  return { ok: true, reason: '已切换出战角色', profile: saveProfile(profile) };
}

export function addBattleRewards(coins: number, items: Partial<Record<ItemId, number>> = {}): PlayerProfile {
  return updateProfile((profile) => {
    profile.coins += Math.max(0, coins);
    for (const id of Object.keys(items) as ItemId[]) {
      profile.inventory[id] += items[id] || 0;
    }
  });
}

export function consumeItem(id: ItemId): { ok: boolean; profile: PlayerProfile } {
  const profile = loadProfile();
  if ((profile.inventory[id] || 0) <= 0) return { ok: false, profile };
  profile.inventory[id] -= 1;
  return { ok: true, profile: saveProfile(profile) };
}

export function getVolume(): number {
  try {
    const raw = wx.getStorageSync<string>(VOLUME_KEY);
    if (raw !== '') return Number(raw);
  } catch (e) { /* ignore */ }
  return 0.35;
}

export function saveVolume(vol: number): void {
  try {
    wx.setStorageSync(VOLUME_KEY, String(Math.max(0, Math.min(1, vol))));
  } catch (e) { /* ignore */ }
}

export function getVibration(): number {
  try {
    const raw = wx.getStorageSync<string>(VIBRATION_KEY);
    if (raw !== '') return Number(raw);
  } catch (e) { /* ignore */ }
  return 1; // 默认开启
}

export function saveVibration(on: number): void {
  try {
    wx.setStorageSync(VIBRATION_KEY, String(on === 0 ? 0 : 1));
  } catch (e) { /* ignore */ }
}
