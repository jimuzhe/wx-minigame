"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AUDIO_MANIFEST = exports.EXPLOSION_FRAME_COUNT = exports.IMAGE_MANIFEST = exports.blockTextureUrls = exports.blockTextureKeys = void 0;
exports.loadImage = loadImage;
exports.loadAllImages = loadAllImages;
exports.getImage = getImage;
exports.blockTextureKeys = {
    red: 'block-red',
    blue: 'block-blue',
    green: 'block-green',
    yellow: 'block-yellow',
    purple: 'block-purple',
};
exports.blockTextureUrls = {
    red: 'assets/images/blocks/red.png',
    blue: 'assets/images/blocks/blue.png',
    green: 'assets/images/blocks/green.png',
    yellow: 'assets/images/blocks/yellow.png',
    purple: 'assets/images/blocks/purple.png',
};
exports.IMAGE_MANIFEST = [
    ['bg-grasslands', 'assets/images/backgrounds/grasslands.png'],
    ['bg-lobby', 'assets/images/backgrounds/lobby.png'],
    ['character-left-idle', 'assets/images/characters/left-idle.png'],
    ['character-left-walk-a', 'assets/images/characters/left-walk-a.png'],
    ['character-left-walk-b', 'assets/images/characters/left-walk-b.png'],
    ['character-left-throw', 'assets/images/characters/left-throw.png'],
    ['character-left-hurt', 'assets/images/characters/left-hurt.png'],
    ['character-left-duck', 'assets/images/characters/left-duck.png'],
    ['character-right-idle', 'assets/images/characters/right-idle.png'],
    ['character-right-walk-a', 'assets/images/characters/right-walk-a.png'],
    ['character-right-walk-b', 'assets/images/characters/right-walk-b.png'],
    ['character-right-throw', 'assets/images/characters/right-throw.png'],
    ['character-right-hurt', 'assets/images/characters/right-hurt.png'],
    ['character-right-duck', 'assets/images/characters/right-duck.png'],
    ['alien-pink', 'assets/images/characters/alien_pink.png'],
    ['alien-blue', 'assets/images/characters/alien_blue.png'],
    ['alien-green', 'assets/images/characters/alien_green.png'],
    ['alien-yellow', 'assets/images/characters/alien_yellow.png'],
    ['block-red', 'assets/images/blocks/red.png'],
    ['block-blue', 'assets/images/blocks/blue.png'],
    ['block-green', 'assets/images/blocks/green.png'],
    ['block-yellow', 'assets/images/blocks/yellow.png'],
    ['block-purple', 'assets/images/blocks/purple.png'],
    ['block-fortified', 'assets/images/blocks/fortified.png'],
    ['block-bomb', 'assets/images/blocks/bomb.png'],
    ['block-rainbow', 'assets/images/blocks/rainbow.png'],
    ['block-heal', 'assets/images/blocks/heal.png'],
    ['fx-star', 'assets/images/fx/star.png'],
    ['fx-spark', 'assets/images/fx/spark.png'],
    ['fx-smoke', 'assets/images/fx/smoke.png'],
    ['ui-coin', 'assets/images/ui/coin.png'],
    ['ui-coin-gold', 'assets/images/ui/coin_gold.png'],
    ['ui-lock', 'assets/images/ui/lock.png'],
    ['ui-rank-badge', 'assets/images/ui/rank_badge.png'],
    ['ui-settings', 'assets/images/ui/settings.png'],
    ['ui-speaker-off', 'assets/images/ui/speaker_off.png'],
    ['ui-speaker-on', 'assets/images/ui/speaker_on.png'],
    ['ui-star-inactive', 'assets/images/ui/star_inactive.png'],
    ['ui-weapon-cannon', 'assets/images/ui/weapon_cannon.png'],
    ['ui-weapon-laser', 'assets/images/ui/weapon_laser.png'],
    ['ui-weapon-slingshot', 'assets/images/ui/weapon_slingshot.png'],
    ['ui-medal-bronze', 'assets/images/ui/medals/bronze.png'],
    ['ui-medal-silver', 'assets/images/ui/medals/silver.png'],
    ['ui-medal-gold', 'assets/images/ui/medals/gold.png'],
    ['ui-heart-full', 'assets/images/ui/heart_full.png'],
    ['ui-heart-half', 'assets/images/ui/heart_half.png'],
    ['ui-heart-empty', 'assets/images/ui/heart_empty.png'],
    ['ui-arrow-left', 'assets/images/ui/arrow_blue_left.png'],
    ['ui-arrow-right', 'assets/images/ui/arrow_blue_right.png'],
    ['ui-arrow-circle-left', 'assets/images/ui/arrow_circle_left.png'],
    ['ui-arrow-circle-right', 'assets/images/ui/arrow_circle_right.png'],
    ['ui-button-blue', 'assets/images/ui/button_blue.png'],
    ['ui-nav-shop', 'assets/images/ui/nav_shop.png'],
    ['ui-nav-gift', 'assets/images/ui/nav_gift.png'],
    ['ui-nav-rank', 'assets/images/ui/nav_rank.png'],
    ['ui-nav-service', 'assets/images/ui/nav_service.png'],
    ['ui-nav-settings', 'assets/images/ui/nav_settings.png'],
    ...(Array.from({ length: 20 }, (_, i) => {
        const n = i.toString().padStart(2, '0');
        return [`fx-explosion-${n}`, `assets/images/fx/explosion/fire${n}.png`];
    })),
];
exports.EXPLOSION_FRAME_COUNT = 20;
exports.AUDIO_MANIFEST = [
    ['bgm', 'assets/audio/bgm.mp3'],
    ['bgm-lobby', 'assets/audio/lobby.mp3'],
    ['sfx-shoot', 'assets/audio/shoot.mp3'],
    ['sfx-explosion', 'assets/audio/explosion.mp3'],
    ['sfx-hit', 'assets/audio/hit.mp3'],
    ['sfx-turn', 'assets/audio/turn.mp3'],
    ['sfx-footstep', 'assets/audio/footstep.mp3'],
    ['sfx-block-land', 'assets/audio/block-land.mp3'],
    ['sfx-click', 'assets/audio/click.mp3'],
];
const imageCache = new Map();
function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = wx.createImage();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('load image failed: ' + src));
        img.src = src;
    });
}
async function loadAllImages(onProgress) {
    const total = exports.IMAGE_MANIFEST.length;
    let loaded = 0;
    const tasks = exports.IMAGE_MANIFEST.map(async ([key, src]) => {
        const img = await loadImage(src);
        imageCache.set(key, img);
        loaded += 1;
        onProgress?.(loaded, total);
    });
    await Promise.all(tasks);
}
function getImage(key) {
    const img = imageCache.get(key);
    if (!img)
        throw new Error('image not loaded: ' + key);
    return img;
}
