"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.viewport = exports.COLOR_NAMES = exports.MAX_CHARGE_MS = exports.MIN_CHARGE_POWER = exports.GRAVITY = exports.PLAYER_STEP = exports.WALL_Y = exports.WALL_X = exports.GROUND_Y = exports.BLOCK_SIZE = exports.GAME_HEIGHT = exports.GAME_WIDTH = void 0;
const wall_1 = require("../systems/wall");
exports.GAME_WIDTH = 1000;
exports.GAME_HEIGHT = 640;
exports.BLOCK_SIZE = 34;
exports.GROUND_Y = 548;
exports.WALL_X = exports.GAME_WIDTH / 2 - (wall_1.WALL_COLS * exports.BLOCK_SIZE) / 2;
exports.WALL_Y = exports.GROUND_Y - wall_1.WALL_ROWS * exports.BLOCK_SIZE;
exports.PLAYER_STEP = 30;
exports.GRAVITY = 540;
exports.MIN_CHARGE_POWER = 18;
exports.MAX_CHARGE_MS = 1300;
exports.COLOR_NAMES = {
    red: '红',
    blue: '蓝',
    green: '绿',
    yellow: '黄',
    purple: '紫',
};
exports.viewport = {
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    visibleLeft: 0,
    visibleRight: 1000,
    visibleTop: 0,
    visibleBottom: 640,
};
