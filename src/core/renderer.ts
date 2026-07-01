import { BlockColor, COLOR_HEX, PlayerSide, SmokeCell, WallCell } from '../systems/types';
import { WALL_COLS, WALL_ROWS } from '../systems/wall';
import { BLOCK_SIZE, GAME_HEIGHT, GAME_WIDTH, GROUND_Y, WALL_X, WALL_Y, viewport } from './constants';
import { getImage, blockTextureKeys, EXPLOSION_FRAME_COUNT } from './assets';
import { CharacterId, getCharacter } from '../systems/progression';

export type CharacterAnim = 'idle' | 'walk' | 'throw' | 'hurt' | 'duck';

export interface CharacterVisual {
  side: PlayerSide;
  characterId?: CharacterId;
  x: number;
  y: number;
  baseY: number;
  baseScaleX: number;
  currentAnim: CharacterAnim;
  walkUntil: number;
  hurtUntil: number;
  bobY: number;
  squishX: number;
  squishY: number;
  shakeY: number;
  recoilX: number;
  alpha: number;
  walkPhase: number;
}

export interface ProjectileVisual {
  x: number;
  y: number;
  age: number;
  color: BlockColor;
}

export interface PuffVisual {
  x: number;
  y: number;
  color: string;
  bornAt: number;
  duration: number;
  type: 'circle' | 'star' | 'explosion';
  startScale: number;
  endScale: number;
}

export interface TrajectoryPoint {
  x: number;
  y: number;
  radius: number;
}

export interface FallenBlockVisual {
  x: number;
  y: number;
  angle: number;
  color: BlockColor;
}

function hexColor(hex: number): string {
  return '#' + hex.toString(16).padStart(6, '0');
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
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

export function drawBackground(ctx: CanvasRenderingContext2D) {
  const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  sky.addColorStop(0, '#bdefff');
  const vLeft = viewport.visibleLeft;
  const vRight = viewport.visibleRight;
  const vTop = viewport.visibleTop;
  const vBottom = viewport.visibleBottom;

  sky.addColorStop(0.52, '#ffe6f4');
  sky.addColorStop(1, '#fff6c7');
  ctx.fillStyle = sky;
  ctx.fillRect(vLeft, vTop, vRight - vLeft, vBottom - vTop);

  ctx.save();
  ctx.globalAlpha = 0.45;
  const bg = getImage('bg-grasslands');
  ctx.drawImage(bg as unknown as CanvasImageSource, vLeft, vTop, vRight - vLeft, vBottom - vTop);
  ctx.restore();

  ctx.save();
  for (let x = 60; x < GAME_WIDTH; x += 175) {
    const top = 92 + (x % 3) * 18;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x, top + 42);
    ctx.lineTo(x, GROUND_Y + 18);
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

  const vLeft2 = viewport.visibleLeft;
  const vRight2 = viewport.visibleRight;

  ctx.fillStyle = '#9ee68a';
  ctx.fillRect(vLeft2, GROUND_Y, vRight2 - vLeft2, GAME_HEIGHT - GROUND_Y);
  ctx.fillStyle = '#78d36f';
  const startX = Math.floor(vLeft2 / 78) * 78 - 40;
  for (let x = startX; x < vRight2 + 80; x += 78) {
    ctx.beginPath();
    ctx.arc(x, GROUND_Y + 28, 48, Math.PI, 0);
    ctx.fill();
  }
  ctx.strokeStyle = '#fff4a7';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(vLeft2, GROUND_Y + 2);
  ctx.lineTo(vRight2, GROUND_Y + 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(118,88,170,0.10)';
  ctx.fillRect(WALL_X - 8, 0, WALL_COLS * BLOCK_SIZE + 16, WALL_Y);
  ctx.fillRect(
    WALL_X - 8,
    WALL_Y + WALL_ROWS * BLOCK_SIZE,
    WALL_COLS * BLOCK_SIZE + 16,
    GROUND_Y - (WALL_Y + WALL_ROWS * BLOCK_SIZE),
  );
}

const SPECIAL_ICONS: Record<string, string> = {
  bomb: '[爆]',
  rainbow: '*',
  fortified: '[甲]',
  heal: '[愈]',
  stone: '[岩]',
};

function specialTextureKey(cell: WallCell): string | null {
  if (cell.special === 'bomb') return 'block-bomb';
  if (cell.special === 'rainbow') return 'block-rainbow';
  if (cell.special === 'fortified') return 'block-fortified';
  if (cell.special === 'heal') return 'block-heal';
  if (cell.special === 'stone') return 'block-fortified';
  return null;
}

export function drawWall(ctx: CanvasRenderingContext2D, wall: WallCell[][]) {
  for (const row of wall) {
    for (const cell of row) {
      if (!cell) continue;
      const x = WALL_X + cell.col * BLOCK_SIZE;
      const y = WALL_Y + cell.row * BLOCK_SIZE;
      drawBlock(ctx, cell, x, y);
    }
  }
}

function drawBlock(ctx: CanvasRenderingContext2D, cell: WallCell, x: number, y: number) {
  const texture = specialTextureKey(cell) ?? blockTextureKeys[cell.color];
  const img = getImage(texture);
  ctx.drawImage(img as unknown as CanvasImageSource, x, y, BLOCK_SIZE, BLOCK_SIZE);

  if (cell.special === 'stone') {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = hexColor(0x828a9a);
    ctx.fillRect(x, y, BLOCK_SIZE, BLOCK_SIZE);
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
      ctx.fillText(label, x + BLOCK_SIZE / 2, y + BLOCK_SIZE / 2);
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

export function drawSmoke(ctx: CanvasRenderingContext2D, smokeCells: SmokeCell[]) {
  for (const smoke of smokeCells) {
    const x = WALL_X + smoke.col * BLOCK_SIZE;
    const y = WALL_Y + smoke.row * BLOCK_SIZE;
    const isLeft = smoke.owner === 'left';
    ctx.fillStyle = isLeft ? 'rgba(136,217,255,0.28)' : 'rgba(255,179,200,0.28)';
    roundRect(ctx, x + 2, y + 2, BLOCK_SIZE - 4, BLOCK_SIZE - 4, 9);
    ctx.fill();
    ctx.strokeStyle = isLeft ? 'rgba(136,217,255,0.7)' : 'rgba(255,179,200,0.7)';
    ctx.lineWidth = 2;
    roundRect(ctx, x + 3, y + 3, BLOCK_SIZE - 6, BLOCK_SIZE - 6, 9);
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha = 0.62;
    const puff = getImage('fx-smoke');
    const size = BLOCK_SIZE * 0.9;
    ctx.drawImage(
      puff as unknown as CanvasImageSource,
      x + BLOCK_SIZE / 2 - size / 2,
      y + BLOCK_SIZE / 2 - size / 2,
      size,
      size,
    );
    ctx.restore();
  }
}

export function createCharacterVisual(side: PlayerSide, characterId?: CharacterId): CharacterVisual {
  const scale = side === 'right' ? -1.3 : 1.3;
  return {
    side,
    characterId,
    x: 0,
    y: GROUND_Y,
    baseY: GROUND_Y,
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

function frameKeyForAnim(side: PlayerSide, anim: CharacterAnim, walkFrame: number): string {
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

export function updateCharacterVisual(v: CharacterVisual, now: number, dtMs: number) {
  if (v.currentAnim === 'walk') {
    v.walkPhase += dtMs / 110;
    const phase = v.walkPhase % 2;
    v.bobY = -Math.sin((phase / 2) * Math.PI) * 4;
    v.squishY = 1 + 0.06 * Math.sin((phase / 2) * Math.PI);
    v.squishX = 0.96;
  } else {
    v.bobY *= 0.8;
    v.squishY += (1 - v.squishY) * 0.2;
    v.squishX += (1 - v.squishX) * 0.2;
  }

  if (v.currentAnim === 'hurt') {
    v.alpha = 0.4 + 0.6 * Math.abs(Math.sin(now / 80));
  } else {
    v.alpha += (1 - v.alpha) * 0.3;
  }
}

export function drawCharacter(ctx: CanvasRenderingContext2D, v: CharacterVisual) {
  const flipX = v.baseScaleX < 0 ? -1 : 1;
  const scaleX = Math.abs(v.baseScaleX) * v.squishX;
  const scaleY = Math.abs(v.baseScaleX) * v.squishY;
  ctx.save();
  ctx.globalAlpha = clamp(v.alpha, 0, 1);
  ctx.translate(v.x + v.recoilX, v.y + v.bobY + v.shakeY);
  ctx.scale(flipX, 1);

  // 外星人角色使用单独的图片
  const alienMap: Record<string, string> = {
    pinkStar: 'alien-pink',
    blueBerry: 'alien-blue',
    matchaSauce: 'alien-green',
    eggYolk: 'alien-yellow',
  };

  if (v.characterId && alienMap[v.characterId]) {
    const img = getImage(alienMap[v.characterId]);
    const w = img.width * scaleX;
    const h = img.height * scaleY;
    ctx.drawImage(img as unknown as CanvasImageSource, -w / 2, -h, w, h);
  } else {
    // 原有角色使用动画帧
    const walkFrame = Math.floor(v.walkPhase % 2) === 0 ? 0 : 1;
    const key = frameKeyForAnim(v.side, v.currentAnim, walkFrame);
    const img = getImage(key);
    const w = img.width * scaleX;
    const h = img.height * scaleY;
    ctx.drawImage(img as unknown as CanvasImageSource, -w / 2, -h, w, h);
  }

  ctx.restore();
}

function drawTinyStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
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

export function drawProjectile(ctx: CanvasRenderingContext2D, p: ProjectileVisual) {
  const texture = blockTextureKeys[p.color];
  const img = getImage(texture);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.age * Math.PI * 2);
  ctx.drawImage(img as unknown as CanvasImageSource, -12, -12, 24, 24);
  ctx.restore();
}

export function computeTrajectory(
  originX: number,
  originY: number,
  angleDeg: number,
  power: number,
  direction: 1 | -1,
  gravity: number,
  maxSteps = 26,
): TrajectoryPoint[] {
  const points: TrajectoryPoint[] = [];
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
    if (y > GROUND_Y || x < 0 || x > GAME_WIDTH) break;
  }
  return points;
}

export function drawTrajectory(ctx: CanvasRenderingContext2D, points: TrajectoryPoint[], color: BlockColor) {
  ctx.save();
  ctx.fillStyle = hexColor(COLOR_HEX[color]);
  ctx.globalAlpha = 0.72;
  for (const p of points) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPuffs(ctx: CanvasRenderingContext2D, puffs: PuffVisual[], now: number) {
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
    } else if (p.type === 'star') {
      ctx.globalAlpha = alpha * 0.85;
      const img = getImage('fx-star');
      ctx.translate(p.x, p.y);
      ctx.rotate((t * 100 * Math.PI) / 180);
      const s = 0.35 * scale;
      ctx.drawImage(
        img as unknown as CanvasImageSource,
        (-img.width * s) / 2,
        (-img.height * s) / 2,
        img.width * s,
        img.height * s,
      );
    } else {
      const frameIdx = Math.min(EXPLOSION_FRAME_COUNT - 1, Math.floor(t * EXPLOSION_FRAME_COUNT));
      const key = `fx-explosion-${frameIdx.toString().padStart(2, '0')}`;
      const img = getImage(key);
      const size = (BLOCK_SIZE * 2.2) * scale;
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(
        img as unknown as CanvasImageSource,
        p.x - size / 2,
        p.y - size / 2,
        size,
        size,
      );
    }
    ctx.restore();
  }
}

export function drawFallenBlocks(ctx: CanvasRenderingContext2D, blocks: FallenBlockVisual[]) {
  for (const b of blocks) {
    const img = getImage(blockTextureKeys[b.color]);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.drawImage(img as unknown as CanvasImageSource, -BLOCK_SIZE / 2, -BLOCK_SIZE / 2, BLOCK_SIZE, BLOCK_SIZE);
    ctx.restore();
  }
}
