"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ITEM_IDS = exports.ITEMS = exports.CHARACTERS = void 0;
exports.defaultInventory = defaultInventory;
exports.createDefaultProfile = createDefaultProfile;
exports.getCharacter = getCharacter;
exports.getItem = getItem;
exports.rankName = rankName;
exports.todayKey = todayKey;
exports.CHARACTERS = [
    {
        id: 'sugarBear',
        name: '糖糖熊',
        title: '新手守卫',
        desc: '稳稳的糖霜护盾，适合推关。',
        colorA: '#ff8ab8',
        colorB: '#ffe071',
        unlockCost: 0,
        requiredStars: 0,
        aimSteps: 30,
        hpBonus: 8,
        shieldBonus: 1,
        damageBonus: 0,
        skillId: 'sugarGuard',
        skillName: '糖霜护盾',
        skillDesc: '本局一次，立即获得 1 层护盾。',
    },
    {
        id: 'marshmallowBunny',
        name: '棉花兔',
        title: '长线瞄准',
        desc: '瞄准线最长，容错高。',
        colorA: '#a9f0ff',
        colorB: '#ffffff',
        unlockCost: 420,
        requiredStars: 4,
        aimSteps: 38,
        hpBonus: 0,
        shieldBonus: 0,
        damageBonus: 0,
        skillId: 'gummyHeal',
        skillName: '软糖急救',
        skillDesc: '本局一次，回复 24 点生命。',
    },
    {
        id: 'puddingKnight',
        name: '布丁骑士',
        title: '重炮加成',
        desc: '命中角色伤害更高。',
        colorA: '#ffd26e',
        colorB: '#b879ff',
        unlockCost: 760,
        requiredStars: 8,
        aimSteps: 26,
        hpBonus: 14,
        shieldBonus: 0,
        damageBonus: 8,
        skillId: 'puddingCharge',
        skillName: '焦糖蓄力',
        skillDesc: '本回合炮弹力度直接拉满。',
    },
    {
        id: 'starCat',
        name: '星星猫',
        title: '连锁专家',
        desc: '能主动打出小范围星糖爆破。',
        colorA: '#8fd8ff',
        colorB: '#ff87d4',
        unlockCost: 1120,
        requiredStars: 12,
        aimSteps: 34,
        hpBonus: 0,
        shieldBonus: 0,
        damageBonus: 4,
        skillId: 'starBurst',
        skillName: '星糖爆破',
        skillDesc: '本局一次，清除墙体中最多 4 个普通色块。',
    },
    {
        id: 'pinkStar',
        name: '粉粉星',
        title: '甜美守护',
        desc: '粉色能量护盾，攻守兼备。',
        colorA: '#ffb8d4',
        colorB: '#ffffff',
        unlockCost: 1500,
        requiredStars: 16,
        aimSteps: 32,
        hpBonus: 10,
        shieldBonus: 2,
        damageBonus: 2,
        skillId: 'sugarGuard',
        skillName: '粉星护盾',
        skillDesc: '本局一次，获得 2 层护盾。',
    },
    {
        id: 'blueBerry',
        name: '蓝莓仔',
        title: '冰霜射手',
        desc: '冰蓝色的精准射手，伤害加成高。',
        colorA: '#7ec8f0',
        colorB: '#b8e6ff',
        unlockCost: 2000,
        requiredStars: 20,
        aimSteps: 36,
        hpBonus: -4,
        shieldBonus: 0,
        damageBonus: 12,
        skillId: 'puddingCharge',
        skillName: '冰霜蓄力',
        skillDesc: '本回合炮弹伤害翻倍。',
    },
    {
        id: 'matchaSauce',
        name: '抹茶酱',
        title: '治愈甜心',
        desc: '抹茶色的治愈师，回复能力最强。',
        colorA: '#8fd8a0',
        colorB: '#d4f0d8',
        unlockCost: 2500,
        requiredStars: 24,
        aimSteps: 30,
        hpBonus: 20,
        shieldBonus: 0,
        damageBonus: -2,
        skillId: 'gummyHeal',
        skillName: '抹茶回春',
        skillDesc: '本局一次，回复 40 点生命。',
    },
    {
        id: 'eggYolk',
        name: '蛋黄酥',
        title: '幸运之星',
        desc: '金黄色的幸运角色，金币获取加成。',
        colorA: '#ffd866',
        colorB: '#fff4c8',
        unlockCost: 3000,
        requiredStars: 28,
        aimSteps: 28,
        hpBonus: 6,
        shieldBonus: 1,
        damageBonus: 6,
        skillId: 'starBurst',
        skillName: '黄金爆破',
        skillDesc: '本局一次，清除墙体并获得 200 金币。',
    },
];
exports.ITEMS = [
    { id: 'candyBomb', name: '跳跳糖炸弹', shortName: '炸弹', desc: '清除墙体一小片色块。使用后结束本回合。', color: '#ff6b78', iconKey: 'block-bomb' },
    { id: 'heartGummy', name: '爱心软糖', shortName: '回血', desc: '回复 20 点生命。使用后结束本回合。', color: '#ff8fbd', iconKey: 'block-heal' },
    { id: 'shieldPop', name: '泡泡棒棒糖', shortName: '护盾', desc: '获得 1 层护盾。使用后结束本回合。', color: '#73d7ff' },
    { id: 'rainbowDrop', name: '彩虹糖滴', shortName: '变色', desc: '把当前炮弹变成最适合消除的颜色。使用后结束本回合。', color: '#a879ff', iconKey: 'block-rainbow' },
];
exports.ITEM_IDS = ['candyBomb', 'heartGummy', 'shieldPop', 'rainbowDrop'];
function defaultInventory() {
    return {
        candyBomb: 1,
        heartGummy: 2,
        shieldPop: 1,
        rainbowDrop: 1,
    };
}
function createDefaultProfile() {
    return {
        coins: 600,
        ownedCharacters: ['sugarBear'],
        selectedCharacterId: 'sugarBear',
        inventory: defaultInventory(),
        daily: {
            lastCheckIn: '',
            streak: 0,
        },
        rankPoints: 1000,
        rankedWins: 0,
        rankedLosses: 0,
        casualMatches: 0,
    };
}
function getCharacter(id) {
    return exports.CHARACTERS.find((c) => c.id === id) ?? exports.CHARACTERS[0];
}
function getItem(id) {
    return exports.ITEMS.find((i) => i.id === id) ?? exports.ITEMS[0];
}
function rankName(points) {
    if (points >= 1800)
        return '糖果王者';
    if (points >= 1500)
        return '钻石糖匠';
    if (points >= 1250)
        return '黄金甜心';
    if (points >= 1080)
        return '白银软糖';
    return '青铜糖豆';
}
function todayKey(now = new Date()) {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}
