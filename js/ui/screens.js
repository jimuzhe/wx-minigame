"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.drawLoading = drawLoading;
exports.drawLobbySettings = drawLobbySettings;
exports.drawShop = drawShop;
exports.drawGift = drawGift;
exports.drawRank = drawRank;
exports.drawService = drawService;
exports.drawMenu = drawMenu;
exports.drawCharacterSelect = drawCharacterSelect;
exports.drawMatchmaking = drawMatchmaking;
exports.drawStageSelect = drawStageSelect;
exports.drawHowto = drawHowto;
exports.drawBackpack = drawBackpack;
exports.drawHud = drawHud;
exports.drawSettle = drawSettle;
exports.drawSettings = drawSettings;
const pveConfig_1 = require("../systems/pveConfig");
const constants_1 = require("../core/constants");
const storage_1 = require("../core/storage");
const renderer_1 = require("../core/renderer");
const assets_1 = require("../core/assets");
const progression_1 = require("../systems/progression");
const widgets_1 = require("./widgets");
function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}
const PANEL_BG = '#fff8eb';
const PANEL_BORDER = '#c8a96e';
const TEXT_DARK = '#4a3820';
const TEXT_MUTE = '#8a7a60';
const HOME_BLUE = '#9dccff';
const HOME_PANEL = 'rgba(104, 139, 232, 0.72)';
const HOME_WHITE = '#f7fbff';
const HOME_ORANGE = '#ff8a31';
const HOME_RED = '#ff465e';
function drawCandyHighlight(ctx, x, y, w, h, r) {
    ctx.save();
    roundRect(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 4, w * 0.42, h * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h - 6, w * 0.35, h * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}
function drawFluffyCloud(ctx, cx, cy, r) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.arc(cx - r * 0.6, cy + r * 0.2, r * 0.7, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.6, cy + r * 0.2, r * 0.7, 0, Math.PI * 2);
    ctx.arc(cx - r * 0.2, cy - r * 0.4, r * 0.8, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
}
function drawStarSprinkles(ctx, left, right, top, bottom) {
    const time = Date.now() * 0.0015;
    const numSprinkles = 18;
    const colors = ['#ff8bbb', '#ffe65a', '#54d6ff', '#a0e95b', '#ffb974'];
    for (let i = 0; i < numSprinkles; i++) {
        const sx = left + ((Math.sin(i * 4567.89) * 0.5 + 0.5) * (right - left));
        const sy = top + ((Math.cos(i * 1234.56) * 0.5 + 0.5) * (bottom - top));
        const r = (Math.sin(i * 12.3) * 0.5 + 0.5) * 6 + 4;
        const color = colors[i % colors.length];
        ctx.save();
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.35 + (Math.sin(time + i) * 0.15);
        if (i % 2 === 0) {
            ctx.beginPath();
            ctx.moveTo(sx, sy - r);
            ctx.quadraticCurveTo(sx, sy, sx + r, sy);
            ctx.quadraticCurveTo(sx, sy, sx, sy + r);
            ctx.quadraticCurveTo(sx, sy, sx - r, sy);
            ctx.quadraticCurveTo(sx, sy, sx, sy - r);
            ctx.closePath();
            ctx.fill();
        }
        else {
            ctx.beginPath();
            ctx.arc(sx, sy, r * 0.6, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}
const AB_SKY_TOP = '#bce6f4';
const AB_SKY_MID = '#dbf0f6';
const AB_SKY_BOT = '#f1f8fb';
const AB_HILL_FAR = '#b6d5a0';
const AB_HILL_NEAR = '#a0c98a';
const AB_GRASS = '#bcdf92';
const AB_GRASS_DARK = '#9ccb6e';
const AB_GRASS_LINE = '#6fa84a';
const AB_WOOD = '#d29c6c';
const AB_WOOD_DARK = '#a8754a';
const AB_WOOD_LIGHT = '#ebc89e';
const AB_PAPER = '#fffaec';
const AB_OUTLINE = '#7a4f2b';
const AB_RED = '#f08576';
const AB_RED_DARK = '#c46155';
const AB_YELLOW = '#ffe18a';
const AB_YELLOW_DARK = '#e6b94a';
const AB_BLUE = '#82c8e8';
const AB_BLUE_DARK = '#5a9dc4';
const AB_GREEN = '#a5d680';
const AB_GREEN_DARK = '#7eb05a';
function drawHomeBackground(ctx, w, h) {
    const left = constants_1.viewport.visibleLeft;
    const right = constants_1.viewport.visibleRight;
    const top = constants_1.viewport.visibleTop;
    const bottom = constants_1.viewport.visibleBottom;
    const fullW = right - left;
    const fullH = bottom - top;
    try {
        const bgImg = (0, assets_1.getImage)('bg-lobby');
        const imgW = bgImg.width;
        const imgH = bgImg.height;
        const scale = Math.max(fullW / imgW, fullH / imgH);
        const drawW = imgW * scale;
        const drawH = imgH * scale;
        const drawX = left + (fullW - drawW) / 2;
        const drawY = top + (fullH - drawH) / 2;
        ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);
    }
    catch (err) {
        const sky = ctx.createLinearGradient(0, top, 0, bottom);
        sky.addColorStop(0, '#75a8ff');
        sky.addColorStop(0.5, '#c8ccff');
        sky.addColorStop(1, '#ffe4c3');
        ctx.fillStyle = sky;
        ctx.fillRect(left, top, fullW, fullH);
    }
}
function drawHomePanel(ctx, x, y, w, h, r, fill = '#ffffff', stroke = 'rgba(255, 255, 255, 0.65)') {
    ctx.save();
    ctx.shadowColor = 'rgba(165, 140, 125, 0.22)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    roundRect(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.shadowBlur = 0;
    if (stroke) {
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = stroke;
        ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
}
function drawNotification(ctx, x, y, r = 12) {
    ctx.save();
    ctx.fillStyle = HOME_RED;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = HOME_WHITE;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = HOME_WHITE;
    ctx.font = 'bold 20px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', x, y + 1);
    ctx.restore();
}
function drawHomeIcon(ctx, cx, cy, size, kind) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, size * 0.08);
    const s = size * 0.42;
    if (kind === 'coin') {
        (0, widgets_1.drawCoinIcon)(ctx, cx, cy, size);
    }
    else if (kind === 'shop') {
        ctx.beginPath();
        ctx.moveTo(cx, cy - s * 0.85);
        ctx.lineTo(cx + s * 0.9, cy - s * 0.05);
        ctx.lineTo(cx - s * 0.9, cy - s * 0.05);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        roundRect(ctx, cx - s * 0.7, cy - s * 0.05, s * 1.4, s * 0.9, 4);
        ctx.fill();
        ctx.fillStyle = 'rgba(120,80,180,0.25)';
        ctx.beginPath();
        roundRect(ctx, cx - s * 0.22, cy + s * 0.25, s * 0.44, s * 0.6, 3);
        ctx.fill();
    }
    else if (kind === 'gift') {
        const w = s * 1.55;
        const h = s * 1.3;
        ctx.beginPath();
        roundRect(ctx, cx - w / 2, cy - h * 0.1, w, h * 0.85, 5);
        ctx.fill();
        ctx.beginPath();
        roundRect(ctx, cx - w / 2, cy - h * 0.35, w, h * 0.3, 5);
        ctx.fill();
        ctx.fillRect(cx - s * 0.12, cy - h * 0.35, s * 0.24, h * 1.1);
        ctx.beginPath();
        ctx.ellipse(cx - s * 0.35, cy - h * 0.45, s * 0.25, s * 0.2, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx + s * 0.35, cy - h * 0.45, s * 0.25, s * 0.2, 0.3, 0, Math.PI * 2);
        ctx.fill();
    }
    else if (kind === 'rank' || kind === 'trophy') {
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.55, cy - s * 0.55);
        ctx.quadraticCurveTo(cx - s * 0.65, cy - s * 0.1, cx - s * 0.3, cy + s * 0.25);
        ctx.lineTo(cx + s * 0.3, cy + s * 0.25);
        ctx.quadraticCurveTo(cx + s * 0.65, cy - s * 0.1, cx + s * 0.55, cy - s * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(cx - s * 0.55, cy - s * 0.6, s * 1.1, s * 0.1);
        ctx.lineWidth = Math.max(3, size * 0.12);
        ctx.beginPath();
        ctx.arc(cx - s * 0.62, cy - s * 0.2, s * 0.2, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + s * 0.62, cy - s * 0.2, s * 0.2, Math.PI / 2, -Math.PI / 2);
        ctx.stroke();
        ctx.fillRect(cx - s * 0.2, cy + s * 0.25, s * 0.4, s * 0.25);
        ctx.beginPath();
        roundRect(ctx, cx - s * 0.45, cy + s * 0.5, s * 0.9, s * 0.18, 3);
        ctx.fill();
    }
    else if (kind === 'service' || kind === 'headset') {
        ctx.beginPath();
        roundRect(ctx, cx - s * 0.8, cy - s * 0.55, s * 1.6, s * 1.05, s * 0.35);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.3, cy + s * 0.5);
        ctx.lineTo(cx - s * 0.1, cy + s * 0.85);
        ctx.lineTo(cx + s * 0.05, cy + s * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(120,80,180,0.35)';
        ctx.beginPath();
        ctx.arc(cx - s * 0.3, cy, s * 0.08, 0, Math.PI * 2);
        ctx.arc(cx, cy, s * 0.08, 0, Math.PI * 2);
        ctx.arc(cx + s * 0.3, cy, s * 0.08, 0, Math.PI * 2);
        ctx.fill();
    }
    else if (kind === 'settings' || kind === 'gear') {
        const r = s * 0.78;
        const teeth = 8;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
            const a = (i / (teeth * 2)) * Math.PI * 2 - Math.PI / 2;
            const rr = i % 2 === 0 ? r : r * 0.8;
            const px = cx + Math.cos(a) * rr;
            const py = cy + Math.sin(a) * rr;
            if (i === 0)
                ctx.moveTo(px, py);
            else
                ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(90,74,160,0.3)';
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
    }
    else if (kind === 'book') {
        ctx.beginPath();
        roundRect(ctx, cx - s * 0.75, cy - s * 0.6, s * 1.5, s * 1.2, 5);
        ctx.fill();
        ctx.fillStyle = 'rgba(120,80,180,0.3)';
        ctx.fillRect(cx - 2, cy - s * 0.55, 4, s * 1.1);
        ctx.fillRect(cx - s * 0.55, cy - s * 0.35, s * 0.35, 3);
        ctx.fillRect(cx - s * 0.55, cy - s * 0.1, s * 0.35, 3);
        ctx.fillRect(cx - s * 0.55, cy + s * 0.15, s * 0.35, 3);
        ctx.fillRect(cx + s * 0.2, cy - s * 0.35, s * 0.35, 3);
        ctx.fillRect(cx + s * 0.2, cy - s * 0.1, s * 0.35, 3);
        ctx.fillRect(cx + s * 0.2, cy + s * 0.15, s * 0.35, 3);
        ctx.fillStyle = '#ffffff';
    }
    else if (kind === 'star') {
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
            const b = a + Math.PI / 5;
            ctx.lineTo(cx + Math.cos(a) * s * 1.05, cy + Math.sin(a) * s * 1.05);
            ctx.lineTo(cx + Math.cos(b) * s * 0.48, cy + Math.sin(b) * s * 0.48);
        }
        ctx.closePath();
        ctx.fill();
    }
    else if (kind === 'check') {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(3, size * 0.14);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.5, cy);
        ctx.lineTo(cx - s * 0.1, cy + s * 0.4);
        ctx.lineTo(cx + s * 0.5, cy - s * 0.4);
        ctx.stroke();
    }
    else if (kind === 'friends' || kind === 'face') {
        ctx.beginPath();
        ctx.arc(cx, cy, s * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.beginPath();
        ctx.arc(cx - s * 0.28, cy - s * 0.15, s * 0.1, 0, Math.PI * 2);
        ctx.arc(cx + s * 0.28, cy - s * 0.15, s * 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.55)';
        ctx.lineWidth = Math.max(2.5, size * 0.07);
        ctx.beginPath();
        ctx.arc(cx, cy + s * 0.05, s * 0.32, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
    }
    else if (kind === 'apple') {
        ctx.beginPath();
        ctx.arc(cx - s * 0.15, cy + s * 0.1, s * 0.6, 0, Math.PI * 2);
        ctx.arc(cx + s * 0.15, cy + s * 0.1, s * 0.6, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}
function drawABPanel(ctx, x, y, w, h, r, fill, outline = AB_OUTLINE, lineWidth = 3) {
    ctx.save();
    roundRect(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = outline;
    ctx.stroke();
    ctx.restore();
}
function drawWoodBoard(ctx, x, y, w, h, r, base, shadow) {
    ctx.save();
    roundRect(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.fillStyle = base;
    ctx.fillRect(x, y, w, h);
    const hl = ctx.createLinearGradient(0, y, 0, y + h);
    hl.addColorStop(0, 'rgba(255,255,255,0.35)');
    hl.addColorStop(0.45, 'rgba(255,255,255,0)');
    hl.addColorStop(1, shadow);
    ctx.fillStyle = hl;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
}
function drawGlassPill(ctx, x, y, w, h, r, fill) {
    ctx.save();
    ctx.shadowColor = 'rgba(56,70,150,0.26)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    roundRect(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.72)';
    ctx.lineWidth = 2;
    ctx.stroke();
    const shine = ctx.createLinearGradient(0, y, 0, y + h);
    shine.addColorStop(0, 'rgba(255,255,255,0.55)');
    shine.addColorStop(0.5, 'rgba(255,255,255,0.08)');
    shine.addColorStop(1, 'rgba(40,50,130,0.18)');
    ctx.fillStyle = shine;
    roundRect(ctx, x + 2, y + 2, w - 4, h - 4, Math.max(2, r - 2));
    ctx.fill();
    ctx.restore();
}
function drawModalPanel(ctx, px, py, pw, ph, title) {
    const vl = constants_1.viewport.visibleLeft;
    const vt = constants_1.viewport.visibleTop;
    const vw = constants_1.viewport.visibleRight - vl;
    const vh = constants_1.viewport.visibleBottom - vt;
    ctx.fillStyle = 'rgba(40,24,16,0.45)';
    ctx.fillRect(vl, vt, vw, vh);
    drawChinaPanel(ctx, px, py, pw, ph, title ?? '');
}
function drawModalButton(ctx, x, y, w, h, text, variant, hitMap, action, data) {
    hitMap.add({ x, y, w, h, action, data });
    ctx.save();
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    if (variant === 'primary') {
        grad.addColorStop(0, '#ff9ec4');
        grad.addColorStop(1, '#ff6b9d');
    }
    else if (variant === 'danger') {
        grad.addColorStop(0, '#ff8a7a');
        grad.addColorStop(1, '#ff4a5a');
    }
    else {
        grad.addColorStop(0, '#8edcff');
        grad.addColorStop(1, '#5ab8e8');
    }
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    roundRect(ctx, x, y, w, h, 14);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    const shine = ctx.createLinearGradient(0, y, 0, y + h * 0.5);
    shine.addColorStop(0, 'rgba(255,255,255,0.35)');
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shine;
    roundRect(ctx, x + 2, y + 2, w - 4, h * 0.5, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = widgets_1.FONT.UI_LG;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2 + 1);
    ctx.restore();
}
function drawTopGem(ctx, cx, cy, size, colorA, colorB) {
    ctx.save();
    const grad = ctx.createLinearGradient(cx, cy - size, cx, cy + size);
    grad.addColorStop(0, colorA);
    grad.addColorStop(1, colorB);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size);
    ctx.lineTo(cx + size, cy);
    ctx.lineTo(cx, cy + size);
    ctx.lineTo(cx - size, cy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.45, cy - size * 0.15);
    ctx.lineTo(cx - size * 0.1, cy - size * 0.55);
    ctx.lineTo(cx + size * 0.15, cy - size * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}
function drawTopHomeBar(ctx, profile, hitMap) {
    const character = (0, progression_1.getCharacter)(profile.selectedCharacterId);
    const leftPad = 24;
    const rightSafePad = 130;
    const topPad = 24;
    const cardH = 74;
    const cardY = topPad;
    const avatarSize = 52;
    const avatarR = 13;
    const borderW = 5;
    const pillPad = 12;
    const avatarX = constants_1.viewport.visibleLeft + leftPad + pillPad;
    const avatarY = cardY + (cardH - avatarSize) / 2;
    const textStartX = avatarX + avatarSize + 14;
    const textW = 160;
    const leftPillW = pillPad + avatarSize + borderW + 14 + textW + pillPad;
    const leftPillR = 16;
    drawGlassPill(ctx, constants_1.viewport.visibleLeft + leftPad, cardY, leftPillW, cardH, leftPillR, 'rgba(110,88,210,0.2)');
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.25)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    roundRect(ctx, avatarX - borderW, avatarY - borderW, avatarSize + borderW * 2, avatarSize + borderW * 2, avatarR + borderW);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
    ctx.save();
    roundRect(ctx, avatarX, avatarY, avatarSize, avatarSize, avatarR);
    ctx.clip();
    const acx = avatarX + avatarSize / 2;
    const acy = avatarY + avatarSize / 2;
    const avatarBg = ctx.createLinearGradient(avatarX, avatarY, avatarX, avatarY + avatarSize);
    avatarBg.addColorStop(0, '#ffb3d1');
    avatarBg.addColorStop(1, '#ff8a80');
    ctx.fillStyle = avatarBg;
    ctx.fillRect(avatarX, avatarY, avatarSize, avatarSize);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    const dots = [[10, 12], [38, 8], [42, 38], [8, 40]];
    for (const [dx, dy] of dots) {
        ctx.beginPath();
        ctx.arc(avatarX + dx, avatarY + dy, 4, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.fillStyle = '#fff0e6';
    ctx.beginPath();
    ctx.arc(acx, acy + 2, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 140, 170, 0.55)';
    ctx.beginPath();
    ctx.arc(acx - 10, acy + 5, 4.5, 0, Math.PI * 2);
    ctx.arc(acx + 10, acy + 5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d2d3f';
    ctx.beginPath();
    ctx.arc(acx - 6, acy - 1, 3.8, 0, Math.PI * 2);
    ctx.arc(acx + 6, acy - 1, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(acx - 5, acy - 2.5, 1.5, 0, Math.PI * 2);
    ctx.arc(acx + 7, acy - 2.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2d2d3f';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(acx, acy + 5, 5.5, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#ffeb3b';
    ctx.beginPath();
    ctx.arc(acx, avatarY + 8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9800';
    ctx.fillRect(acx - 1.5, avatarY + 2, 3, 5);
    ctx.restore();
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(90,74,160,0.46)';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.font = 'bold 20px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const nameY = cardY + cardH / 2 - 11;
    const idY = cardY + cardH / 2 + 11;
    ctx.strokeText(character.name, textStartX, nameY);
    ctx.fillText(character.name, textStartX, nameY);
    ctx.font = 'bold 13px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeText(`ID: ${profile.rankPoints} · ${(0, progression_1.rankName)(profile.rankPoints)}`, textStartX, idY);
    ctx.fillText(`ID: ${profile.rankPoints} · ${(0, progression_1.rankName)(profile.rankPoints)}`, textStartX, idY);
    ctx.restore();
    const rightEdge = constants_1.viewport.visibleRight - rightSafePad;
    const midY = cardY + cardH / 2;
    const plusR = 18;
    const plusCx = rightEdge - plusR - 4;
    ctx.save();
    ctx.shadowColor = 'rgba(255,80,130,0.5)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    const plusGrad = ctx.createRadialGradient(plusCx - plusR * 0.3, midY - plusR * 0.3, plusR * 0.1, plusCx, midY, plusR);
    plusGrad.addColorStop(0, '#ff9dbf');
    plusGrad.addColorStop(1, '#ff4d7d');
    ctx.fillStyle = plusGrad;
    ctx.beginPath();
    ctx.arc(plusCx, midY, plusR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(plusCx - 8, midY);
    ctx.lineTo(plusCx + 8, midY);
    ctx.moveTo(plusCx, midY - 8);
    ctx.lineTo(plusCx, midY + 8);
    ctx.stroke();
    hitMap.add({ x: plusCx - plusR - 2, y: midY - plusR - 2, w: (plusR + 2) * 2, h: (plusR + 2) * 2, action: 'openShop' });
    ctx.restore();
    const coinSize = 34;
    const coinText = String(profile.coins);
    ctx.save();
    ctx.font = 'bold 18px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    const textWidth = ctx.measureText(coinText).width;
    ctx.restore();
    const coinPillPad = 8;
    const coinPillH = 48;
    const coinPillW = coinPillPad + coinSize + 6 + textWidth + coinPillPad;
    const coinPillGap = 14;
    const coinPillX = plusCx - plusR - coinPillGap - coinPillW;
    const coinPillY = cardY + (cardH - coinPillH) / 2;
    drawGlassPill(ctx, coinPillX, coinPillY, coinPillW, coinPillH, 14, 'rgba(110,88,210,0.2)');
    const coinCx = coinPillX + coinPillPad + coinSize / 2;
    const coinMidY = coinPillY + coinPillH / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(120,70,0,0.35)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    try {
        const coinImg = (0, assets_1.getImage)('ui-coin-gold');
        ctx.drawImage(coinImg, coinCx - coinSize / 2, coinMidY - coinSize / 2, coinSize, coinSize);
    }
    catch {
        const coinR = coinSize / 2;
        const coinBody = ctx.createRadialGradient(coinCx - coinR * 0.35, coinMidY - coinR * 0.4, coinR * 0.1, coinCx, coinMidY + coinR * 0.1, coinR);
        coinBody.addColorStop(0, '#fff6c0');
        coinBody.addColorStop(0.4, '#ffd93d');
        coinBody.addColorStop(0.85, '#e89a00');
        coinBody.addColorStop(1, '#b87000');
        ctx.fillStyle = coinBody;
        ctx.beginPath();
        ctx.arc(coinCx, coinMidY, coinR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c27a00';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(90,74,160,0.55)';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.font = 'bold 18px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.strokeText(coinText, coinCx + coinSize / 2 + 6, coinMidY);
    ctx.fillText(coinText, coinCx + coinSize / 2 + 6, coinMidY);
    ctx.restore();
    const checked = profile.daily.lastCheckIn === (0, progression_1.todayKey)();
    const signInW = 112;
    const signInH = 48;
    const signInX = coinPillX - 20 - signInW;
    const signInY = cardY + (cardH - signInH) / 2;
    hitMap.add({ x: signInX, y: signInY, w: signInW, h: signInH, action: 'claimDaily' });
    ctx.save();
    ctx.shadowColor = checked ? 'rgba(40,120,40,0.35)' : 'rgba(200,40,90,0.35)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    const signGrad = ctx.createLinearGradient(signInX, signInY, signInX, signInY + signInH);
    if (checked) {
        signGrad.addColorStop(0, '#b0f090');
        signGrad.addColorStop(0.5, '#6cd44a');
        signGrad.addColorStop(1, '#3ea820');
    }
    else {
        signGrad.addColorStop(0, '#ffc2d8');
        signGrad.addColorStop(0.5, '#ff7ba8');
        signGrad.addColorStop(1, '#e84880');
    }
    ctx.fillStyle = signGrad;
    roundRect(ctx, signInX, signInY, signInW, signInH, signInH / 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    roundRect(ctx, signInX + 8, signInY + 4, signInW - 16, signInH * 0.35, signInH * 0.18);
    ctx.fill();
    ctx.restore();
    const iconCx = signInX + 28;
    const iconCy = signInY + signInH / 2;
    const iconS = 20;
    ctx.save();
    if (checked) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(iconCx - iconS * 0.4, iconCy);
        ctx.lineTo(iconCx - iconS * 0.05, iconCy + iconS * 0.4);
        ctx.lineTo(iconCx + iconS * 0.45, iconCy - iconS * 0.35);
        ctx.stroke();
    }
    else {
        ctx.fillStyle = '#ffffff';
        roundRect(ctx, iconCx - iconS * 0.55, iconCy - iconS * 0.2, iconS * 1.1, iconS * 0.7, 3);
        ctx.fill();
        ctx.fillRect(iconCx - iconS * 0.6, iconCy - iconS * 0.4, iconS * 1.2, iconS * 0.22);
        ctx.fillStyle = '#ff4d7d';
        ctx.fillRect(iconCx - iconS * 0.12, iconCy - iconS * 0.4, iconS * 0.24, iconS * 0.9);
        ctx.beginPath();
        ctx.ellipse(iconCx - iconS * 0.28, iconCy - iconS * 0.38, iconS * 0.22, iconS * 0.16, -0.3, 0, Math.PI * 2);
        ctx.ellipse(iconCx + iconS * 0.28, iconCy - iconS * 0.38, iconS * 0.22, iconS * 0.16, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(iconCx, iconCy - iconS * 0.35, iconS * 0.1, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(120,40,80,0.4)';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.font = 'bold 17px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const signLabel = checked ? '已签到' : '每日签到';
    ctx.strokeText(signLabel, signInX + 46, signInY + signInH / 2);
    ctx.fillText(signLabel, signInX + 46, signInY + signInH / 2);
    ctx.restore();
    if (!checked) {
        drawNotification(ctx, signInX + signInW - 4, signInY + 4, 9);
    }
}
function drawTaskPanel(ctx) {
    drawHomePanel(ctx, 40, 84, 215, 115, 16, 'rgba(91,104,202,0.78)', 'rgba(255,255,255,0.42)');
    ctx.fillStyle = HOME_WHITE;
    ctx.font = 'bold 18px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('每日任务', 148, 108);
    const rows = ['消除 20 个彩块', '完成 1 局挑战', '触发 3 次连锁'];
    ctx.font = '600 15px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    for (let i = 0; i < rows.length; i++) {
        const y = 136 + i * 25;
        ctx.fillStyle = i === 0 ? '#fff4a9' : '#eaf2ff';
        ctx.fillText('◆ ' + rows[i], 63, y);
        ctx.fillStyle = '#ff8050';
        ctx.textAlign = 'right';
        ctx.fillText('+100', 232, y);
        ctx.textAlign = 'left';
    }
}
function drawLeftShortcut(ctx, hitMap, x, y, label, kind, action, hot = false) {
    hitMap.add({ x, y, w: 92, h: 78, action });
    ctx.save();
    drawHomePanel(ctx, x + 9, y, 58, 52, 20, 'rgba(255,255,255,0.34)', 'rgba(255,255,255,0.40)');
    drawHomeIcon(ctx, x + 38, y + 26, 45, kind);
    if (hot)
        drawNotification(ctx, x + 66, y + 2, 12);
    ctx.fillStyle = '#4c72d7';
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 4;
    ctx.font = 'bold 15px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(label, x + 38, y + 66);
    ctx.fillText(label, x + 38, y + 66);
    ctx.restore();
}
function drawCharacterHero(ctx, hitMap, characterId, isOwned) {
    ctx.save();
    const cx = 220;
    const baseY = 440;
    const time = Date.now() * 0.002;
    const floatY = Math.sin(time) * 6;
    const character = (0, renderer_1.createCharacterVisual)('left', characterId);
    character.x = cx;
    character.y = baseY + floatY;
    character.baseY = character.y;
    character.baseScaleX = 3.8;
    character.currentAnim = 'idle';
    character.bobY = 0;
    character.squishX = 1;
    character.squishY = 1;
    character.alpha = isOwned ? 1 : 0.4;
    (0, renderer_1.drawCharacter)(ctx, character);
    if (!isOwned) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.beginPath();
        ctx.arc(cx, baseY - 40, 28, 0, Math.PI * 2);
        ctx.fill();
        const lockImg = (0, assets_1.getImage)('ui-lock');
        ctx.drawImage(lockImg, cx - 16, baseY - 56, 32, 32);
    }
    const hero = (0, progression_1.getCharacter)(characterId);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(90, 74, 160, 0.5)';
    ctx.lineWidth = 3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 24px -apple-system, "PingFang SC", sans-serif';
    ctx.strokeText(hero.name, cx, baseY + 80);
    ctx.fillText(hero.name, cx, baseY + 80);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = '16px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(hero.desc, cx, baseY + 110);
    if (!isOwned) {
        ctx.fillStyle = '#ffe066';
        ctx.font = 'bold 18px -apple-system, "PingFang SC", sans-serif';
        ctx.fillText(`💰 ${hero.unlockCost} 金币解锁`, cx, baseY + 140);
        hitMap.add({ x: cx - 100, y: baseY + 125, w: 200, h: 30, action: 'unlockChar', data: characterId });
    }
    const arrowY = baseY - 140;
    const aw = 36;
    const ah = 44;
    const ar = 14;
    function drawCandyArrow(arrowCx, arrowCy, dir) {
        ctx.save();
        ctx.shadowColor = 'rgba(180, 130, 220, 0.35)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 2;
        roundRect(ctx, arrowCx - aw / 2, arrowCy - ah / 2, aw, ah, ar);
        const g = ctx.createLinearGradient(arrowCx - aw / 2, arrowCy - ah / 2, arrowCx - aw / 2, arrowCy + ah / 2);
        g.addColorStop(0, '#b8e6ff');
        g.addColorStop(1, '#7ec8f0');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.save();
        roundRect(ctx, arrowCx - aw / 2, arrowCy - ah / 2, aw, ah, ar);
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.ellipse(arrowCx, arrowCy - ah / 2 + 10, aw * 0.38, ah * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        const ax = arrowCx + dir * 2;
        ctx.moveTo(ax + dir * 9, arrowCy);
        ctx.lineTo(ax - dir * 5, arrowCy - 9);
        ctx.lineTo(ax - dir * 5, arrowCy - 4);
        ctx.lineTo(ax - dir * 10, arrowCy - 4);
        ctx.lineTo(ax - dir * 10, arrowCy + 4);
        ctx.lineTo(ax - dir * 5, arrowCy + 4);
        ctx.lineTo(ax - dir * 5, arrowCy + 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
    const lx = cx - 170;
    hitMap.add({ x: lx - aw / 2, y: arrowY - ah / 2, w: aw, h: ah, action: 'prevChar' });
    drawCandyArrow(lx, arrowY, -1);
    const rx = cx + 170;
    hitMap.add({ x: rx - aw / 2, y: arrowY - ah / 2, w: aw, h: ah, action: 'nextChar' });
    drawCandyArrow(rx, arrowY, 1);
    hitMap.add({ x: cx - 130, y: baseY - 200, w: 260, h: 320, action: 'characters' });
    ctx.restore();
}
function drawSimpleMenuCard(ctx, hitMap, x, y, w, h, title, subtitle, action, primary) {
    hitMap.add({ x, y, w, h, action });
    ctx.save();
    let shadowColor = 'rgba(100, 80, 60, 0.12)';
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    let titleColor = '#ffffff';
    let subColor = '#ffffff';
    if (action === 'pve') {
        grad.addColorStop(0, '#ffb48c');
        grad.addColorStop(1, '#ff7c5c');
        shadowColor = 'rgba(255, 124, 92, 0.26)';
        subColor = '#ffe3d5';
    }
    else if (action === 'match') {
        grad.addColorStop(0, '#abebff');
        grad.addColorStop(1, '#75cdff');
        shadowColor = 'rgba(117, 205, 255, 0.26)';
        subColor = '#e1f5ff';
    }
    else if (action === 'ranked') {
        grad.addColorStop(0, '#ffb2d0');
        grad.addColorStop(1, '#ff769d');
        shadowColor = 'rgba(255, 118, 157, 0.26)';
        subColor = '#ffe1ec';
    }
    else if (action === 'characters') {
        grad.addColorStop(0, '#baffc4');
        grad.addColorStop(1, '#7ae78e');
        shadowColor = 'rgba(122, 231, 142, 0.26)';
        subColor = '#e0ffd9';
    }
    else if (action === 'howto') {
        grad.addColorStop(0, '#ffeeb2');
        grad.addColorStop(1, '#ffd37a');
        shadowColor = 'rgba(255, 211, 122, 0.26)';
        titleColor = '#6d5335';
        subColor = '#9e7545';
    }
    else {
        grad.addColorStop(0, '#ffacac');
        grad.addColorStop(1, '#ff7070');
        shadowColor = 'rgba(255, 112, 112, 0.26)';
        subColor = '#ffe0e0';
    }
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    roundRect(ctx, x, y, w, h, 20);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    drawCandyHighlight(ctx, x, y, w, h, 20);
    const iconX = x + 28;
    const iconY = y + h / 2;
    if (action === 'pve') {
        ctx.save();
        ctx.translate(x + w - 38, y + h / 2);
        ctx.rotate(15 * Math.PI / 180);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        const starR = 42;
        for (let i = 0; i < 5; i++) {
            const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
            const b = a + Math.PI / 5;
            ctx.lineTo(Math.cos(a) * starR, Math.sin(a) * starR);
            ctx.lineTo(Math.cos(b) * starR * 0.45, Math.sin(b) * starR * 0.45);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.save();
        const bigStarCx = iconX + 2;
        const bigStarCy = iconY;
        const bigStarR = 20;
        ctx.fillStyle = '#fff35f';
        ctx.strokeStyle = '#ffb340';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
            const b = a + Math.PI / 5;
            ctx.lineTo(bigStarCx + Math.cos(a) * bigStarR, bigStarCy + Math.sin(a) * bigStarR);
            ctx.lineTo(bigStarCx + Math.cos(b) * bigStarR * 0.45, bigStarCy + Math.sin(b) * bigStarR * 0.45);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.ellipse(bigStarCx - 5, bigStarCy - 6, 5, 3.5, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    else if (action === 'match') {
        ctx.save();
        ctx.fillStyle = '#ff3b30';
        ctx.beginPath();
        ctx.arc(iconX - 6, iconY + 5, 7.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(iconX + 4, iconY + 7, 7.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#4cd964';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(iconX - 6, iconY);
        ctx.quadraticCurveTo(iconX - 2, iconY - 8, iconX + 4, iconY - 8);
        ctx.moveTo(iconX + 4, iconY + 2);
        ctx.quadraticCurveTo(iconX + 4, iconY - 8, iconX + 4, iconY - 8);
        ctx.stroke();
        ctx.fillStyle = '#4cd964';
        ctx.beginPath();
        ctx.ellipse(iconX + 9, iconY - 8, 5, 2.5, -30 * Math.PI / 180, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    else if (action === 'ranked') {
        ctx.save();
        ctx.fillStyle = '#ffd32a';
        ctx.strokeStyle = '#ffa801';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(iconX - 8, iconY - 8);
        ctx.lineTo(iconX + 8, iconY - 8);
        ctx.quadraticCurveTo(iconX + 8, iconY + 2, iconX, iconY + 2);
        ctx.quadraticCurveTo(iconX - 8, iconY + 2, iconX - 8, iconY - 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(iconX - 2, iconY + 2, 4, 6);
        ctx.fillRect(iconX - 7, iconY + 8, 14, 3);
        ctx.strokeStyle = '#ffd32a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(iconX - 9, iconY - 3, 4, -Math.PI / 2, Math.PI / 2, true);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(iconX + 9, iconY - 3, 4, -Math.PI / 2, Math.PI / 2, false);
        ctx.stroke();
        ctx.restore();
    }
    else if (action === 'characters') {
        ctx.save();
        ctx.fillStyle = '#4cd964';
        ctx.strokeStyle = '#32b647';
        ctx.lineWidth = 1.5;
        roundRect(ctx, iconX - 9, iconY - 4, 18, 12, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fffae0';
        ctx.fillRect(iconX - 2, iconY - 4, 4, 12);
        ctx.fillRect(iconX - 9, iconY + 1, 18, 2.2);
        ctx.strokeStyle = '#fffae0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(iconX - 3.5, iconY - 6, 2.5, 0, Math.PI * 2);
        ctx.arc(iconX + 3.5, iconY - 6, 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
    else if (action === 'howto') {
        ctx.save();
        ctx.fillStyle = '#2eb6ff';
        roundRect(ctx, iconX - 9, iconY - 9, 18, 18, 3);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(iconX - 7, iconY - 7, 6, 14);
        ctx.fillRect(iconX + 1, iconY - 7, 6, 14);
        ctx.strokeStyle = '#2eb6ff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(iconX - 5, iconY - 4);
        ctx.lineTo(iconX - 2, iconY - 4);
        ctx.moveTo(iconX - 5, iconY);
        ctx.lineTo(iconX - 2, iconY);
        ctx.moveTo(iconX - 5, iconY + 4);
        ctx.lineTo(iconX - 2, iconY + 4);
        ctx.moveTo(iconX + 2, iconY - 4);
        ctx.lineTo(iconX + 5, iconY - 4);
        ctx.moveTo(iconX + 2, iconY);
        ctx.lineTo(iconX + 5, iconY);
        ctx.moveTo(iconX + 2, iconY + 4);
        ctx.lineTo(iconX + 5, iconY + 4);
        ctx.stroke();
        ctx.restore();
    }
    ctx.fillStyle = titleColor;
    ctx.font = primary
        ? 'bold 26px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif'
        : 'bold 22px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const textX = action === 'pve' ? x + 68 : x + 58;
    ctx.fillText(title, textX, y + h / 2 - 11);
    ctx.font = 'bold 13px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = subColor;
    ctx.fillText(subtitle, textX, y + h / 2 + 17);
    ctx.restore();
}
function drawMainModeCard(ctx, hitMap) {
    const x = 575;
    const y = 164;
    const w = 350;
    const h = 145;
    hitMap.add({ x, y, w, h, action: 'pve' });
    ctx.save();
    ctx.shadowColor = 'rgba(250, 170, 37, 0.34)';
    ctx.shadowBlur = 18;
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, '#ffe56d');
    grad.addColorStop(1, '#ffae31');
    roundRect(ctx, x, y, w, h, 24);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ff4f62';
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 5);
    ctx.lineTo(x + 70, y + 5);
    ctx.lineTo(x + 2, y + 75);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.translate(x + 33, y + 32);
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = HOME_WHITE;
    ctx.font = 'bold 18px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('经典', 0, 0);
    ctx.restore();
    ctx.fillStyle = '#91db5b';
    roundRect(ctx, x + 32, y + 34, 88, 80, 18);
    ctx.fill();
    ctx.fillStyle = HOME_WHITE;
    ctx.beginPath();
    ctx.arc(x + 56, y + 62, 16, 0, Math.PI * 2);
    ctx.arc(x + 96, y + 62, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6a391c';
    ctx.beginPath();
    ctx.arc(x + 61, y + 65, 8, 0, Math.PI * 2);
    ctx.arc(x + 91, y + 65, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e8f62';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + 78, y + 88, 22, 0.12, Math.PI - 0.12);
    ctx.stroke();
    ctx.fillStyle = HOME_WHITE;
    ctx.font = 'bold 37px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('人机作战', x + 145, y + 72);
    ctx.font = 'bold 16px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#fff4be';
    ctx.fillText('挑战彩墙守卫，解锁关卡', x + 148, y + 108);
    ctx.restore();
}
function drawSmallModeCard(ctx, hitMap, x, y, w, h, title, subtitle, action, colorA, colorB, tag) {
    hitMap.add({ x, y, w, h, action });
    ctx.save();
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, colorA);
    grad.addColorStop(1, colorB);
    roundRect(ctx, x, y, w, h, 18);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.62)';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (tag) {
        ctx.fillStyle = HOME_RED;
        roundRect(ctx, x, y, 76, 28, 8);
        ctx.fill();
        ctx.fillStyle = HOME_WHITE;
        ctx.font = 'bold 16px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tag, x + 38, y + 19);
    }
    drawHomeIcon(ctx, x + 44, y + 42, 54, action === 'howto' ? 'book' : action === 'pvp' ? 'star' : 'face');
    ctx.fillStyle = 'rgba(47,80,161,0.62)';
    roundRect(ctx, x, y + h - 34, w, 34, 0);
    ctx.fill();
    ctx.fillStyle = HOME_WHITE;
    ctx.font = 'bold 19px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, x + 84, y + h - 19);
    ctx.fillStyle = '#eef7ff';
    ctx.font = 'bold 13px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(subtitle, x + 84, y + 36);
    ctx.restore();
}
function drawRightRail(ctx, hitMap) {
    drawHomePanel(ctx, 925, 86, 55, 430, 26, 'rgba(89,120,220,0.36)', 'rgba(255,255,255,0.34)');
    const items = [
        ['活', 'star', 'pvp', true],
        ['商', 'gift', 'pvp', true],
        ['图', 'book', 'howto', false],
        ['礼', 'gift', 'pvp', true],
    ];
    for (let i = 0; i < items.length; i++) {
        const [label, kind, action, hot] = items[i];
        const y = 118 + i * 94;
        hitMap.add({ x: 920, y: y - 22, w: 64, h: 78, action });
        drawHomeIcon(ctx, 952, y, 45, kind);
        if (hot)
            drawNotification(ctx, 970, y - 22, 10);
        ctx.fillStyle = HOME_WHITE;
        ctx.font = 'bold 17px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 952, y + 38);
    }
}
function drawBottomNav(ctx, hitMap) {
    ctx.save();
    ctx.fillStyle = 'rgba(78,115,214,0.48)';
    const left = constants_1.viewport.visibleLeft;
    const right = constants_1.viewport.visibleRight;
    ctx.fillRect(left, 578, right - left, 62);
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left, 578);
    ctx.lineTo(right, 578);
    ctx.stroke();
    ctx.fillStyle = HOME_WHITE;
    ctx.font = 'bold 16px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('「彩萌」彩墙守卫来袭', 84, 610);
    drawHomePanel(ctx, 28, 593, 42, 32, 14, 'rgba(255,255,255,0.28)', 'rgba(255,255,255,0.42)');
    ctx.fillStyle = HOME_WHITE;
    ctx.font = 'bold 24px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('…', 49, 606);
    const nav = [
        ['战队', 'pvp'],
        ['好友', 'pvp'],
        ['图鉴', 'howto'],
        ['背包', 'pvp'],
    ];
    for (let i = 0; i < nav.length; i++) {
        const x = 470 + i * 126;
        const [label, action] = nav[i];
        hitMap.add({ x: x - 45, y: 583, w: 100, h: 52, action });
        ctx.fillStyle = HOME_WHITE;
        ctx.font = 'bold 22px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + 16, 610);
        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        roundRect(ctx, x - 38, 596, 24, 24, 7);
        ctx.fill();
        if (i >= 2)
            drawNotification(ctx, x + 56, 593, 10);
        if (i < nav.length - 1) {
            ctx.strokeStyle = 'rgba(255,255,255,0.28)';
            ctx.beginPath();
            ctx.moveTo(x + 78, 592);
            ctx.lineTo(x + 78, 627);
            ctx.stroke();
        }
    }
    ctx.restore();
}
function drawLoading(ctx, loaded, total) {
    const W = constants_1.GAME_WIDTH;
    const H = constants_1.GAME_HEIGHT;
    const cx = W / 2;
    const pct = total > 0 ? loaded / total : 0;
    const left = constants_1.viewport.visibleLeft;
    const right = constants_1.viewport.visibleRight;
    const top = constants_1.viewport.visibleTop;
    const bottom = constants_1.viewport.visibleBottom;
    const fullW = right - left;
    const fullH = bottom - top;
    const sky = ctx.createLinearGradient(0, top, 0, bottom);
    sky.addColorStop(0, '#87ceeb');
    sky.addColorStop(0.5, '#b8e4f9');
    sky.addColorStop(1, '#ffe4f0');
    ctx.fillStyle = sky;
    ctx.fillRect(left, top, fullW, fullH);
    const time = Date.now() * 0.0003;
    const cloudOffsetX = (fullW - W) / 2;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(120 + cloudOffsetX + Math.sin(time) * 20, top + 180, 50, 0, Math.PI * 2);
    ctx.arc(90 + cloudOffsetX + Math.sin(time) * 20, top + 190, 35, 0, Math.PI * 2);
    ctx.arc(150 + cloudOffsetX + Math.sin(time) * 20, top + 190, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(680 + cloudOffsetX + Math.cos(time) * 15, top + 120, 45, 0, Math.PI * 2);
    ctx.arc(650 + cloudOffsetX + Math.cos(time) * 15, top + 130, 30, 0, Math.PI * 2);
    ctx.arc(710 + cloudOffsetX + Math.cos(time) * 15, top + 135, 35, 0, Math.PI * 2);
    ctx.fill();
    const contentOffsetY = (fullH - H) / 2;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(255, 150, 180, 0.8)';
    ctx.lineWidth = 4;
    ctx.font = 'bold 42px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText('糖果碰碰碰', cx, top + 200 + contentOffsetY);
    ctx.fillText('糖果碰碰碰', cx, top + 200 + contentOffsetY);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = '18px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('Candy Bump Bump', cx, top + 250 + contentOffsetY);
    const barW = 260;
    const barH = 16;
    const barX = cx - barW / 2;
    const barY = top + 320 + contentOffsetY;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(barX + barH / 2, barY + barH / 2, barH / 2, Math.PI, Math.PI * 1.5);
    ctx.arc(barX + barW - barH / 2, barY + barH / 2, barH / 2, Math.PI * 1.5, Math.PI * 2);
    ctx.arc(barX + barW - barH / 2, barY + barH / 2, barH / 2, 0, Math.PI * 0.5);
    ctx.arc(barX + barH / 2, barY + barH / 2, barH / 2, Math.PI * 0.5, Math.PI);
    ctx.closePath();
    ctx.fill();
    const fillW = barW * pct;
    if (fillW > 0) {
        const grad = ctx.createLinearGradient(barX, barY, barX + fillW, barY);
        grad.addColorStop(0, '#ff9ec4');
        grad.addColorStop(1, '#ff6b9d');
        ctx.fillStyle = grad;
        const r = barH / 2;
        const startX = barX;
        const endX = barX + fillW;
        ctx.beginPath();
        ctx.arc(startX + r, barY + r, r, Math.PI, Math.PI * 1.5);
        ctx.lineTo(Math.max(startX + r, endX - r), barY);
        ctx.arc(endX - r, barY + r, r, Math.PI * 1.5, Math.PI * 2);
        ctx.arc(endX - r, barY + r, r, 0, Math.PI * 0.5);
        ctx.lineTo(startX + r, barY + barH);
        ctx.arc(startX + r, barY + r, r, Math.PI * 0.5, Math.PI);
        ctx.closePath();
        ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(Math.round(pct * 100) + '%', cx, barY + 35);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '14px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('加载中...', cx, barY + 65);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.font = '12px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('v 1.0', cx, bottom - 40);
}
function drawModeIcon(ctx, cx, cy, size, kind) {
    const r = size / 2;
    ctx.save();
    ctx.translate(cx, cy);
    if (kind === 'medal') {
        const goldGrad = ctx.createLinearGradient(0, -r * 0.7, 0, r * 0.6);
        goldGrad.addColorStop(0, '#fff5a0');
        goldGrad.addColorStop(0.4, '#ffd24a');
        goldGrad.addColorStop(1, '#e8a000');
        ctx.fillStyle = goldGrad;
        ctx.strokeStyle = '#c47a00';
        ctx.lineWidth = r * 0.06;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.68);
        ctx.lineTo(r * 0.55, -r * 0.1);
        ctx.lineTo(-r * 0.55, -r * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        const s = r * 0.45;
        ctx.beginPath();
        roundRect(ctx, -s, -r * 0.1, s * 2, r * 0.65, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#c47a00';
        ctx.beginPath();
        ctx.arc(0, r * 0.08, r * 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-r * 0.06, r * 0.08, r * 0.12, r * 0.22);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.ellipse(-r * 0.2, -r * 0.4, r * 0.1, r * 0.15, -0.3, 0, Math.PI * 2);
        ctx.fill();
    }
    else if (kind === 'trophy') {
        const blueGrad = ctx.createRadialGradient(-r * 0.15, -r * 0.15, r * 0.05, 0, 0, r * 0.5);
        blueGrad.addColorStop(0, '#7edbff');
        blueGrad.addColorStop(0.6, '#3aa8e8');
        blueGrad.addColorStop(1, '#1a6bc4');
        ctx.fillStyle = blueGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = r * 0.08;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.fillStyle = '#ffffff';
        ctx.lineWidth = r * 0.16;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.28, r * 0.02);
        ctx.lineTo(-r * 0.05, r * 0.22);
        ctx.lineTo(r * 0.32, -r * 0.2);
        ctx.stroke();
    }
    else {
        const pinkGrad = ctx.createRadialGradient(-r * 0.15, -r * 0.15, r * 0.05, 0, 0, r * 0.5);
        pinkGrad.addColorStop(0, '#ffb0d8');
        pinkGrad.addColorStop(0.6, '#ff6ba8');
        pinkGrad.addColorStop(1, '#e03080');
        ctx.fillStyle = pinkGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = r * 0.08;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-r * 0.18, -r * 0.08, r * 0.11, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        roundRect(ctx, -r * 0.3, r * 0.02, r * 0.24, r * 0.32, 6);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(r * 0.18, -r * 0.08, r * 0.11, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        roundRect(ctx, r * 0.06, r * 0.02, r * 0.24, r * 0.32, 6);
        ctx.fill();
        ctx.fillStyle = '#ff4670';
        const hs = r * 0.1;
        const hy = -r * 0.02;
        ctx.beginPath();
        ctx.moveTo(0, hy + hs * 0.35);
        ctx.bezierCurveTo(0, hy - hs * 0.2, -hs, hy - hs * 0.2, -hs, hy + hs * 0.15);
        ctx.bezierCurveTo(-hs, hy + hs * 0.6, 0, hy + hs * 0.75, 0, hy + hs * 1.0);
        ctx.bezierCurveTo(0, hy + hs * 0.75, hs, hy + hs * 0.6, hs, hy + hs * 0.15);
        ctx.bezierCurveTo(hs, hy - hs * 0.2, 0, hy - hs * 0.2, 0, hy + hs * 0.35);
        ctx.fill();
    }
    ctx.restore();
}
function drawABModeButton(ctx, hitMap, x, y, w, h, title, subtitle, action, fill, fillShadow, iconKind, size = 'large', interactive = true) {
    if (interactive)
        hitMap.add({ x, y, w, h, action });
    ctx.save();
    ctx.shadowColor = fillShadow;
    ctx.shadowBlur = size === 'large' ? 22 : 14;
    ctx.shadowOffsetY = size === 'large' ? 7 : 5;
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, fill);
    grad.addColorStop(1, fillShadow);
    const r = size === 'large' ? 26 : 18;
    roundRect(ctx, x, y, w, h, r);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = size === 'large' ? 5 : 3.5;
    roundRect(ctx, x, y, w, h, r);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    roundRect(ctx, x + 5, y + 5, w - 10, h - 10, r - 4);
    ctx.stroke();
    const shine = ctx.createLinearGradient(0, y, 0, y + h * 0.55);
    shine.addColorStop(0, 'rgba(255,255,255,0.6)');
    shine.addColorStop(0.5, 'rgba(255,255,255,0.15)');
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    roundRect(ctx, x + 7, y + 7, w - 14, h * 0.55, r - 6);
    ctx.clip();
    ctx.fillStyle = shine;
    ctx.fillRect(x + 7, y + 7, w - 14, h * 0.55);
    ctx.restore();
    const iconMargin = size === 'large' ? 0 : 16;
    const iconSize = size === 'large' ? 96 : 58;
    const iconTextGap = size === 'large' ? 24 : 12;
    let iconCx;
    let iconCy;
    let textX;
    if (size === 'large') {
        ctx.font = 'bold 66px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        const titleWidth = ctx.measureText(title).width;
        const totalContentW = iconSize + iconTextGap + titleWidth;
        const contentStartX = x + (w - totalContentW) / 2;
        iconCx = contentStartX + iconSize / 2;
        iconCy = y + h / 2;
        textX = contentStartX + iconSize + iconTextGap;
    }
    else {
        iconCx = x + 16 + iconSize / 2;
        iconCy = y + h / 2;
        textX = iconCx + iconSize / 2 + 12;
    }
    ctx.beginPath();
    ctx.arc(iconCx, iconCy, iconSize / 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = size === 'large' ? 3 : 2.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.ellipse(iconCx - iconSize * 0.2, iconCy - iconSize * 0.25, iconSize * 0.18, iconSize * 0.1, -0.4, 0, Math.PI * 2);
    ctx.fill();
    drawModeIcon(ctx, iconCx, iconCy, iconSize, iconKind);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if (size === 'large') {
        const titleY = y + h / 2 - (subtitle ? 14 : 0);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(142,73,28,0.65)';
        ctx.lineWidth = 8;
        ctx.lineJoin = 'round';
        ctx.font = 'bold 66px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.strokeText(title, textX, titleY);
        ctx.fillText(title, textX, titleY);
        if (subtitle) {
            ctx.fillStyle = 'rgba(255,255,255,0.95)';
            ctx.font = 'bold 22px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
            ctx.fillText(subtitle, textX, y + h / 2 + 34);
        }
    }
    else {
        const titleY = y + h / 2;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(0,0,0,0.4)';
        ctx.lineWidth = 5;
        ctx.lineJoin = 'round';
        ctx.font = 'bold 38px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.strokeText(title, textX, titleY);
        ctx.fillText(title, textX, titleY);
    }
    ctx.restore();
}
function drawBottomLobbyNav(ctx, hitMap, interactive = true) {
    const w = 620;
    const h = 74;
    const rightPad = 24;
    const x = constants_1.viewport.visibleRight - rightPad - w;
    const y = constants_1.GAME_HEIGHT - 34 - h;
    drawGlassPill(ctx, x, y, w, h, h / 2, 'rgba(110,88,210,0.2)');
    const items = [
        ['商城', 'shop', 'openShop'],
        ['福利', 'gift', 'openGift'],
        ['排行榜', 'rank', 'openRank'],
        ['客服', 'service', 'openService'],
        ['设置', 'settings', 'openLobbySettings'],
    ];
    const cellW = w / items.length;
    const iconSize = 40;
    const gap = 6;
    const cy = y + h / 2;
    ctx.font = 'bold 20px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < items.length; i++) {
        const [label, kind, action] = items[i];
        const cellCx = x + cellW * (i + 0.5);
        if (interactive) {
            hitMap.add({ x: cellCx - cellW / 2 + 4, y: y + 4, w: cellW - 8, h: h - 8, action });
        }
        const labelW = ctx.measureText(label).width;
        const totalW = iconSize + gap + labelW;
        const startX = cellCx - totalW / 2;
        const iconCx = startX + iconSize / 2;
        const labelX = startX + iconSize + gap;
        drawHomeIcon(ctx, iconCx, cy, iconSize, kind);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(90,74,160,0.46)';
        ctx.lineWidth = 3;
        ctx.textAlign = 'left';
        ctx.strokeText(label, labelX, cy);
        ctx.fillText(label, labelX, cy);
        if (i === 1)
            drawNotification(ctx, labelX + labelW + 4, y + 6, 9);
    }
}
function drawCandyToggle(ctx, hitMap, x, y, w, h, on, action) {
    hitMap.add({ x: x - 10, y: y - 10, w: w + 20, h: h + 20, action });
    ctx.save();
    roundRect(ctx, x, y, w, h, h / 2);
    if (!on) {
        ctx.fillStyle = '#c8b8a0';
    }
    else {
        const grad = ctx.createLinearGradient(x, y, x + w, y);
        grad.addColorStop(0, '#8edcff');
        grad.addColorStop(1, '#5ab8e8');
        ctx.fillStyle = grad;
    }
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    const knobR = h / 2 - 4;
    const knobX = on ? x + w - h / 2 : x + h / 2;
    const knobY = y + h / 2;
    ctx.beginPath();
    ctx.arc(knobX, knobY, knobR, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = on ? '#5ab8e8' : '#c8b8a0';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
    return { knobX, knobY };
}
function drawToggleOffCross(ctx, knobX, knobY) {
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(knobX - 5, knobY - 5);
    ctx.lineTo(knobX + 5, knobY + 5);
    ctx.moveTo(knobX + 5, knobY - 5);
    ctx.lineTo(knobX - 5, knobY + 5);
    ctx.stroke();
    ctx.restore();
}
function drawLobbySettings(ctx, hitMap, volume, vibration) {
    const W = constants_1.GAME_WIDTH;
    const H = constants_1.GAME_HEIGHT;
    const pw = 340;
    const ph = 300;
    const px = W / 2 - pw / 2;
    const py = H / 2 - ph / 2;
    drawModalPanel(ctx, px, py, pw, ph, '设置');
    const muted = volume === 0;
    const vibOn = vibration !== 0;
    const toggleW = 76;
    const toggleH = 40;
    const toggleX = px + pw - 56 - toggleW;
    ctx.fillStyle = '#5a3a1a';
    ctx.font = widgets_1.FONT.UI_LG;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const soundToggleY = py + 96;
    ctx.fillText('音效', px + 56, soundToggleY + toggleH / 2);
    const soundKnob = drawCandyToggle(ctx, hitMap, toggleX, soundToggleY, toggleW, toggleH, !muted, 'toggleSound');
    if (muted)
        drawToggleOffCross(ctx, soundKnob.knobX, soundKnob.knobY);
    const vibToggleY = py + 160;
    ctx.fillText('震动', px + 56, vibToggleY + toggleH / 2);
    const vibKnob = drawCandyToggle(ctx, hitMap, toggleX, vibToggleY, toggleW, toggleH, vibOn, 'toggleVibration');
    if (!vibOn)
        drawToggleOffCross(ctx, vibKnob.knobX, vibKnob.knobY);
    const btnW = 200;
    const btnH = 46;
    const bx = W / 2 - btnW / 2;
    const by = py + ph - 64;
    drawModalButton(ctx, bx, by, btnW, btnH, '确定', 'primary', hitMap, 'closeLobbySettings');
}
function drawPagePanel(ctx, pw, ph, title, hitMap, backAction, backLabel = '返回') {
    const W = constants_1.GAME_WIDTH;
    const H = constants_1.GAME_HEIGHT;
    const px = W / 2 - pw / 2;
    const py = H / 2 - ph / 2;
    drawModalPanel(ctx, px, py, pw, ph, title);
    const btnW = 180;
    const btnH = 44;
    const bx = W / 2 - btnW / 2;
    const by = py + ph - 56;
    drawModalButton(ctx, bx, by, btnW, btnH, backLabel, 'secondary', hitMap, backAction);
    return { px, py };
}
const ITEM_PRICES = {
    candyBomb: 150,
    heartGummy: 120,
    shieldPop: 130,
    rainbowDrop: 200,
};
function drawShop(ctx, hitMap, profile) {
    const W = constants_1.GAME_WIDTH;
    const pw = 640;
    const ph = 760;
    const { px, py } = drawPagePanel(ctx, pw, ph, '糖果商城', hitMap, 'closeShop');
    const coinPillH = 34;
    const coinPillPad = 10;
    ctx.font = widgets_1.FONT.UI_MD;
    const coinText = String(profile.coins);
    const coinTextW = ctx.measureText(coinText).width;
    const coinPillW = coinPillPad + 22 + 6 + coinTextW + coinPillPad;
    const coinPillX = px + pw - 32 - coinPillW;
    const coinPillY = py + 68;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.12)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    roundRect(ctx, coinPillX, coinPillY, coinPillW, coinPillH, coinPillH / 2);
    ctx.fillStyle = '#fff8e8';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#e8b878';
    ctx.lineWidth = 1.5;
    roundRect(ctx, coinPillX, coinPillY, coinPillW, coinPillH, coinPillH / 2);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    const coinCx = coinPillX + coinPillPad + 11;
    const coinCy = coinPillY + coinPillH / 2;
    const coinBody = ctx.createRadialGradient(coinCx - 4, coinCy - 4, 2, coinCx, coinCy, 11);
    coinBody.addColorStop(0, '#fff6c0');
    coinBody.addColorStop(0.5, '#ffd93d');
    coinBody.addColorStop(1, '#e89a00');
    ctx.fillStyle = coinBody;
    ctx.beginPath();
    ctx.arc(coinCx, coinCy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c27a00';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#b87000';
    ctx.font = 'bold 13px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('¥', coinCx, coinCy);
    ctx.restore();
    ctx.fillStyle = '#c8951a';
    ctx.font = widgets_1.FONT.UI_MD;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(coinText, coinCx + 11 + 6, coinPillY + coinPillH / 2);
    ctx.fillStyle = '#C75B39';
    ctx.font = widgets_1.FONT.UI_LG;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('角色', px + 32, py + 128);
    const charCols = 2;
    const charCardW = (pw - 80) / charCols;
    const charCardH = 128;
    const charGapY = 16;
    const charStartY = py + 148;
    progression_1.CHARACTERS.forEach((ch, i) => {
        const col = i % charCols;
        const row = Math.floor(i / charCols);
        const cx = px + 32 + col * charCardW;
        const cy = charStartY + row * (charCardH + charGapY);
        const owned = profile.ownedCharacters.includes(ch.id);
        const selected = profile.selectedCharacterId === ch.id;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.12)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;
        const grad = ctx.createLinearGradient(cx, cy, cx, cy + charCardH);
        grad.addColorStop(0, ch.colorA);
        grad.addColorStop(1, ch.colorB);
        roundRect(ctx, cx, cy, charCardW - 12, charCardH, 22);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = selected ? 4 : 2.5;
        roundRect(ctx, cx, cy, charCardW - 12, charCardH, 22);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        roundRect(ctx, cx + 10, cy + 8, charCardW - 32, 24, 12);
        ctx.fill();
        ctx.restore();
        const avatarCx = cx + 42;
        const avatarCy = cy + charCardH / 2;
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(avatarCx, avatarCy, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(120,60,30,0.45)';
        ctx.lineWidth = 4;
        ctx.lineJoin = 'round';
        ctx.font = 'bold 20px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.strokeText(ch.name, cx + 82, cy + 28);
        ctx.fillText(ch.name, cx + 82, cy + 28);
        ctx.font = widgets_1.FONT.UI_SM;
        ctx.strokeStyle = 'rgba(80,40,20,0.35)';
        ctx.lineWidth = 3;
        ctx.strokeText(ch.title, cx + 82, cy + 50);
        ctx.fillText(ch.title, cx + 82, cy + 50);
        const bw = 80;
        const bh = 30;
        const bx = cx + charCardW - 12 - bw - 12;
        const by = cy + charCardH - bh - 12;
        if (owned) {
            if (selected) {
                ctx.fillStyle = '#ffffff';
                ctx.font = widgets_1.FONT.UI_SM;
                ctx.textAlign = 'right';
                ctx.fillText('✓ 已选用', cx + charCardW - 24, by + bh / 2);
            }
            else {
                drawModalButton(ctx, bx, by, bw, bh, '选用', 'primary', hitMap, 'selectCharacterShop', ch.id);
            }
        }
        else {
            const canAfford = profile.coins >= ch.unlockCost;
            drawModalButton(ctx, bx, by, bw, bh, '💰 ' + ch.unlockCost, canAfford ? 'primary' : 'secondary', hitMap, 'buyCharacter', ch.id);
        }
    });
    const itemY = charStartY + 2 * (charCardH + charGapY) + 14;
    ctx.fillStyle = '#C75B39';
    ctx.font = widgets_1.FONT.UI_LG;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('道具', px + 32, itemY);
    const itemCardW = (pw - 80 - 36) / 4;
    const itemCardH = 138;
    const itemStartY = itemY + 24;
    progression_1.ITEMS.forEach((item, i) => {
        const ix = px + 32 + i * (itemCardW + 12);
        const iy = itemStartY;
        const price = ITEM_PRICES[item.id] || 150;
        const owned = profile.inventory[item.id] || 0;
        const canAfford = profile.coins >= price;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.12)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
        roundRect(ctx, ix, iy, itemCardW, itemCardH, 20);
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#e8c08a';
        ctx.lineWidth = 2;
        roundRect(ctx, ix, iy, itemCardW, itemCardH, 20);
        ctx.stroke();
        ctx.restore();
        drawItemIcon(ctx, item, ix + itemCardW / 2, iy + 36, 48);
        ctx.fillStyle = '#5a3a1a';
        ctx.font = widgets_1.FONT.UI_MD;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.shortName, ix + itemCardW / 2, iy + 72);
        ctx.fillStyle = '#7a6a50';
        ctx.font = widgets_1.FONT.UI_XS;
        ctx.fillText('持有 ' + owned, ix + itemCardW / 2, iy + 90);
        const bw = itemCardW - 20;
        drawModalButton(ctx, ix + 10, iy + itemCardH - 36, bw, 28, canAfford ? '💰 ' + price : '不足', canAfford ? 'primary' : 'secondary', hitMap, 'buyItem', item.id);
    });
}
function shadeColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, Math.min(255, (num >> 16) + amt));
    const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt));
    const B = Math.max(0, Math.min(255, (num & 0x0000ff) + amt));
    return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}
function drawGift(ctx, hitMap, profile) {
    const pw = 580;
    const ph = 560;
    const { px, py } = drawPagePanel(ctx, pw, ph, '福利中心', hitMap, 'closeGift');
    const today = (0, progression_1.todayKey)();
    const claimedToday = profile.daily.lastCheckIn === today;
    const streak = profile.daily.streak;
    ctx.fillStyle = '#5a3a1a';
    ctx.font = widgets_1.FONT.UI_MD;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('连续签到 ' + streak + ' 天', constants_1.GAME_WIDTH / 2, py + 96);
    const dayW = 64;
    const dayGap = 8;
    const totalW = 7 * dayW + 6 * dayGap;
    const startX = constants_1.GAME_WIDTH / 2 - totalW / 2;
    const dayY = py + 130;
    for (let d = 0; d < 7; d++) {
        const dx = startX + d * (dayW + dayGap);
        const isToday = d === (streak % 7);
        const isPast = d < (streak % 7) || (streak >= 7 && !claimedToday && d < 7);
        const coins = 100 + d * 20;
        ctx.save();
        roundRect(ctx, dx, dayY, dayW, dayW, 14);
        if (isToday && !claimedToday) {
            const grad = ctx.createLinearGradient(dx, dayY, dx, dayY + dayW);
            grad.addColorStop(0, '#fff2a8');
            grad.addColorStop(1, '#ffc94a');
            ctx.fillStyle = grad;
        }
        else if (isPast || (claimedToday && isToday)) {
            ctx.fillStyle = 'rgba(122,200,106,0.3)';
        }
        else {
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
        }
        ctx.fill();
        ctx.strokeStyle = isToday && !claimedToday ? '#e89a2a' : '#e0b878';
        ctx.lineWidth = isToday && !claimedToday ? 2.5 : 1.5;
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#5a3a1a';
        ctx.font = widgets_1.FONT.UI_XS;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('第' + (d + 1) + '天', dx + dayW / 2, dayY + 16);
        ctx.fillStyle = '#c8951a';
        ctx.font = widgets_1.FONT.UI_SM;
        ctx.fillText('💰' + coins, dx + dayW / 2, dayY + 40);
        if (d === 2 || d === 6) {
            ctx.fillStyle = '#a879ff';
            ctx.font = widgets_1.FONT.UI_XS;
            ctx.fillText('+道具', dx + dayW / 2, dayY + 56);
        }
        if (isPast || (claimedToday && isToday)) {
            ctx.strokeStyle = '#3a8a4a';
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(dx + dayW / 2 - 8, dayY + 32);
            ctx.lineTo(dx + dayW / 2 - 2, dayY + 38);
            ctx.lineTo(dx + dayW / 2 + 8, dayY + 26);
            ctx.stroke();
        }
    }
    const todayCoins = 100 + (streak % 7) * 20;
    const bonusItems = (streak + 1) % 3 === 0;
    ctx.fillStyle = '#5a3a1a';
    ctx.font = widgets_1.FONT.UI_MD;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let desc = '今日奖励：💰' + todayCoins + ' 金币';
    if (bonusItems)
        desc += ' + 跳跳糖炸弹×1 + 彩虹糖滴×1';
    else
        desc += ' + 爱心软糖×1 + 泡泡棒棒糖×1';
    ctx.fillText(desc, constants_1.GAME_WIDTH / 2, dayY + dayW + 32);
    const btnW = 220;
    const btnH = 48;
    const bx = constants_1.GAME_WIDTH / 2 - btnW / 2;
    const by = dayY + dayW + 60;
    if (claimedToday) {
        drawModalButton(ctx, bx, by, btnW, btnH, '今日已领取 ✓', 'secondary', hitMap, 'noop');
    }
    else {
        drawModalButton(ctx, bx, by, btnW, btnH, '领取奖励', 'primary', hitMap, 'claimDaily');
    }
}
const MOCK_RANKERS = [
    ['糖果大师', 3250, 88],
    ['甜筒女王', 2980, 76],
    ['棒棒糖侠', 2710, 71],
    ['棉花糖客', 2440, 65],
    ['巧克力将', 2180, 59],
    ['果冻小萌', 1950, 52],
    ['薄荷骑士', 1720, 47],
    ['焦糖战神', 1500, 41],
];
function drawRank(ctx, hitMap, profile) {
    const pw = 560;
    const ph = 720;
    const { px, py } = drawPagePanel(ctx, pw, ph, '排行榜', hitMap, 'closeRank');
    const myRank = MOCK_RANKERS.filter(([, rp]) => rp > profile.rankPoints).length + 1;
    const myCardY = py + 86;
    const myCardH = 68;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.12)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    const myGrad = ctx.createLinearGradient(px + 32, myCardY, px + pw - 32, myCardY + myCardH);
    myGrad.addColorStop(0, '#fff8e8');
    myGrad.addColorStop(1, '#ffe4b8');
    roundRect(ctx, px + 32, myCardY, pw - 64, myCardH, 18);
    ctx.fillStyle = myGrad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#e8b878';
    ctx.lineWidth = 2;
    roundRect(ctx, px + 32, myCardY, pw - 64, myCardH, 18);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#C75B39';
    ctx.font = widgets_1.FONT.UI_LG;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('我的排名', px + 52, myCardY + myCardH / 2 - 10);
    ctx.fillStyle = '#7a6a50';
    ctx.font = widgets_1.FONT.UI_SM;
    ctx.fillText('RP ' + profile.rankPoints + ' · ' + (0, progression_1.rankName)(profile.rankPoints), px + 52, myCardY + myCardH / 2 + 16);
    ctx.fillStyle = '#C75B39';
    ctx.font = 'bold 26px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('第 ' + myRank + ' 名', px + pw - 52, myCardY + myCardH / 2);
    const podiumY = py + 178;
    const podiumW = pw - 64;
    const podiumX = px + 32;
    const colW = podiumW / 3;
    const heights = [92, 120, 72];
    const colors = ['#c8d0d8', '#ffd54a', '#d8a878'];
    const shadowColors = ['#a8b0b8', '#e8b53a', '#b88858'];
    [1, 0, 2].forEach((idx, order) => {
        const cx = podiumX + colW * order + colW / 2;
        const h = heights[idx];
        const bx = cx - colW * 0.38;
        const by = podiumY + 130 - h;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.15)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
        const grad = ctx.createLinearGradient(bx, by, bx, by + h);
        grad.addColorStop(0, colors[idx]);
        grad.addColorStop(1, shadowColors[idx]);
        roundRect(ctx, bx, by, colW * 0.76, h, 12);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        roundRect(ctx, bx, by, colW * 0.76, h, 12);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        roundRect(ctx, bx + 6, by + 6, colW * 0.76 - 12, h * 0.25, 8);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(120,80,40,0.45)';
        ctx.lineWidth = 4;
        ctx.lineJoin = 'round';
        ctx.font = 'bold 32px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeText(String(idx + 1), cx, by + h - 28);
        ctx.fillText(String(idx + 1), cx, by + h - 28);
        const info = MOCK_RANKERS[idx];
        ctx.fillStyle = '#5a3a1a';
        ctx.font = widgets_1.FONT.UI_MD;
        ctx.fillText(info[0], cx, by - 34);
        ctx.fillStyle = '#c8951a';
        ctx.font = widgets_1.FONT.UI_SM;
        ctx.fillText(String(info[1]) + ' RP', cx, by - 14);
    });
    const crownCx = podiumX + colW * 0.5 + colW;
    const crownCy = podiumY + 12;
    ctx.save();
    ctx.fillStyle = '#ff4d7d';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(crownCx - 18, crownCy + 8);
    ctx.lineTo(crownCx - 10, crownCy - 10);
    ctx.lineTo(crownCx, crownCy + 2);
    ctx.lineTo(crownCx + 10, crownCy - 10);
    ctx.lineTo(crownCx + 18, crownCy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff36f';
    ctx.beginPath();
    ctx.arc(crownCx, crownCy - 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const listY = podiumY + 150;
    const rowH = 52;
    const listStartY = listY + 18;
    MOCK_RANKERS.slice(3).forEach(([name, rp, wins], i) => {
        const rank = i + 4;
        const ry = listStartY + i * rowH;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.08)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 2;
        roundRect(ctx, px + 32, ry, pw - 64, rowH - 8, 14);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#e8d0a0';
        ctx.lineWidth = 1.5;
        roundRect(ctx, px + 32, ry, pw - 64, rowH - 8, 14);
        ctx.stroke();
        ctx.restore();
        const badgeCx = px + 68;
        const badgeCy = ry + (rowH - 8) / 2;
        ctx.save();
        ctx.fillStyle = '#e8b878';
        ctx.beginPath();
        ctx.arc(badgeCx, badgeCy, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(rank), badgeCx, badgeCy);
        ctx.restore();
        ctx.fillStyle = '#5a3a1a';
        ctx.font = widgets_1.FONT.UI_MD;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(name, px + 96, badgeCy);
        ctx.fillStyle = '#7a6a50';
        ctx.font = widgets_1.FONT.UI_SM;
        ctx.textAlign = 'right';
        ctx.fillText(wins + ' 胜', px + pw - 120, badgeCy);
        ctx.fillStyle = '#c8951a';
        ctx.font = widgets_1.FONT.UI_MD;
        ctx.fillText(String(rp), px + pw - 52, badgeCy);
    });
}
const FAQ_ITEMS = [
    ['如何获得金币？', '通关关卡、每日签到、排位胜利均可获得金币。'],
    ['角色怎么解锁？', '在商城使用金币购买角色，部分角色需要累计星星达标。'],
    ['排位赛规则？', '胜利+25 RP，失败-20 RP，段位随 RP 自动升降。'],
    ['道具怎么用？', '战斗中点击底部背包按钮选择道具使用，每回合仅限一个，使用后结束本回合。'],
    ['怎样切换角色？', '在大厅点击角色或进入商城选用已拥有角色。'],
];
function drawService(ctx, hitMap) {
    const pw = 580;
    const ph = 720;
    const { px, py } = drawPagePanel(ctx, pw, ph, '客服中心', hitMap, 'closeService');
    const mascotCx = px + 64;
    const mascotCy = py + 92;
    ctx.save();
    ctx.fillStyle = '#ffb3d1';
    ctx.beginPath();
    ctx.arc(mascotCx, mascotCy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fff0e6';
    ctx.beginPath();
    ctx.arc(mascotCx, mascotCy + 2, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 140, 170, 0.55)';
    ctx.beginPath();
    ctx.arc(mascotCx - 7, mascotCy + 6, 3.5, 0, Math.PI * 2);
    ctx.arc(mascotCx + 7, mascotCy + 6, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d2d3f';
    ctx.beginPath();
    ctx.arc(mascotCx - 4, mascotCy - 1, 2.8, 0, Math.PI * 2);
    ctx.arc(mascotCx + 4, mascotCy - 1, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2d2d3f';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(mascotCx, mascotCy + 6, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#5a3a1a';
    ctx.font = widgets_1.FONT.UI_MD;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('你好呀！遇到问题可以看看下面哦~', px + 100, mascotCy);
    const cardPad = 28;
    const cardW = pw - cardPad * 2;
    const cardH = 86;
    const cardGap = 12;
    const listY = mascotCy + 46;
    const qColors = ['#ff9ec4', '#8edcff', '#a0e95b', '#ffe18a', '#c4a0ff'];
    FAQ_ITEMS.forEach(([q, a], i) => {
        const iy = listY + i * (cardH + cardGap);
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.1)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
        roundRect(ctx, px + cardPad, iy, cardW, cardH, 18);
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#e8d0a0';
        ctx.lineWidth = 1.5;
        roundRect(ctx, px + cardPad, iy, cardW, cardH, 18);
        ctx.stroke();
        ctx.restore();
        const badgeCx = px + cardPad + 26;
        const badgeCy = iy + 26;
        ctx.save();
        ctx.fillStyle = qColors[i % qColors.length];
        ctx.beginPath();
        ctx.arc(badgeCx, badgeCy, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Q', badgeCx, badgeCy);
        ctx.restore();
        ctx.fillStyle = '#5a3a1a';
        ctx.font = widgets_1.FONT.UI_MD;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(q, px + cardPad + 52, badgeCy);
        ctx.fillStyle = '#7a6a50';
        ctx.font = widgets_1.FONT.UI_SM;
        (0, widgets_1.wrapText)(ctx, a, px + cardPad + 24, iy + 50, cardW - 48, 20);
    });
    const contactY = listY + FAQ_ITEMS.length * (cardH + cardGap) + 8;
    ctx.save();
    ctx.strokeStyle = '#e8c08a';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(px + 40, contactY);
    ctx.lineTo(px + pw - 40, contactY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    ctx.fillStyle = '#C75B39';
    ctx.font = widgets_1.FONT.UI_LG;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('还有问题？联系我们', constants_1.GAME_WIDTH / 2, contactY + 28);
    const btnW = 150;
    const btnH = 44;
    const btnGap = 20;
    const totalBW = btnW * 2 + btnGap;
    const bStartX = constants_1.GAME_WIDTH / 2 - totalBW / 2;
    drawModalButton(ctx, bStartX, contactY + 50, btnW, btnH, '在线反馈', 'primary', hitMap, 'feedback');
    drawModalButton(ctx, bStartX + btnW + btnGap, contactY + 50, btnW, btnH, '加入玩家群', 'secondary', hitMap, 'joinGroup');
}
function drawMenu(ctx, hitMap, profile, interactive = true) {
    const W = constants_1.GAME_WIDTH;
    const H = constants_1.GAME_HEIGHT;
    drawHomeBackground(ctx, W, H);
    drawTopHomeBar(ctx, profile, hitMap);
    const isOwned = profile.ownedCharacters.includes(profile.selectedCharacterId);
    drawCharacterHero(ctx, hitMap, profile.selectedCharacterId, isOwned);
    const rightPad = 60;
    const largeW = 580;
    const largeH = 170;
    const smallW = 282;
    const smallH = 100;
    const gap = 16;
    const startX = constants_1.viewport.visibleRight - largeW - rightPad;
    const startY = 150;
    drawABModeButton(ctx, hitMap, startX, startY, largeW, largeH, '关卡模式', '挑战AI解锁新关卡', 'pve', '#fff67b', '#ff7746', 'medal', 'large', interactive);
    drawABModeButton(ctx, hitMap, startX, startY + largeH + gap, smallW, smallH, '排位模式', '', 'ranked', '#67e8ff', '#4fcf8d', 'trophy', 'small', interactive);
    drawABModeButton(ctx, hitMap, startX + smallW + gap, startY + largeH + gap, smallW, smallH, '好友对战', '', 'friends', '#ffd0de', '#eb5c9a', 'friends', 'small', interactive);
    drawBottomLobbyNav(ctx, hitMap, interactive);
}
function drawCharacterSelect(ctx, hitMap, profile) {
    const W = constants_1.GAME_WIDTH;
    const H = constants_1.GAME_HEIGHT;
    drawHomeBackground(ctx, W, H);
    drawTopHomeBar(ctx, profile, hitMap);
    ctx.save();
    ctx.fillStyle = HOME_WHITE;
    ctx.font = 'bold 30px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('选择糖果角色', W / 2, 104);
    ctx.fillStyle = '#eef7ff';
    ctx.font = 'bold 15px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`总星星 ${(0, storage_1.getTotalStars)()} · 解锁后角色加成会进入战斗`, W / 2, 134);
    ctx.restore();
    const cardW = 214;
    const cardH = 330;
    const gap = 20;
    const startX = 48;
    for (let i = 0; i < progression_1.CHARACTERS.length; i++) {
        const c = progression_1.CHARACTERS[i];
        const x = startX + i * (cardW + gap);
        const y = 172;
        const owned = profile.ownedCharacters.includes(c.id);
        const selected = profile.selectedCharacterId === c.id;
        hitMap.add({ x, y, w: cardW, h: cardH, action: owned ? 'selectCharacter' : 'unlockCharacter', data: c.id });
        ctx.save();
        const grad = ctx.createLinearGradient(x, y, x + cardW, y + cardH);
        grad.addColorStop(0, c.colorA);
        grad.addColorStop(1, c.colorB);
        roundRect(ctx, x, y, cardW, cardH, 24);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = selected ? '#fff36f' : 'rgba(255,255,255,0.72)';
        ctx.lineWidth = selected ? 6 : 3;
        ctx.stroke();
        const v = (0, renderer_1.createCharacterVisual)('left', c.id);
        v.x = x + cardW / 2;
        v.y = y + 124;
        v.baseY = v.y;
        v.baseScaleX = 1.35;
        (0, renderer_1.drawCharacter)(ctx, v);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.name, x + cardW / 2, y + 165);
        ctx.font = 'bold 13px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillStyle = '#fff7ff';
        ctx.fillText(c.title, x + cardW / 2, y + 190);
        ctx.fillStyle = 'rgba(255,255,255,0.86)';
        ctx.font = 'bold 12px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`血量 +${c.hpBonus}`, x + 20, y + 224);
        ctx.fillText(`护盾 +${c.shieldBonus}`, x + 112, y + 224);
        ctx.fillText(`伤害 +${c.damageBonus}`, x + 20, y + 248);
        ctx.fillText(`瞄准线 ${c.aimSteps}`, x + 112, y + 248);
        ctx.fillText(`技能：${c.skillName}`, x + 20, y + 274);
        ctx.textAlign = 'center';
        const label = selected ? '出战中' : owned ? '点击出战' : `${c.unlockCost} 金币 / ${c.requiredStars} 星`;
        ctx.fillStyle = selected ? '#fff36f' : '#ffffff';
        ctx.font = 'bold 15px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(label, x + cardW / 2, y + 306);
        if (!owned) {
            ctx.fillStyle = 'rgba(35,31,55,0.28)';
            roundRect(ctx, x, y, cardW, cardH, 24);
            ctx.fill();
            (0, widgets_1.drawLockIcon)(ctx, x + cardW - 30, y + 30, 26);
        }
        ctx.restore();
    }
    (0, widgets_1.drawIconButton)(ctx, W / 2 - 90, H - 68, 180, 46, '返回大厅', false, hitMap, 'backToMenuOnly');
}
function drawMatchmaking(ctx, hitMap, ranked, elapsedMs, matchedAt, countdown, profile) {
    const W = constants_1.GAME_WIDTH;
    const H = constants_1.GAME_HEIGHT;
    drawHomeBackground(ctx, W, H);
    drawTopHomeBar(ctx, profile, hitMap);
    const cx = W / 2;
    const cy = H / 2;
    const matched = matchedAt !== null;
    drawHomePanel(ctx, cx - 270, cy - 170, 540, 330, 42, 'rgba(255,255,255,0.38)', 'rgba(255,255,255,0.62)');
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!matched) {
        ctx.fillStyle = HOME_WHITE;
        ctx.strokeStyle = 'rgba(90,74,160,0.45)';
        ctx.lineWidth = 5;
        ctx.lineJoin = 'round';
        ctx.font = 'bold 34px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.strokeText(ranked ? '排位匹配中' : '快速匹配中', cx, cy - 92);
        ctx.fillText(ranked ? '排位匹配中' : '快速匹配中', cx, cy - 92);
        ctx.fillStyle = '#eef7ff';
        ctx.font = 'bold 16px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(ranked ? `当前段位：${(0, progression_1.rankName)(profile.rankPoints)} · ${profile.rankPoints}` : '正在寻找同等级糖果炮手', cx, cy - 54);
        const dots = 8;
        const phase = Math.floor(elapsedMs / 120) % dots;
        for (let i = 0; i < dots; i++) {
            const a = -Math.PI / 2 + i * Math.PI * 2 / dots;
            ctx.fillStyle = i === phase ? '#fff36f' : 'rgba(255,255,255,0.55)';
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * 58, cy + 12 + Math.sin(a) * 58, i === phase ? 10 : 7, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = HOME_WHITE;
        ctx.font = 'bold 18px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText('匹配对手...', cx, cy + 106);
    }
    else {
        const matchedElapsed = Date.now() - matchedAt;
        const pulse = 1 + Math.sin(matchedElapsed * 0.008) * 0.08;
        ctx.fillStyle = '#fff36f';
        ctx.strokeStyle = 'rgba(160,100,0,0.55)';
        ctx.lineWidth = 6;
        ctx.lineJoin = 'round';
        ctx.font = 'bold 40px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.strokeText('匹配成功！', cx, cy - 95);
        ctx.fillText('匹配成功！', cx, cy - 95);
        const cardW = 280;
        const cardH = 110;
        const cardX = cx - cardW / 2;
        const cardY = cy - 30;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.15)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
        cardGrad.addColorStop(0, '#fff8e8');
        cardGrad.addColorStop(1, '#ffe4b8');
        roundRect(ctx, cardX, cardY, cardW, cardH, 24);
        ctx.fillStyle = cardGrad;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        roundRect(ctx, cardX, cardY, cardW, cardH, 24);
        ctx.stroke();
        ctx.restore();
        const avatarCx = cardX + 50;
        const avatarCy = cardY + cardH / 2;
        ctx.save();
        ctx.fillStyle = '#ffb3d1';
        ctx.beginPath();
        ctx.arc(avatarCx, avatarCy, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#fff0e6';
        ctx.beginPath();
        ctx.arc(avatarCx, avatarCy + 2, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 140, 170, 0.55)';
        ctx.beginPath();
        ctx.arc(avatarCx - 8, avatarCy + 6, 4, 0, Math.PI * 2);
        ctx.arc(avatarCx + 8, avatarCy + 6, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2d2d3f';
        ctx.beginPath();
        ctx.arc(avatarCx - 5, avatarCy, 3, 0, Math.PI * 2);
        ctx.arc(avatarCx + 5, avatarCy, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#5a3a1a';
        ctx.font = 'bold 22px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('糖果对手', cardX + 92, cardY + cardH / 2 - 12);
        ctx.fillStyle = '#7a6a50';
        ctx.font = widgets_1.FONT.UI_SM;
        ctx.fillText('准备与你一决高下！', cardX + 92, cardY + cardH / 2 + 14);
        ctx.save();
        ctx.translate(cx, cy + 118);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(200,80,120,0.55)';
        ctx.lineWidth = 6;
        ctx.lineJoin = 'round';
        ctx.font = 'bold 64px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const countText = countdown > 0 ? String(countdown) : 'GO';
        ctx.strokeText(countText, 0, 0);
        ctx.fillText(countText, 0, 0);
        ctx.restore();
        const time = Date.now() * 0.003;
        const starColors = ['#fff36f', '#ff9ec4', '#8edcff', '#a0e95b'];
        for (let i = 0; i < 8; i++) {
            const a = i * Math.PI * 2 / 8 + time * (i % 2 === 0 ? 1 : -1);
            const sr = 110 + Math.sin(time * 2 + i) * 15;
            const sx = cx + Math.cos(a) * sr;
            const sy = cy + 20 + Math.sin(a) * sr * 0.4;
            ctx.fillStyle = starColors[i % starColors.length];
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            for (let j = 0; j < 10; j++) {
                const sa = -Math.PI / 2 + j * Math.PI / 5;
                const rad = j % 2 === 0 ? 6 : 3;
                ctx.lineTo(sx + Math.cos(sa) * rad, sy + Math.sin(sa) * rad);
            }
            ctx.closePath();
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }
    ctx.restore();
    (0, widgets_1.drawIconButton)(ctx, cx - 90, H - 70, 180, 48, '取消匹配', false, hitMap, 'cancelMatch');
}
function drawStageSelect(ctx, hitMap) {
    const W = constants_1.GAME_WIDTH;
    const H = constants_1.GAME_HEIGHT;
    drawHomeBackground(ctx, W, H);
    ctx.fillStyle = 'rgba(20, 18, 30, 0.22)';
    ctx.fillRect(constants_1.viewport.visibleLeft, constants_1.viewport.visibleTop, constants_1.viewport.visibleRight - constants_1.viewport.visibleLeft, constants_1.viewport.visibleBottom - constants_1.viewport.visibleTop);
    const panelMargin = 60;
    const panelX = panelMargin;
    const panelY = 60;
    const panelW = W - panelMargin * 2;
    const panelH = 400;
    drawChinaPanel(ctx, panelX, panelY, panelW, panelH, '关卡选择');
    const cardSize = 96;
    const cardGapX = 24;
    const cardGapY = 28;
    const cols = 5;
    const rows = Math.ceil(pveConfig_1.PVE_STAGES.length / cols);
    const gridW = cols * cardSize + (cols - 1) * cardGapX;
    const gridX = W / 2 - gridW / 2;
    const gridY = panelY + 110;
    for (let i = 0; i < pveConfig_1.PVE_STAGES.length; i++) {
        const stage = pveConfig_1.PVE_STAGES[i];
        const stars = (0, storage_1.getSavedStars)(stage.id);
        const unlocked = stage.id === 1 || (0, storage_1.getSavedStars)(stage.id - 1) > 0;
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = gridX + col * (cardSize + cardGapX);
        const y = gridY + row * (cardSize + cardGapY);
        if (unlocked) {
            hitMap.add({ x, y, w: cardSize, h: cardSize + 22, action: 'startStage', data: stage.id });
        }
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.25)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
        roundRect(ctx, x, y, cardSize, cardSize, 12);
        ctx.fillStyle = unlocked ? '#d4a878' : '#b8b8b8';
        ctx.fill();
        ctx.shadowBlur = 0;
        roundRect(ctx, x + 5, y + 5, cardSize - 10, cardSize - 10, 8);
        ctx.fillStyle = unlocked ? '#e9c79a' : '#cfcfcf';
        ctx.fill();
        ctx.strokeStyle = unlocked ? '#8a5a2b' : '#7a7a7a';
        ctx.lineWidth = 2.5;
        roundRect(ctx, x, y, cardSize, cardSize, 12);
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.font = 'bold 36px -apple-system, "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.strokeText(String(stage.id), x + cardSize / 2, y + cardSize / 2 - 6);
        ctx.fillStyle = unlocked ? '#3d2a14' : '#666666';
        ctx.fillText(String(stage.id), x + cardSize / 2, y + cardSize / 2 - 6);
        ctx.restore();
        if (!unlocked) {
            ctx.save();
            ctx.strokeStyle = '#3a3a3a';
            ctx.fillStyle = '#3a3a3a';
            ctx.lineWidth = 2.5;
            const lx = x + cardSize / 2;
            const ly = y + 10;
            ctx.beginPath();
            ctx.arc(lx, ly + 4, 5, Math.PI, 0);
            ctx.stroke();
            roundRect(ctx, lx - 7, ly + 4, 14, 10, 2);
            ctx.fill();
            ctx.restore();
        }
        const starY = y + cardSize - 14;
        const starSize = 9;
        const starGap = 4;
        const starsW = 3 * starSize * 2 + 2 * starGap;
        const starsX = x + cardSize / 2 - starsW / 2 + starSize;
        for (let s = 0; s < 3; s++) {
            const sx = starsX + s * (starSize * 2 + starGap);
            const filled = unlocked && s < stars;
            drawStar(ctx, sx, starY, starSize, filled ? '#ffd23f' : (unlocked ? '#b89a5c' : '#9a9a9a'), unlocked ? '#8a5a2b' : '#7a7a7a');
        }
    }
    const closeR = 22;
    const closeCx = panelX + panelW - 10;
    const closeCy = panelY + 10;
    hitMap.add({ x: closeCx - closeR, y: closeCy - closeR, w: closeR * 2, h: closeR * 2, action: 'closeStageSelect' });
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.beginPath();
    ctx.arc(closeCx, closeCy, closeR, 0, Math.PI * 2);
    const closeGrad = ctx.createRadialGradient(closeCx - 6, closeCy - 6, 4, closeCx, closeCy, closeR);
    closeGrad.addColorStop(0, '#ff6e6e');
    closeGrad.addColorStop(1, '#d32f2f');
    ctx.fillStyle = closeGrad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(closeCx - 8, closeCy - 8);
    ctx.lineTo(closeCx + 8, closeCy + 8);
    ctx.moveTo(closeCx + 8, closeCy - 8);
    ctx.lineTo(closeCx - 8, closeCy + 8);
    ctx.stroke();
    ctx.restore();
}
function drawStar(ctx, cx, cy, r, fill, stroke) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? r : r * 0.45;
        const x = cx + Math.cos(angle) * rad;
        const y = cy + Math.sin(angle) * rad;
        if (i === 0)
            ctx.moveTo(x, y);
        else
            ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
}
function drawChinaPanel(ctx, x, y, w, h, title) {
    ctx.save();
    const r = Math.min(w, h) * 0.08;
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    const bodyGrad = ctx.createLinearGradient(0, y, 0, y + h);
    bodyGrad.addColorStop(0, '#fffaf0');
    bodyGrad.addColorStop(0.5, '#fff2dc');
    bodyGrad.addColorStop(1, '#ffe6c4');
    ctx.fillStyle = bodyGrad;
    roundRect(ctx, x, y, w, h, r);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    roundRect(ctx, x, y, w, h, r);
    ctx.stroke();
    ctx.strokeStyle = '#e8b878';
    ctx.lineWidth = 2.5;
    roundRect(ctx, x + 7, y + 7, w - 14, h - 14, Math.max(2, r - 7));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x + 12, y + 12, w - 24, h - 24, Math.max(2, r - 10));
    ctx.stroke();
    ctx.restore();
    const cornerSize = 22;
    const corners = [
        [x, y, 0],
        [x + w, y, Math.PI / 2],
        [x + w, y + h, Math.PI],
        [x, y + h, -Math.PI / 2],
    ];
    for (const [cx, cy, rot] of corners) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(cornerSize, 0);
        ctx.lineTo(0, cornerSize);
        ctx.closePath();
        const gd = ctx.createLinearGradient(0, 0, cornerSize, cornerSize);
        gd.addColorStop(0, '#ffd566');
        gd.addColorStop(1, '#b78328');
        ctx.fillStyle = gd;
        ctx.fill();
        ctx.strokeStyle = '#7a4a1c';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(7, 7, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#7a4a1c';
        ctx.fill();
        ctx.restore();
    }
    if (title) {
        ctx.save();
        ctx.font = widgets_1.FONT.TITLE_SM;
        const titleMetrics = ctx.measureText(title);
        const plateW = Math.max(200, titleMetrics.width + 110);
        const plateH = 60;
        const plateX = x + w / 2 - plateW / 2;
        const plateY = y - plateH / 2;
        const flowerY = plateY + plateH / 2;
        ctx.shadowColor = 'rgba(0,0,0,0.35)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;
        const plateGrad = ctx.createLinearGradient(0, plateY, 0, plateY + plateH);
        plateGrad.addColorStop(0, '#ff9ebf');
        plateGrad.addColorStop(0.5, '#ff7aa3');
        plateGrad.addColorStop(1, '#ff4d7d');
        ctx.fillStyle = plateGrad;
        roundRect(ctx, plateX, plateY, plateW, plateH, plateH / 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        roundRect(ctx, plateX, plateY, plateW, plateH, plateH / 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        roundRect(ctx, plateX + 10, plateY + 8, plateW - 20, plateH * 0.35, plateH * 0.16);
        ctx.fill();
        const drawStarDeco = (sx) => {
            ctx.save();
            ctx.translate(sx, flowerY);
            ctx.fillStyle = '#fff36f';
            ctx.strokeStyle = '#ff9c1a';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let i = 0; i < 10; i++) {
                const angle = -Math.PI / 2 + (i * Math.PI) / 5;
                const rad = i % 2 === 0 ? 9 : 4;
                ctx.lineTo(Math.cos(angle) * rad, Math.sin(angle) * rad);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        };
        drawStarDeco(plateX - 18);
        drawStarDeco(plateX + plateW + 18);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = 'rgba(160,40,80,0.55)';
        ctx.lineWidth = 5;
        ctx.lineJoin = 'round';
        ctx.strokeText(title, plateX + plateW / 2, flowerY + 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(title, plateX + plateW / 2, flowerY + 1);
        ctx.restore();
    }
}
function drawHowto(ctx, tab, hitMap) {
    const W = constants_1.GAME_WIDTH;
    const H = constants_1.GAME_HEIGHT;
    (0, widgets_1.drawDarkBg)(ctx, W, H);
    (0, widgets_1.drawBgDots)(ctx, W, H);
    ctx.fillStyle = widgets_1.DS.TXT_CREAM;
    ctx.font = widgets_1.FONT.TITLE_SM;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('游戏玩法', W / 2, 50);
    const tabs = [
        ['rules', '玩法规则'],
        ['controls', '操作指南'],
        ['blocks', '特殊方块'],
    ];
    const tabW = 130;
    const tabGap = 12;
    const tabTotal = tabs.length * tabW + (tabs.length - 1) * tabGap;
    let tx = W / 2 - tabTotal / 2;
    for (const [t, label] of tabs) {
        hitMap.add({ x: tx, y: 80, w: tabW, h: 40, action: 'tab', data: t });
        ctx.save();
        if (t === tab) {
            ctx.fillStyle = widgets_1.DS.BG_SURFACE;
            roundRect(ctx, tx, 80, tabW, 40, 8);
            ctx.fill();
            ctx.strokeStyle = widgets_1.DS.GD;
            ctx.lineWidth = 1;
            roundRect(ctx, tx, 80, tabW, 40, 8);
            ctx.stroke();
            ctx.fillStyle = widgets_1.DS.TXT_CREAM;
        }
        else {
            ctx.fillStyle = widgets_1.DS.TXT_DIM;
        }
        ctx.font = widgets_1.FONT.UI_MD;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, tx + tabW / 2, 100);
        ctx.restore();
        tx += tabW + tabGap;
    }
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const cx = 80;
    const cy = 150;
    const cw = W - 160;
    ctx.fillStyle = widgets_1.DS.TXT_CREAM;
    ctx.font = widgets_1.FONT.UI_MD;
    if (tab === 'rules') {
        ctx.fillStyle = widgets_1.DS.TXT_CREAM;
        ctx.font = widgets_1.FONT.UI_LG;
        ctx.fillText('你的目标是击破对手面前的彩色方块墙，让炮弹命中对手！', cx, cy);
        const rules = [
            '1. 选择同色炮弹：炮弹与方块同色才能引发消除，颜色不匹配会粘附成新方块。',
            '2. 连锁爆破：消除方块时相邻同色方块连锁爆炸，消除越多效果越强。',
            '3. 护盾奖励：单次连锁消除达 3 个及以上，直接获得一个护盾。',
            '4. 胜负判定：将对手生命值降为 0 即获胜，30 回合未分胜负为平局。',
        ];
        let y = cy + 40;
        ctx.fillStyle = widgets_1.DS.TXT_LIGHT;
        ctx.font = widgets_1.FONT.UI_SM;
        for (const r of rules) {
            y = (0, widgets_1.wrapText)(ctx, r, cx, y, cw, 24) + 14;
        }
    }
    else if (tab === 'controls') {
        const lines = [
            '【移动站位】点击左下角按钮左右移动角色，调整发射角度与站位。',
            '【瞄准与发射】在战场区域按住屏幕开始蓄力，拖动手指调整发射角度，',
            '              力度随按住时间增长，松手立即发射。',
            '【抛物线】蓄力时会显示彩色抛物线轨迹，帮助预判落点。',
            '【回合限时】每回合有限时，超时自动发射。',
        ];
        let y = cy;
        ctx.fillStyle = widgets_1.DS.TXT_LIGHT;
        ctx.font = widgets_1.FONT.UI_SM;
        for (const l of lines) {
            y = (0, widgets_1.wrapText)(ctx, l, cx, y, cw, 24) + 12;
        }
    }
    else {
        const blocks = [
            ['[彩] 彩虹方块', '可替代任意颜色，被消除时可触发任意颜色连锁。'],
            ['[爆] 炸弹方块', '消除时引发大范围爆炸，波并消除周围所有方块。'],
            ['[愈] 治疗方块', '成功消除后，立即为你回复 10 点生命值。'],
            ['[甲] 铁甲方块', '需被同色炮弹命中 2 次才会被消除。'],
            ['[岩] 黑石方块', '极其坚硬，无法被消除，且会反弹飞来的炮弹。'],
        ];
        let y = cy;
        for (const [title, desc] of blocks) {
            ctx.fillStyle = widgets_1.DS.TXT_CREAM;
            ctx.font = widgets_1.FONT.UI_LG;
            ctx.fillText(title, cx, y);
            y += 24;
            ctx.fillStyle = widgets_1.DS.TXT_LIGHT;
            ctx.font = widgets_1.FONT.UI_SM;
            y = (0, widgets_1.wrapText)(ctx, desc, cx, y, cw, 20) + 16;
        }
    }
    ctx.restore();
    (0, widgets_1.drawIconButton)(ctx, W / 2 - 80, H - 64, 160, 44, '知道了', true, hitMap, 'closeHowto');
}
function hpColor(hp) {
    if (hp > 60)
        return '#5b9e3a';
    if (hp > 30)
        return '#e8a830';
    return '#e85050';
}
function drawPlayerCard(ctx, x, y, w, charId, rankPoints, hp, maxHp, shield, active, upcoming, side) {
    ctx.save();
    if (active) {
        ctx.fillStyle = 'rgba(255,168,0,0.08)';
        roundRect(ctx, x - 6, y - 6, w + 12, 70, 12);
        ctx.fill();
    }
    const v = (0, renderer_1.createCharacterVisual)(side, charId);
    v.x = side === 'left' ? x + 20 : x + w - 20;
    v.y = y + 36;
    v.baseY = v.y;
    v.baseScaleX = 0.65;
    (0, renderer_1.drawCharacter)(ctx, v);
    const textX = side === 'left' ? x + 44 : x + w - 44;
    const name = (0, progression_1.getCharacter)(charId).name;
    ctx.fillStyle = active ? '#ffa800' : TEXT_DARK;
    ctx.font = 'bold 13px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = side === 'left' ? 'left' : 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(side === 'left' ? name : '糖果对手', textX, y);
    const labelWidth = ctx.measureText(side === 'left' ? name : '糖果对手').width;
    const badgeX = side === 'left' ? textX + labelWidth + 12 : textX - labelWidth - 12;
    (0, widgets_1.drawRankBadge)(ctx, badgeX, y + 6, 14, rankPoints);
    ctx.fillStyle = shield > 0 ? '#2882cc' : TEXT_MUTE;
    ctx.font = 'bold 11px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = side === 'left' ? 'right' : 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(shield > 0 ? `护盾 ${shield}` : '无盾', side === 'left' ? x + w : x, y + 6);
    const barY = y + 18;
    const barW = w - 48;
    const barX = side === 'left' ? x + 44 : x + 4;
    const HEART_COUNT = 5;
    const heartSize = 16;
    const heartGap = 4;
    const heartsTotalW = HEART_COUNT * heartSize + (HEART_COUNT - 1) * heartGap;
    const heartsStartX = side === 'left' ? barX : barX + barW - heartsTotalW;
    const ratio = Math.max(0, hp) / Math.max(1, maxHp);
    const fullHearts = Math.floor(ratio * HEART_COUNT);
    const remainder = ratio * HEART_COUNT - fullHearts;
    for (let i = 0; i < HEART_COUNT; i++) {
        let key = 'ui-heart-empty';
        if (i < fullHearts)
            key = 'ui-heart-full';
        else if (i === fullHearts && remainder >= 0.25)
            key = 'ui-heart-half';
        const img = (0, assets_1.getImage)(key);
        ctx.drawImage(img, heartsStartX + i * (heartSize + heartGap), barY - 2, heartSize, heartSize);
    }
    ctx.fillStyle = TEXT_DARK;
    ctx.font = 'bold 11px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = side === 'left' ? 'left' : 'right';
    ctx.textBaseline = 'middle';
    const hpTextX = side === 'left' ? heartsStartX + heartsTotalW + 6 : heartsStartX - 6;
    ctx.fillText(`${hp}/${maxHp}`, hpTextX, barY + heartSize / 2 - 2);
    ctx.textAlign = 'left';
    for (let i = 0; i < upcoming.length; i++) {
        const dotX = side === 'left' ? barX + i * 22 + 8 : barX + barW - 52 + i * 22;
        (0, widgets_1.drawColorDot)(ctx, dotX, barY + 26, upcoming[i], 7);
    }
    ctx.restore();
}
function drawItemIcon(ctx, item, x, y, size) {
    ctx.save();
    if (item.iconKey) {
        try {
            const img = (0, assets_1.getImage)(item.iconKey);
            ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
            ctx.restore();
            return;
        }
        catch (e) { }
    }
    const cx = x;
    const cy = y;
    const w = size;
    const h = size;
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.42);
    ctx.lineTo(w * 0.36, -h * 0.28);
    ctx.lineTo(w * 0.36, h * 0.08);
    ctx.quadraticCurveTo(w * 0.34, h * 0.36, 0, h * 0.42);
    ctx.quadraticCurveTo(-w * 0.34, h * 0.36, -w * 0.36, h * 0.08);
    ctx.lineTo(-w * 0.36, -h * 0.28);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, -h * 0.4, 0, h * 0.4);
    grad.addColorStop(0, '#aef0ff');
    grad.addColorStop(1, '#3aa8e0');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, size * 0.06);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = Math.max(2, size * 0.08);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.2);
    ctx.lineTo(0, h * 0.2);
    ctx.moveTo(-w * 0.16, 0);
    ctx.lineTo(w * 0.16, 0);
    ctx.stroke();
    ctx.restore();
}
function drawBackpack(ctx, hitMap, profile, itemUsedThisTurn, canAct) {
    const pw = 560;
    const ph = 280;
    const px = constants_1.GAME_WIDTH / 2 - pw / 2;
    const py = constants_1.GAME_HEIGHT / 2 - ph / 2;
    drawModalPanel(ctx, px, py, pw, ph, '背包');
    ctx.fillStyle = '#7a6a50';
    ctx.font = widgets_1.FONT.UI_SM;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const hint = itemUsedThisTurn
        ? '本回合已使用道具，下回合可再次使用。'
        : canAct
            ? '选择一个道具使用（使用后结束本回合）'
            : '当前不可使用道具';
    ctx.fillText(hint, px + pw / 2, py + 72);
    const cellW = (pw - 48 - 36) / 4;
    const cellH = 132;
    const cellY = py + 96;
    const iconSize = 48;
    progression_1.ITEMS.forEach((item, i) => {
        const cx = px + 24 + i * (cellW + 12);
        const count = profile.inventory[item.id] || 0;
        const usable = canAct && !itemUsedThisTurn && count > 0;
        ctx.save();
        roundRect(ctx, cx, cellY, cellW, cellH, 14);
        ctx.fillStyle = usable ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.28)';
        ctx.fill();
        ctx.strokeStyle = usable ? '#e0b878' : 'rgba(200,184,160,0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
        ctx.save();
        if (!usable)
            ctx.globalAlpha = 0.5;
        drawItemIcon(ctx, item, cx + cellW / 2, cellY + 34, iconSize);
        ctx.restore();
        ctx.fillStyle = '#5a3a1a';
        ctx.font = widgets_1.FONT.UI_SM;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.name, cx + cellW / 2, cellY + 74);
        ctx.fillStyle = usable ? '#c8951a' : '#a89878';
        ctx.font = widgets_1.FONT.UI_XS;
        ctx.fillText(`x${count}`, cx + cellW / 2, cellY + 94);
        const btnW = cellW - 16;
        const btnH = 26;
        const btnX = cx + 8;
        const btnY = cellY + cellH - 34;
        if (usable) {
            drawModalButton(ctx, btnX, btnY, btnW, btnH, '使用', 'primary', hitMap, 'useItem', item.id);
        }
        else {
            ctx.save();
            roundRect(ctx, btnX, btnY, btnW, btnH, btnH / 2);
            ctx.fillStyle = 'rgba(200,184,160,0.5)';
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = widgets_1.FONT.UI_XS;
            ctx.fillText(itemUsedThisTurn && count > 0 ? '已用' : '无货', btnX + btnW / 2, btnY + btnH / 2);
            ctx.restore();
        }
    });
    drawModalButton(ctx, px + pw / 2 - 100, py + ph - 50, 200, 40, '关闭', 'secondary', hitMap, 'closeBackpack');
}
function drawHud(ctx, duel, stage, muted, hitMap, profile, skillUsed, itemUsedThisTurn, interactive = true) {
    const left = duel.players.left;
    const right = duel.players.right;
    const turn = duel.turn;
    const leftUpcoming = duel.queues.left.slice(0, 3);
    const rightUpcoming = duel.queues.right.slice(0, 3);
    const limit = stage ? stage.turnLimit : 15;
    const timerPct = Math.round((turn.secondsLeft / limit) * 100);
    const warn = turn.secondsLeft <= 5;
    const cardW = 220;
    const character = (0, progression_1.getCharacter)(profile.selectedCharacterId);
    let aiChar = 'sugarBear';
    let aiRp = 1000;
    if (stage) {
        if (stage.id === 2) {
            aiChar = 'marshmallowBunny';
            aiRp = 1120;
        }
        else if (stage.id === 3) {
            aiChar = 'puddingKnight';
            aiRp = 1350;
        }
        else if (stage.id === 4) {
            aiChar = 'starCat';
            aiRp = 1600;
        }
        else if (stage.id === 5) {
            aiChar = 'starCat';
            aiRp = 1900;
        }
    }
    drawPlayerCard(ctx, 16, 14, cardW, profile.selectedCharacterId, profile.rankPoints, left.hp, left.maxHp, left.shield, turn.activePlayer === 'left', leftUpcoming, 'left');
    drawPlayerCard(ctx, constants_1.GAME_WIDTH - 16 - cardW, 14, cardW, aiChar, aiRp, right.hp, right.maxHp, right.shield, turn.activePlayer === 'right', rightUpcoming, 'right');
    const cx = constants_1.GAME_WIDTH / 2;
    const ringCx = cx;
    const ringCy = 42;
    const ringR = 22;
    ctx.save();
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = warn ? '#ff5a6a' : '#5b9e3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, ringR, -Math.PI / 2, -Math.PI / 2 + (timerPct / 100) * Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#4a3820';
    ctx.font = 'bold 16px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.ceil(turn.secondsLeft)), ringCx, ringCy);
    ctx.font = 'bold 11px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = TEXT_MUTE;
    ctx.fillText(`第 ${turn.turnNumber} / 30 回合`, cx, ringCy + 36);
    if (stage) {
        ctx.fillText(`${stage.subtitle}：${stage.name}`, cx, ringCy + 52);
    }
    ctx.restore();
    if (turn.message) {
        ctx.save();
        ctx.fillStyle = 'rgba(90,74,48,0.85)';
        ctx.font = '600 13px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(turn.message, cx, ringCy + 76);
        ctx.restore();
    }
    const selY = constants_1.GAME_HEIGHT - 30;
    ctx.save();
    ctx.fillStyle = TEXT_MUTE;
    ctx.font = 'bold 11px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('当前炮弹', cx, selY - 18);
    (0, widgets_1.drawColorDot)(ctx, cx, selY + 6, turn.selectedColor, 12);
    ctx.restore();
    const barY = constants_1.GAME_HEIGHT - 132;
    const skillX = 166;
    const canAct = turn.activePlayer === 'left' && !turn.inputLocked && !duel.winner;
    if (interactive)
        hitMap.add({ x: skillX, y: barY, w: 116, h: 52, action: 'useSkill' });
    ctx.save();
    roundRect(ctx, skillX, barY, 116, 52, 18);
    ctx.fillStyle = skillUsed ? 'rgba(155,155,155,0.62)' : canAct ? 'rgba(255,138,184,0.88)' : 'rgba(255,255,255,0.36)';
    ctx.fill();
    ctx.strokeStyle = '#fff6fb';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(skillUsed ? '技能已用' : character.skillName, skillX + 58, barY + 20);
    ctx.font = 'bold 11px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('角色技', skillX + 58, barY + 38);
    ctx.restore();
    const bagX = 292;
    const bagW = 116;
    const totalItems = progression_1.ITEMS.reduce((sum, it) => sum + (profile.inventory[it.id] || 0), 0);
    const bagUsable = canAct && !itemUsedThisTurn && totalItems > 0;
    if (interactive)
        hitMap.add({ x: bagX, y: barY, w: bagW, h: 52, action: 'openBackpack' });
    ctx.save();
    roundRect(ctx, bagX, barY, bagW, 52, 18);
    ctx.fillStyle = bagUsable ? 'rgba(255,179,120,0.92)' : itemUsedThisTurn ? 'rgba(200,184,160,0.6)' : 'rgba(255,255,255,0.36)';
    ctx.fill();
    ctx.strokeStyle = '#fff6fb';
    ctx.lineWidth = 3;
    ctx.stroke();
    const bagIconX = bagX + 26;
    const bagIconY = barY + 26;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    roundRect(ctx, bagIconX - 14, bagIconY - 10, 28, 24, 5);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bagIconX, bagIconY - 10, 7, Math.PI, 0);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,179,120,0.5)';
    roundRect(ctx, bagIconX - 14, bagIconY - 8, 28, 8, 3);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(itemUsedThisTurn ? '已用' : '背包', bagX + 50, barY + 20);
    ctx.font = 'bold 12px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`道具共 ${totalItems}`, bagX + 50, barY + 38);
    ctx.restore();
    const moveBtnSize = 64;
    const moveY = constants_1.GAME_HEIGHT - moveBtnSize - 10;
    if (interactive) {
        hitMap.add({ x: 16, y: moveY, w: moveBtnSize, h: moveBtnSize, action: 'moveLeft' });
        hitMap.add({ x: 16 + moveBtnSize + 8, y: moveY, w: moveBtnSize, h: moveBtnSize, action: 'moveRight' });
    }
    ctx.save();
    ctx.globalAlpha = canAct ? 1 : 0.45;
    ctx.shadowColor = 'rgba(120, 120, 130, 0.35)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;
    ctx.drawImage((0, assets_1.getImage)('ui-arrow-circle-left'), 16, moveY, moveBtnSize, moveBtnSize);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'rgba(120, 120, 130, 0.35)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;
    ctx.drawImage((0, assets_1.getImage)('ui-arrow-circle-right'), 16 + moveBtnSize + 8, moveY, moveBtnSize, moveBtnSize);
    ctx.restore();
    const sbW = 48;
    const sbH = 48;
    const sbY = constants_1.GAME_HEIGHT - sbH - 12;
    const sbX1 = constants_1.GAME_WIDTH - 16 - sbW;
    const sbX2 = constants_1.GAME_WIDTH - 16 - sbW * 2 - 10;
    if (interactive) {
        hitMap.add({ x: sbX1 - 4, y: sbY - 4, w: sbW + 8, h: sbH + 8, action: 'openSettings' });
        hitMap.add({ x: sbX2 - 4, y: sbY - 4, w: sbW + 8, h: sbH + 8, action: 'toggleMute' });
    }
    ctx.save();
    roundRect(ctx, sbX1, sbY, sbW, sbH, 10);
    ctx.fillStyle = 'rgba(122,85,48,0.9)';
    ctx.fill();
    ctx.strokeStyle = PANEL_BORDER;
    ctx.lineWidth = 2;
    ctx.stroke();
    (0, widgets_1.drawGearIcon)(ctx, sbX1 + sbW / 2, sbY + sbH / 2, 17);
    roundRect(ctx, sbX2, sbY, sbW, sbH, 10);
    ctx.fillStyle = 'rgba(122,85,48,0.9)';
    ctx.fill();
    ctx.strokeStyle = PANEL_BORDER;
    ctx.lineWidth = 2;
    ctx.stroke();
    (0, widgets_1.drawSpeakerIcon)(ctx, sbX2 + sbW / 2, sbY + sbH / 2, 40, muted);
    ctx.restore();
}
function drawSettle(ctx, data, hitMap) {
    const W = constants_1.GAME_WIDTH;
    const H = constants_1.GAME_HEIGHT;
    const pw = 440;
    const ph = 440;
    const px = W / 2 - pw / 2;
    const py = H / 2 - ph / 2;
    drawModalPanel(ctx, px, py, pw, ph);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (data.winner === 'left') {
        const stage = pveConfig_1.PVE_STAGES[data.stageId - 1];
        let stars = 1;
        if (stage && data.turnNumber <= stage.star3Turns)
            stars = 3;
        else if (stage && data.turnNumber <= stage.star2Turns)
            stars = 2;
        const medalKey = stars === 3 ? 'ui-medal-gold' : stars === 2 ? 'ui-medal-silver' : 'ui-medal-bronze';
        const medalImg = (0, assets_1.getImage)(medalKey);
        const medalSize = 62;
        ctx.drawImage(medalImg, W / 2 - medalSize / 2, py + 12, medalSize, medalSize);
        ctx.fillStyle = '#C75B39';
        ctx.font = widgets_1.FONT.TITLE_SM;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(data.mode === 'ranked' ? '排位获胜' : data.mode === 'match' ? '匹配获胜' : '挑战成功', W / 2, py + 90);
        (0, widgets_1.drawOrnament)(ctx, W / 2, py + 108, 200);
        for (let i = 0; i < 3; i++) {
            (0, widgets_1.drawStarBig)(ctx, W / 2 - 44 + i * 44, py + 134, 16, i < stars);
        }
        if (data.goldReward !== undefined && data.rpReward !== undefined) {
            const rewY = py + 162;
            (0, widgets_1.drawCoinIcon)(ctx, W / 2 - 64, rewY, 20);
            ctx.fillStyle = '#c8951a';
            ctx.font = 'bold 15px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`+${data.goldReward} 金币`, W / 2 - 48, rewY);
            const currentRp = data.profile ? data.profile.rankPoints : 1000;
            (0, widgets_1.drawRankBadge)(ctx, W / 2 + 30, rewY, 20, currentRp);
            ctx.fillStyle = '#3a8a4a';
            ctx.fillText(`+${data.rpReward} RP`, W / 2 + 46, rewY);
        }
        if (data.profile) {
            const rp = data.profile.rankPoints;
            const rank = (0, progression_1.rankName)(rp);
            const barX = W / 2 - 120;
            const barY = py + 200;
            const barW = 240;
            const barH = 14;
            ctx.fillStyle = '#5a3a1a';
            ctx.font = widgets_1.FONT.UI_SM;
            ctx.textAlign = 'left';
            ctx.fillText(`${rank} (${rp} RP)`, barX, barY - 14);
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            roundRect(ctx, barX, barY, barW, barH, 7);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.2)';
            ctx.lineWidth = 1;
            ctx.stroke();
            const pct = (rp % 300) / 300;
            const barGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
            barGrad.addColorStop(0, '#ff9ec4');
            barGrad.addColorStop(1, '#ff6b9d');
            ctx.fillStyle = barGrad;
            roundRect(ctx, barX, barY, barW * pct, barH, 7);
            ctx.fill();
        }
        ctx.fillStyle = '#5a4a2a';
        ctx.font = widgets_1.FONT.UI_MD;
        ctx.textAlign = 'center';
        const desc = data.mode === 'ranked'
            ? `用时 ${data.turnNumber} 回合击败排位对手，积分和金币奖励已结算！`
            : data.mode === 'match'
                ? `用时 ${data.turnNumber} 回合赢下快速匹配，获得金币和道具奖励！`
                : data.stageId >= pveConfig_1.PVE_STAGES.length
                    ? `恭喜你用时 ${data.turnNumber} 回合通关了全部人机挑战！你已经是真正的消除大师了！`
                    : `恭喜你仅用时 ${data.turnNumber} 回合击退了 AI，通过【${stage ? stage.name : ''}】！`;
        (0, widgets_1.wrapText)(ctx, desc, px + 30, py + 240, pw - 60, 24);
        const btnW = 240;
        const btnH = 46;
        const bx = W / 2 - btnW / 2;
        let by = py + 290;
        if (data.mode === 'pve' && data.stageId < pveConfig_1.PVE_STAGES.length) {
            drawModalButton(ctx, bx, by, btnW, btnH, '下一关', 'primary', hitMap, 'nextStage');
            by += btnH + 12;
        }
        drawModalButton(ctx, bx, by, btnW, btnH, '重新挑战', 'secondary', hitMap, 'retryStage');
        by += btnH + 12;
        drawModalButton(ctx, bx, by, btnW, btnH, '返回主菜单', 'secondary', hitMap, 'backToMenu');
    }
    else {
        const failColor = data.winner === 'right' ? '#ff7a8a' : '#c8a96e';
        ctx.fillStyle = failColor;
        ctx.font = widgets_1.FONT.TITLE_SM;
        ctx.fillText(data.winner === 'right' ? '挑战失败' : '平局', W / 2, py + 50);
        (0, widgets_1.drawOrnament)(ctx, W / 2, py + 70, 200);
        if (data.goldReward !== undefined && data.rpReward !== undefined) {
            const rewY = py + 120;
            (0, widgets_1.drawCoinIcon)(ctx, W / 2 - 64, rewY, 20);
            ctx.fillStyle = '#8a7a60';
            ctx.font = 'bold 15px "ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`+0 金币`, W / 2 - 48, rewY);
            const currentRp = data.profile ? data.profile.rankPoints : 1000;
            (0, widgets_1.drawRankBadge)(ctx, W / 2 + 30, rewY, 20, currentRp);
            ctx.fillStyle = data.winner === 'right' ? '#ff7a8a' : '#8a7a60';
            ctx.fillText(data.rpReward >= 0 ? `+${data.rpReward} RP` : `${data.rpReward} RP`, W / 2 + 46, rewY);
        }
        if (data.profile) {
            const rp = data.profile.rankPoints;
            const rank = (0, progression_1.rankName)(rp);
            const barX = W / 2 - 120;
            const barY = py + 160;
            const barW = 240;
            const barH = 14;
            ctx.fillStyle = '#5a3a1a';
            ctx.font = widgets_1.FONT.UI_SM;
            ctx.textAlign = 'left';
            ctx.fillText(`${rank} (${rp} RP)`, barX, barY - 14);
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            roundRect(ctx, barX, barY, barW, barH, 7);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.2)';
            ctx.lineWidth = 1;
            ctx.stroke();
            const pct = (rp % 300) / 300;
            const barGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
            barGrad.addColorStop(0, '#ff9ec4');
            barGrad.addColorStop(1, '#ff6b9d');
            ctx.fillStyle = barGrad;
            roundRect(ctx, barX, barY, barW * pct, barH, 7);
            ctx.fill();
        }
        ctx.fillStyle = '#5a4a2a';
        ctx.font = widgets_1.FONT.UI_MD;
        ctx.textAlign = 'center';
        const desc = data.winner === 'right'
            ? '不要灰心！调整好发射角度与消除思路，再来挑战一次吧！'
            : '本局战成平手，下一局找准路线，一定能打败 AI！';
        (0, widgets_1.wrapText)(ctx, desc, px + 30, py + 205, pw - 60, 24);
        const btnW = 240;
        const btnH = 46;
        const bx = W / 2 - btnW / 2;
        let by = py + 270;
        drawModalButton(ctx, bx, by, btnW, btnH, '重新挑战', 'primary', hitMap, 'retryStage');
        by += btnH + 12;
        drawModalButton(ctx, bx, by, btnW, btnH, '返回主菜单', 'secondary', hitMap, 'backToMenu');
    }
}
function drawSettings(ctx, hitMap) {
    const W = constants_1.GAME_WIDTH;
    const H = constants_1.GAME_HEIGHT;
    const pw = 360;
    const ph = 300;
    const px = W / 2 - pw / 2;
    const py = H / 2 - ph / 2;
    drawModalPanel(ctx, px, py, pw, ph, '暂停游戏');
    const btnW = 240;
    const btnH = 46;
    const bx = W / 2 - btnW / 2;
    let by = py + 100;
    drawModalButton(ctx, bx, by, btnW, btnH, '继续游戏', 'primary', hitMap, 'closeSettings');
    by += btnH + 14;
    drawModalButton(ctx, bx, by, btnW, btnH, '重开', 'secondary', hitMap, 'restartFromSettings');
    by += btnH + 14;
    drawModalButton(ctx, bx, by, btnW, btnH, '返回主菜单', 'secondary', hitMap, 'backToMenuFromSettings');
}
