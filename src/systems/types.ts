export type PlayerSide = 'left' | 'right';

export type BlockColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple';

export type SpecialBlock = 'bomb' | 'rainbow' | 'fortified' | 'heal' | 'stone';

export interface WallCell {
  id: string;
  row: number;
  col: number;
  color: BlockColor;
  hp: number;
  special?: SpecialBlock;
}

export interface PlayerState {
  side: PlayerSide;
  hp: number;
  maxHp: number;
  xOffset: number;
  shield: number;
  damageBonus: number;
}

export interface SmokeCell {
  row: number;
  col: number;
  owner: PlayerSide;
  expiresAfterTurn: number;
}

export interface ShotConfig {
  color: BlockColor;
  angle: number;
  power: number;
}

export interface TurnState {
  activePlayer: PlayerSide;
  turnNumber: number;
  offers: BlockColor[];
  selectedColor: BlockColor;
  angle: number;
  power: number;
  secondsLeft: number;
  inputLocked: boolean;
  message: string;
}

export interface ExplosionEvent {
  row: number;
  col: number;
  delay: number;
  special?: SpecialBlock;
}

export interface ShotResult {
  hitWall: boolean;
  hitPlayer: PlayerSide | null;
  damage: number;
  explosions: ExplosionEvent[];
  healed: PlayerSide | null;
  shieldAwarded: PlayerSide | null;
  shielded: boolean;
  smokeBlocked: boolean;
  message: string;
  pastedCell?: { row: number; col: number; color: BlockColor } | null;
}

export const BLOCK_COLORS: BlockColor[] = ['red', 'blue', 'green', 'yellow', 'purple'];

export const COLOR_HEX: Record<BlockColor, number> = {
  red: 0xff5a6a,
  blue: 0x4aa8ff,
  green: 0x3ed47b,
  yellow: 0xffd84d,
  purple: 0xa76dff,
};

export const COLOR_CSS: Record<BlockColor, string> = {
  red: '#ff5a6a',
  blue: '#4aa8ff',
  green: '#3ed47b',
  yellow: '#ffd84d',
  purple: '#a76dff',
};
