import { BlockColor } from '../systems/types';
import { BLOCK_SIZE, GROUND_Y, GAME_WIDTH } from './constants';

export interface FallenBlock {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angularVel: number;
  color: BlockColor;
  settled: boolean;
  onCollide?: () => void;
  lastCollideAt: number;
}

const GRAVITY = 1100;
const AIR_DAMP = 0.45;
const RESTITUTION = 0.32;
const GROUND_FRICTION = 0.72;
const SETTLE_VEL = 6;

export class PhysicsWorld {
  blocks: FallenBlock[] = [];

  add(block: FallenBlock) {
    this.blocks.push(block);
  }

  clear() {
    this.blocks = [];
  }

  update(dt: number, now: number) {
    const groundLine = GROUND_Y - BLOCK_SIZE / 2 - 2;
    for (const b of this.blocks) {
      if (b.settled) continue;
      b.vy += GRAVITY * dt;
      const damp = Math.max(0, 1 - AIR_DAMP * dt);
      b.vx *= damp;
      b.vy *= damp;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.angle += b.angularVel * dt;

      // 地面碰撞
      if (b.y >= groundLine) {
        b.y = groundLine;
        if (Math.abs(b.vy) > 30) {
          b.vy = -b.vy * RESTITUTION;
          b.vx *= GROUND_FRICTION;
          b.angularVel *= 0.6;
          this.fireCollide(b, now);
        } else {
          b.vy = 0;
          b.vx *= 0.8;
          b.angularVel *= 0.7;
        }
      }
      // 左右墙碰撞
      if (b.x < BLOCK_SIZE / 2) {
        b.x = BLOCK_SIZE / 2;
        b.vx = Math.abs(b.vx) * RESTITUTION;
        this.fireCollide(b, now);
      } else if (b.x > GAME_WIDTH - BLOCK_SIZE / 2) {
        b.x = GAME_WIDTH - BLOCK_SIZE / 2;
        b.vx = -Math.abs(b.vx) * RESTITUTION;
        this.fireCollide(b, now);
      }

      // 静止判定
      if (b.y >= groundLine - 1 && Math.abs(b.vx) < SETTLE_VEL && Math.abs(b.vy) < SETTLE_VEL) {
        b.vx = 0;
        b.vy = 0;
        b.angularVel = 0;
        b.settled = true;
      }
    }
  }

  private fireCollide(b: FallenBlock, now: number) {
    if (b.onCollide && now - b.lastCollideAt > 120) {
      b.lastCollideAt = now;
      b.onCollide();
    }
  }

  allSettled(): boolean {
    return this.blocks.every((b) => b.settled);
  }

  removeBlock(block: FallenBlock) {
    const idx = this.blocks.indexOf(block);
    if (idx >= 0) this.blocks.splice(idx, 1);
  }
}
