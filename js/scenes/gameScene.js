"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameScene = void 0;
const duel_1 = require("../systems/duel");
const wall_1 = require("../systems/wall");
const types_1 = require("../systems/types");
const pveConfig_1 = require("../systems/pveConfig");
const progression_1 = require("../systems/progression");
const constants_1 = require("../core/constants");
const audio_1 = require("../core/audio");
const physics_1 = require("../core/physics");
const tween_1 = require("../core/tween");
const renderer_1 = require("../core/renderer");
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const degToRad = (d) => (d * Math.PI) / 180;
const dist = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);
class GameScene {
    constructor() {
        this.duel = new duel_1.DuelSystem();
        this.scheduler = new tween_1.Scheduler();
        this.physics = new physics_1.PhysicsWorld();
        this.leftChar = (0, renderer_1.createCharacterVisual)('left');
        this.rightChar = (0, renderer_1.createCharacterVisual)('right');
        this.projectile = null;
        this.puffs = [];
        this.currentStage = null;
        this.battleMode = 'pve';
        this.selectedCharacter = (0, progression_1.getCharacter)('sugarBear');
        this.skillUsed = false;
        this.itemUsedThisTurn = false;
        this.gameStarted = false;
        this.muted = false;
        this.isCharging = false;
        this.chargeStartedAt = 0;
        this.chargePower = 0;
        this.moveCooldown = 0;
        this.isSettling = false;
        this.settleMessage = '';
        this.settleTimer = null;
        this.isAiThinking = false;
        this.aiRunId = 0;
        this.aiSequence = [];
        this.aiTimer = null;
        this.shakeUntil = 0;
        this.shakeIntensity = 0;
        this.lastActivePlayer = null;
        this.gameOverCallback = null;
        this.moveLeftHeld = false;
        this.moveRightHeld = false;
    }
    setGameOverCallback(cb) {
        this.gameOverCallback = cb;
    }
    startGame(stageId, characterId = 'sugarBear', mode = 'pve') {
        this.currentStage = pveConfig_1.PVE_STAGES.find((s) => s.id === stageId) || pveConfig_1.PVE_STAGES[0];
        this.battleMode = mode;
        this.selectedCharacter = (0, progression_1.getCharacter)(characterId);
        this.duel = new duel_1.DuelSystem(this.currentStage, {
            left: {
                hpBonus: this.selectedCharacter.hpBonus,
                shieldBonus: this.selectedCharacter.shieldBonus,
                damageBonus: this.selectedCharacter.damageBonus,
            },
            right: mode === 'ranked'
                ? { hpBonus: 8, shieldBonus: this.currentStage.id >= 3 ? 1 : 0, damageBonus: 4 }
                : {},
        });
        this.physics = new physics_1.PhysicsWorld();
        this.scheduler = new tween_1.Scheduler();
        this.projectile = null;
        this.puffs = [];
        this.isCharging = false;
        this.chargePower = 0;
        this.isSettling = false;
        this.isAiThinking = false;
        this.aiRunId += 1;
        this.skillUsed = false;
        this.itemUsedThisTurn = false;
        this.lastActivePlayer = null;
        this.aiSequence = [];
        if (this.aiTimer) {
            this.aiTimer.destroyed = true;
            this.aiTimer = null;
        }
        if (this.settleTimer) {
            this.settleTimer.destroyed = true;
            this.settleTimer = null;
        }
        this.gameStarted = true;
        this.resetCharacterPositions();
        this.leftChar.characterId = this.selectedCharacter.id;
        this.rightChar.characterId = mode === 'pve' ? undefined : 'puddingKnight';
        this.leftChar.currentAnim = 'idle';
        this.rightChar.currentAnim = 'idle';
        audio_1.audioMgr.stopBgm();
        audio_1.audioMgr.playBgm('bgm', true, 0.3);
    }
    restart() {
        if (this.currentStage)
            this.startGame(this.currentStage.id, this.selectedCharacter.id, this.battleMode);
    }
    backToMenu() {
        this.gameStarted = false;
        this.scheduler.clear();
        this.physics.clear();
        this.projectile = null;
        this.puffs = [];
        audio_1.audioMgr.stopBgm();
        audio_1.audioMgr.playBgm('bgm-lobby', true, 0.35);
    }
    resetCharacterPositions() {
        const lp = this.playerPosition('left');
        const rp = this.playerPosition('right');
        this.leftChar.x = lp.x;
        this.leftChar.y = lp.y;
        this.leftChar.baseY = lp.y;
        this.rightChar.x = rp.x;
        this.rightChar.y = rp.y;
        this.rightChar.baseY = rp.y;
    }
    playerPosition(side) {
        const state = this.duel.players[side];
        return {
            x: side === 'left' ? 130 + state.xOffset * constants_1.PLAYER_STEP : 800 + state.xOffset * constants_1.PLAYER_STEP,
            y: constants_1.GROUND_Y,
        };
    }
    shooterPosition() {
        const side = this.duel.turn.activePlayer;
        const player = this.playerPosition(side);
        return { x: player.x + (side === 'left' ? 28 : -28), y: player.y - 42 };
    }
    update(dtMs) {
        if (!this.gameStarted)
            return;
        const now = this.scheduler.now;
        this.scheduler.update(dtMs);
        const ap = this.duel.turn.activePlayer;
        if (ap !== this.lastActivePlayer) {
            this.lastActivePlayer = ap;
            if (ap === 'left')
                this.itemUsedThisTurn = false;
        }
        if (this.duel.tick(dtMs))
            this.fire();
        this.handleMoveInput(dtMs);
        this.updateChargePower();
        this.updateProjectile(dtMs / 1000);
        this.checkSettling();
        this.physics.update(dtMs / 1000, now);
        this.updateCharacters(dtMs);
        this.updatePuffs(now);
        this.checkAiTurn();
        this.updateChargeShake(now);
    }
    updateCharacters(dtMs) {
        const lp = this.playerPosition('left');
        const rp = this.playerPosition('right');
        this.leftChar.x = lp.x;
        this.leftChar.y = lp.y;
        this.leftChar.baseY = lp.y;
        this.rightChar.x = rp.x;
        this.rightChar.y = rp.y;
        this.rightChar.baseY = rp.y;
        const now = this.scheduler.now;
        for (const v of [this.leftChar, this.rightChar]) {
            if (v.currentAnim === 'walk' && now >= v.walkUntil) {
                v.currentAnim = 'idle';
            }
            if (v.currentAnim === 'hurt' && now >= v.hurtUntil) {
                v.currentAnim = 'idle';
                v.alpha = 1;
            }
            (0, renderer_1.updateCharacterVisual)(v, now, dtMs);
        }
    }
    updatePuffs(now) {
        this.puffs = this.puffs.filter((p) => now - p.bornAt < p.duration);
    }
    updateChargeShake(now) {
        const turn = this.duel.turn;
        if (turn.inputLocked || this.duel.winner) {
            this.leftChar.shakeY = 0;
            this.rightChar.shakeY = 0;
            return;
        }
        const active = turn.activePlayer === 'left' ? this.leftChar : this.rightChar;
        const inactive = turn.activePlayer === 'left' ? this.rightChar : this.leftChar;
        inactive.shakeY = 0;
        if (this.isCharging) {
            active.shakeY = Math.sin(now / 30) * 1.5;
        }
        else {
            active.shakeY = 0;
        }
    }
    tryMove(dir) {
        if (this.duel.turn.activePlayer !== 'left')
            return false;
        if (this.duel.turn.inputLocked || this.duel.winner || this.projectile)
            return false;
        const oldX = this.duel.players.left.xOffset;
        this.duel.movePlayer('left', dir);
        const newX = this.duel.players.left.xOffset;
        if (newX !== oldX) {
            this.playWalk(this.leftChar, 200);
            audio_1.audioMgr.play('sfx-footstep', 0.25);
            return true;
        }
        return false;
    }
    tapMove(dir) {
        const moved = this.tryMove(dir);
        if (moved)
            this.moveCooldown = 120;
        return moved;
    }
    handleMoveInput(dtMs) {
        if (this.duel.turn.activePlayer !== 'left' || this.duel.turn.inputLocked || this.duel.winner || this.projectile) {
            this.moveLeftHeld = false;
            this.moveRightHeld = false;
            return;
        }
        if (this.moveCooldown > 0)
            this.moveCooldown -= dtMs;
        if (this.moveCooldown <= 0) {
            let dir = null;
            if (this.moveLeftHeld)
                dir = -1;
            else if (this.moveRightHeld)
                dir = 1;
            if (dir !== null && this.tryMove(dir)) {
                this.moveCooldown = 120;
            }
        }
    }
    playWalk(v, lockMs) {
        if (v.currentAnim === 'hurt')
            return;
        v.currentAnim = 'walk';
        v.walkUntil = this.scheduler.now + lockMs;
    }
    playThrow(v) {
        if (v.currentAnim === 'hurt')
            return;
        v.currentAnim = 'throw';
        const recoilX = v.side === 'left' ? -8 : 8;
        this.scheduler.addTween({
            target: v,
            duration: 80,
            ease: tween_1.Ease.QuadOut,
            yoyo: true,
            hold: 60,
            props: { recoilX: { to: v.recoilX + recoilX } },
            onComplete: () => {
                v.recoilX = 0;
            },
        });
        this.scheduler.delayedCall(420, () => {
            if (v.currentAnim === 'throw') {
                v.currentAnim = 'idle';
            }
        });
    }
    triggerHurt(v) {
        v.currentAnim = 'hurt';
        v.hurtUntil = this.scheduler.now + 480;
        this.scheduler.delayedCall(500, () => {
            if (this.scheduler.now >= v.hurtUntil) {
                v.alpha = 1;
                v.currentAnim = 'idle';
            }
        });
    }
    onPointerDown(x, y) {
        if (this.duel.turn.inputLocked || this.duel.winner || this.projectile)
            return;
        if (this.duel.turn.activePlayer === 'right')
            return;
        this.isCharging = true;
        this.chargeStartedAt = this.scheduler.now;
        this.chargePower = constants_1.MIN_CHARGE_POWER;
        this.updateAim(x, y);
    }
    onPointerMove(x, y) {
        if (!this.isCharging)
            return;
        if (this.duel.turn.activePlayer === 'right')
            return;
        this.updateAim(x, y);
    }
    onPointerUp() {
        if (!this.isCharging)
            return;
        if (this.duel.turn.activePlayer === 'right')
            return;
        this.updateChargePower();
        this.isCharging = false;
        this.fire();
    }
    updateAim(px, py) {
        const origin = this.shooterPosition();
        const side = this.duel.turn.activePlayer;
        const horizontal = side === 'left' ? px - origin.x : origin.x - px;
        const vertical = origin.y - py;
        if (horizontal <= 0)
            return;
        const angle = clamp(Math.atan2(vertical, horizontal) * 180 / Math.PI, 0, 90);
        this.duel.setAim(angle, this.duel.turn.power);
    }
    updateChargePower() {
        if (!this.isCharging || this.duel.turn.inputLocked || this.duel.winner)
            return;
        const ratio = clamp((this.scheduler.now - this.chargeStartedAt) / constants_1.MAX_CHARGE_MS, 0, 1);
        const eased = Math.sin((ratio * Math.PI) / 2);
        this.chargePower = constants_1.MIN_CHARGE_POWER + eased * (100 - constants_1.MIN_CHARGE_POWER);
        this.duel.setAim(this.duel.turn.angle, this.chargePower);
    }
    useSkill() {
        if (!this.gameStarted || this.skillUsed || this.duel.winner)
            return false;
        if (this.duel.turn.activePlayer !== 'left' || this.duel.turn.inputLocked || this.projectile)
            return false;
        this.skillUsed = true;
        const left = this.duel.players.left;
        if (this.selectedCharacter.skillId === 'sugarGuard') {
            left.shield += 1;
            this.duel.turn.message = '糖霜护盾展开，获得 1 层护盾！';
            this.puff(this.leftChar.x, this.leftChar.y - 68, '#8ee7ff');
        }
        else if (this.selectedCharacter.skillId === 'gummyHeal') {
            left.hp = Math.min(left.maxHp, left.hp + 24);
            this.duel.turn.message = '软糖急救生效，回复 24 点生命！';
            this.puff(this.leftChar.x, this.leftChar.y - 68, '#ff8fbd');
        }
        else if (this.selectedCharacter.skillId === 'puddingCharge') {
            this.duel.setAim(this.duel.turn.angle, 100);
            this.duel.turn.message = '焦糖蓄力完成，本回合力度拉满！';
            this.puff(this.leftChar.x, this.leftChar.y - 68, '#ffd26e');
        }
        else {
            this.clearRandomBlocks(4, '星糖爆破清除了墙体中的糖块！');
        }
        audio_1.audioMgr.play('sfx-turn', 0.35);
        return true;
    }
    useItem(itemId) {
        if (!this.gameStarted || this.duel.winner)
            return false;
        if (this.duel.turn.activePlayer !== 'left' || this.duel.turn.inputLocked || this.projectile)
            return false;
        if (this.itemUsedThisTurn)
            return false;
        const left = this.duel.players.left;
        let message = '';
        if (itemId === 'heartGummy') {
            left.hp = Math.min(left.maxHp, left.hp + 20);
            message = '爱心软糖入口，回复 20 点生命！';
            this.duel.turn.message = message;
            this.puff(this.leftChar.x, this.leftChar.y - 68, '#ff8fbd');
        }
        else if (itemId === 'shieldPop') {
            left.shield += 1;
            message = '泡泡棒棒糖撑起了 1 层护盾！';
            this.duel.turn.message = message;
            this.puff(this.leftChar.x, this.leftChar.y - 68, '#73d7ff');
        }
        else if (itemId === 'rainbowDrop') {
            const best = this.bestQueueColor();
            this.duel.queues.left[0] = best;
            this.duel.turn.selectedColor = best;
            this.duel.turn.offers = this.duel.queues.left.slice(1, 4);
            message = `彩虹糖滴把当前炮弹调成${constants_1.COLOR_NAMES[best]}色！`;
            this.duel.turn.message = message;
            this.puff(this.leftChar.x + 30, this.leftChar.y - 58, '#a879ff');
        }
        else {
            this.clearRandomBlocks(5, '跳跳糖炸弹炸开了一片墙体！');
            message = '跳跳糖炸弹炸开了一片墙体！';
        }
        audio_1.audioMgr.play(itemId === 'candyBomb' ? 'sfx-explosion' : 'sfx-turn', 0.35);
        this.itemUsedThisTurn = true;
        this.endTurnAfterItem(message);
        return true;
    }
    endTurnAfterItem(message) {
        this.duel.turn.inputLocked = true;
        this.isCharging = false;
        const delay = 1000;
        this.scheduler.delayedCall(delay, () => {
            if (this.duel.winner)
                return;
            this.duel.endTurn(message);
            audio_1.audioMgr.play('sfx-turn', 0.24);
            if (this.duel.winner)
                this.handleGameOver(this.duel.winner);
        });
    }
    bestQueueColor() {
        const counts = {};
        for (const row of this.duel.wall) {
            for (const cell of row) {
                if (!cell || cell.special === 'stone')
                    continue;
                counts[cell.color] = (counts[cell.color] || 0) + 1;
            }
        }
        return Object.keys(counts).sort((a, b) => (counts[b] || 0) - (counts[a] || 0))[0] || this.duel.turn.selectedColor;
    }
    clearRandomBlocks(maxCount, message) {
        const cells = [];
        for (let r = 0; r < this.duel.wall.length; r++) {
            for (let c = 0; c < this.duel.wall[r].length; c++) {
                const cell = this.duel.wall[r][c];
                if (cell && cell.special !== 'stone')
                    cells.push({ row: r, col: c, cell });
            }
        }
        cells.sort((a, b) => b.row - a.row || Math.random() - 0.5);
        const picked = cells.slice(0, maxCount);
        picked.forEach(({ row, col }, index) => {
            const x = constants_1.WALL_X + col * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
            const y = constants_1.WALL_Y + row * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
            delete this.duel.wall[row][col];
            this.scheduler.delayedCall(index * 70, () => {
                this.puff(x, y, '#ffffff');
                audio_1.audioMgr.play('sfx-explosion', 0.22);
                audio_1.vibrationMgr.vibrate('heavy');
            });
        });
        this.duel.turn.message = message;
    }
    fire() {
        if (this.projectile || this.duel.turn.inputLocked || this.duel.winner)
            return;
        this.isCharging = false;
        const config = this.duel.beginShot();
        const origin = this.shooterPosition();
        const side = this.duel.turn.activePlayer;
        const direction = side === 'left' ? 1 : -1;
        const speed = config.power * 7.4;
        const radians = degToRad(config.angle);
        audio_1.audioMgr.play('sfx-shoot', 0.36);
        audio_1.vibrationMgr.vibrate('light');
        const activeChar = side === 'left' ? this.leftChar : this.rightChar;
        this.playThrow(activeChar);
        this.projectile = {
            x: origin.x,
            y: origin.y,
            age: 0,
            color: config.color,
        };
        this.projectile.vx = Math.cos(radians) * speed * direction;
        this.projectile.vy = -Math.sin(radians) * speed;
    }
    updateProjectile(dt) {
        if (!this.projectile)
            return;
        const p = this.projectile;
        const vx = p.vx;
        const vy = p.vy;
        p.age += dt;
        const prevX = p.x;
        const prevY = p.y;
        p.vy = vy + constants_1.GRAVITY * dt;
        const nextX = prevX + vx * dt;
        const nextY = prevY + p.vy * dt;
        const travel = Math.hypot(nextX - prevX, nextY - prevY);
        const steps = Math.max(1, Math.ceil(travel / (constants_1.BLOCK_SIZE * 0.45)));
        for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const sampleX = prevX + (nextX - prevX) * t;
            const sampleY = prevY + (nextY - prevY) * t;
            if (this.resolveProjectileAt(sampleX, sampleY, vx, p.vy)) {
                return;
            }
        }
        p.x = nextX;
        p.y = nextY;
    }
    resolveProjectileAt(x, y, vx, vy) {
        const p = this.projectile;
        if (!p)
            return false;
        for (const fb of this.physics.blocks) {
            if (dist(x, y, fb.x, fb.y) < constants_1.BLOCK_SIZE * 0.88) {
                const isMatching = fb.color === p.color;
                this.projectile = null;
                if (isMatching) {
                    this.eliminateMatchingCluster(null, null, fb, p.color);
                }
                else {
                    this.spawnFallenBlock(x, y, p.color, vx, vy);
                    this.endTurnAfterSettle(`${constants_1.COLOR_NAMES[p.color]}色炮弹击中地上色块，掉落翻滚。`);
                }
                return true;
            }
        }
        const hitCell = (0, wall_1.cellAtWallPoint)(this.duel.wall, x, y, constants_1.WALL_X, constants_1.WALL_Y, constants_1.BLOCK_SIZE);
        if (hitCell) {
            if (hitCell.special === 'stone') {
                this.projectile = null;
                this.spawnFallenBlock(x, y, p.color, vx, vy);
                this.endTurnAfterSettle(`击中坚硬石块，${constants_1.COLOR_NAMES[p.color]}色色块坠落。`);
                return true;
            }
            this.projectile = null;
            const candidates = [
                { row: hitCell.row, col: hitCell.col },
                { row: hitCell.row - 1, col: hitCell.col },
                { row: hitCell.row + 1, col: hitCell.col },
                { row: hitCell.row, col: hitCell.col - 1 },
                { row: hitCell.row, col: hitCell.col + 1 },
            ];
            const matchingCells = candidates.filter((n) => {
                const c = this.duel.wall[n.row]?.[n.col];
                return c && c.special !== 'stone' && (c.color === p.color || c.special === 'rainbow' || c.special === 'bomb');
            });
            if (matchingCells.length > 0) {
                this.eliminateMatchingClusterMulti(matchingCells, p.color);
            }
            else {
                const result = this.duel.resolveWall(hitCell.row, hitCell.col, p.color, x, y, constants_1.WALL_X, constants_1.WALL_Y, constants_1.BLOCK_SIZE);
                if (result.pastedCell) {
                    this.puff(x, y, '#' + types_1.COLOR_HEX[result.pastedCell.color].toString(16).padStart(6, '0'));
                    audio_1.audioMgr.play('sfx-turn', 0.35);
                    this.scheduler.delayedCall(500, () => {
                        this.duel.endTurn(result.message);
                        audio_1.audioMgr.play('sfx-turn', 0.24);
                    });
                }
                else {
                    this.spawnFallenBlock(x, y, p.color, vx, vy);
                    this.endTurnAfterSettle(`颜色不匹配，${constants_1.COLOR_NAMES[p.color]}色色块从墙上坠落。`);
                }
            }
            return true;
        }
        const smoke = this.smokeCellAtPoint(x, y);
        if (smoke && this.duel.isSmokeBlocked(smoke.row, smoke.col)) {
            this.projectile = null;
            this.finishShot(this.duel.resolveSmokeBlock(), x, y);
            audio_1.audioMgr.play('sfx-turn', 0.35);
            return true;
        }
        if (this.isBlockedByWallBoundary(x, y)) {
            this.projectile = null;
            this.finishShot(this.duel.resolveMiss(), x, y);
            return true;
        }
        const targetSide = this.duel.turn.activePlayer === 'left' ? 'right' : 'left';
        const target = this.playerPosition(targetSide);
        if (dist(x, y, target.x, target.y - 48) < 42) {
            this.projectile = null;
            const result = this.duel.resolvePlayerHit();
            this.finishShot(result, x, y);
            audio_1.audioMgr.play(result.shielded ? 'sfx-turn' : 'sfx-hit', 0.5);
            if (result.shielded)
                this.puff(target.x, target.y - 48, '#4aa8ff');
            else
                this.flashPlayer(targetSide);
            return true;
        }
        if (y > constants_1.GROUND_Y - constants_1.BLOCK_SIZE / 2) {
            this.projectile = null;
            this.spawnFallenBlock(x, constants_1.GROUND_Y - constants_1.BLOCK_SIZE / 2 - 2, p.color, vx, vy);
            this.endTurnAfterSettle(`炮弹未击中墙体，${constants_1.COLOR_NAMES[p.color]}色色块落到地上。`);
            return true;
        }
        if (x < -30 || x > constants_1.GAME_WIDTH + 30 || p.age > 5) {
            this.projectile = null;
            this.duel.resolveMiss();
            this.duel.endTurn('炮弹偏出边界。');
            if (this.duel.winner)
                this.handleGameOver(this.duel.winner);
            return true;
        }
        return false;
    }
    finishShot(result, x, y) {
        this.projectile = null;
        this.playResultFx(result, x, y);
        this.scheduler.delayedCall(Math.max(500, result.explosions.length * 90 + 350), () => {
            this.duel.endTurn(result.message);
            audio_1.audioMgr.play('sfx-turn', 0.24);
            if (this.duel.winner)
                this.handleGameOver(this.duel.winner);
        });
    }
    playResultFx(result, x, y) {
        if (result.pastedCell) {
            this.puff(x, y, '#' + types_1.COLOR_HEX[result.pastedCell.color].toString(16).padStart(6, '0'));
            audio_1.audioMgr.play('sfx-turn', 0.35);
            return;
        }
        if (result.explosions.length === 0) {
            this.puff(x, y, result.hitPlayer ? '#fff4a8' : '#b2b9c8');
            return;
        }
        for (const ev of result.explosions) {
            this.scheduler.delayedCall(ev.delay, () => {
                const cx = constants_1.WALL_X + ev.col * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                const cy = constants_1.WALL_Y + ev.row * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                this.puff(cx, cy, ev.special === 'heal' ? '#ff7db9' : '#ffffff');
                audio_1.audioMgr.play('sfx-explosion', 0.26);
                this.addShake(70, 0.0035);
                audio_1.vibrationMgr.vibrate('heavy');
            });
        }
    }
    puff(x, y, color) {
        this.puffs.push({
            x,
            y,
            color,
            bornAt: this.scheduler.now,
            duration: 260,
            type: 'circle',
            startScale: 1,
            endScale: 4,
        });
        this.puffs.push({
            x,
            y,
            color,
            bornAt: this.scheduler.now,
            duration: 320,
            type: 'star',
            startScale: 0.35,
            endScale: 0.9,
        });
        this.puffs.push({
            x,
            y,
            color,
            bornAt: this.scheduler.now,
            duration: 420,
            type: 'explosion',
            startScale: 0.55,
            endScale: 1.15,
        });
    }
    addShake(durationMs, intensity) {
        this.shakeUntil = Math.max(this.shakeUntil, this.scheduler.now + durationMs);
        this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    }
    getShakeOffset() {
        if (this.scheduler.now >= this.shakeUntil) {
            this.shakeIntensity = 0;
            return { x: 0, y: 0 };
        }
        const mag = this.shakeIntensity * 200;
        return { x: (Math.random() - 0.5) * mag, y: (Math.random() - 0.5) * mag };
    }
    flashPlayer(side) {
        const state = side === 'left' ? this.leftChar : this.rightChar;
        this.triggerHurt(state);
    }
    isBlockedByWallBoundary(x, y) {
        const insideWallColumn = x >= constants_1.WALL_X && x <= constants_1.WALL_X + wall_1.WALL_COLS * constants_1.BLOCK_SIZE;
        const belowBreakableMatrix = y > constants_1.WALL_Y + wall_1.WALL_ROWS * constants_1.BLOCK_SIZE;
        return insideWallColumn && belowBreakableMatrix && y < constants_1.GROUND_Y;
    }
    smokeCellAtPoint(x, y) {
        const col = Math.floor((x - constants_1.WALL_X) / constants_1.BLOCK_SIZE);
        const row = Math.floor((y - constants_1.WALL_Y) / constants_1.BLOCK_SIZE);
        if (row < 0 || col < 0 || row >= wall_1.WALL_ROWS || col >= wall_1.WALL_COLS)
            return null;
        return this.duel.activeSmokeCells().find((c) => c.row === row && c.col === col) ?? null;
    }
    spawnFallenBlock(x, y, color, vx, vy) {
        const block = {
            x,
            y,
            vx: vx * 0.4,
            vy: vy * 0.4 - 120,
            angle: 0,
            angularVel: (Math.random() - 0.5) * 8,
            color,
            settled: false,
            lastCollideAt: 0,
            onCollide: () => {
                const speed = Math.hypot(block.vx, block.vy);
                if (speed > 60) {
                    audio_1.audioMgr.play('sfx-block-land', Math.min(0.24, speed * 0.001));
                }
            },
        };
        this.physics.add(block);
        audio_1.audioMgr.play('sfx-turn', 0.3);
    }
    endTurnAfterSettle(message) {
        this.isSettling = true;
        this.settleMessage = message;
        if (this.settleTimer)
            this.settleTimer.destroyed = true;
        this.settleTimer = this.scheduler.delayedCall(1800, () => {
            if (this.isSettling)
                this.executeEndTurn();
        });
    }
    executeEndTurn() {
        this.isSettling = false;
        if (this.settleTimer) {
            this.settleTimer.destroyed = true;
            this.settleTimer = null;
        }
        this.duel.endTurn(this.settleMessage);
        audio_1.audioMgr.play('sfx-turn', 0.24);
        if (this.duel.winner)
            this.handleGameOver(this.duel.winner);
    }
    checkSettling() {
        if (!this.isSettling)
            return;
        if (this.physics.allSettled()) {
            this.executeEndTurn();
        }
    }
    eliminateMatchingCluster(gridRow, gridCol, startFallen, projectileColor) {
        audio_1.vibrationMgr.vibrate('medium');
        const explosions = [];
        const gridToClear = [];
        const fallenToClear = new Set();
        const visitedKeys = new Set();
        const queue = [];
        if (gridRow !== null && gridCol !== null) {
            queue.push({ type: 'grid', row: gridRow, col: gridCol });
            visitedKeys.add(`grid:${gridRow}:${gridCol}`);
        }
        else if (startFallen !== null) {
            queue.push({ type: 'fallen', fallenBlock: startFallen });
            visitedKeys.add(`fallen:${startFallen.x}:${startFallen.y}`);
        }
        while (queue.length > 0) {
            const current = queue.shift();
            if (current.type === 'grid') {
                const r = current.row;
                const c = current.col;
                const cell = this.duel.wall[r]?.[c];
                if (!cell)
                    continue;
                gridToClear.push({ row: r, col: c });
                const neighbors = [
                    { row: r - 1, col: c },
                    { row: r + 1, col: c },
                    { row: r, col: c - 1 },
                    { row: r, col: c + 1 },
                ];
                for (const n of neighbors) {
                    const key = `grid:${n.row}:${n.col}`;
                    if (!visitedKeys.has(key)) {
                        const nextCell = this.duel.wall[n.row]?.[n.col];
                        if (nextCell && nextCell.special !== 'stone' && (nextCell.color === projectileColor || nextCell.special === 'rainbow')) {
                            visitedKeys.add(key);
                            queue.push({ type: 'grid', row: n.row, col: n.col });
                        }
                    }
                }
                const cellX = constants_1.WALL_X + c * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                const cellY = constants_1.WALL_Y + r * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                for (const fb of this.physics.blocks) {
                    const key = `fallen:${fb.x}:${fb.y}`;
                    if (!visitedKeys.has(key) && fb.color === projectileColor) {
                        if (dist(cellX, cellY, fb.x, fb.y) < constants_1.BLOCK_SIZE * 1.25) {
                            visitedKeys.add(key);
                            queue.push({ type: 'fallen', fallenBlock: fb });
                        }
                    }
                }
            }
            else {
                const fb = current.fallenBlock;
                fallenToClear.add(fb);
                for (let r = 0; r < this.duel.wall.length; r++) {
                    for (let c = 0; c < this.duel.wall[r].length; c++) {
                        const cell = this.duel.wall[r][c];
                        if (!cell)
                            continue;
                        const key = `grid:${r}:${c}`;
                        if (!visitedKeys.has(key) && cell.special !== 'stone' && (cell.color === projectileColor || cell.special === 'rainbow')) {
                            const cellX = constants_1.WALL_X + c * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                            const cellY = constants_1.WALL_Y + r * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                            if (dist(fb.x, fb.y, cellX, cellY) < constants_1.BLOCK_SIZE * 1.25) {
                                visitedKeys.add(key);
                                queue.push({ type: 'grid', row: r, col: c });
                            }
                        }
                    }
                }
                for (const otherFb of this.physics.blocks) {
                    const key = `fallen:${otherFb.x}:${otherFb.y}`;
                    if (!visitedKeys.has(key) && otherFb.color === projectileColor) {
                        if (dist(fb.x, fb.y, otherFb.x, otherFb.y) < constants_1.BLOCK_SIZE * 1.25) {
                            visitedKeys.add(key);
                            queue.push({ type: 'fallen', fallenBlock: otherFb });
                        }
                    }
                }
            }
        }
        let hasBomb = false;
        gridToClear.forEach(({ row, col }) => {
            const cell = this.duel.wall[row]?.[col];
            if (cell && cell.special === 'bomb')
                hasBomb = true;
        });
        if (hasBomb) {
            const bombPositions = [];
            gridToClear.forEach(({ row, col }) => {
                const cell = this.duel.wall[row]?.[col];
                if (cell && cell.special === 'bomb') {
                    bombPositions.push({ x: constants_1.WALL_X + col * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2, y: constants_1.WALL_Y + row * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2 });
                }
            });
            bombPositions.forEach((pos) => {
                for (let r = 0; r < this.duel.wall.length; r++) {
                    for (let c = 0; c < this.duel.wall[r].length; c++) {
                        const cell = this.duel.wall[r][c];
                        if (!cell)
                            continue;
                        const cellX = constants_1.WALL_X + c * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                        const cellY = constants_1.WALL_Y + r * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                        if (dist(pos.x, pos.y, cellX, cellY) < constants_1.BLOCK_SIZE * 1.9) {
                            const key = `grid:${r}:${c}`;
                            if (!visitedKeys.has(key)) {
                                const targetCell = this.duel.wall[r]?.[c];
                                if (targetCell && targetCell.special !== 'stone') {
                                    visitedKeys.add(key);
                                    gridToClear.push({ row: r, col: c });
                                }
                            }
                        }
                    }
                }
                for (const fb of this.physics.blocks) {
                    if (dist(pos.x, pos.y, fb.x, fb.y) < constants_1.BLOCK_SIZE * 1.9) {
                        fallenToClear.add(fb);
                    }
                }
            });
        }
        let hasHeal = false;
        gridToClear.forEach(({ row, col }) => {
            const cell = this.duel.wall[row]?.[col];
            if (cell && cell.special === 'heal')
                hasHeal = true;
        });
        if (hasHeal) {
            const active = this.duel.players[this.duel.turn.activePlayer];
            active.hp = Math.min(active.maxHp, active.hp + 10);
        }
        if (gridToClear.length + fallenToClear.size >= 3) {
            this.duel.players[this.duel.turn.activePlayer].shield = 1;
        }
        let explosionCount = 0;
        gridToClear.forEach(({ row, col }) => {
            const cell = this.duel.wall[row]?.[col];
            if (cell) {
                const cx = constants_1.WALL_X + col * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                const cy = constants_1.WALL_Y + row * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                explosions.push({ x: cx, y: cy, delay: explosionCount * 80 });
                explosionCount++;
                delete this.duel.wall[row][col];
            }
        });
        const remainingBlocks = this.physics.blocks.filter((fb) => {
            if (fallenToClear.has(fb)) {
                explosions.push({ x: fb.x, y: fb.y, delay: explosionCount * 80 });
                explosionCount++;
                return false;
            }
            return true;
        });
        this.physics.blocks = remainingBlocks;
        for (const exp of explosions) {
            this.scheduler.delayedCall(exp.delay, () => {
                this.puff(exp.x, exp.y, '#ffffff');
                audio_1.audioMgr.play('sfx-explosion', 0.26);
                this.addShake(70, 0.0035);
                audio_1.vibrationMgr.vibrate('heavy');
            });
        }
        const message = `连锁消除 ×${explosions.length}！`;
        this.scheduler.delayedCall(Math.max(500, explosions.length * 80 + 350), () => {
            this.duel.endTurn(message);
            audio_1.audioMgr.play('sfx-turn', 0.24);
            if (this.duel.winner)
                this.handleGameOver(this.duel.winner);
        });
    }
    eliminateMatchingClusterMulti(startCells, projectileColor) {
        audio_1.vibrationMgr.vibrate('medium');
        const explosions = [];
        const gridToClear = [];
        const fallenToClear = new Set();
        const visitedKeys = new Set();
        const queue = [];
        for (const sc of startCells) {
            const key = `grid:${sc.row}:${sc.col}`;
            if (!visitedKeys.has(key)) {
                visitedKeys.add(key);
                queue.push({ type: 'grid', row: sc.row, col: sc.col });
            }
        }
        while (queue.length > 0) {
            const current = queue.shift();
            if (current.type === 'grid') {
                const r = current.row;
                const c = current.col;
                const cell = this.duel.wall[r]?.[c];
                if (!cell)
                    continue;
                gridToClear.push({ row: r, col: c });
                const neighbors = [
                    { row: r - 1, col: c },
                    { row: r + 1, col: c },
                    { row: r, col: c - 1 },
                    { row: r, col: c + 1 },
                ];
                for (const n of neighbors) {
                    const key = `grid:${n.row}:${n.col}`;
                    if (!visitedKeys.has(key)) {
                        const nextCell = this.duel.wall[n.row]?.[n.col];
                        if (nextCell && nextCell.special !== 'stone' && (nextCell.color === projectileColor || nextCell.special === 'rainbow')) {
                            visitedKeys.add(key);
                            queue.push({ type: 'grid', row: n.row, col: n.col });
                        }
                    }
                }
                const cellX = constants_1.WALL_X + c * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                const cellY = constants_1.WALL_Y + r * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                for (const fb of this.physics.blocks) {
                    const key = `fallen:${fb.x}:${fb.y}`;
                    if (!visitedKeys.has(key) && fb.color === projectileColor) {
                        if (dist(cellX, cellY, fb.x, fb.y) < constants_1.BLOCK_SIZE * 1.25) {
                            visitedKeys.add(key);
                            queue.push({ type: 'fallen', fallenBlock: fb });
                        }
                    }
                }
            }
            else {
                const fb = current.fallenBlock;
                fallenToClear.add(fb);
                for (let r = 0; r < this.duel.wall.length; r++) {
                    for (let c = 0; c < this.duel.wall[r].length; c++) {
                        const cell = this.duel.wall[r][c];
                        if (!cell)
                            continue;
                        const key = `grid:${r}:${c}`;
                        if (!visitedKeys.has(key) && cell.special !== 'stone' && (cell.color === projectileColor || cell.special === 'rainbow')) {
                            const cellX = constants_1.WALL_X + c * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                            const cellY = constants_1.WALL_Y + r * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                            if (dist(fb.x, fb.y, cellX, cellY) < constants_1.BLOCK_SIZE * 1.25) {
                                visitedKeys.add(key);
                                queue.push({ type: 'grid', row: r, col: c });
                            }
                        }
                    }
                }
                for (const otherFb of this.physics.blocks) {
                    const key = `fallen:${otherFb.x}:${otherFb.y}`;
                    if (!visitedKeys.has(key) && otherFb.color === projectileColor) {
                        if (dist(fb.x, fb.y, otherFb.x, otherFb.y) < constants_1.BLOCK_SIZE * 1.25) {
                            visitedKeys.add(key);
                            queue.push({ type: 'fallen', fallenBlock: otherFb });
                        }
                    }
                }
            }
        }
        let hasBomb = false;
        gridToClear.forEach(({ row, col }) => {
            const cell = this.duel.wall[row]?.[col];
            if (cell && cell.special === 'bomb')
                hasBomb = true;
        });
        if (hasBomb) {
            const bombPositions = [];
            gridToClear.forEach(({ row, col }) => {
                const cell = this.duel.wall[row]?.[col];
                if (cell && cell.special === 'bomb') {
                    bombPositions.push({ x: constants_1.WALL_X + col * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2, y: constants_1.WALL_Y + row * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2 });
                }
            });
            bombPositions.forEach((pos) => {
                for (let r = 0; r < this.duel.wall.length; r++) {
                    for (let c = 0; c < this.duel.wall[r].length; c++) {
                        const cell = this.duel.wall[r][c];
                        if (!cell)
                            continue;
                        const cellX = constants_1.WALL_X + c * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                        const cellY = constants_1.WALL_Y + r * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                        if (dist(pos.x, pos.y, cellX, cellY) < constants_1.BLOCK_SIZE * 1.9) {
                            const key = `grid:${r}:${c}`;
                            if (!visitedKeys.has(key)) {
                                const targetCell = this.duel.wall[r]?.[c];
                                if (targetCell && targetCell.special !== 'stone') {
                                    visitedKeys.add(key);
                                    gridToClear.push({ row: r, col: c });
                                }
                            }
                        }
                    }
                }
                for (const fb of this.physics.blocks) {
                    if (dist(pos.x, pos.y, fb.x, fb.y) < constants_1.BLOCK_SIZE * 1.9) {
                        fallenToClear.add(fb);
                    }
                }
            });
        }
        let hasHeal = false;
        gridToClear.forEach(({ row, col }) => {
            const cell = this.duel.wall[row]?.[col];
            if (cell && cell.special === 'heal')
                hasHeal = true;
        });
        if (hasHeal) {
            const active = this.duel.players[this.duel.turn.activePlayer];
            active.hp = Math.min(active.maxHp, active.hp + 10);
        }
        if (gridToClear.length + fallenToClear.size >= 3) {
            this.duel.players[this.duel.turn.activePlayer].shield = 1;
        }
        let explosionCount = 0;
        gridToClear.forEach(({ row, col }) => {
            const cell = this.duel.wall[row]?.[col];
            if (cell) {
                const cx = constants_1.WALL_X + col * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                const cy = constants_1.WALL_Y + row * constants_1.BLOCK_SIZE + constants_1.BLOCK_SIZE / 2;
                explosions.push({ x: cx, y: cy, delay: explosionCount * 80 });
                explosionCount++;
                delete this.duel.wall[row][col];
            }
        });
        const remainingBlocks = this.physics.blocks.filter((fb) => {
            if (fallenToClear.has(fb)) {
                explosions.push({ x: fb.x, y: fb.y, delay: explosionCount * 80 });
                explosionCount++;
                return false;
            }
            return true;
        });
        this.physics.blocks = remainingBlocks;
        for (const exp of explosions) {
            this.scheduler.delayedCall(exp.delay, () => {
                this.puff(exp.x, exp.y, '#ffffff');
                audio_1.audioMgr.play('sfx-explosion', 0.26);
                this.addShake(70, 0.0035);
                audio_1.vibrationMgr.vibrate('heavy');
            });
        }
        const message = `连锁消除 ×${explosions.length}！`;
        this.scheduler.delayedCall(Math.max(500, explosions.length * 80 + 350), () => {
            this.duel.endTurn(message);
            audio_1.audioMgr.play('sfx-turn', 0.24);
            if (this.duel.winner)
                this.handleGameOver(this.duel.winner);
        });
    }
    handleGameOver(winner) {
        this.gameOverCallback?.({
            winner,
            stageId: this.currentStage ? this.currentStage.id : 1,
            turnNumber: this.duel.turn.turnNumber,
            mode: this.battleMode,
        });
    }
    cancelAiActions() {
        this.isAiThinking = false;
        this.aiRunId += 1;
    }
    isAiRunActive(runId) {
        return runId === this.aiRunId
            && this.gameStarted
            && !this.duel.winner
            && this.duel.turn.activePlayer === 'right'
            && !this.projectile;
    }
    checkAiTurn() {
        if (this.duel.winner || !this.gameStarted || this.isSettling || this.projectile)
            return;
        if (this.duel.turn.activePlayer !== 'right') {
            if (this.isAiThinking)
                this.cancelAiActions();
            return;
        }
        if (!this.isAiThinking) {
            this.runAiTurn();
        }
    }
    runAiTurn() {
        const runId = ++this.aiRunId;
        this.isAiThinking = true;
        const bestMove = this.getBestAiMove();
        const scheduler = this.scheduler;
        scheduler.delayedCall(600, () => {
            if (!this.isAiRunActive(runId)) {
                this.isAiThinking = false;
                return;
            }
            this.duel.selectColor(bestMove.color);
            const stepMovement = () => {
                if (!this.isAiRunActive(runId)) {
                    this.isAiThinking = false;
                    return;
                }
                const currentOffset = this.duel.players.right.xOffset;
                if (currentOffset !== bestMove.xOffset) {
                    const dir = bestMove.xOffset > currentOffset ? 1 : -1;
                    const oldX = this.duel.players.right.xOffset;
                    this.duel.movePlayer('right', dir);
                    const newX = this.duel.players.right.xOffset;
                    if (newX !== oldX) {
                        this.playWalk(this.rightChar, 180);
                        audio_1.audioMgr.play('sfx-footstep', 0.2);
                    }
                    scheduler.delayedCall(220, stepMovement);
                }
                else {
                    startAimingSweep();
                }
            };
            const startAimingSweep = () => {
                if (!this.isAiRunActive(runId)) {
                    this.isAiThinking = false;
                    return;
                }
                const startAngle = this.duel.turn.angle;
                const startPower = this.duel.turn.power;
                const duration = 650;
                const startTime = scheduler.now;
                const sweep = () => {
                    if (!this.isAiRunActive(runId)) {
                        this.isAiThinking = false;
                        return;
                    }
                    const elapsed = scheduler.now - startTime;
                    const t = Math.min(1, elapsed / duration);
                    this.duel.turn.angle = startAngle + (bestMove.angle - startAngle) * t;
                    this.duel.turn.power = startPower + (bestMove.power - startPower) * t;
                    if (t < 1) {
                        scheduler.delayedCall(16, sweep);
                    }
                    else {
                        scheduler.delayedCall(250, () => {
                            if (!this.isAiRunActive(runId)) {
                                this.isAiThinking = false;
                                return;
                            }
                            this.isAiThinking = false;
                            this.fire();
                        });
                    }
                };
                sweep();
            };
            stepMovement();
        });
    }
    getBestAiMove() {
        const offers = [...new Set(this.duel.queues.right)];
        const candidates = [];
        const side = 'right';
        const direction = -1;
        for (const color of offers) {
            for (let xOffset = -3; xOffset <= 3; xOffset++) {
                const playerX = 800 + xOffset * constants_1.PLAYER_STEP;
                const startX = playerX - 28;
                const startY = constants_1.GROUND_Y - 42;
                for (let angle = 20; angle <= 80; angle += 6) {
                    for (let power = 40; power <= 90; power += 6) {
                        const speed = power * 7.4;
                        const radians = degToRad(angle);
                        const vx = Math.cos(radians) * speed * direction;
                        const vy = -Math.sin(radians) * speed;
                        const sim = this.simulateTrajectory(startX, startY, vx, vy, color);
                        let score = 0;
                        if (sim.type === 'player') {
                            score = 500;
                        }
                        else if (sim.type === 'wall') {
                            const cell = this.duel.wall[sim.row]?.[sim.col];
                            if (cell) {
                                const isMatching = cell.special === 'bomb' || cell.special === 'rainbow' || cell.color === color;
                                if (isMatching) {
                                    score = 100 + sim.row * 15;
                                    if (cell.special === 'bomb')
                                        score += 120;
                                    if (cell.special === 'rainbow')
                                        score += 80;
                                    if (cell.special === 'heal')
                                        score += 100;
                                    if (cell.special === 'fortified')
                                        score += 40;
                                }
                                else {
                                    score = 5;
                                }
                            }
                        }
                        else if (sim.type === 'ground') {
                            score = 2;
                        }
                        else if (sim.type === 'smoke') {
                            score = -10;
                        }
                        candidates.push({ color, xOffset, angle, power, score });
                    }
                }
            }
        }
        candidates.sort((a, b) => b.score - a.score);
        const bestScore = candidates[0]?.score ?? 0;
        const bestCandidates = candidates.filter((c) => c.score === bestScore);
        let chosen = bestCandidates[Math.floor(Math.random() * bestCandidates.length)];
        if (!chosen || chosen.score <= 0) {
            chosen = {
                color: offers[Math.floor(Math.random() * offers.length)],
                xOffset: Math.floor(Math.random() * 7) - 3,
                angle: 40 + Math.random() * 20,
                power: 55 + Math.random() * 20,
                score: 0,
            };
        }
        const noiseAngle = this.currentStage ? this.currentStage.aiNoiseAngle : 3.0;
        const noisePower = this.currentStage ? this.currentStage.aiNoisePower : 4.0;
        chosen.angle = clamp(chosen.angle + (Math.random() - 0.5) * noiseAngle * 2, 20, 85);
        chosen.power = clamp(chosen.power + (Math.random() - 0.5) * noisePower * 2, 35, 95);
        return chosen;
    }
    simulateTrajectory(startX, startY, vx, vy, color) {
        let x = startX;
        let y = startY;
        let currVx = vx;
        let currVy = vy;
        const dt = 0.035;
        for (let step = 0; step < 120; step++) {
            currVy += constants_1.GRAVITY * dt;
            x += currVx * dt;
            y += currVy * dt;
            if (x < -30 || x > constants_1.GAME_WIDTH + 30 || y < -100)
                return { type: 'miss', row: -1, col: -1, steps: step };
            const smoke = this.smokeCellAtPoint(x, y);
            if (smoke)
                return { type: 'smoke', row: smoke.row, col: smoke.col, steps: step };
            const gridCol = Math.floor((x - constants_1.WALL_X) / constants_1.BLOCK_SIZE);
            const gridRow = Math.floor((y - constants_1.WALL_Y) / constants_1.BLOCK_SIZE);
            if (gridRow >= 0 && gridRow < wall_1.WALL_ROWS && gridCol >= 0 && gridCol < wall_1.WALL_COLS) {
                const cell = this.duel.wall[gridRow]?.[gridCol];
                if (cell)
                    return { type: 'wall', row: gridRow, col: gridCol, steps: step };
            }
            if (this.isBlockedByWallBoundary(x, y))
                return { type: 'miss', row: -1, col: -1, steps: step };
            const target = this.playerPosition('left');
            if (dist(x, y, target.x, target.y - 48) < 42)
                return { type: 'player', row: -1, col: -1, steps: step };
            if (y > constants_1.GROUND_Y - constants_1.BLOCK_SIZE / 2)
                return { type: 'ground', row: -1, col: -1, steps: step };
        }
        return { type: 'miss', row: -1, col: -1, steps: 120 };
    }
    render(ctx) {
        const shake = this.getShakeOffset();
        ctx.save();
        ctx.translate(shake.x, shake.y);
        (0, renderer_1.drawBackground)(ctx);
        (0, renderer_1.drawWall)(ctx, this.duel.wall);
        (0, renderer_1.drawSmoke)(ctx, this.duel.activeSmokeCells());
        (0, renderer_1.drawFallenBlocks)(ctx, this.physics.blocks.map((b) => ({ x: b.x, y: b.y, angle: b.angle, color: b.color })));
        if (!this.duel.turn.inputLocked && !this.duel.winner && !this.projectile) {
            const origin = this.shooterPosition();
            const direction = this.duel.turn.activePlayer === 'left' ? 1 : -1;
            const points = (0, renderer_1.computeTrajectory)(origin.x, origin.y, this.duel.turn.angle, this.duel.turn.power, direction, constants_1.GRAVITY, this.duel.turn.activePlayer === 'left' ? this.selectedCharacter.aimSteps : 28);
            (0, renderer_1.drawTrajectory)(ctx, points, this.duel.turn.selectedColor);
        }
        (0, renderer_1.drawCharacter)(ctx, this.leftChar);
        (0, renderer_1.drawCharacter)(ctx, this.rightChar);
        if (this.projectile)
            (0, renderer_1.drawProjectile)(ctx, this.projectile);
        (0, renderer_1.drawPuffs)(ctx, this.puffs, this.scheduler.now);
        ctx.restore();
    }
}
exports.GameScene = GameScene;
