"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSavedStars = getSavedStars;
exports.saveStars = saveStars;
exports.getTotalStars = getTotalStars;
exports.loadProfile = loadProfile;
exports.saveProfile = saveProfile;
exports.updateProfile = updateProfile;
exports.claimDailyReward = claimDailyReward;
exports.unlockCharacter = unlockCharacter;
exports.selectCharacter = selectCharacter;
exports.addBattleRewards = addBattleRewards;
exports.consumeItem = consumeItem;
exports.getVolume = getVolume;
exports.saveVolume = saveVolume;
exports.getVibration = getVibration;
exports.saveVibration = saveVibration;
const progression_1 = require("../systems/progression");
const STORAGE_KEY = 'pve_stage_stars';
const PROFILE_KEY = 'candy_duel_profile_v1';
const VOLUME_KEY = 'candy_volume_v1';
const VIBRATION_KEY = 'candy_vibration_v1';
function getSavedStars(stageId) {
    try {
        const raw = wx.getStorageSync(STORAGE_KEY);
        if (raw) {
            const data = JSON.parse(raw);
            return data[stageId] ?? 0;
        }
    }
    catch (e) {
    }
    return 0;
}
function saveStars(stageId, stars) {
    try {
        let raw = wx.getStorageSync(STORAGE_KEY) || '{}';
        const data = JSON.parse(raw);
        const existing = data[stageId] ?? 0;
        if (stars > existing) {
            data[stageId] = stars;
            wx.setStorageSync(STORAGE_KEY, JSON.stringify(data));
        }
    }
    catch (e) {
    }
}
function getTotalStars() {
    try {
        const raw = wx.getStorageSync(STORAGE_KEY);
        if (!raw)
            return 0;
        const data = JSON.parse(raw);
        return Object.keys(data).reduce((sum, key) => sum + (Number(data[key]) || 0), 0);
    }
    catch (e) {
        return 0;
    }
}
function normalizeProfile(raw) {
    const fallback = (0, progression_1.createDefaultProfile)();
    const merged = {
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
    merged.ownedCharacters = Array.from(new Set([...(merged.ownedCharacters || []), 'sugarBear']));
    if (!merged.ownedCharacters.includes(merged.selectedCharacterId)) {
        merged.selectedCharacterId = 'sugarBear';
    }
    for (const id of progression_1.ITEM_IDS) {
        merged.inventory[id] = Math.max(0, Math.floor(Number(merged.inventory[id] || 0)));
    }
    merged.coins = Math.max(0, Math.floor(Number(merged.coins || 0)));
    merged.rankPoints = Math.max(0, Math.floor(Number(merged.rankPoints || 0)));
    merged.rankedWins = Math.max(0, Math.floor(Number(merged.rankedWins || 0)));
    merged.rankedLosses = Math.max(0, Math.floor(Number(merged.rankedLosses || 0)));
    merged.casualMatches = Math.max(0, Math.floor(Number(merged.casualMatches || 0)));
    return merged;
}
function loadProfile() {
    try {
        const raw = wx.getStorageSync(PROFILE_KEY);
        if (raw)
            return normalizeProfile(JSON.parse(raw));
    }
    catch (e) {
    }
    const profile = (0, progression_1.createDefaultProfile)();
    saveProfile(profile);
    return profile;
}
function saveProfile(profile) {
    const normalized = normalizeProfile(profile);
    try {
        wx.setStorageSync(PROFILE_KEY, JSON.stringify(normalized));
    }
    catch (e) {
    }
    return normalized;
}
function updateProfile(mutator) {
    const profile = loadProfile();
    mutator(profile);
    return saveProfile(profile);
}
function claimDailyReward() {
    const key = (0, progression_1.todayKey)();
    const profile = loadProfile();
    if (profile.daily.lastCheckIn === key) {
        return { claimed: false, coins: 0, items: {}, profile };
    }
    const nextStreak = profile.daily.streak + 1;
    const coins = 120 + Math.min(6, nextStreak - 1) * 20;
    const items = nextStreak % 3 === 0
        ? { candyBomb: 1, rainbowDrop: 1 }
        : { heartGummy: 1, shieldPop: 1 };
    profile.daily.lastCheckIn = key;
    profile.daily.streak = nextStreak;
    profile.coins += coins;
    for (const id of Object.keys(items)) {
        profile.inventory[id] += items[id] || 0;
    }
    return { claimed: true, coins, items, profile: saveProfile(profile) };
}
function unlockCharacter(id) {
    const profile = loadProfile();
    const character = (0, progression_1.getCharacter)(id);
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
function selectCharacter(id) {
    const profile = loadProfile();
    if (!profile.ownedCharacters.includes(id)) {
        return { ok: false, reason: '请先解锁角色', profile };
    }
    profile.selectedCharacterId = id;
    return { ok: true, reason: '已切换出战角色', profile: saveProfile(profile) };
}
function addBattleRewards(coins, items = {}) {
    return updateProfile((profile) => {
        profile.coins += Math.max(0, coins);
        for (const id of Object.keys(items)) {
            profile.inventory[id] += items[id] || 0;
        }
    });
}
function consumeItem(id) {
    const profile = loadProfile();
    if ((profile.inventory[id] || 0) <= 0)
        return { ok: false, profile };
    profile.inventory[id] -= 1;
    return { ok: true, profile: saveProfile(profile) };
}
function getVolume() {
    try {
        const raw = wx.getStorageSync(VOLUME_KEY);
        if (raw !== '')
            return Number(raw);
    }
    catch (e) { }
    return 0.35;
}
function saveVolume(vol) {
    try {
        wx.setStorageSync(VOLUME_KEY, String(Math.max(0, Math.min(1, vol))));
    }
    catch (e) { }
}
function getVibration() {
    try {
        const raw = wx.getStorageSync(VIBRATION_KEY);
        if (raw !== '')
            return Number(raw);
    }
    catch (e) { }
    return 1;
}
function saveVibration(on) {
    try {
        wx.setStorageSync(VIBRATION_KEY, String(on === 0 ? 0 : 1));
    }
    catch (e) { }
}
