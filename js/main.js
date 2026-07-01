"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const gameScene_1 = require("./scenes/gameScene");
const assets_1 = require("./core/assets");
const audio_1 = require("./core/audio");
const constants_1 = require("./core/constants");
const pveConfig_1 = require("./systems/pveConfig");
const storage_1 = require("./core/storage");
const widgets_1 = require("./ui/widgets");
const widgets_2 = require("./ui/widgets");
const screens_1 = require("./ui/screens");
const storage_2 = require("./core/storage");
class Game {
    constructor() {
        this.canvas = wx.createCanvas();
        this.ctx = this.canvas.getContext('2d');
        this.scene = new gameScene_1.GameScene();
        this.hitMap = new widgets_2.UiHitMap();
        this.state = 'loading';
        this.howtoTab = 'rules';
        this.settleData = null;
        this.profile = (0, storage_2.loadProfile)();
        this.matching = null;
        this.paused = false;
        this.backpackOpen = false;
        this.volume = (0, storage_1.getVolume)();
        this.vibration = (0, storage_1.getVibration)();
        this.loadProgress = { loaded: 0, total: 0 };
        this.lastTime = 0;
        this.audioStarted = false;
        this.dpr = 1;
        this.scale = 1;
        this.offsetX = 0;
        this.offsetY = 0;
        this.loop = () => {
            const now = Date.now();
            const dt = this.lastTime === 0 ? 16 : Math.min(50, now - this.lastTime);
            this.lastTime = now;
            const ctx = this.ctx;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            ctx.setTransform(this.scale, 0, 0, this.scale, this.offsetX, this.offsetY);
            this.hitMap.reset();
            this.finishMatchingIfReady();
            switch (this.state) {
                case 'loading':
                    (0, screens_1.drawLoading)(ctx, this.loadProgress.loaded, this.loadProgress.total);
                    break;
                case 'menu':
                    (0, screens_1.drawMenu)(ctx, this.hitMap, this.profile);
                    break;
                case 'characters':
                    (0, screens_1.drawCharacterSelect)(ctx, this.hitMap, this.profile);
                    break;
                case 'matching':
                    (0, screens_1.drawMatchmaking)(ctx, this.hitMap, this.matching?.ranked ?? false, this.matching ? Date.now() - this.matching.startedAt : 0, this.matching?.matchedAt ?? null, this.matching?.countdown ?? 3, this.profile);
                    break;
                case 'stageSelect':
                    (0, screens_1.drawStageSelect)(ctx, this.hitMap);
                    break;
                case 'howto':
                    (0, screens_1.drawHowto)(ctx, this.howtoTab, this.hitMap);
                    break;
                case 'lobbySettings':
                    (0, screens_1.drawMenu)(ctx, this.hitMap, this.profile, false);
                    (0, screens_1.drawLobbySettings)(ctx, this.hitMap, this.volume, this.vibration);
                    break;
                case 'shop':
                    (0, screens_1.drawMenu)(ctx, this.hitMap, this.profile, false);
                    (0, screens_1.drawShop)(ctx, this.hitMap, this.profile);
                    break;
                case 'gift':
                    (0, screens_1.drawMenu)(ctx, this.hitMap, this.profile, false);
                    (0, screens_1.drawGift)(ctx, this.hitMap, this.profile);
                    break;
                case 'rank':
                    (0, screens_1.drawMenu)(ctx, this.hitMap, this.profile, false);
                    (0, screens_1.drawRank)(ctx, this.hitMap, this.profile);
                    break;
                case 'service':
                    (0, screens_1.drawMenu)(ctx, this.hitMap, this.profile, false);
                    (0, screens_1.drawService)(ctx, this.hitMap);
                    break;
                case 'playing':
                case 'settings':
                case 'settle':
                    if (!this.paused) {
                        this.scene.update(dt);
                    }
                    this.scene.render(ctx);
                    (0, screens_1.drawHud)(ctx, this.scene.duel, this.scene.currentStage, this.scene.muted, this.hitMap, this.profile, this.scene.skillUsed, this.scene.itemUsedThisTurn, this.state === 'playing' && !this.paused && !this.backpackOpen);
                    if (this.backpackOpen) {
                        const turn = this.scene.duel.turn;
                        const canAct = turn.activePlayer === 'left' && !turn.inputLocked && !this.scene.duel.winner;
                        (0, screens_1.drawBackpack)(ctx, this.hitMap, this.profile, this.scene.itemUsedThisTurn, canAct);
                    }
                    else if (this.state === 'settings') {
                        (0, screens_1.drawSettings)(ctx, this.hitMap);
                    }
                    else if (this.state === 'settle' && this.settleData) {
                        (0, screens_1.drawSettle)(ctx, this.settleData, this.hitMap);
                    }
                    break;
            }
            requestAnimationFrame(this.loop);
        };
        this.setupViewport();
        this.scene.setGameOverCallback((info) => this.onGameOver(info));
        this.startLoad();
        this.bindTouch();
        this.loop();
    }
    setupViewport() {
        const info = wx.getSystemInfoSync();
        this.dpr = info.pixelRatio || 1;
        this.canvas.width = Math.round(info.windowWidth * this.dpr);
        this.canvas.height = Math.round(info.windowHeight * this.dpr);
        const cw = this.canvas.width;
        const ch = this.canvas.height;
        this.scale = Math.min(cw / constants_1.GAME_WIDTH, ch / constants_1.GAME_HEIGHT);
        this.offsetX = (cw - constants_1.GAME_WIDTH * this.scale) / 2;
        this.offsetY = (ch - constants_1.GAME_HEIGHT * this.scale) / 2;
        constants_1.viewport.scale = this.scale;
        constants_1.viewport.offsetX = this.offsetX;
        constants_1.viewport.offsetY = this.offsetY;
        constants_1.viewport.visibleLeft = -this.offsetX / this.scale;
        constants_1.viewport.visibleRight = constants_1.GAME_WIDTH + this.offsetX / this.scale;
        constants_1.viewport.visibleTop = -this.offsetY / this.scale;
        constants_1.viewport.visibleBottom = constants_1.GAME_HEIGHT + this.offsetY / this.scale;
    }
    async startLoad() {
        audio_1.audioMgr.preload();
        audio_1.vibrationMgr.setEnabled(this.vibration !== 0);
        this.loadGameFonts();
        await (0, assets_1.loadAllImages)((loaded, total) => {
            this.loadProgress = { loaded, total };
        });
        this.state = 'menu';
        this.tryStartLobbyBgm();
    }
    loadGameFonts() {
        try {
            const family = wx.loadFont('assets/fonts/ZCOOLKuaiLe.ttf');
            console.log('[font] loaded, family =', JSON.stringify(family));
            if (family)
                (0, widgets_1.setGameFontFamily)(family);
        }
        catch (e) {
            console.warn('[font] loadFont error', e);
        }
    }
    tryStartLobbyBgm() {
        try {
            audio_1.audioMgr.playBgm('bgm-lobby', true, 0.35);
            this.audioStarted = true;
        }
        catch (e) {
        }
    }
    ensureAudio() {
        if (!this.audioStarted) {
            this.tryStartLobbyBgm();
        }
    }
    toLogical(clientX, clientY) {
        const cx = clientX * this.dpr;
        const cy = clientY * this.dpr;
        return {
            x: (cx - this.offsetX) / this.scale,
            y: (cy - this.offsetY) / this.scale,
        };
    }
    bindTouch() {
        wx.onTouchStart((e) => {
            this.ensureAudio();
            const t = e.touches[0];
            if (!t)
                return;
            const { x, y } = this.toLogical(t.clientX, t.clientY);
            this.onTouchStart(x, y);
        });
        wx.onTouchMove((e) => {
            const t = e.touches[0];
            if (!t)
                return;
            const { x, y } = this.toLogical(t.clientX, t.clientY);
            this.onTouchMove(x, y);
        });
        wx.onTouchEnd(() => {
            this.onTouchEnd();
        });
        wx.onTouchCancel(() => {
            this.onTouchEnd();
        });
    }
    onTouchStart(x, y) {
        if (this.state === 'playing' && !this.paused) {
            const btn = this.hitMap.hit(x, y);
            if (btn) {
                audio_1.audioMgr.play('sfx-click', 0.3);
                if (btn.action === 'moveLeft') {
                    if (this.scene.tapMove(-1))
                        this.scene.moveLeftHeld = true;
                    return;
                }
                if (btn.action === 'moveRight') {
                    if (this.scene.tapMove(1))
                        this.scene.moveRightHeld = true;
                    return;
                }
                this.handleAction(btn.action, btn.data);
                return;
            }
            this.scene.onPointerDown(x, y);
            return;
        }
        if (this.state === 'settings'
            || this.state === 'settle'
            || this.state === 'menu'
            || this.state === 'stageSelect'
            || this.state === 'howto'
            || this.state === 'characters'
            || this.state === 'matching'
            || this.state === 'lobbySettings'
            || this.state === 'shop'
            || this.state === 'gift'
            || this.state === 'rank'
            || this.state === 'service') {
            const btn = this.hitMap.hit(x, y);
            if (btn) {
                audio_1.audioMgr.play('sfx-click', 0.3);
                this.handleAction(btn.action, btn.data);
            }
        }
    }
    onTouchMove(x, y) {
        if (this.state === 'playing' && !this.paused) {
            this.scene.onPointerMove(x, y);
        }
    }
    onTouchEnd() {
        this.scene.moveLeftHeld = false;
        this.scene.moveRightHeld = false;
        if (this.state === 'playing' && !this.paused) {
            this.scene.onPointerUp();
        }
    }
    handleAction(action, data) {
        switch (action) {
            case 'pve':
                this.state = 'stageSelect';
                break;
            case 'pvp':
            case 'match':
                this.startMatching(false);
                break;
            case 'ranked':
                this.startMatching(true);
                break;
            case 'cancelMatch':
                this.matching = null;
                this.state = 'menu';
                break;
            case 'characters':
                this.state = 'characters';
                break;
            case 'friends':
                wx.showToast({ title: '好友对战即将上线', icon: 'none' });
                break;
            case 'backToMenuOnly':
                this.state = 'menu';
                break;
            case 'claimDaily': {
                const result = (0, storage_2.claimDailyReward)();
                this.profile = result.profile;
                wx.showToast({
                    title: result.claimed ? `签到 +${result.coins} 金币` : '今日已签到',
                    icon: 'none',
                });
                break;
            }
            case 'unlockCharacter': {
                const result = (0, storage_1.unlockCharacter)(data);
                this.profile = result.profile;
                wx.showToast({ title: result.reason, icon: result.ok ? 'success' : 'none' });
                break;
            }
            case 'selectCharacter': {
                const result = (0, storage_2.selectCharacter)(data);
                this.profile = result.profile;
                wx.showToast({ title: result.reason, icon: result.ok ? 'success' : 'none' });
                break;
            }
            case 'prevChar': {
                const owned = this.profile.ownedCharacters;
                const curIndex = owned.indexOf(this.profile.selectedCharacterId);
                if (curIndex !== -1 && owned.length > 1) {
                    const prevIndex = (curIndex - 1 + owned.length) % owned.length;
                    const targetId = owned[prevIndex];
                    const result = (0, storage_2.selectCharacter)(targetId);
                    this.profile = result.profile;
                }
                break;
            }
            case 'nextChar': {
                const owned = this.profile.ownedCharacters;
                const curIndex = owned.indexOf(this.profile.selectedCharacterId);
                if (curIndex !== -1 && owned.length > 1) {
                    const nextIndex = (curIndex + 1) % owned.length;
                    const targetId = owned[nextIndex];
                    const result = (0, storage_2.selectCharacter)(targetId);
                    this.profile = result.profile;
                }
                break;
            }
            case 'howto':
                this.howtoTab = 'rules';
                this.state = 'howto';
                break;
            case 'closeHowto':
                this.state = 'menu';
                break;
            case 'tab':
                this.howtoTab = data;
                break;
            case 'closeStageSelect':
                this.state = 'menu';
                break;
            case 'startStage':
                this.scene.startGame(data, this.profile.selectedCharacterId, 'pve');
                this.state = 'playing';
                this.paused = false;
                break;
            case 'openSettings':
                this.state = 'settings';
                this.paused = true;
                break;
            case 'closeSettings':
                this.state = 'playing';
                this.paused = false;
                break;
            case 'restartFromSettings':
                this.scene.restart();
                this.state = 'playing';
                this.paused = false;
                break;
            case 'backToMenuFromSettings':
                this.scene.backToMenu();
                this.state = 'menu';
                this.paused = false;
                break;
            case 'openLobbySettings':
                this.state = 'lobbySettings';
                this.volume = (0, storage_1.getVolume)();
                this.vibration = (0, storage_1.getVibration)();
                break;
            case 'closeLobbySettings':
                this.state = 'menu';
                break;
            case 'toggleSound': {
                const nowMuted = this.volume === 0;
                this.volume = nowMuted ? 1 : 0;
                (0, storage_1.saveVolume)(this.volume);
                this.scene.muted = this.volume === 0;
                audio_1.audioMgr.setMuted(this.volume === 0);
                break;
            }
            case 'toggleVibration': {
                const nowOff = this.vibration === 0;
                this.vibration = nowOff ? 1 : 0;
                (0, storage_1.saveVibration)(this.vibration);
                audio_1.vibrationMgr.setEnabled(this.vibration !== 0);
                if (this.vibration !== 0)
                    audio_1.vibrationMgr.vibrate('light');
                break;
            }
            case 'openShop':
                this.state = 'shop';
                break;
            case 'closeShop':
                this.state = 'menu';
                break;
            case 'openGift':
                this.state = 'gift';
                break;
            case 'closeGift':
                this.state = 'menu';
                break;
            case 'unlockChar': {
                const charId = data;
                const result = (0, storage_1.unlockCharacter)(charId);
                if (result.ok) {
                    this.profile = result.profile;
                    audio_1.audioMgr.play('sfx-click', 0.3);
                }
                break;
            }
            case 'nextStage':
                if (this.settleData) {
                    this.scene.startGame(this.settleData.stageId + 1, this.profile.selectedCharacterId, 'pve');
                    this.state = 'playing';
                    this.paused = false;
                    this.settleData = null;
                }
                break;
            case 'retryStage':
                if (this.settleData) {
                    this.scene.startGame(this.settleData.stageId, this.profile.selectedCharacterId, this.settleData.mode);
                    this.state = 'playing';
                    this.paused = false;
                    this.settleData = null;
                }
                break;
            case 'backToMenu':
                this.scene.backToMenu();
                this.state = 'menu';
                this.settleData = null;
                break;
            case 'toggleMute':
                this.scene.muted = !this.scene.muted;
                audio_1.audioMgr.setMuted(this.scene.muted);
                break;
            case 'useSkill':
                if (this.scene.useSkill()) {
                    audio_1.audioMgr.play('sfx-click', 0.25);
                }
                break;
            case 'openBackpack':
                this.backpackOpen = true;
                this.paused = true;
                break;
            case 'closeBackpack':
                this.backpackOpen = false;
                this.paused = false;
                break;
            case 'useItem': {
                const itemId = data;
                if (!itemId)
                    break;
                const consumed = (0, storage_2.consumeItem)(itemId);
                if (!consumed.ok) {
                    wx.showToast({ title: '道具数量不足', icon: 'none' });
                    break;
                }
                if (this.scene.useItem(itemId)) {
                    this.profile = consumed.profile;
                    this.backpackOpen = false;
                    this.paused = false;
                }
                else {
                    consumed.profile.inventory[itemId] += 1;
                    this.profile = (0, storage_2.saveProfile)(consumed.profile);
                }
                break;
            }
        }
    }
    startMatching(ranked) {
        this.matching = {
            ranked,
            startedAt: Date.now(),
            searchDurationMs: ranked ? 1500 : 1150,
            matchedAt: null,
            countdown: 3,
        };
        this.state = 'matching';
    }
    finishMatchingIfReady() {
        if (this.state !== 'matching' || !this.matching)
            return;
        const now = Date.now();
        const elapsed = now - this.matching.startedAt;
        if (!this.matching.matchedAt) {
            if (elapsed < this.matching.searchDurationMs)
                return;
            this.matching.matchedAt = now;
            audio_1.audioMgr.play('sfx-click', 0.4);
            audio_1.vibrationMgr.vibrate('medium');
            return;
        }
        const matchedElapsed = now - this.matching.matchedAt;
        const newCountdown = Math.max(0, 3 - Math.floor(matchedElapsed / 1000));
        if (newCountdown !== this.matching.countdown && newCountdown > 0) {
            audio_1.audioMgr.play('sfx-click', 0.3);
        }
        this.matching.countdown = newCountdown;
        if (this.matching.countdown > 0)
            return;
        const ranked = this.matching.ranked;
        const stageId = ranked ? Math.min(pveConfig_1.PVE_STAGES.length, Math.max(2, Math.floor((this.profile.rankPoints - 900) / 180) + 1)) : 2 + Math.floor(Math.random() * Math.min(3, pveConfig_1.PVE_STAGES.length - 1));
        this.scene.startGame(stageId, this.profile.selectedCharacterId, ranked ? 'ranked' : 'match');
        this.matching = null;
        this.state = 'playing';
        this.paused = false;
    }
    onGameOver(info) {
        let goldReward = 0;
        let rpReward = 0;
        if (info.winner === 'left') {
            if (info.mode === 'pve') {
                const stage = pveConfig_1.PVE_STAGES[info.stageId - 1];
                let stars = 1;
                if (stage) {
                    if (info.turnNumber <= stage.star3Turns)
                        stars = 3;
                    else if (info.turnNumber <= stage.star2Turns)
                        stars = 2;
                    const prev = (0, storage_1.getSavedStars)(info.stageId);
                    if (stars > prev)
                        (0, storage_1.saveStars)(info.stageId, stars);
                }
                const baseGolds = [50, 80, 100, 120, 150];
                const stageGold = baseGolds[info.stageId - 1] || 50;
                const starGold = stars * 15;
                goldReward = stageGold + starGold;
                const baseRps = [30, 50, 70, 90, 120];
                rpReward = baseRps[info.stageId - 1] || 30;
                this.profile.coins += goldReward;
                this.profile.rankPoints += rpReward;
                this.profile = (0, storage_2.saveProfile)(this.profile);
            }
            else if (info.mode === 'match') {
                goldReward = 60;
                rpReward = 0;
                this.profile.coins += goldReward;
                this.profile.casualMatches += 1;
                this.profile = (0, storage_2.saveProfile)(this.profile);
            }
            else if (info.mode === 'ranked') {
                goldReward = 95;
                rpReward = 32;
                this.profile.coins += goldReward;
                this.profile.rankPoints += rpReward;
                this.profile.rankedWins += 1;
                this.profile = (0, storage_2.saveProfile)(this.profile);
            }
        }
        else {
            if (info.mode === 'pve') {
                goldReward = 0;
                rpReward = info.winner === 'right' ? -10 : 0;
                this.profile.rankPoints = Math.max(0, this.profile.rankPoints + rpReward);
                this.profile = (0, storage_2.saveProfile)(this.profile);
            }
            else if (info.mode === 'match') {
                goldReward = 25;
                rpReward = 0;
                this.profile.coins += goldReward;
                this.profile.casualMatches += 1;
                this.profile = (0, storage_2.saveProfile)(this.profile);
            }
            else if (info.mode === 'ranked') {
                goldReward = 35;
                rpReward = info.winner === 'right' ? -22 : 6;
                this.profile.coins += goldReward;
                this.profile.rankPoints = Math.max(800, this.profile.rankPoints + rpReward);
                if (info.winner === 'right')
                    this.profile.rankedLosses += 1;
                this.profile = (0, storage_2.saveProfile)(this.profile);
            }
        }
        this.settleData = {
            winner: info.winner,
            stageId: info.stageId,
            turnNumber: info.turnNumber,
            mode: info.mode,
            goldReward,
            rpReward,
            profile: this.profile,
        };
        this.state = 'settle';
        this.backpackOpen = false;
        this.paused = false;
    }
}
const game = new Game();
