import { addTopRow, countRemainingBlocks, createInitialWall, resolveWallHit } from './wall';
import { BLOCK_COLORS, BlockColor, PlayerSide, PlayerState, ShotConfig, ShotResult, SmokeCell, TurnState, WallCell } from './types';
import { StageConfig } from './pveConfig';

const TURN_LIMIT_SECONDS = 15;
const MAX_ROUNDS = 30;
const PLAYER_DAMAGE = 25;
const HEAL_AMOUNT = 10;
const CHAIN_SHIELD_THRESHOLD = 3;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const otherSide = (side: PlayerSide): PlayerSide => (side === 'left' ? 'right' : 'left');

export interface PlayerBonusConfig {
  hpBonus?: number;
  shieldBonus?: number;
  damageBonus?: number;
}

export type DuelBonusConfig = Partial<Record<PlayerSide, PlayerBonusConfig>>;

export class DuelSystem {
  wall: WallCell[][];
  smokeCells: SmokeCell[];
  players: Record<PlayerSide, PlayerState>;
  turn: TurnState;
  winner: PlayerSide | 'draw' | null = null;
  stage?: StageConfig;
  queues: Record<PlayerSide, BlockColor[]>;

  private bonuses: DuelBonusConfig;

  constructor(stage?: StageConfig, bonuses: DuelBonusConfig = {}) {
    this.stage = stage;
    this.bonuses = bonuses;
    this.wall = createInitialWall(undefined, undefined, stage?.wallStyle);
    this.smokeCells = [];
    const leftBonus = bonuses.left || {};
    const rightBonus = bonuses.right || {};
    const playerHp = (stage ? stage.playerHp : 100) + (leftBonus.hpBonus || 0);
    const aiHp = (stage ? stage.aiHp : 100) + (rightBonus.hpBonus || 0);
    const aiShield = (stage ? stage.aiShield : 0) + (rightBonus.shieldBonus || 0);
    this.players = {
      left: {
        side: 'left',
        hp: playerHp,
        maxHp: playerHp,
        xOffset: 0,
        shield: leftBonus.shieldBonus || 0,
        damageBonus: leftBonus.damageBonus || 0,
      },
      right: {
        side: 'right',
        hp: aiHp,
        maxHp: aiHp,
        xOffset: 0,
        shield: aiShield,
        damageBonus: rightBonus.damageBonus || 0,
      },
    };
    this.queues = {
      left: Array.from({ length: 4 }, () => BLOCK_COLORS[Math.floor(Math.random() * BLOCK_COLORS.length)]),
      right: Array.from({ length: 4 }, () => BLOCK_COLORS[Math.floor(Math.random() * BLOCK_COLORS.length)]),
    };
    const activePlayer: PlayerSide = Math.random() > 0.5 ? 'left' : 'right';
    this.turn = this.createTurn(activePlayer, 1);
  }

  moveActivePlayer(direction: -1 | 1) {
    if (this.turn.inputLocked || this.winner) return;
    const player = this.players[this.turn.activePlayer];
    player.xOffset = clamp(player.xOffset + direction, -3, 3);
  }

  movePlayer(side: PlayerSide, direction: -1 | 1) {
    if (this.turn.inputLocked || this.winner) return;
    const player = this.players[side];
    player.xOffset = clamp(player.xOffset + direction, -3, 3);
  }

  selectColor(color: BlockColor) {
    if (this.turn.inputLocked || this.winner) return;
    const queue = this.queues[this.turn.activePlayer];
    const idx = queue.indexOf(color);
    if (idx === -1) return;
    // Swap selected color to the front of the queue
    const [selected] = queue.splice(idx, 1);
    queue.unshift(selected);
    this.turn.selectedColor = color;
    // Update offers to reflect the remaining queue (exclude selected)
    this.turn.offers = queue.slice(1, 4);
  }

  setAim(angle: number, power: number) {
    if (this.turn.inputLocked || this.winner) return;
    this.turn.angle = clamp(angle, 0, 90);
    this.turn.power = clamp(power, 10, 100);
  }

  tick(deltaMs: number): boolean {
    if (this.turn.inputLocked || this.winner) return false;
    this.turn.secondsLeft = Math.max(0, this.turn.secondsLeft - deltaMs / 1000);
    if (this.turn.secondsLeft > 0) return false;
    this.turn.angle = 25 + Math.random() * 45;
    this.turn.power = 45 + Math.random() * 35;
    this.turn.message = '超时！系统自动发射。';
    return true;
  }

  beginShot(): ShotConfig {
    this.turn.inputLocked = true;
    const activePlayer = this.turn.activePlayer;
    const color = this.queues[activePlayer].shift()!;
    this.queues[activePlayer].push(BLOCK_COLORS[Math.floor(Math.random() * BLOCK_COLORS.length)]);

    return {
      color,
      angle: this.turn.angle,
      power: this.turn.power,
    };
  }

  resolveWall(
    row: number,
    col: number,
    color: BlockColor,
    projectileX?: number,
    projectileY?: number,
    wallX?: number,
    wallY?: number,
    blockSize?: number,
  ): ShotResult {
    const { explosions, pastedCell } = resolveWallHit(
      this.wall,
      row,
      col,
      color,
      projectileX,
      projectileY,
      wallX,
      wallY,
      blockSize,
    );
    const healed = explosions.some((event) => event.special === 'heal') ? this.turn.activePlayer : null;
    const openedCells = explosions.filter((event) => !this.wall[event.row]?.[event.col]);
    const shieldAwarded = openedCells.length >= CHAIN_SHIELD_THRESHOLD ? this.turn.activePlayer : null;

    if (openedCells.length > 0) {
      this.addSmokeCells(openedCells.map(({ row, col }) => ({ row, col })));
    }

    if (healed) {
      this.players[healed].hp = Math.min(this.players[healed].maxHp, this.players[healed].hp + HEAL_AMOUNT);
    }

    if (shieldAwarded) {
      this.players[shieldAwarded].shield = 1;
    }

    let message = '';
    if (explosions.length > 0) {
      const messageParts = [`连锁爆炸 ×${explosions.length}`];
      if (openedCells.length > 0) messageParts.push('破口产生 1 回合烟尘保护');
      if (shieldAwarded) messageParts.push('获得一次护盾');
      if (healed) messageParts.push('回复 10 点生命');
      message = messageParts.join('，');
    } else if (pastedCell) {
      const colorNames: Record<BlockColor, string> = {
        red: '红',
        blue: '蓝',
        green: '绿',
        yellow: '黄',
        purple: '紫',
      };
      message = `颜色不匹配，${colorNames[color]}色炮弹粘贴在 [第${pastedCell.row + 1}行，第${pastedCell.col + 1}列]。`;
    } else {
      message = '颜色不匹配，无处粘贴，炮弹消失。';
    }

    return {
      hitWall: true,
      hitPlayer: null,
      damage: 0,
      explosions,
      healed,
      shieldAwarded,
      shielded: false,
      smokeBlocked: false,
      message,
      pastedCell,
    };
  }

  resolvePlayerHit(): ShotResult {
    const target = otherSide(this.turn.activePlayer);
    const shielded = this.players[target].shield > 0;
    const active = this.players[this.turn.activePlayer];
    const damage = shielded ? 0 : PLAYER_DAMAGE + active.damageBonus;
    if (shielded) {
      this.players[target].shield = 0;
    } else {
      this.players[target].hp = Math.max(0, this.players[target].hp - damage);
    }
    this.checkWinner();
    return {
      hitWall: false,
      hitPlayer: target,
      damage,
      explosions: [],
      healed: null,
      shieldAwarded: null,
      shielded,
      smokeBlocked: false,
      message: shielded
        ? `穿墙命中，但${target === 'left' ? '左方' : '右方'}护盾抵消了伤害。`
        : `穿墙命中！${target === 'left' ? '左方' : '右方'}受到 ${damage} 点伤害。`,
    };
  }

  resolveSmokeBlock(): ShotResult {
    return {
      hitWall: false,
      hitPlayer: null,
      damage: 0,
      explosions: [],
      healed: null,
      shieldAwarded: null,
      shielded: false,
      smokeBlocked: true,
      message: '破口烟尘仍在，对手炮弹被挡下。',
    };
  }

  resolveMiss(): ShotResult {
    return {
      hitWall: false,
      hitPlayer: null,
      damage: 0,
      explosions: [],
      healed: null,
      shieldAwarded: null,
      shielded: false,
      smokeBlocked: false,
      message: '炮弹落空。',
    };
  }

  isSmokeBlocked(row: number, col: number): boolean {
    return this.smokeCells.some(
      (cell) => cell.row === row
        && cell.col === col
        && cell.owner !== this.turn.activePlayer
        && cell.expiresAfterTurn >= this.turn.turnNumber,
    );
  }

  activeSmokeCells(): SmokeCell[] {
    return this.smokeCells.filter((cell) => cell.expiresAfterTurn >= this.turn.turnNumber);
  }

  endTurn(lastMessage: string) {
    this.expireSmokeForCompletedTurn();

    if (this.winner) {
      this.turn.message = this.winner === 'draw' ? '平局！' : `${this.winner === 'left' ? '左方' : '右方'}获胜！`;
      return;
    }

    if (countRemainingBlocks(this.wall) === 0) {
      this.winner = 'draw';
      this.turn.message = '墙体完全清空，判定平局。';
      return;
    }

    const nextTurnNumber = this.turn.turnNumber + 1;
    if (nextTurnNumber > MAX_ROUNDS) {
      this.winner = 'draw';
      this.turn.message = '30 回合结束，判定平局。';
      return;
    }

    const addInterval = this.stage ? this.stage.addRowInterval : 5;
    if (nextTurnNumber % addInterval === 1) {
      this.wall = addTopRow(this.wall);
      this.shiftSmokeDown();
      lastMessage = `${lastMessage} 顶部新增一行色块。`;
    }

    this.turn = this.createTurn(otherSide(this.turn.activePlayer), nextTurnNumber);
    this.turn.message = lastMessage;
  }

  restart() {
    const fresh = new DuelSystem(this.stage, this.bonuses);
    this.wall = fresh.wall;
    this.smokeCells = fresh.smokeCells;
    this.players = fresh.players;
    this.turn = fresh.turn;
    this.queues = fresh.queues;
    this.winner = null;
  }

  private createTurn(activePlayer: PlayerSide, turnNumber: number): TurnState {
    const queue = this.queues[activePlayer];
    const selectedColor = queue[0];
    const offers = queue.slice(1, 4);
    const limit = this.stage ? this.stage.turnLimit : TURN_LIMIT_SECONDS;
    return {
      activePlayer,
      turnNumber,
      offers,
      selectedColor,
      angle: 45,
      power: 62,
      secondsLeft: limit,
      inputLocked: false,
      message: `${activePlayer === 'left' ? '左方' : '右方'}行动。`,
    };
  }

  private addSmokeCells(cells: Array<{ row: number; col: number }>) {
    const protectedUntil = this.turn.turnNumber + 1;
    const existingKeys = new Set(this.smokeCells.map((cell) => `${cell.row}:${cell.col}`));
    for (const cell of cells) {
      const key = `${cell.row}:${cell.col}`;
      if (existingKeys.has(key)) continue;
      this.smokeCells.push({ ...cell, owner: this.turn.activePlayer, expiresAfterTurn: protectedUntil });
      existingKeys.add(key);
    }
  }

  private expireSmokeForCompletedTurn() {
    this.smokeCells = this.smokeCells.filter((cell) => cell.expiresAfterTurn > this.turn.turnNumber);
  }

  private shiftSmokeDown() {
    const maxRows = this.wall.length;
    this.smokeCells = this.smokeCells
      .map((cell) => ({ ...cell, row: cell.row + 1 }))
      .filter((cell) => cell.row < maxRows);
  }

  private checkWinner() {
    const leftDown = this.players.left.hp <= 0;
    const rightDown = this.players.right.hp <= 0;
    if (leftDown && rightDown) this.winner = 'draw';
    else if (leftDown) this.winner = 'right';
    else if (rightDown) this.winner = 'left';
  }
}
