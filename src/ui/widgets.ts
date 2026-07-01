import { BlockColor, COLOR_CSS } from '../systems/types';

export interface UiButton {
  x: number;
  y: number;
  w: number;
  h: number;
  action: string;
  data?: any;
}

export class UiHitMap {
  private buttons: UiButton[] = [];

  reset() {
    this.buttons.length = 0;
  }

  add(b: UiButton) {
    this.buttons.push(b);
  }

  hit(x: number, y: number): UiButton | null {
    for (let i = this.buttons.length - 1; i >= 0; i--) {
      const b = this.buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
    }
    return null;
  }

  get all(): UiButton[] {
    return this.buttons;
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ============================================================
//  DESIGN SYSTEM TOKENS
//  陶土 #C75B39 + 灰蓝 #51788C + 暖金 #c8a96e
// ============================================================
export const DS = {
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
} as const;

// 卡通游戏风字体栈：ZCOOL KuaiLe（站酷快乐体，通过 wx.loadFont 加载，含中英文字符）
// _FONT_FAMILY 可在运行时由 setGameFontFamily 更新为 wx.loadFont 实际返回的 family 名
let _FONT_FAMILY = '"ZCOOLKuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif';
export let FONT_FAMILY = _FONT_FAMILY;

function buildFont(size: number, weight: string): string {
  return `${weight} ${size}px ${_FONT_FAMILY}`;
}

export const FONT = {
  TITLE: buildFont(38, 'bold'),
  TITLE_SM: buildFont(30, 'bold'),
  SUB: buildFont(16, 'normal'),
  UI_LG: buildFont(19, 'bold'),
  UI_MD: buildFont(15, '600'),
  UI_SM: buildFont(13, '600'),
  UI_XS: buildFont(11, '600'),
};

// 由 main.ts 在 wx.loadFont 成功后调用，用实际返回的 family 名替换字体栈首项
export function setGameFontFamily(family: string) {
  if (!family) return;
  _FONT_FAMILY = `"${family}", "PingFang SC", "Microsoft YaHei", sans-serif`;
  FONT_FAMILY = _FONT_FAMILY;
  FONT.TITLE = buildFont(38, 'bold');
  FONT.TITLE_SM = buildFont(30, 'bold');
  FONT.SUB = buildFont(16, 'normal');
  FONT.UI_LG = buildFont(19, 'bold');
  FONT.UI_MD = buildFont(15, '600');
  FONT.UI_SM = buildFont(13, '600');
  FONT.UI_XS = buildFont(11, '600');
}

// ============================================================
//  DECORATIVE HELPERS
// ============================================================

/** 背景氛围渐变 (深褐 → 中褐) */
export function drawDarkBg(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#13100c');
  grad.addColorStop(0.45, DS.BG_DARK);
  grad.addColorStop(1, '#211a12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

/** 装饰性点阵背景纹理 */
export function drawBgDots(ctx: CanvasRenderingContext2D, w: number, h: number) {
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

/** 标题装饰线：两根短金线夹一个菱形 */
export function drawOrnament(ctx: CanvasRenderingContext2D, cx: number, y: number, totalW: number) {
  const gap = 20;
  const half = (totalW - gap * 2) / 2;
  const d = 4;
  ctx.save();

  ctx.strokeStyle = DS.GD_DIM;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - totalW / 2, y);
  ctx.lineTo(cx - gap - half, y);
  ctx.moveTo(cx - gap + half, y);
  ctx.lineTo(cx + gap - half, y);
  ctx.moveTo(cx + gap + half, y);
  ctx.lineTo(cx + totalW / 2, y);
  ctx.stroke();

  ctx.fillStyle = DS.TC;
  ctx.beginPath();
  ctx.moveTo(cx - gap, y);
  ctx.lineTo(cx, y - d);
  ctx.lineTo(cx + gap, y);
  ctx.lineTo(cx, y + d);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

import { getImage } from '../core/assets';

/** 绘制锁定图标 */
export function drawLockIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  try {
    const img = getImage('ui-lock');
    ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
  } catch (e) {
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

/** 绘制齿轮图标 */
export function drawGearIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  try {
    const img = getImage('ui-settings');
    ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
  } catch (e) {
    ctx.fillStyle = '#f0e6d2';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** 绘制喇叭图标 */
export function drawSpeakerIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, muted: boolean) {
  ctx.save();
  try {
    const img = getImage(muted ? 'ui-speaker-off' : 'ui-speaker-on');
    ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
  } catch (e) {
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

/** 绘制段位勋章 */
export function drawRankBadge(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, rp: number) {
  ctx.save();
  try {
    const img = getImage('ui-rank-badge');
    let tierColor = '#cd7f32'; // 默认青铜
    if (rp >= 1800) tierColor = '#ff3344'; // 糖果王者
    else if (rp >= 1500) tierColor = '#a060ff'; // 钻石糖匠
    else if (rp >= 1250) tierColor = '#ffd700'; // 黄金甜心
    else if (rp >= 1080) tierColor = '#3cd2ff'; // 白银软糖
    
    // 给勋章加一道呼吸荧光圈效果，提升高级质感
    ctx.shadowColor = tierColor;
    ctx.shadowBlur = 8;
    ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    ctx.shadowBlur = 0;

    // 外围绘制对应段位颜色的圆环
    ctx.strokeStyle = tierColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.52, 0, Math.PI * 2);
    ctx.stroke();
  } catch (e) {
    ctx.fillStyle = '#c8a96e';
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** 绘制金币图标 */
export function drawCoinIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  try {
    const img = getImage('ui-coin');
    ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
  } catch (e) {
    ctx.fillStyle = '#ffcf32';
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ============================================================
//  UI COMPONENTS
// ============================================================

export function drawMenuButton(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  desc: string,
  primary: boolean,
  hitMap: UiHitMap,
  action: string,
  data?: any,
) {
  hitMap.add({ x, y, w, h, action, data });
  ctx.save();

  if (primary) {
    ctx.fillStyle = DS.TC;
    roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = DS.GD;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.fillStyle = DS.BG_SURFACE;
    roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = DS.GD_DIM;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.fillStyle = primary ? DS.TXT_CREAM : DS.TXT_CREAM;
  ctx.font = FONT.UI_LG;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 24, y + h / 2 - 9);

  ctx.fillStyle = primary ? DS.GD_LIGHT : DS.TXT_DIM;
  ctx.font = FONT.UI_SM;
  ctx.fillText(desc, x + 24, y + h / 2 + 12);

  if (primary) {
    ctx.fillStyle = DS.GD_LIGHT;
    ctx.font = FONT.UI_LG;
    ctx.textAlign = 'right';
    ctx.fillText('>', x + w - 24, y + h / 2);
  }

  ctx.restore();
}

export function drawIconButton(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  primary: boolean,
  hitMap: UiHitMap,
  action: string,
  data?: any,
) {
  hitMap.add({ x, y, w, h, action, data });
  ctx.save();

  if (primary) {
    ctx.fillStyle = DS.TC;
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = DS.GD;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = DS.TXT_CREAM;
  } else {
    ctx.fillStyle = DS.BG_SURFACE;
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = DS.GD_DIM;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = DS.TXT_CREAM;
  }

  ctx.font = FONT.UI_MD;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2);
  ctx.restore();
}

export interface StageCardInfo {
  id: number;
  name: string;
  stars: number;
  unlocked: boolean;
}

// 关卡主题色（按难度等级）
const STAGE_DIFFICULTY_COLORS: Record<string, { a: string; b: string; accent: string; text: string }> = {
  '简单': { a: '#9ce89b', b: '#5dc25f', accent: '#2f8a3a', text: '#1f5a26' },
  '中等': { a: '#9cd2ff', b: '#5da4e8', accent: '#2a6fb0', text: '#1a4a7e' },
  '困难': { a: '#ffc987', b: '#ff9347', accent: '#b85e1a', text: '#7a3a0e' },
  '极难': { a: '#d6a5ff', b: '#a567e8', accent: '#6e2cbf', text: '#4a1a8e' },
  '宗师': { a: '#ffe07a', b: '#ffaf2e', accent: '#b56a08', text: '#7a4500' },
};

// 绘制关卡主题图标（按关卡 id 返回不同的糖果风格图案）
function drawStageThemeIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, stageId: number, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 2; // 半尺寸做归一化

  switch (stageId) {
    case 1: {
      // 绿野初试：草地 + 嫩芽
      ctx.fillStyle = '#7bc95e';
      ctx.beginPath();
      ctx.ellipse(0, s * 0.55, s * 0.7, s * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      // 三片草叶
      ctx.fillStyle = '#4ea73a';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * s * 0.35, s * 0.35);
        ctx.quadraticCurveTo(i * s * 0.45, -s * 0.1, i * s * 0.3, -s * 0.5);
        ctx.quadraticCurveTo(i * s * 0.25, -s * 0.1, i * s * 0.18, s * 0.35);
        ctx.closePath();
        ctx.fill();
      }
      // 顶部小花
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
      // 双倍铁甲：盾
      ctx.fillStyle = '#5a9bd4';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.7);
      ctx.quadraticCurveTo(s * 0.7, -s * 0.5, s * 0.7, s * 0.1);
      ctx.quadraticCurveTo(s * 0.7, s * 0.6, 0, s * 0.75);
      ctx.quadraticCurveTo(-s * 0.7, s * 0.6, -s * 0.7, s * 0.1);
      ctx.quadraticCurveTo(-s * 0.7, -s * 0.5, 0, -s * 0.7);
      ctx.closePath();
      ctx.fill();
      // 盾高光
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.25, -s * 0.2, s * 0.18, s * 0.35, -0.3, 0, Math.PI * 2);
      ctx.fill();
      // 盾中心十字
      ctx.fillStyle = '#fff35f';
      ctx.fillRect(-s * 0.06, -s * 0.25, s * 0.12, s * 0.5);
      ctx.fillRect(-s * 0.25, -s * 0.06, s * 0.5, s * 0.12);
      // 边框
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
      // 致命雷区：炸弹
      // 球体
      const bg = ctx.createRadialGradient(-s * 0.2, -s * 0.2, s * 0.1, 0, 0, s * 0.65);
      bg.addColorStop(0, '#5a5a5a');
      bg.addColorStop(0.6, '#2c2c2c');
      bg.addColorStop(1, '#0a0a0a');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, s * 0.1, s * 0.55, 0, Math.PI * 2);
      ctx.fill();
      // 高光
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.22, -s * 0.1, s * 0.18, s * 0.12, -0.5, 0, Math.PI * 2);
      ctx.fill();
      // 引线
      ctx.strokeStyle = '#8a6a40';
      ctx.lineWidth = s * 0.07;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.4);
      ctx.quadraticCurveTo(s * 0.15, -s * 0.7, s * 0.3, -s * 0.55);
      ctx.stroke();
      // 火花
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
      // 黑石禁地：石头堆
      // 大石头
      ctx.fillStyle = '#4a4a52';
      ctx.beginPath();
      ctx.moveTo(-s * 0.6, s * 0.5);
      ctx.lineTo(-s * 0.5, -s * 0.1);
      ctx.lineTo(-s * 0.15, -s * 0.4);
      ctx.lineTo(s * 0.1, -s * 0.15);
      ctx.lineTo(s * 0.35, s * 0.5);
      ctx.closePath();
      ctx.fill();
      // 高光
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(-s * 0.45, s * 0.3);
      ctx.lineTo(-s * 0.4, -s * 0.05);
      ctx.lineTo(-s * 0.2, -s * 0.2);
      ctx.lineTo(-s * 0.25, s * 0.3);
      ctx.closePath();
      ctx.fill();
      // 边框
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
      // 小石头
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
      // 焦糖高塔：糖块堆叠
      const colors = ['#ffb37a', '#ff9352', '#e8753a'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = colors[i];
        const bx = -s * 0.45 + i * s * 0.05;
        const by = s * 0.45 - i * s * 0.45;
        const bw = s * 0.9;
        const bh = s * 0.35;
        roundRect(ctx, bx, by - bh, bw, bh, s * 0.05);
        ctx.fill();
        // 糖块光泽
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(bx, by - bh + 2, bw, s * 0.08);
        // 描边
        ctx.strokeStyle = '#a0481a';
        ctx.lineWidth = s * 0.04;
        ctx.beginPath();
        roundRect(ctx, bx, by - bh, bw, bh, s * 0.05);
        ctx.stroke();
      }
      // 顶部小尖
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
      // 薄荷风暴：薄荷叶 + 风线
      // 风线
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = s * 0.08;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-s * 0.7, -s * 0.5 + i * s * 0.4);
        ctx.quadraticCurveTo(-s * 0.2, -s * 0.4 + i * s * 0.4, s * 0.7, -s * 0.5 + i * s * 0.4);
        ctx.stroke();
      }
      // 叶子
      ctx.fillStyle = '#5dc28e';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.5);
      ctx.quadraticCurveTo(s * 0.55, -s * 0.1, 0, s * 0.55);
      ctx.quadraticCurveTo(-s * 0.55, -s * 0.1, 0, -s * 0.5);
      ctx.closePath();
      ctx.fill();
      // 叶脉
      ctx.strokeStyle = '#2f8a4a';
      ctx.lineWidth = s * 0.05;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.5);
      ctx.lineTo(0, s * 0.55);
      ctx.stroke();
      // 叶子高光
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.18, -s * 0.05, s * 0.12, s * 0.22, -0.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 7: {
      // 软糖迷宫：软糖方块堆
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
        // 阴影
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath();
        ctx.arc(p.x * s + 2, p.y * s + 2, bs, 0, Math.PI * 2);
        ctx.fill();
        // 主圆
        ctx.fillStyle = candyColors[p.c];
        ctx.beginPath();
        ctx.arc(p.x * s, p.y * s, bs, 0, Math.PI * 2);
        ctx.fill();
        // 高光
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.ellipse(p.x * s - bs * 0.3, p.y * s - bs * 0.3, bs * 0.3, bs * 0.22, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 8: {
      // 星糖夜市：星星 + 月亮
      // 月牙
      ctx.fillStyle = '#ffe07a';
      ctx.beginPath();
      ctx.arc(s * 0.15, -s * 0.05, s * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5e4eb8';
      ctx.beginPath();
      ctx.arc(s * 0.32, -s * 0.1, s * 0.4, 0, Math.PI * 2);
      ctx.fill();
      // 大星星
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
      // 小星星
      ctx.fillStyle = '#ffffff';
      const drawMiniStar = (mx: number, my: number, r: number) => {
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
      // 布丁王座：王冠
      // 王冠主体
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
      // 边框
      ctx.strokeStyle = '#a87408';
      ctx.lineWidth = s * 0.07;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // 高光
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.moveTo(-s * 0.5, s * 0.35);
      ctx.lineTo(-s * 0.5, -s * 0.05);
      ctx.lineTo(-s * 0.3, s * 0.1);
      ctx.lineTo(-s * 0.3, s * 0.35);
      ctx.closePath();
      ctx.fill();
      // 红宝石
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
      // 顶端星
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
      // 彩虹终局：彩虹 + 星星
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
      // 云朵
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-rainbowR - s * 0.05, s * 0.6, s * 0.18, 0, Math.PI * 2);
      ctx.arc(-rainbowR + s * 0.1, s * 0.55, s * 0.16, 0, Math.PI * 2);
      ctx.arc(rainbowR - s * 0.1, s * 0.55, s * 0.16, 0, Math.PI * 2);
      ctx.arc(rainbowR + s * 0.05, s * 0.6, s * 0.18, 0, Math.PI * 2);
      ctx.fill();
      // 星星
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
      // 默认：星星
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

export function drawStageCard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  card: StageCardInfo,
  hitMap: UiHitMap,
  difficulty: string = '简单',
) {
  // 愤怒小鸟风格：圆形关卡按钮 + 下方星星
  const R = 52;          // 圆形半径
  const starR = 8;       // 星星半径
  const starGap = 22;    // 星星间距
  const totalH = R * 2 + 26; // 圆 + 星星行高
  const x = cx - R;
  const y = cy - totalH / 2;
  hitMap.add({ x, y, w: R * 2, h: totalH, action: 'startStage', data: card.id });

  const colors = STAGE_DIFFICULTY_COLORS[difficulty] || STAGE_DIFFICULTY_COLORS['简单'];

  ctx.save();

  // ===== 圆形按钮主体 =====
  // 投影
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;

  const circleCY = y + R;

  if (card.unlocked) {
    // 已解锁：难度色渐变圆
    const grad = ctx.createRadialGradient(
      cx - R * 0.3, circleCY - R * 0.3, R * 0.2,
      cx, circleCY, R,
    );
    grad.addColorStop(0, colors.a);
    grad.addColorStop(1, colors.b);
    ctx.fillStyle = grad;
  } else {
    // 未解锁：灰色圆
    const grad = ctx.createRadialGradient(
      cx - R * 0.3, circleCY - R * 0.3, R * 0.2,
      cx, circleCY, R,
    );
    grad.addColorStop(0, '#b8b0a0');
    grad.addColorStop(1, '#8a8276');
    ctx.fillStyle = grad;
  }

  ctx.beginPath();
  ctx.arc(cx, circleCY, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // 白色粗外环（愤怒小鸟风格）
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, circleCY, R, 0, Math.PI * 2);
  ctx.stroke();

  // 深色内环
  ctx.strokeStyle = card.unlocked ? colors.accent : '#6a6256';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, circleCY, R - 3, 0, Math.PI * 2);
  ctx.stroke();

  // 顶部高光月牙
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, circleCY, R - 4, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.beginPath();
  ctx.ellipse(cx, circleCY - R * 0.45, R * 0.6, R * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ===== 圆内内容 =====
  if (card.unlocked) {
    // 大关卡编号居中
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Chalkboard SE", "Marker Felt", "Comic Sans MS", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // 数字描边增强可读性
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 3;
    ctx.strokeText(String(card.id), cx, circleCY + 2);
    ctx.fillText(String(card.id), cx, circleCY + 2);
  } else {
    // 锁定：锁图标
    drawLockIcon(ctx, cx, circleCY, 38);
  }

  // ===== 下方星星行 =====
  const starY = circleCY + R + 14;
  for (let i = 0; i < 3; i++) {
    const sx = cx - starGap + i * starGap;
    drawStar(ctx, sx, starY, starR, card.unlocked && i < card.stars);
  }

  ctx.restore();
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, active: boolean) {
  ctx.save();
  try {
    const img = getImage(active ? 'fx-star' : 'ui-star-inactive');
    ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
  } catch (e) {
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

export function drawColorDot(ctx: CanvasRenderingContext2D, x: number, y: number, color: BlockColor, r = 10) {
  ctx.save();
  ctx.fillStyle = COLOR_CSS[color];
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

export function drawStarBig(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, active: boolean) {
  drawStar(ctx, cx, cy, r, active);
}

export function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const chars = text.split('');
  let line = '';
  let curY = y;
  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      ctx.fillText(line, x, curY);
      line = ch;
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, curY);
  return curY;
}
