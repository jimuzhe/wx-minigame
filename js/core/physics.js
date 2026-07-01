"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PhysicsWorld = void 0;
const constants_1 = require("./constants");
const GRAVITY = 1100;
const AIR_DAMP = 0.45;
const RESTITUTION = 0.32;
const GROUND_FRICTION = 0.72;
const SETTLE_VEL = 6;
class PhysicsWorld {
    constructor() {
        this.blocks = [];
    }
    add(block) {
        this.blocks.push(block);
    }
    clear() {
        this.blocks = [];
    }
    update(dt, now) {
        const groundLine = constants_1.GROUND_Y - constants_1.BLOCK_SIZE / 2 - 2;
        for (const b of this.blocks) {
            if (b.settled)
                continue;
            b.vy += GRAVITY * dt;
            const damp = Math.max(0, 1 - AIR_DAMP * dt);
            b.vx *= damp;
            b.vy *= damp;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.angle += b.angularVel * dt;
            if (b.y >= groundLine) {
                b.y = groundLine;
                if (Math.abs(b.vy) > 30) {
                    b.vy = -b.vy * RESTITUTION;
                    b.vx *= GROUND_FRICTION;
                    b.angularVel *= 0.6;
                    this.fireCollide(b, now);
                }
                else {
                    b.vy = 0;
                    b.vx *= 0.8;
                    b.angularVel *= 0.7;
                }
            }
            if (b.x < constants_1.BLOCK_SIZE / 2) {
                b.x = constants_1.BLOCK_SIZE / 2;
                b.vx = Math.abs(b.vx) * RESTITUTION;
                this.fireCollide(b, now);
            }
            else if (b.x > constants_1.GAME_WIDTH - constants_1.BLOCK_SIZE / 2) {
                b.x = constants_1.GAME_WIDTH - constants_1.BLOCK_SIZE / 2;
                b.vx = -Math.abs(b.vx) * RESTITUTION;
                this.fireCollide(b, now);
            }
            if (b.y >= groundLine - 1 && Math.abs(b.vx) < SETTLE_VEL && Math.abs(b.vy) < SETTLE_VEL) {
                b.vx = 0;
                b.vy = 0;
                b.angularVel = 0;
                b.settled = true;
            }
        }
    }
    fireCollide(b, now) {
        if (b.onCollide && now - b.lastCollideAt > 120) {
            b.lastCollideAt = now;
            b.onCollide();
        }
    }
    allSettled() {
        return this.blocks.every((b) => b.settled);
    }
    removeBlock(block) {
        const idx = this.blocks.indexOf(block);
        if (idx >= 0)
            this.blocks.splice(idx, 1);
    }
}
exports.PhysicsWorld = PhysicsWorld;
