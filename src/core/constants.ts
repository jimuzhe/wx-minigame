import { WALL_COLS, WALL_ROWS } from '../systems/wall';

export const GAME_WIDTH = 1000;
export const GAME_HEIGHT = 640;
export const BLOCK_SIZE = 34;
export const GROUND_Y = 548;
export const WALL_X = GAME_WIDTH / 2 - (WALL_COLS * BLOCK_SIZE) / 2;
export const WALL_Y = GROUND_Y - WALL_ROWS * BLOCK_SIZE;
export const PLAYER_STEP = 30;
export const GRAVITY = 540;
export const MIN_CHARGE_POWER = 18;
export const MAX_CHARGE_MS = 1300;

export const COLOR_NAMES: Record<string, string> = {
  red: '红',
  blue: '蓝',
  green: '绿',
  yellow: '黄',
  purple: '紫',
};

export const viewport = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  visibleLeft: 0,
  visibleRight: 1000,
  visibleTop: 0,
  visibleBottom: 640,
};
