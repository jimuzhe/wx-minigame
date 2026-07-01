"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.drawBackground = drawBackground;
exports.drawWall = drawWall;
exports.drawSmoke = drawSmoke;
exports.createCharacterVisual = createCharacterVisual;
exports.updateCharacterVisual = updateCharacterVisual;
exports.drawCharacter = drawCharacter;
exports.drawProjectile = drawProjectile;
exports.computeTrajectory = computeTrajectory;
exports.drawTrajectory = drawTrajectory;
exports.drawPuffs = drawPuffs;
exports.drawFallenBlocks = drawFallenBlocks;
const types_1 = require("../systems/types");
const wall_1 = require("../systems/wall");
const constants_1 = require("./constants");
const assets_1 = require("./assets");
function hexColor(hex) {
    return '#' + hex.toString(16).padStart(6, '0');
}
function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
}
function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}
function drawBackground(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, constants_1.GAME_HEIGHT);
    sky.addColorStop(0, '#bdefff');
    const vLeft = constants_1.viewport.visibleLeft;
    const vRight = constants_1.viewport.visibleRight;
    const vTop = constants_1.viewport.visibleTop;
    const vBottom = constants_1.viewport.visibleBottom;
    sky.addColorStop(0.52, '#ffe6f4');
    sky.addColorStop(1, '#fff6c7');
    ctx.fillStyle = sky;
    ctx.fillRect(vLeft, vTop, vRight - vLeft, vBottom - vTop);
    ctx.save();
    ctx.globalAlpha = 0.45;
    const bg = (0, assets_1.getImage)('bg-grasslands');
    ctx.drawImage(bg, vLeft, vTop, vRight - vLeft, vBottom - vTop);
    ctx.restore();
    ctx.save();
    for (let x = 60; x < constants_1.GAME_WIDTH; x += 175) {
        const top = 92 + (x % 3) * 18;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(x, top + 42);
        ctx.lineTo(x, constants_1.GROUND_Y + 18);
        ctx.stroke();
        ctx.fillStyle = x % 2 === 0 ? '#ff8fbd' : '#8ee7ff';
        ctx.beginPath();
        ctx.arc(x, top, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff6fb';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(x, top, 20, 0.3, Math.PI * 1.6);
        ctx.stroke();
    }
    ctx.restore();
    const vLeft2 = constants_1.viewport.visibleLeft;
    const vRight2 = constants_1.viewport.visibleRight;
    ctx.fillStyle = '#9ee68a';
    ctx.fillRect(vLeft2, constants_1.GROUND_Y, vRight2 - vLeft2, constants_1.GAME_HEIGHT - constants_1.GROUND_Y);
    ctx.fillStyle = '#78d36f';
    const startX = Math.floor(vLeft2 / 78) * 78 - 40;
    for (let x = startX; x < vRight2 + 80; x += 78) {
        ctx.beginPath();
        ctx.arc(x, constants_1.GROUND_Y + 28, 48, Math.PI, 0);
        ctx.fill();
    }
    ctx.strokeStyle = '#fff4a7';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(vLeft2, constants_1.GROUND_Y + 2);
    ctx.lineTo(vRight2, constants_1.GROUND_Y + 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(118,88,170,0.10)';
    ctx.fillRect(constants_1.WALL_X - 8, 0, wall_1.WALL_COLS * constants_1.BLOCK_SIZE + 16, constants_1.WALL_Y);
    ctx.fillRect(constants_1.WALL_X - 8, constants_1.WALL_Y + wall_1.WALL_ROWS * constants_1.BLOCK_SIZE, wall_1.WALL_COLS * constants_1.BLOCK_SIZE + 16, constants_1.GROUND_Y - (constants_1.WALL_Y + wall_1.WALL_ROWS * constants_1.BLOCK_SIZE));
}
const SPECIAL_ICONS = {
    bomb: '[爆]',
    rainbow: '*',
    fortified: '[甲]',
    heal: '[愈]',
    stone: '[岩]',
};
function specialTextureKey(cell) {
    if (cell.special === 'bomb')
        return 'block-bomb';
    if (cell.special === 'rainbow')
        return 'block-rainbow';
    if (cell.special === 'fortified')
        return 'block-fortified';
    if (cell.special === 'heal')
        return 'block-heal';
    if (cell.special === 'stone')
        return 'block-fortified';
    return null;
}
function drawWall(ctx, wall) {
    for (const row of wall) {
        for (const cell of row) {
            if (!cell)
                continue;
            const x = constants_1.WALL_X + cell.col * constants_1.BLOCK_SIZE;
            const y = constants_1.WALL_Y + cell.row * constants_1.BLOCK_SIZE;
            drawBlock(ctx, cell, x, y);
        }
    }
}
function drawBlock(ctx, cell, x, y) {
    const texture = specialTextureKey(cell) ?? assets_1.blockTextureKeys[cell.color];
    const img = (0, assets_1.getImage)(texture);
    ctx.drawImage(img, x, y, constants_1.BLOCK_SIZE, constants_1.BLOCK_SIZE);
    if (cell.special === 'stone') {
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = hexColor(0x828a9a);
        ctx.fillRect(x, y, constants_1.BLOCK_SIZE, constants_1.BLOCK_SIZE);
        ctx.restore();
    }
    if (cell.special) {
        const icon = SPECIAL_ICONS[cell.special] || '';
        if (icon) {
            ctx.fillStyle = '#18213a';
            ctx.font = '17px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const label = cell.special === 'fortified' && cell.hp === 1 ? '裂' : icon;
            ctx.fillText(label, x + constants_1.BLOCK_SIZE / 2, y + constants_1.BLOCK_SIZE / 2);
        }
    }
    if (cell.special === 'fortified' && cell.hp === 1) {
        ctx.save();
        ctx.strokeStyle = 'rgba(38,48,71,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 9, y + 7);
        ctx.lineTo(x + 18, y + 17);
        ctx.lineTo(x + 13, y + 28);
        ctx.moveTo(x + 18, y + 17);
        ctx.lineTo(x + 27, y + 12);
        ctx.stroke();
        ctx.restore();
    }
}
function drawSmoke(ctx, smokeCells) {
    for (const smoke of smokeCells) {
        const x = constants_1.WALL_X + smoke.col * constants_1.BLOCK_SIZE;
        const y = constants_1.WALL_Y + smoke.row * constants_1.BLOCK_SIZE;
        const isLeft = smoke.owner === 'left';
        ctx.fillStyle = isLeft ? 'rgba(136,217,255,0.28)' : 'rgba(255,179,200,0.28)';
        roundRect(ctx, x + 2, y + 2, constants_1.BLOCK_SIZE - 4, constants_1.BLOCK_SIZE - 4, 9);
        ctx.fill();
        ctx.strokeStyle = isLeft ? 'rgba(136,217,255,0.7)' : 'rgba(255,179,200,0.7)';
        ctx.lineWidth = 2;
        roundRect(ctx, x + 3, y + 3, constants_1.BLOCK_SIZE - 6, constants_1.BLOCK_SIZE - 6, 9);
        ctx.stroke();
        ctx.save();
        ctx.globalAlpha = 0.62;
        const puff = (0, assets_1.getImage)('fx-smoke');
        const size = constants_1.BLOCK_SIZE * 0.9;
        ctx.drawImage(puff, x + constants_1.BLOCK_SIZE / 2 - size / 2, y + constants_1.BLOCK_SIZE / 2 - size / 2, size, size);
        ctx.restore();
    }
}
function createCharacterVisual(side, characterId) {
    const scale = side === 'right' ? -1.3 : 1.3;
    return {
        side,
        characterId,
        x: 0,
        y: constants_1.GROUND_Y,
        baseY: constants_1.GROUND_Y,
        baseScaleX: scale,
        currentAnim: 'idle',
        walkUntil: 0,
        hurtUntil: 0,
        bobY: 0,
        squishX: 1,
        squishY: 1,
        shakeY: 0,
        recoilX: 0,
        alpha: 1,
        walkPhase: 0,
    };
}
function frameKeyForAnim(side, anim, walkFrame) {
    const prefix = `character-${side}`;
    switch (anim) {
        case 'idle':
            return `${prefix}-idle`;
        case 'walk':
            return walkFrame === 0 ? `${prefix}-walk-a` : `${prefix}-walk-b`;
        case 'throw':
            return walkFrame === 0 ? `${prefix}-walk-a` : `${prefix}-throw`;
        case 'hurt':
            return `${prefix}-hurt`;
        case 'duck':
            return `${prefix}-duck`;
    }
}
function updateCharacterVisual(v, now, dtMs) {
    if (v.currentAnim === 'walk') {
        v.walkPhase += dtMs / 110;
        const phase = v.walkPhase % 2;
        v.bobY = -Math.sin((phase / 2) * Math.PI) * 4;
        v.squishY = 1 + 0.06 * Math.sin((phase / 2) * Math.PI);
        v.squishX = 0.96;
    }
    else {
        v.bobY *= 0.8;
        v.squishY += (1 - v.squishY) * 0.2;
        v.squishX += (1 - v.squishX) * 0.2;
    }
    if (v.currentAnim === 'hurt') {
        v.alpha = 0.4 + 0.6 * Math.abs(Math.sin(now / 80));
    }
    else {
        v.alpha += (1 - v.alpha) * 0.3;
    }
}
function drawCharacter(ctx, v) {
    const flipX = v.baseScaleX < 0 ? -1 : 1;
    const scaleX = Math.abs(v.baseScaleX) * v.squishX;
    const scaleY = Math.abs(v.baseScaleX) * v.squishY;
    ctx.save();
    ctx.globalAlpha = clamp(v.alpha, 0, 1);
    ctx.translate(v.x + v.recoilX, v.y + v.bobY + v.shakeY);
    ctx.scale(flipX, 1);
    const alienMap = {
        pinkStar: 'alien-pink',
        blueBerry: 'alien-blue',
        matchaSauce: 'alien-green',
        eggYolk: 'alien-yellow',
    };
    if (v.characterId && alienMap[v.characterId]) {
        const img = (0, assets_1.getImage)(alienMap[v.characterId]);
        const w = img.width * scaleX;
        const h = img.height * scaleY;
        ctx.drawImage(img, -w / 2, -h, w, h);
    }
    else {
        const walkFrame = Math.floor(v.walkPhase % 2) === 0 ? 0 : 1;
        const key = frameKeyForAnim(v.side, v.currentAnim, walkFrame);
        const img = (0, assets_1.getImage)(key);
        const w = img.width * scaleX;
        const h = img.height * scaleY;
        ctx.drawImage(img, -w / 2, -h, w, h);
    }
    ctx.restore();
}
function drawTinyStar(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
        const b = a + Math.PI / 5;
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.lineTo(cx + Math.cos(b) * r * 0.45, cy + Math.sin(b) * r * 0.45);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
}
function drawProjectile(ctx, p) {
    const texture = assets_1.blockTextureKeys[p.color];
    const img = (0, assets_1.getImage)(texture);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.age * Math.PI * 2);
    ctx.drawImage(img, -12, -12, 24, 24);
    ctx.restore();
}
function computeTrajectory(originX, originY, angleDeg, power, direction, gravity, maxSteps = 26) {
    const points = [];
    const radians = (angleDeg * Math.PI) / 180;
    const speed = power * 7.4;
    let x = originX;
    let y = originY;
    let vx = Math.cos(radians) * speed * direction;
    let vy = -Math.sin(radians) * speed;
    for (let step = 0; step < maxSteps; step += 1) {
        vy += gravity * 0.035;
        x += vx * 0.035;
        y += vy * 0.035;
        if (step % 2 === 0) {
            const radius = Math.max(2.2, 4.5 - step * 0.08);
            points.push({ x, y, radius });
        }
        if (y > constants_1.GROUND_Y || x < 0 || x > constants_1.GAME_WIDTH)
            break;
    }
    return points;
}
function drawTrajectory(ctx, points, color) {
    ctx.save();
    ctx.fillStyle = hexColor(types_1.COLOR_HEX[color]);
    ctx.globalAlpha = 0.72;
    for (const p of points) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}
function drawPuffs(ctx, puffs, now) {
    for (const p of puffs) {
        const t = clamp((now - p.bornAt) / p.duration, 0, 1);
        const scale = p.startScale + (p.endScale - p.startScale) * t;
        const alpha = 1 - t;
        ctx.save();
        if (p.type === 'circle') {
            ctx.globalAlpha = alpha * 0.9;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 8 * scale, 0, Math.PI * 2);
            ctx.fill();
        }
        else if (p.type === 'star') {
            ctx.globalAlpha = alpha * 0.85;
            const img = (0, assets_1.getImage)('fx-star');
            ctx.translate(p.x, p.y);
            ctx.rotate((t * 100 * Math.PI) / 180);
            const s = 0.35 * scale;
            ctx.drawImage(img, (-img.width * s) / 2, (-img.height * s) / 2, img.width * s, img.height * s);
        }
        else {
            const frameIdx = Math.min(assets_1.EXPLOSION_FRAME_COUNT - 1, Math.floor(t * assets_1.EXPLOSION_FRAME_COUNT));
            const key = `fx-explosion-${frameIdx.toString().padStart(2, '0')}`;
            const img = (0, assets_1.getImage)(key);
            const size = (constants_1.BLOCK_SIZE * 2.2) * scale;
            ctx.globalCompositeOperation = 'screen';
            ctx.drawImage(img, p.x - size / 2, p.y - size / 2, size, size);
        }
        ctx.restore();
    }
}
function drawFallenBlocks(ctx, blocks) {
    for (const b of blocks) {
        const img = (0, assets_1.getImage)(assets_1.blockTextureKeys[b.color]);
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);
        ctx.drawImage(img, -constants_1.BLOCK_SIZE / 2, -constants_1.BLOCK_SIZE / 2, constants_1.BLOCK_SIZE, constants_1.BLOCK_SIZE);
        ctx.restore();
    }
}
