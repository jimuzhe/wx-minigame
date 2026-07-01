import { GameScene, GameOverInfo } from './scenes/gameScene';
import { loadAllImages } from './core/assets';
import { audioMgr, vibrationMgr } from './core/audio';
import { GAME_HEIGHT, GAME_WIDTH, viewport } from './core/constants';
import { DuelSystem } from './systems/duel';
import { StageConfig, PVE_STAGES } from './systems/pveConfig';
import { PlayerSide } from './systems/types';
import { saveStars, getSavedStars, getVolume, saveVolume, getVibration, saveVibration, updateProfile, unlockCharacter } from './core/storage';
import { setGameFontFamily } from './ui/widgets';
import { UiHitMap } from './ui/widgets';
import { CharacterId, ItemId, PlayerProfile, rankName } from './systems/progression';
import {
  drawHud,
  drawHowto,
  drawLoading,
  drawCharacterSelect,
  drawMenu,
  drawMatchmaking,
  drawSettle,
  drawSettings,
  drawStageSelect,
  drawLobbySettings,
  drawBackpack,
  drawShop,
  drawGift,
  drawRank,
  drawService,
  HowtoTab,
  SettleData,
} from './ui/screens';
import {
  addBattleRewards,
  claimDailyReward,
  consumeItem,
  loadProfile,
  saveProfile,
  selectCharacter,
} from './core/storage';

type ScreenState = 'loading' | 'menu' | 'stageSelect' | 'howto' | 'characters' | 'matching' | 'playing' | 'settle' | 'settings' | 'lobbySettings' | 'shop' | 'gift' | 'rank' | 'service';

interface MatchingState {
  ranked: boolean;
  startedAt: number;
  searchDurationMs: number;
  matchedAt: number | null;
  countdown: number;
}

class Game {
  canvas: Canvas = wx.createCanvas() as unknown as Canvas;
  ctx: CanvasRenderingContext2D = this.canvas.getContext('2d') as CanvasRenderingContext2D;
  scene = new GameScene();
  hitMap = new UiHitMap();

  state: ScreenState = 'loading';
  howtoTab: HowtoTab = 'rules';
  settleData: SettleData | null = null;
  profile: PlayerProfile = loadProfile();
  matching: MatchingState | null = null;
  paused = false;
  backpackOpen = false;
  volume: number = getVolume();
  vibration: number = getVibration();

  loadProgress = { loaded: 0, total: 0 };
  lastTime = 0;
  audioStarted = false;

  // viewport
  dpr = 1;
  scale = 1;
  offsetX = 0;
  offsetY = 0;

  constructor() {
    this.setupViewport();
    this.scene.setGameOverCallback((info) => this.onGameOver(info));
    this.startLoad();
    this.bindTouch();
    this.loop();
  }

  setupViewport() {
    const info = wx.getSystemInfoSync();
    this.dpr = info.pixelRatio || 1;
    // 显式把主屏 canvas 的物理像素设为屏幕物理像素,避免默认尺寸宽高比错位导致画面被拉扁
    this.canvas.width = Math.round(info.windowWidth * this.dpr);
    this.canvas.height = Math.round(info.windowHeight * this.dpr);
    const cw = this.canvas.width;
    const ch = this.canvas.height;

    this.scale = Math.min(cw / GAME_WIDTH, ch / GAME_HEIGHT);
    this.offsetX = (cw - GAME_WIDTH * this.scale) / 2;
    this.offsetY = (ch - GAME_HEIGHT * this.scale) / 2;

    viewport.scale = this.scale;
    viewport.offsetX = this.offsetX;
    viewport.offsetY = this.offsetY;
    viewport.visibleLeft = -this.offsetX / this.scale;
    viewport.visibleRight = GAME_WIDTH + this.offsetX / this.scale;
    viewport.visibleTop = -this.offsetY / this.scale;
    viewport.visibleBottom = GAME_HEIGHT + this.offsetY / this.scale;
  }

  async startLoad() {
    audioMgr.preload();
    vibrationMgr.setEnabled(this.vibration !== 0);
    this.loadGameFonts();
    await loadAllImages((loaded, total) => {
      this.loadProgress = { loaded, total };
    });
    this.state = 'menu';
    this.tryStartLobbyBgm();
  }

  // 加载卡通游戏字体（微信小游戏通过 wx.loadFont 加载自定义字体文件，返回 family 名）
  loadGameFonts() {
    try {
      const family = wx.loadFont('assets/fonts/ZCOOLKuaiLe.ttf');
      console.log('[font] loaded, family =', JSON.stringify(family));
      if (family) setGameFontFamily(family);
    } catch (e) {
      console.warn('[font] loadFont error', e);
    }
  }

  tryStartLobbyBgm() {
    try {
      audioMgr.playBgm('bgm-lobby', true, 0.35);
      this.audioStarted = true;
    } catch (e) {
      // will retry on first touch
    }
  }

  ensureAudio() {
    if (!this.audioStarted) {
      this.tryStartLobbyBgm();
    }
  }

  // 屏幕坐标 -> 逻辑坐标
  toLogical(clientX: number, clientY: number): { x: number; y: number } {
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
      if (!t) return;
      const { x, y } = this.toLogical(t.clientX, t.clientY);
      this.onTouchStart(x, y);
    });
    wx.onTouchMove((e) => {
      const t = e.touches[0];
      if (!t) return;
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

  onTouchStart(x: number, y: number) {
    if (this.state === 'playing' && !this.paused) {
      // 先检查 HUD 按钮
      const btn = this.hitMap.hit(x, y);
      if (btn) {
        audioMgr.play('sfx-click', 0.3);
        if (btn.action === 'moveLeft') {
          if (this.scene.tapMove(-1)) this.scene.moveLeftHeld = true;
          return;
        }
        if (btn.action === 'moveRight') {
          if (this.scene.tapMove(1)) this.scene.moveRightHeld = true;
          return;
        }
        this.handleAction(btn.action, btn.data);
        return;
      }
      // 战场瞄准
      this.scene.onPointerDown(x, y);
      return;
    }

    if (
      this.state === 'settings'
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
      || this.state === 'service'
    ) {
      const btn = this.hitMap.hit(x, y);
      if (btn) {
        audioMgr.play('sfx-click', 0.3);
        this.handleAction(btn.action, btn.data);
      }
    }
  }

  onTouchMove(x: number, y: number) {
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

  handleAction(action: string, data?: any) {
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
        const result = claimDailyReward();
        this.profile = result.profile;
        wx.showToast({
          title: result.claimed ? `签到 +${result.coins} 金币` : '今日已签到',
          icon: 'none',
        });
        break;
      }
      case 'unlockCharacter': {
        const result = unlockCharacter(data as CharacterId);
        this.profile = result.profile;
        wx.showToast({ title: result.reason, icon: result.ok ? 'success' : 'none' });
        break;
      }
      case 'selectCharacter': {
        const result = selectCharacter(data as CharacterId);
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
          const result = selectCharacter(targetId);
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
          const result = selectCharacter(targetId);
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
        this.howtoTab = data as HowtoTab;
        break;
      case 'closeStageSelect':
        this.state = 'menu';
        break;
      case 'startStage':
        this.scene.startGame(data as number, this.profile.selectedCharacterId, 'pve');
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
        this.volume = getVolume();
        this.vibration = getVibration();
        break;
      case 'closeLobbySettings':
        this.state = 'menu';
        break;
      case 'toggleSound': {
        const nowMuted = this.volume === 0;
        this.volume = nowMuted ? 1 : 0;
        saveVolume(this.volume);
        this.scene.muted = this.volume === 0;
        audioMgr.setMuted(this.volume === 0);
        break;
      }
      case 'toggleVibration': {
        const nowOff = this.vibration === 0;
        this.vibration = nowOff ? 1 : 0;
        saveVibration(this.vibration);
        vibrationMgr.setEnabled(this.vibration !== 0);
        if (this.vibration !== 0) vibrationMgr.vibrate('light');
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
        const charId = data as CharacterId;
        const result = unlockCharacter(charId);
        if (result.ok) {
          this.profile = result.profile;
          audioMgr.play('sfx-click', 0.3);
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
        audioMgr.setMuted(this.scene.muted);
        break;
      case 'useSkill':
        if (this.scene.useSkill()) {
          audioMgr.play('sfx-click', 0.25);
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
        const itemId = data as ItemId;
        if (!itemId) break;
        const consumed = consumeItem(itemId);
        if (!consumed.ok) {
          wx.showToast({ title: '道具数量不足', icon: 'none' });
          break;
        }
        if (this.scene.useItem(itemId)) {
          this.profile = consumed.profile;
          this.backpackOpen = false;
          this.paused = false;
        } else {
          consumed.profile.inventory[itemId] += 1;
          this.profile = saveProfile(consumed.profile);
        }
        break;
      }
    }
  }

  startMatching(ranked: boolean) {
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
    if (this.state !== 'matching' || !this.matching) return;
    const now = Date.now();
    const elapsed = now - this.matching.startedAt;

    // 匹配搜索阶段
    if (!this.matching.matchedAt) {
      if (elapsed < this.matching.searchDurationMs) return;
      this.matching.matchedAt = now;
      audioMgr.play('sfx-click', 0.4);
      vibrationMgr.vibrate('medium');
      return;
    }

    // 匹配成功倒计时阶段
    const matchedElapsed = now - this.matching.matchedAt;
    const newCountdown = Math.max(0, 3 - Math.floor(matchedElapsed / 1000));
    if (newCountdown !== this.matching.countdown && newCountdown > 0) {
      audioMgr.play('sfx-click', 0.3);
    }
    this.matching.countdown = newCountdown;
    if (this.matching.countdown > 0) return;

    const ranked = this.matching.ranked;
    const stageId = ranked ? Math.min(PVE_STAGES.length, Math.max(2, Math.floor((this.profile.rankPoints - 900) / 180) + 1)) : 2 + Math.floor(Math.random() * Math.min(3, PVE_STAGES.length - 1));
    this.scene.startGame(stageId, this.profile.selectedCharacterId, ranked ? 'ranked' : 'match');
    this.matching = null;
    this.state = 'playing';
    this.paused = false;
  }

  onGameOver(info: GameOverInfo) {
    let goldReward = 0;
    let rpReward = 0;

    if (info.winner === 'left') {
      if (info.mode === 'pve') {
        const stage = PVE_STAGES[info.stageId - 1];
        let stars = 1;
        if (stage) {
          if (info.turnNumber <= stage.star3Turns) stars = 3;
          else if (info.turnNumber <= stage.star2Turns) stars = 2;
          const prev = getSavedStars(info.stageId);
          if (stars > prev) saveStars(info.stageId, stars);
        }
        
        // PVE 关卡金币与 RP 段位积分计算
        const baseGolds = [50, 80, 100, 120, 150];
        const stageGold = baseGolds[info.stageId - 1] || 50;
        const starGold = stars * 15;
        goldReward = stageGold + starGold;

        const baseRps = [30, 50, 70, 90, 120];
        rpReward = baseRps[info.stageId - 1] || 30;

        // 应用奖励并保存
        this.profile.coins += goldReward;
        this.profile.rankPoints += rpReward;
        this.profile = saveProfile(this.profile);
      } else if (info.mode === 'match') {
        goldReward = 60;
        rpReward = 0;
        this.profile.coins += goldReward;
        this.profile.casualMatches += 1;
        this.profile = saveProfile(this.profile);
      } else if (info.mode === 'ranked') {
        goldReward = 95;
        rpReward = 32;
        this.profile.coins += goldReward;
        this.profile.rankPoints += rpReward;
        this.profile.rankedWins += 1;
        this.profile = saveProfile(this.profile);
      }
    } else {
      // 挑战失败或平局
      if (info.mode === 'pve') {
        goldReward = 0;
        rpReward = info.winner === 'right' ? -10 : 0;
        this.profile.rankPoints = Math.max(0, this.profile.rankPoints + rpReward);
        this.profile = saveProfile(this.profile);
      } else if (info.mode === 'match') {
        goldReward = 25;
        rpReward = 0;
        this.profile.coins += goldReward;
        this.profile.casualMatches += 1;
        this.profile = saveProfile(this.profile);
      } else if (info.mode === 'ranked') {
        goldReward = 35;
        rpReward = info.winner === 'right' ? -22 : 6;
        this.profile.coins += goldReward;
        this.profile.rankPoints = Math.max(800, this.profile.rankPoints + rpReward);
        if (info.winner === 'right') this.profile.rankedLosses += 1;
        this.profile = saveProfile(this.profile);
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

  loop = () => {
    const now = Date.now();
    const dt = this.lastTime === 0 ? 16 : Math.min(50, now - this.lastTime);
    this.lastTime = now;

    const ctx = this.ctx;
    // clear full canvas
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // viewport transform
    ctx.setTransform(this.scale, 0, 0, this.scale, this.offsetX, this.offsetY);

    this.hitMap.reset();
    this.finishMatchingIfReady();

    switch (this.state) {
      case 'loading':
        drawLoading(ctx, this.loadProgress.loaded, this.loadProgress.total);
        break;
      case 'menu':
        drawMenu(ctx, this.hitMap, this.profile);
        break;
      case 'characters':
        drawCharacterSelect(ctx, this.hitMap, this.profile);
        break;
      case 'matching':
        drawMatchmaking(
          ctx, this.hitMap,
          this.matching?.ranked ?? false,
          this.matching ? Date.now() - this.matching.startedAt : 0,
          this.matching?.matchedAt ?? null,
          this.matching?.countdown ?? 3,
          this.profile,
        );
        break;
      case 'stageSelect':
        drawStageSelect(ctx, this.hitMap);
        break;
      case 'howto':
        drawHowto(ctx, this.howtoTab, this.hitMap);
        break;
      case 'lobbySettings':
        drawMenu(ctx, this.hitMap, this.profile, false);
        drawLobbySettings(ctx, this.hitMap, this.volume, this.vibration);
        break;
      case 'shop':
        drawMenu(ctx, this.hitMap, this.profile, false);
        drawShop(ctx, this.hitMap, this.profile);
        break;
      case 'gift':
        drawMenu(ctx, this.hitMap, this.profile, false);
        drawGift(ctx, this.hitMap, this.profile);
        break;
      case 'rank':
        drawMenu(ctx, this.hitMap, this.profile, false);
        drawRank(ctx, this.hitMap, this.profile);
        break;
      case 'service':
        drawMenu(ctx, this.hitMap, this.profile, false);
        drawService(ctx, this.hitMap);
        break;
      case 'playing':
      case 'settings':
      case 'settle':
        if (!this.paused) {
          this.scene.update(dt);
        }
        this.scene.render(ctx);
        drawHud(
          ctx,
          this.scene.duel,
          this.scene.currentStage,
          this.scene.muted,
          this.hitMap,
          this.profile,
          this.scene.skillUsed,
          this.scene.itemUsedThisTurn,
          this.state === 'playing' && !this.paused && !this.backpackOpen,
        );
        if (this.backpackOpen) {
          const turn = this.scene.duel.turn;
          const canAct = turn.activePlayer === 'left' && !turn.inputLocked && !this.scene.duel.winner;
          drawBackpack(ctx, this.hitMap, this.profile, this.scene.itemUsedThisTurn, canAct);
        } else if (this.state === 'settings') {
          drawSettings(ctx, this.hitMap);
        } else if (this.state === 'settle' && this.settleData) {
          drawSettle(ctx, this.settleData, this.hitMap);
        }
        break;
    }

    requestAnimationFrame(this.loop);
  };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const game = new Game();
