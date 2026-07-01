import { AUDIO_MANIFEST } from './assets';

interface AudioCtx {
  ctx: InnerAudioContext;
  src: string;
}

class AudioManager {
  private sfx: Map<string, AudioCtx> = new Map();
  private bgmCtx: InnerAudioContext | null = null;
  private bgmKey: string = '';
  private muted = false;
  private bgmVolume = 0.35;
  private sfxVolumeScale = 1;
  private lastPlayAt: Map<string, number> = new Map();

  preload(): void {
    for (const [key, src] of AUDIO_MANIFEST) {
      const ctx = wx.createInnerAudioContext();
      ctx.src = src;
      ctx.volume = 1;
      this.sfx.set(key, { ctx, src });
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.bgmCtx) {
      this.bgmCtx.volume = muted ? 0 : this.bgmVolume;
    }
  }

  isMuted() {
    return this.muted;
  }

  playBgm(key: string, loop = true, volume = 0.35) {
    if (this.bgmKey === key && this.bgmCtx) {
      // 微信 InnerAudioContext 没有 playing 属性，直接调整音量并续播
      this.bgmCtx.volume = this.muted ? 0 : volume;
      try { this.bgmCtx.play(); } catch (e) { /* ignore */ }
      return;
    }
    this.stopBgm();
    const entry = this.sfx.get(key);
    if (!entry) return;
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

  play(key: string, volume = 0.4, rate = 1.0) {
    if (this.muted) return;
    const entry = this.sfx.get(key);
    if (!entry) return;
    if (entry.ctx === this.bgmCtx) return; // 不把 bgm 当 sfx 播
    const now = Date.now();
    const last = this.lastPlayAt.get(key) ?? 0;
    if (now - last < 40) return; // 节流防短时重叠爆音
    this.lastPlayAt.set(key, now);
    try {
      entry.ctx.volume = Math.min(1, volume * this.sfxVolumeScale);
      entry.ctx.seek(0);
      entry.ctx.play();
    } catch (e) {
      // ignore
    }
  }
}

export const audioMgr = new AudioManager();

type VibrateType = 'heavy' | 'medium' | 'light';

// 震动反馈管理：仅在开关开启时触发 wx.vibrateShort
class VibrationManager {
  private enabled = true;
  private lastFireAt = 0;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  isEnabled() {
    return this.enabled;
  }

  // 触发短震动；fire 类型做 120ms 节流，避免连发过频
  vibrate(type: VibrateType = 'medium') {
    if (!this.enabled) return;
    const now = Date.now();
    if (type === 'light' && now - this.lastFireAt < 120) return;
    if (type === 'light') this.lastFireAt = now;
    try {
      wx.vibrateShort({ type });
    } catch (e) { /* ignore */ }
  }
}

export const vibrationMgr = new VibrationManager();
