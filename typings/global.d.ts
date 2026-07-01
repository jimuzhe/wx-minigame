// 微信小游戏运行时全局类型补充
// 将 WechatMinigame 命名空间内的画布/音频/图片类型暴露为全局，
// 并补充 wx 类型未直接声明的 Canvas2D 上下文与图片源类型。

/// <reference path="./wx-types/index.d.ts" />

declare const wx: WechatMinigame.Wx;

// GameGlobal 是微信小游戏的真正全局对象
declare const GameGlobal: any;
declare const __wxConfig: any;
declare const canvas: WechatMinigame.Canvas;

// 全局画布上下文 —— 微信 Canvas.getContext('2d') 返回的对象
// 与 W3C Canvas 2D Context 规范基本一致，这里直接声明为接口
interface CanvasRenderingContext2D {
  canvas: WechatMinigame.Canvas;
  width: number;
  height: number;
  fillStyle: string | CanvasGradient | CanvasPattern;
  strokeStyle: string | CanvasGradient | CanvasPattern;
  lineWidth: number;
  lineCap: CanvasLineCap;
  lineJoin: CanvasLineJoin;
  miterLimit: number;
  lineDashOffset: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  shadowBlur: number;
  shadowColor: string;
  globalAlpha: number;
  globalCompositeOperation: string;
  font: string;
  textAlign: CanvasTextAlign;
  textBaseline: CanvasTextBaseline;
  direction: 'ltr' | 'rtl' | 'inherit';
  imageSmoothingEnabled: boolean;
  imageSmoothingQuality: 'low' | 'medium' | 'high';

  save(): void;
  restore(): void;
  scale(x: number, y: number): void;
  rotate(angle: number): void;
  translate(x: number, y: number): void;
  transform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  resetTransform(): void;

  createLinearGradient(x0: number, y0: number, x1: number, y1: number): CanvasGradient;
  createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number): CanvasGradient;
  createPattern(image: CanvasImageSource, repetition: string | null): CanvasPattern | null;

  clearRect(x: number, y: number, w: number, h: number): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  strokeRect(x: number, y: number, w: number, h: number): void;

  beginPath(): void;
  closePath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  bezierCurveTo(c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number): void;
  quadraticCurveTo(cx: number, cy: number, x: number, y: number): void;
  arc(x: number, y: number, radius: number, startAngle: number, endAngle: number, anticlockwise?: boolean): void;
  arcTo(x1: number, y1: number, x2: number, y2: number, radius: number): void;
  rect(x: number, y: number, w: number, h: number): void;
  ellipse(x: number, y: number, rx: number, ry: number, rotation: number, startAngle: number, endAngle: number, anticlockwise?: boolean): void;

  fill(): void;
  stroke(): void;
  drawFocusIfNeeded(element?: any): void;
  scrollPathIntoView(): void;
  clip(fillRule?: 'nonzero' | 'evenodd'): void;
  isPointInPath(x: number, y: number, fillRule?: 'nonzero' | 'evenodd'): boolean;
  isPointInStroke(x: number, y: number): boolean;

  fillText(text: string, x: number, y: number, maxWidth?: number): void;
  strokeText(text: string, x: number, y: number, maxWidth?: number): void;
  measureText(text: string): { width: number };

  drawImage(image: CanvasImageSource, dx: number, dy: number): void;
  drawImage(image: CanvasImageSource, dx: number, dy: number, dw: number, dh: number): void;
  drawImage(image: CanvasImageSource, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number): void;

  createImageData(sw: number, sh: number): ImageData;
  createImageData(imagedata: ImageData): ImageData;
  getImageData(sx: number, sy: number, sw: number, sh: number): ImageData;
  putImageData(imagedata: ImageData, dx: number, dy: number): void;
  putImageData(imagedata: ImageData, dx: number, dy: number, dirtyX: number, dirtyY: number, dirtyWidth: number, dirtyHeight: number): void;

  setLineDash(segments: number[]): void;
  getLineDash(): number[];
}

interface CanvasGradient {
  addColorStop(offset: number, color: string): void;
}

interface CanvasPattern {}

interface CanvasImageSource {}

interface ImageData {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

interface CanvasLineCap { }
interface CanvasLineJoin { }
type CanvasTextAlign = 'start' | 'end' | 'left' | 'right' | 'center';
type CanvasTextBaseline = 'top' | 'hanging' | 'middle' | 'alphabetic' | 'ideographic' | 'bottom';

// 微信 Image 对象 —— 与全局 Image 同名
interface Image extends WechatMinigame.Image {}

// 内部音频上下文
interface InnerAudioContext extends WechatMinigame.InnerAudioContext {}

// Canvas 全局构造（GameGlobal 上的 canvas 实例类型）
interface Canvas extends WechatMinigame.Canvas {}

// 让 createCanvas / createImage 等可作为全局使用
declare function createCanvas(): WechatMinigame.Canvas;
declare function createImage(): WechatMinigame.Image;

// requestAnimationFrame / cancelAnimationFrame 在微信小游戏运行时是全局
declare function requestAnimationFrame(callback: (timestamp: number) => void): number;
declare function cancelAnimationFrame(handle: number): void;

// 性能计时
declare const performance: {
  now(): number;
};
