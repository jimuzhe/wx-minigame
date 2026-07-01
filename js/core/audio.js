"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.vibrationMgr = exports.audioMgr = void 0;
const assets_1 = require("./assets");
class AudioManager {
    constructor() {
        this.sfx = new Map();
        this.bgmCtx = null;
        this.bgmKey = '';
        this.muted = false;
        this.bgmVolume = 0.35;
        this.sfxVolumeScale = 1;
        this.lastPlayAt = new Map();
    }
    preload() {
        for (const [key, src] of assets_1.AUDIO_MANIFEST) {
            const ctx = wx.createInnerAudioContext();
            ctx.src = src;
            ctx.volume = 1;
            this.sfx.set(key, { ctx, src });
        }
    }
    setMuted(muted) {
        this.muted = muted;
        if (this.bgmCtx) {
            this.bgmCtx.volume = muted ? 0 : this.bgmVolume;
        }
    }
    isMuted() {
        return this.muted;
    }
    playBgm(key, loop = true, volume = 0.35) {
        if (this.bgmKey === key && this.bgmCtx) {
            this.bgmCtx.volume = this.muted ? 0 : volume;
            try {
                this.bgmCtx.play();
            }
            catch (e) { }
            return;
        }
        this.stopBgm();
        const entry = this.sfx.get(key);
        if (!entry)
            return;
        this.bgmKey = key;
        this.bgmVolume = volume;
        this.bgmCtx = entry.ctx;
        this.bgmCtx.loop = loop;
        this.bgmCtx.volume = this.muted ? 0 : volume;
        this.bgmCtx.play();
    }
    stopBgm() {
        if (this.bgmCtx) {
            this.bgmCtx.stop();
            this.bgmCtx = null;
            this.bgmKey = '';
        }
    }
    stopAll() {
        this.stopBgm();
    }
    play(key, volume = 0.4, rate = 1.0) {
        if (this.muted)
            return;
        const entry = this.sfx.get(key);
        if (!entry)
            return;
        if (entry.ctx === this.bgmCtx)
            return;
        const now = Date.now();
        const last = this.lastPlayAt.get(key) ?? 0;
        if (now - last < 40)
            return;
        this.lastPlayAt.set(key, now);
        try {
            entry.ctx.volume = Math.min(1, volume * this.sfxVolumeScale);
            entry.ctx.seek(0);
            entry.ctx.play();
        }
        catch (e) {
        }
    }
}
exports.audioMgr = new AudioManager();
class VibrationManager {
    constructor() {
        this.enabled = true;
        this.lastFireAt = 0;
    }
    setEnabled(enabled) {
        this.enabled = enabled;
    }
    isEnabled() {
        return this.enabled;
    }
    vibrate(type = 'medium') {
        if (!this.enabled)
            return;
        const now = Date.now();
        if (type === 'light' && now - this.lastFireAt < 120)
            return;
        if (type === 'light')
            this.lastFireAt = now;
        try {
            wx.vibrateShort({ type });
        }
        catch (e) { }
    }
}
exports.vibrationMgr = new VibrationManager();
