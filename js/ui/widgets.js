"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FONT = exports.FONT_FAMILY = exports.DS = exports.UiHitMap = void 0;
exports.setGameFontFamily = setGameFontFamily;
exports.drawDarkBg = drawDarkBg;
exports.drawBgDots = drawBgDots;
exports.drawOrnament = drawOrnament;
exports.drawLockIcon = drawLockIcon;
exports.drawGearIcon = drawGearIcon;
exports.drawSpeakerIcon = drawSpeakerIcon;
exports.drawRankBadge = drawRankBadge;
exports.drawCoinIcon = drawCoinIcon;
exports.drawMenuButton = drawMenuButton;
exports.drawIconButton = drawIconButton;
exports.drawStageCard = drawStageCard;
exports.drawColorDot = drawColorDot;
exports.drawStarBig = drawStarBig;
exports.wrapText = wrapText;
const types_1 = require("../systems/types");
class UiHitMap {
    constructor() {
        this.buttons = [];
    }
    reset() {
        this.buttons.length = 0;
    }
    add(b) {
        this.buttons.push(b);
    }
    hit(x, y) {
        for (let i = this.buttons.length - 1; i >= 0; i--) {
            const b = this.buttons[i];
            if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)
                return b;
        }
        return null;
    }
    get all() {
        return this.buttons;
    }
}
exports.UiHitMap = UiHitMap;
function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}
exports.DS = {
    BG_DARK: '#1a1410',
    BG_MID: '#2a1f15',
    BG_SURFACE: 'rgba(42,31,21,0.75)',
    BG_PANEL: '#f5eedc',
    TC: '#C75B39',
    TC_DARK: '#a0452a',
    TC_LIGHT: '#d4785a',
    SL: '#51788C',
    SL_DARK: '#3d5a6a',
    SL_LIGHT: '#6a94a6',
    GD: '#c8a96e',
    GD_LIGHT: '#dfc896',
    GD_DIM: '#8a7550',
    TXT_CREAM: '#f0e6d2',
    TXT_LIGHT: '#d8ceb8',
    TXT_DIM: '#a89880',
    TXT_MUTER: '#7a6a50',
    TXT_DARK: '#2c2416',
};
let _FONT_FAMILY = '"ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
exports.FONT_FAMILY = _FONT_FAMILY;
function buildFont(size, weight) {
    return `${weight} ${size}px ${_FONT_FAMILY}`;
}
exports.FONT = {
    TITLE: buildFont(38, 'bold'),
    TITLE_SM: buildFont(30, 'bold'),
    SUB: buildFont(16, 'normal'),
    UI_LG: buildFont(19, 'bold'),
    UI_MD: buildFont(15, '600'),
    UI_SM: buildFont(13, '600'),
    UI_XS: buildFont(11, '600'),
};
function setGameFontFamily(family) {
    if (!family)
        return;
    _FONT_FAMILY = `"${family}", "PingFang SC", "Microsoft YaHei", sans-serif`;
    exports.FONT_FAMILY = _FONT_FAMILY;
    exports.FONT.TITLE = buildFont(38, 'bold');
    exports.FONT.TITLE_SM = buildFont(30, 'bold');
    exports.FONT.SUB = buildFont(16, 'normal');
    exports.FONT.UI_LG = buildFont(19, 'bold');
    exports.FONT.UI_MD = buildFont(15, '600');
    exports.FONT.UI_SM = buildFont(13, '600');
    exports.FONT.UI_XS = buildFont(11, '600');
}
function drawDarkBg(ctx, w, h) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#13100c');
    grad.addColorStop(0.45, exports.DS.BG_DARK);
    grad.addColorStop(1, '#211a12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
}
function drawBgDots(ctx, w, h) {
    ctx.fillStyle = 'rgba(200,169,110,0.04)';
    const spacing = 30;
    for (let y = spacing; y < h; y += spacing) {
        for (let x = spacing; x < w; x += spacing) {
            const phase = ((x * 7 + y * 13) % 97) / 97;
            const r = 0.8 + phase * 1.6;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
function drawOrnament(ctx, cx, y, totalW) {
    const gap = 20;
    const half = (totalW - gap * 2) / 2;
    const d = 4;
    ctx.save();
    ctx.strokeStyle = exports.DS.GD_DIM;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - totalW / 2, y);
    ctx.lineTo(cx - gap - half, y);
    ctx.moveTo(cx - gap + half, y);
    ctx.lineTo(cx + gap - half, y);
    ctx.moveTo(cx + gap + half, y);
    ctx.lineTo(cx + totalW / 2, y);
    ctx.stroke();
    ctx.fillStyle = exports.DS.TC;
    ctx.beginPath();
    ctx.moveTo(cx - gap, y);
    ctx.lineTo(cx, y - d);
    ctx.lineTo(cx + gap, y);
    ctx.lineTo(cx, y + d);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}
const assets_1 = require("../core/assets");
function drawLockIcon(ctx, cx, cy, size) {
    ctx.save();
    try {
        const img = (0, assets_1.getImage)('ui-lock');
        ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    }
    catch (e) {
        const hw = size * 0.32;
        const hh = size * 0.34;
        ctx.strokeStyle = '#927e57';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy - hh * 0.25, hw, Math.PI, 0, false);
        ctx.stroke();
        ctx.fillStyle = '#927e57';
        roundRect(ctx, cx - hw - 2, cy - 1, (hw + 2) * 2, hh + 4, 4);
        ctx.fill();
        ctx.fillStyle = '#ecdcb9';
        ctx.beginPath();
        ctx.arc(cx, cy + hh * 0.3, 2.5, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}
function drawGearIcon(ctx, cx, cy, r) {
    ctx.save();
    try {
        const img = (0, assets_1.getImage)('ui-settings');
        ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
    }
    catch (e) {
        ctx.fillStyle = '#f0e6d2';
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}
function drawSpeakerIcon(ctx, cx, cy, size, muted) {
    ctx.save();
    try {
        const img = (0, assets_1.getImage)(muted ? 'ui-speaker-off' : 'ui-speaker-on');
        ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    }
    catch (e) {
        ctx.strokeStyle = '#f0e6d2';
        ctx.fillStyle = '#f0e6d2';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const s = size * 0.35;
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.9, cy - s * 0.5);
        ctx.lineTo(cx - s * 0.2, cy - s * 0.5);
        ctx.lineTo(cx + s * 0.2, cy - s * 0.9);
        ctx.lineTo(cx + s * 0.2, cy + s * 0.9);
        ctx.lineTo(cx - s * 0.2, cy + s * 0.5);
        ctx.lineTo(cx - s * 0.9, cy + s * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (!muted) {
            ctx.beginPath();
            ctx.moveTo(cx + s * 0.4, cy - s * 0.3);
            ctx.quadraticCurveTo(cx + s * 1.1, cy - s * 0.3, cx + s * 1.1, cy);
            ctx.quadraticCurveTo(cx + s * 1.1, cy + s * 0.3, cx + s * 0.4, cy + s * 0.3);
            ctx.stroke();
        }
    }
    ctx.restore();
}
function drawRankBadge(ctx, cx, cy, size, rp) {
    ctx.save();
    try {
        const img = (0, assets_1.getImage)('ui-rank-badge');
        let tierColor = '#cd7f32';
        if (rp >= 1800)
            tierColor = '#ff3344';
        else if (rp >= 1500)
            tierColor = '#a060ff';
        else if (rp >= 1250)
            tierColor = '#ffd700';
        else if (rp >= 1080)
            tierColor = '#3cd2ff';
        ctx.shadowColor = tierColor;
        ctx.shadowBlur = 8;
        ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = tierColor;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, size * 0.52, 0, Math.PI * 2);
        ctx.stroke();
    }
    catch (e) {
        ctx.fillStyle = '#c8a96e';
        ctx.beginPath();
        ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}
function drawCoinIcon(ctx, cx, cy, size) {
    ctx.save();
    try {
        const img = (0, assets_1.getImage)('ui-coin');
        ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    }
    catch (e) {
        ctx.fillStyle = '#ffcf32';
        ctx.beginPath();
        ctx.arc(cx, cy, size * 0.45, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}
function drawMenuButton(ctx, x, y, w, h, text, desc, primary, hitMap, action, data) {
    hitMap.add({ x, y, w, h, action, data });
    ctx.save();
    if (primary) {
        ctx.fillStyle = exports.DS.TC;
        roundRect(ctx, x, y, w, h, 14);
        ctx.fill();
        ctx.strokeStyle = exports.DS.GD;
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    else {
        ctx.fillStyle = exports.DS.BG_SURFACE;
        roundRect(ctx, x, y, w, h, 14);
        ctx.fill();
        ctx.strokeStyle = exports.DS.GD_DIM;
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }
    ctx.fillStyle = primary ? exports.DS.TXT_CREAM : exports.DS.TXT_CREAM;
    ctx.font = exports.FONT.UI_LG;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 24, y + h / 2 - 9);
    ctx.fillStyle = primary ? exports.DS.GD_LIGHT : exports.DS.TXT_DIM;
    ctx.font = exports.FONT.UI_SM;
    ctx.fillText(desc, x + 24, y + h / 2 + 12);
    if (primary) {
        ctx.fillStyle = exports.DS.GD_LIGHT;
        ctx.font = exports.FONT.UI_LG;
        ctx.textAlign = 'right';
        ctx.fillText('>', x + w - 24, y + h / 2);
    }
    ctx.restore();
}
function drawIconButton(ctx, x, y, w, h, text, primary, hitMap, action, data) {
    hitMap.add({ x, y, w, h, action, data });
    ctx.save();
    if (primary) {
        ctx.fillStyle = exports.DS.TC;
        roundRect(ctx, x, y, w, h, 10);
        ctx.fill();
        ctx.strokeStyle = exports.DS.GD;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = exports.DS.TXT_CREAM;
    }
    else {
        ctx.fillStyle = exports.DS.BG_SURFACE;
        roundRect(ctx, x, y, w, h, 10);
        ctx.fill();
        ctx.strokeStyle = exports.DS.GD_DIM;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = exports.DS.TXT_CREAM;
    }
    ctx.font = exports.FONT.UI_MD;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2);
    ctx.restore();
}
const STAGE_DIFFICULTY_COLORS = {
    '简单': { a: '#9ce89b', b: '#5dc25f', accent: '#2f8a3a', text: '#1f5a26' },
    '中等': { a: '#9cd2ff', b: '#5da4e8', accent: '#2a6fb0', text: '#1a4a7e' },
    '困难': { a: '#ffc987', b: '#ff9347', accent: '#b85e1a', text: '#7a3a0e' },
    '极难': { a: '#d6a5ff', b: '#a567e8', accent: '#6e2cbf', text: '#4a1a8e' },
    '宗师': { a: '#ffe07a', b: '#ffaf2e', accent: '#b56a08', text: '#7a4500' },
};
function drawStageThemeIcon(ctx, cx, cy, stageId, size) {
    ctx.save();
    ctx.translate(cx, cy);
    const s = size / 2;
    switch (stageId) {
        case 1: {
            ctx.fillStyle = '#7bc95e';
            ctx.beginPath();
            ctx.ellipse(0, s * 0.55, s * 0.7, s * 0.18, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#4ea73a';
            for (let i = -1; i <= 1; i++) {
                ctx.beginPath();
                ctx.moveTo(i * s * 0.35, s * 0.35);
                ctx.quadraticCurveTo(i * s * 0.45, -s * 0.1, i * s * 0.3, -s * 0.5);
                ctx.quadraticCurveTo(i * s * 0.25, -s * 0.1, i * s * 0.18, s * 0.35);
                ctx.closePath();
                ctx.fill();
            }
            ctx.fillStyle = '#fff35f';
            ctx.beginPath();
            ctx.arc(0, -s * 0.45, s * 0.18, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ff7eb6';
            ctx.beginPath();
            ctx.arc(0, -s * 0.45, s * 0.09, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        case 2: {
            ctx.fillStyle = '#5a9bd4';
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.7);
            ctx.quadraticCurveTo(s * 0.7, -s * 0.5, s * 0.7, s * 0.1);
            ctx.quadraticCurveTo(s * 0.7, s * 0.6, 0, s * 0.75);
            ctx.quadraticCurveTo(-s * 0.7, s * 0.6, -s * 0.7, s * 0.1);
            ctx.quadraticCurveTo(-s * 0.7, -s * 0.5, 0, -s * 0.7);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.beginPath();
            ctx.ellipse(-s * 0.25, -s * 0.2, s * 0.18, s * 0.35, -0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff35f';
            ctx.fillRect(-s * 0.06, -s * 0.25, s * 0.12, s * 0.5);
            ctx.fillRect(-s * 0.25, -s * 0.06, s * 0.5, s * 0.12);
            ctx.strokeStyle = '#2a6fb0';
            ctx.lineWidth = s * 0.08;
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.7);
            ctx.quadraticCurveTo(s * 0.7, -s * 0.5, s * 0.7, s * 0.1);
            ctx.quadraticCurveTo(s * 0.7, s * 0.6, 0, s * 0.75);
            ctx.quadraticCurveTo(-s * 0.7, s * 0.6, -s * 0.7, s * 0.1);
            ctx.quadraticCurveTo(-s * 0.7, -s * 0.5, 0, -s * 0.7);
            ctx.closePath();
            ctx.stroke();
            break;
        }
        case 3: {
            const bg = ctx.createRadialGradient(-s * 0.2, -s * 0.2, s * 0.1, 0, 0, s * 0.65);
            bg.addColorStop(0, '#5a5a5a');
            bg.addColorStop(0.6, '#2c2c2c');
            bg.addColorStop(1, '#0a0a0a');
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(0, s * 0.1, s * 0.55, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.beginPath();
            ctx.ellipse(-s * 0.22, -s * 0.1, s * 0.18, s * 0.12, -0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#8a6a40';
            ctx.lineWidth = s * 0.07;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.4);
            ctx.quadraticCurveTo(s * 0.15, -s * 0.7, s * 0.3, -s * 0.55);
            ctx.stroke();
            ctx.fillStyle = '#ff5252';
            ctx.beginPath();
            ctx.arc(s * 0.3, -s * 0.55, s * 0.12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffe65a';
            ctx.beginPath();
            ctx.arc(s * 0.3, -s * 0.55, s * 0.07, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        case 4: {
            ctx.fillStyle = '#4a4a52';
            ctx.beginPath();
            ctx.moveTo(-s * 0.6, s * 0.5);
            ctx.lineTo(-s * 0.5, -s * 0.1);
            ctx.lineTo(-s * 0.15, -s * 0.4);
            ctx.lineTo(s * 0.1, -s * 0.15);
            ctx.lineTo(s * 0.35, s * 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.25)';
            ctx.beginPath();
            ctx.moveTo(-s * 0.45, s * 0.3);
            ctx.lineTo(-s * 0.4, -s * 0.05);
            ctx.lineTo(-s * 0.2, -s * 0.2);
            ctx.lineTo(-s * 0.25, s * 0.3);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#1a1a20';
            ctx.lineWidth = s * 0.06;
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(-s * 0.6, s * 0.5);
            ctx.lineTo(-s * 0.5, -s * 0.1);
            ctx.lineTo(-s * 0.15, -s * 0.4);
            ctx.lineTo(s * 0.1, -s * 0.15);
            ctx.lineTo(s * 0.35, s * 0.5);
            ctx.closePath();
            ctx.stroke();
            ctx.fillStyle = '#5a5a62';
            ctx.beginPath();
            ctx.arc(s * 0.45, s * 0.25, s * 0.22, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#6a6a72';
            ctx.beginPath();
            ctx.arc(s * 0.4, s * 0.2, s * 0.1, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        case 5: {
            const colors = ['#ffb37a', '#ff9352', '#e8753a'];
            for (let i = 0; i < 3; i++) {
                ctx.fillStyle = colors[i];
                const bx = -s * 0.45 + i * s * 0.05;
                const by = s * 0.45 - i * s * 0.45;
                const bw = s * 0.9;
                const bh = s * 0.35;
                roundRect(ctx, bx, by - bh, bw, bh, s * 0.05);
                ctx.fill();
                ctx.fillStyle = 'rgba(255,255,255,0.35)';
                ctx.fillRect(bx, by - bh + 2, bw, s * 0.08);
                ctx.strokeStyle = '#a0481a';
                ctx.lineWidth = s * 0.04;
                ctx.beginPath();
                roundRect(ctx, bx, by - bh, bw, bh, s * 0.05);
                ctx.stroke();
            }
            ctx.fillStyle = '#ff5252';
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.55);
            ctx.lineTo(-s * 0.1, -s * 0.2);
            ctx.lineTo(s * 0.1, -s * 0.2);
            ctx.closePath();
            ctx.fill();
            break;
        }
        case 6: {
            ctx.strokeStyle = 'rgba(255,255,255,0.7)';
            ctx.lineWidth = s * 0.08;
            ctx.lineCap = 'round';
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.moveTo(-s * 0.7, -s * 0.5 + i * s * 0.4);
                ctx.quadraticCurveTo(-s * 0.2, -s * 0.4 + i * s * 0.4, s * 0.7, -s * 0.5 + i * s * 0.4);
                ctx.stroke();
            }
            ctx.fillStyle = '#5dc28e';
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.5);
            ctx.quadraticCurveTo(s * 0.55, -s * 0.1, 0, s * 0.55);
            ctx.quadraticCurveTo(-s * 0.55, -s * 0.1, 0, -s * 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#2f8a4a';
            ctx.lineWidth = s * 0.05;
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.5);
            ctx.lineTo(0, s * 0.55);
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.beginPath();
            ctx.ellipse(-s * 0.18, -s * 0.05, s * 0.12, s * 0.22, -0.5, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        case 7: {
            const candyColors = ['#ff7eb6', '#54d6ff', '#a0e95b', '#ffe65a', '#ff9ec4'];
            const positions = [
                { x: -0.4, y: -0.3, c: 0 },
                { x: 0.1, y: -0.3, c: 1 },
                { x: -0.4, y: 0.05, c: 2 },
                { x: 0.1, y: 0.05, c: 3 },
                { x: -0.15, y: 0.4, c: 4 },
            ];
            const bs = s * 0.38;
            for (const p of positions) {
                ctx.fillStyle = 'rgba(0,0,0,0.15)';
                ctx.beginPath();
                ctx.arc(p.x * s + 2, p.y * s + 2, bs, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = candyColors[p.c];
                ctx.beginPath();
                ctx.arc(p.x * s, p.y * s, bs, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = 'rgba(255,255,255,0.55)';
                ctx.beginPath();
                ctx.ellipse(p.x * s - bs * 0.3, p.y * s - bs * 0.3, bs * 0.3, bs * 0.22, -0.5, 0, Math.PI * 2);
                ctx.fill();
            }
            break;
        }
        case 8: {
            ctx.fillStyle = '#ffe07a';
            ctx.beginPath();
            ctx.arc(s * 0.15, -s * 0.05, s * 0.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#5e4eb8';
            ctx.beginPath();
            ctx.arc(s * 0.32, -s * 0.1, s * 0.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff35f';
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
                const b = a + Math.PI / 5;
                const outerR = s * 0.4;
                const innerR = s * 0.18;
                ctx.lineTo(-s * 0.25 + Math.cos(a) * outerR, s * 0.25 + Math.sin(a) * outerR);
                ctx.lineTo(-s * 0.25 + Math.cos(b) * innerR, s * 0.25 + Math.sin(b) * innerR);
            }
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ff7eb6';
            ctx.lineWidth = s * 0.05;
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            const drawMiniStar = (mx, my, r) => {
                ctx.beginPath();
                for (let i = 0; i < 5; i++) {
                    const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
                    const b = a + Math.PI / 5;
                    ctx.lineTo(mx + Math.cos(a) * r, my + Math.sin(a) * r);
                    ctx.lineTo(mx + Math.cos(b) * r * 0.45, my + Math.sin(b) * r * 0.45);
                }
                ctx.closePath();
                ctx.fill();
            };
            drawMiniStar(s * 0.45, s * 0.3, s * 0.12);
            drawMiniStar(-s * 0.4, s * 0.4, s * 0.1);
            break;
        }
        case 9: {
            ctx.fillStyle = '#ffd700';
            ctx.beginPath();
            ctx.moveTo(-s * 0.7, s * 0.5);
            ctx.lineTo(-s * 0.7, -s * 0.1);
            ctx.lineTo(-s * 0.4, s * 0.15);
            ctx.lineTo(-s * 0.2, -s * 0.5);
            ctx.lineTo(0, s * 0.1);
            ctx.lineTo(s * 0.2, -s * 0.5);
            ctx.lineTo(s * 0.4, s * 0.15);
            ctx.lineTo(s * 0.7, -s * 0.1);
            ctx.lineTo(s * 0.7, s * 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#a87408';
            ctx.lineWidth = s * 0.07;
            ctx.lineJoin = 'round';
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.beginPath();
            ctx.moveTo(-s * 0.5, s * 0.35);
            ctx.lineTo(-s * 0.5, -s * 0.05);
            ctx.lineTo(-s * 0.3, s * 0.1);
            ctx.lineTo(-s * 0.3, s * 0.35);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ff465e';
            ctx.beginPath();
            ctx.arc(-s * 0.4, s * 0.25, s * 0.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#54d6ff';
            ctx.beginPath();
            ctx.arc(s * 0.4, s * 0.25, s * 0.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#a0e95b';
            ctx.beginPath();
            ctx.arc(0, s * 0.3, s * 0.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ff465e';
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
                const b = a + Math.PI / 5;
                ctx.lineTo(0 + Math.cos(a) * s * 0.12, -s * 0.55 + Math.sin(a) * s * 0.12);
                ctx.lineTo(0 + Math.cos(b) * s * 0.05, -s * 0.55 + Math.sin(b) * s * 0.05);
            }
            ctx.closePath();
            ctx.fill();
            break;
        }
        case 10: {
            const rainbowColors = ['#ff465e', '#ff8a31', '#ffd700', '#5dc25f', '#54d6ff', '#a567e8'];
            const rainbowR = s * 0.75;
            const rainbowThickness = s * 0.13;
            for (let i = 0; i < rainbowColors.length; i++) {
                ctx.fillStyle = rainbowColors[i];
                ctx.beginPath();
                ctx.arc(0, s * 0.6, rainbowR - i * rainbowThickness, Math.PI, 0);
                ctx.lineTo(rainbowR - i * rainbowThickness, s * 0.6);
                ctx.lineTo(rainbowR - (i + 1) * rainbowThickness, s * 0.6);
                ctx.closePath();
                ctx.fill();
            }
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(-rainbowR - s * 0.05, s * 0.6, s * 0.18, 0, Math.PI * 2);
            ctx.arc(-rainbowR + s * 0.1, s * 0.55, s * 0.16, 0, Math.PI * 2);
            ctx.arc(rainbowR - s * 0.1, s * 0.55, s * 0.16, 0, Math.PI * 2);
            ctx.arc(rainbowR + s * 0.05, s * 0.6, s * 0.18, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff35f';
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
                const b = a + Math.PI / 5;
                ctx.lineTo(Math.cos(a) * s * 0.18, -s * 0.45 + Math.sin(a) * s * 0.18);
                ctx.lineTo(Math.cos(b) * s * 0.08, -s * 0.45 + Math.sin(b) * s * 0.08);
            }
            ctx.closePath();
            ctx.fill();
            break;
        }
        default: {
            ctx.fillStyle = '#fff35f';
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
                const b = a + Math.PI / 5;
                ctx.lineTo(Math.cos(a) * s * 0.6, Math.sin(a) * s * 0.6);
                ctx.lineTo(Math.cos(b) * s * 0.27, Math.sin(b) * s * 0.27);
            }
            ctx.closePath();
            ctx.fill();
        }
    }
    ctx.restore();
}
function drawStageCard(ctx, cx, cy, card, hitMap, difficulty = '简单') {
    const R = 52;
    const starR = 8;
    const starGap = 22;
    const totalH = R * 2 + 26;
    const x = cx - R;
    const y = cy - totalH / 2;
    hitMap.add({ x, y, w: R * 2, h: totalH, action: 'startStage', data: card.id });
    const colors = STAGE_DIFFICULTY_COLORS[difficulty] || STAGE_DIFFICULTY_COLORS['简单'];
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    const circleCY = y + R;
    if (card.unlocked) {
        const grad = ctx.createRadialGradient(cx - R * 0.3, circleCY - R * 0.3, R * 0.2, cx, circleCY, R);
        grad.addColorStop(0, colors.a);
        grad.addColorStop(1, colors.b);
        ctx.fillStyle = grad;
    }
    else {
        const grad = ctx.createRadialGradient(cx - R * 0.3, circleCY - R * 0.3, R * 0.2, cx, circleCY, R);
        grad.addColorStop(0, '#b8b0a0');
        grad.addColorStop(1, '#8a8276');
        ctx.fillStyle = grad;
    }
    ctx.beginPath();
    ctx.arc(cx, circleCY, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, circleCY, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = card.unlocked ? colors.accent : '#6a6256';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, circleCY, R - 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, circleCY, R - 4, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, circleCY - R * 0.45, R * 0.6, R * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (card.unlocked) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px "Chalkboard SE", "Marker Felt", "Comic Sans MS", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = colors.accent;
        ctx.lineWidth = 3;
        ctx.strokeText(String(card.id), cx, circleCY + 2);
        ctx.fillText(String(card.id), cx, circleCY + 2);
    }
    else {
        drawLockIcon(ctx, cx, circleCY, 38);
    }
    const starY = circleCY + R + 14;
    for (let i = 0; i < 3; i++) {
        const sx = cx - starGap + i * starGap;
        drawStar(ctx, sx, starY, starR, card.unlocked && i < card.stars);
    }
    ctx.restore();
}
function drawStar(ctx, cx, cy, r, active) {
    ctx.save();
    try {
        const img = (0, assets_1.getImage)(active ? 'fx-star' : 'ui-star-inactive');
        ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
    }
    catch (e) {
        ctx.fillStyle = active ? '#ffa800' : '#e2d3b7';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const outer = (i * 2 * Math.PI) / 5 - Math.PI / 2;
            const inner = outer + Math.PI / 5;
            ctx.lineTo(cx + Math.cos(outer) * r, cy + Math.sin(outer) * r);
            ctx.lineTo(cx + Math.cos(inner) * r * 0.45, cy + Math.sin(inner) * r * 0.45);
        }
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();
}
function drawColorDot(ctx, x, y, color, r = 10) {
    ctx.save();
    ctx.fillStyle = types_1.COLOR_CSS[color];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
}
function drawStarBig(ctx, cx, cy, r, active) {
    drawStar(ctx, cx, cy, r, active);
}
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const chars = text.split('');
    let line = '';
    let curY = y;
    for (const ch of chars) {
        const test = line + ch;
        if (ctx.measureText(test).width > maxWidth && line.length > 0) {
            ctx.fillText(line, x, curY);
            line = ch;
            curY += lineHeight;
        }
        else {
            line = test;
        }
    }
    if (line)
        ctx.fillText(line, x, curY);
    return curY;
}
