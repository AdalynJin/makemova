import { useEffect, type RefObject } from 'react';
import { Platform } from 'react-native';

import { techText as t } from '@/tokens';

/**
 * TechText (React Bits, JavaScript + CSS variant), hover and drag only, for text that is already laid out in the DOM.
 * The real text stays as it is: each letter is a <span data-glyph>. While a letter is active the canvas over the
 * title draws its dashed outline, selection frame, specks and label, and the span fades out under it. A dragged
 * letter is drawn on the canvas and springs home on release. No intro, no idle sweep, no click kick.
 * With reduced motion the frame does not glide, specks stay off and a released letter is home at once.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, Number(v) || 0));
const approach = (current: number, target: number, dt: number, seconds: number) =>
  seconds <= 0 ? target : current + (target - current) * (1 - Math.exp(-dt / seconds));

const noise = (...values: number[]) => {
  let h = 2166136261;
  for (const value of values) {
    h = Math.imul(h ^ (value | 0), 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
  }
  return (h >>> 0) / 4294967296;
};

const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0');

/**
 * The canvas draws the letters with its own copy of the page's web font. Chrome can keep resolving a canvas font
 * to its fallback (a serif, with a two-storey "g") for the whole visit, even after the page shows the web font,
 * so the dashed outline and frame came out in another font, size and place than the real letter. Loading the
 * same @font-face files again under a private family name with the FontFace API, and waiting for them, gives the
 * canvas a font that is certainly there and certainly the same one the page uses.
 */
const canvasFamilies = new Map<string, Promise<string | null>>();
const faceReady = new Map<string, string | null>();
const unquote = (f: string) => f.trim().replace(/^["']|["']$/g, '');

function canvasFamily(family: string): Promise<string | null> {
  const name = unquote(family.split(',')[0] ?? '');
  const known = canvasFamilies.get(name);
  if (known) return known;
  const rules: CSSFontFaceRule[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let list: CSSRuleList | null = null;
    try {
      list = sheet.cssRules;
    } catch {
      continue; // another origin's sheet
    }
    for (const rule of Array.from(list ?? [])) {
      if (rule instanceof CSSFontFaceRule && unquote(rule.style.getPropertyValue('font-family')) === name) rules.push(rule);
    }
  }
  const alias = `${t.canvasFontPrefix}${name}`;
  const loading = rules.length
    ? Promise.all(
        rules.map((rule) => {
          const face = new FontFace(alias, rule.style.getPropertyValue('src'), {
            weight: rule.style.getPropertyValue('font-weight') || 'normal',
            style: rule.style.getPropertyValue('font-style') || 'normal',
            stretch: rule.style.getPropertyValue('font-stretch') || 'normal',
            unicodeRange: rule.style.getPropertyValue('unicode-range') || 'U+0-10FFFF',
          });
          return face.load().then((loaded) => document.fonts.add(loaded));
        }),
      ).then(
        () => alias,
        () => null,
      )
    : Promise.resolve(null);
  const settled = loading.then((value) => {
    faceReady.set(name, value);
    return value;
  });
  canvasFamilies.set(name, settled);
  return settled;
}

type Art = { image: HTMLCanvasElement; left: number; top: number };
type Box = { x1: number; y1: number; x2: number; y2: number };
type Glyph = {
  span: HTMLElement;
  char: string;
  x: number;
  baseline: number;
  font: string;
  advance: number; // the letter's width on the canvas, to check each sprite canvas against
  box: Box;
  offset: { x: number; y: number };
  velocity: { x: number; y: number };
  outline: number;
  fill: Art | null;
  dashes: Art | null;
  hidden: number;
};

export function useTechText(
  containerRef: RefObject<unknown>,
  canvasRef: RefObject<unknown>,
  ready: boolean,
  reducedMotion: boolean,
) {
  useEffect(() => {
    if (Platform.OS !== 'web' || !ready) return undefined;
    const container = containerRef.current as HTMLElement | null;
    const canvas = canvasRef.current as HTMLCanvasElement | null;
    const ctx = canvas?.getContext('2d');
    if (!container || !canvas || !ctx) return undefined;

    let dpr = 1;
    // A title inside a CSS-scaled stage (the homepage story) reads smaller on screen than its layout size.
    // Everything is measured in layout pixels (screen ÷ zoom) and drawn at dpr × zoom, so the canvas and the
    // page still agree letter for letter.
    let zoom = 1;
    let raf = 0;
    let last = performance.now();
    let alive = true;
    let dirty = true;
    let glyphs: Glyph[] = [];
    let pulse = 0;
    let dragging = -1;
    let cursor = '';
    let ink = '';
    // Off until the canvas has its own copy of the font and every letter it measures matches the page
    let usable = false;
    let spriteOff = 0;
    const pointer = { x: 0, y: 0, inside: false };
    const grab = { x: 0, y: 0 };
    const frame = { x1: 0, y1: 0, x2: 0, y2: 0, alpha: 0, index: -1 };
    const damping = 2 * Math.sqrt(t.spring) * (1 - clamp01(t.bounce) * 0.96);

    const sprite = (g: Glyph, stroke: boolean, room = 0): Art => {
      const pad = Math.ceil(t.strokeWidth * 2 + 4 + room);
      const left = g.box.x1 - pad;
      const top = g.box.y1 - pad;
      const image = document.createElement('canvas');
      image.width = Math.max(1, Math.ceil((g.box.x2 - g.box.x1 + pad * 2) * dpr));
      image.height = Math.max(1, Math.ceil((g.box.y2 - g.box.y1 + pad * 2) * dpr));
      const c = image.getContext('2d');
      if (!c) return { image, left, top };
      c.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
      c.font = g.font;
      // Each sprite canvas must draw the same font the page shows, or the effect stays off
      if (Math.abs(c.measureText(g.char).width - g.advance) > t.fontCheckSlack) spriteOff += 1;
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      if (stroke) {
        c.lineJoin = 'round';
        c.lineWidth = t.strokeWidth * 2;
        c.strokeStyle = ink;
        c.setLineDash([t.dashLength, t.dashGap]);
        c.strokeText(g.char, g.x, g.baseline);
        c.setLineDash([]);
        // Keep only the outer half of the stroke, so the outline sits on the letter's edge
        c.globalCompositeOperation = 'destination-out';
        c.fillText(g.char, g.x, g.baseline);
      } else {
        c.fillStyle = ink;
        c.fillText(g.char, g.x, g.baseline);
      }
      return { image, left, top };
    };

    /**
     * The letter's ink box, read from the pixels the canvas actually drew. Some browsers (Chrome on Windows) report
     * a measureText ascent and descent that do not match where fillText puts the letter, so a box built from those
     * numbers sat above the letter and cut its outline off. The frame now hugs what is drawn.
     */
    const inkBox = (art: Art): Box | null => {
      const c = art.image.getContext('2d');
      const w = art.image.width;
      const h = art.image.height;
      if (!c || w < 1 || h < 1) return null;
      let data: Uint8ClampedArray;
      try {
        data = c.getImageData(0, 0, w, h).data;
      } catch {
        return null;
      }
      let x1 = w;
      let y1 = h;
      let x2 = -1;
      let y2 = -1;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] < t.inkAlpha) continue;
          if (x < x1) x1 = x;
          if (x > x2) x2 = x;
          if (y < y1) y1 = y;
          if (y > y2) y2 = y;
        }
      }
      if (x2 < 0) return null;
      return { x1: art.left + x1 / dpr, y1: art.top + y1 / dpr, x2: art.left + (x2 + 1) / dpr, y2: art.top + (y2 + 1) / dpr };
    };

    /** Reads every letter's place from the DOM, so the canvas lines up with the real text at any size. */
    const measure = () => {
      dirty = false;
      const rect = canvas.getBoundingClientRect();
      zoom = canvas.offsetWidth > 0 && rect.width > 0 ? rect.width / canvas.offsetWidth : 1;
      dpr = Math.min(window.devicePixelRatio || 1, 2) * zoom;
      const w = Math.round((rect.width / zoom) * dpr);
      const h = Math.round((rect.height / zoom) * dpr);
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      const spans = Array.from(container.querySelectorAll<HTMLElement>('[data-glyph]'));
      const previous = glyphs;
      spriteOff = 0;
      // The baseline is read from the page itself: an empty inline-block sits on its line's baseline. This does not
      // depend on the canvas and the page agreeing on the font's ascent and descent, which they need not do.
      const baselines = new Map<Element, number>();
      for (const span of spans) {
        const line = span.parentElement;
        if (!line || baselines.has(line)) continue;
        const mark = document.createElement('span');
        mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
        line.appendChild(mark);
        baselines.set(line, (mark.getBoundingClientRect().top - rect.top) / zoom);
        line.removeChild(mark);
      }
      let off = 0;
      let missing = false;
      glyphs = spans.map((span, i) => {
        const style = getComputedStyle(span);
        ink = style.color;
        const name = unquote(style.fontFamily.split(',')[0] ?? '');
        const alias = faceReady.get(name);
        if (alias === undefined) {
          missing = true;
          canvasFamily(style.fontFamily).then(invalidate, invalidate);
        }
        const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${alias ? `"${alias}"` : style.fontFamily}`;
        ctx.font = font;
        const char = span.textContent ?? '';
        const m = ctx.measureText(char);
        const r = span.getBoundingClientRect();
        // The page kerns a letter against the next one in its word, so compare the pair, not the letter alone
        const next = span.nextElementSibling?.matches('[data-glyph]') ? (span.nextElementSibling.textContent ?? '') : '';
        const advance = next ? ctx.measureText(char + next).width - ctx.measureText(next).width : m.width;
        if (Math.abs(r.width / zoom - advance - (parseFloat(style.letterSpacing) || 0)) > t.fontCheckSlack) off += 1;
        const x = (r.left - rect.left) / zoom;
        // Fallback only: the span's box is the font's content area, the descent above its bottom
        const baseline = baselines.get(span.parentElement as Element) ?? (r.bottom - rect.top) / zoom - m.fontBoundingBoxDescent;
        const kept = previous[i];
        const g: Glyph = {
          span,
          char,
          x,
          baseline,
          font,
          advance: m.width,
          box: {
            x1: x - m.actualBoundingBoxLeft,
            y1: baseline - m.actualBoundingBoxAscent,
            x2: x + m.actualBoundingBoxRight,
            y2: baseline + m.actualBoundingBoxDescent,
          },
          offset: kept?.span === span ? kept.offset : { x: 0, y: 0 },
          velocity: kept?.span === span ? kept.velocity : { x: 0, y: 0 },
          outline: kept?.span === span ? kept.outline : 0,
          hidden: kept?.span === span ? kept.hidden : 0,
          fill: null,
          dashes: null,
        };
        // Draw with room to spare, take the box from the ink, then cut both sprites to that box
        const drawn = inkBox(sprite(g, false, parseFloat(style.fontSize) || 0));
        if (drawn) g.box = drawn;
        g.fill = sprite(g, false);
        g.dashes = sprite(g, true);
        return g;
      });
      if (dragging >= glyphs.length) dragging = -1;
      if (frame.index >= glyphs.length) frame.index = -1;
      // Every letter must be as wide on the canvas as on the page, or the effect stays off rather than misplace it
      usable = !missing && glyphs.length > 0 && off === 0 && spriteOff === 0;
    };

    const glyphAt = (x: number, y: number) => {
      if (!usable) return -1;
      let best = -1;
      let bestDistance = Infinity;
      glyphs.forEach((g, i) => {
        const x1 = g.box.x1 + g.offset.x;
        const x2 = g.box.x2 + g.offset.x;
        const y1 = g.box.y1 + g.offset.y;
        const y2 = g.box.y2 + g.offset.y;
        const dx = x < x1 ? x1 - x : x > x2 ? x - x2 : 0;
        const dy = y < y1 ? y1 - y : y > y2 ? y - y2 : 0;
        const d = Math.hypot(dx, dy);
        if (d < bestDistance) {
          bestDistance = d;
          best = i;
        }
      });
      return bestDistance < t.hitSlop ? best : -1;
    };

    const blit = (art: Art | null, dx: number, dy: number) => {
      if (!art) return;
      ctx.drawImage(art.image, Math.round((art.left + dx) * dpr), Math.round((art.top + dy) * dpr));
    };

    const crisp = (v: number) => (Math.round(v * dpr) + 0.5) / dpr;

    const perimeterPoint = (distance: number, w: number, h: number): [number, number, number, number] => {
      const p = 2 * (w + h);
      let d = ((distance % p) + p) % p;
      if (d < w) return [frame.x1 + d, frame.y1, 0, -1];
      d -= w;
      if (d < h) return [frame.x2, frame.y1 + d, 1, 0];
      d -= h;
      if (d < w) return [frame.x2 - d, frame.y2, 0, 1];
      d -= w;
      return [frame.x1, frame.y2 - d, -1, 0];
    };

    const drawSpecks = (a: number) => {
      const w = frame.x2 - frame.x1;
      const h = frame.y2 - frame.y1;
      if (w < 2 || h < 2) return;
      const perimeter = 2 * (w + h);
      const seed = frame.index + 1;
      const grid = 3;
      ctx.fillStyle = t.accent;
      ctx.strokeStyle = t.accent;
      for (let k = 0; k < t.specks; k++) {
        const period = 0.5 + noise(seed, k, 11) * 1.2;
        const time = pulse / period + noise(seed, k, 17);
        const cycle = Math.floor(time);
        const life = time - cycle;
        if (life > 0.7) continue;
        const [px, py, nx, ny] = perimeterPoint(noise(seed, k, cycle) * perimeter, w, h);
        const pick = noise(seed, k, cycle, 2);
        const size = pick < 0.46 ? 2 : pick < 0.7 ? 3 : pick < 0.84 ? 5 : pick < 0.94 ? 8 : 11;
        const large = size >= 8;
        const out = (large ? 9 : 4) + Math.floor(noise(seed, k, cycle, 1) * 5) * grid;
        const x = frame.x1 + Math.round((px + nx * out - frame.x1) / grid) * grid;
        const y = frame.y1 + Math.round((py + ny * out - frame.y1) / grid) * grid;
        const tone = noise(seed, k, cycle, 3);
        const blink = life < 0.06 || (life > 0.32 && life < 0.36) ? 0.35 : 1;
        ctx.globalAlpha = a * (large ? 0.3 + 0.4 * tone : 0.3 + 0.6 * tone) * blink;
        const left = Math.round(x - size / 2);
        const top = Math.round(y - size / 2);
        if (tone < 0.26 || (large && tone < 0.78)) {
          ctx.strokeRect(left + 0.5, top + 0.5, size, size);
          if (large && tone > 0.5) ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
        } else {
          ctx.fillRect(left, top, size, size);
        }
      }
      for (let j = 0; j < 2; j++) {
        const head = (pulse * 0.42 + j * 0.5) * perimeter;
        for (let i = 0; i < 4; i++) {
          const [x, y] = perimeterPoint(head - i * 6, w, h);
          const size = i === 0 ? 3 : 2;
          ctx.globalAlpha = a * [0.95, 0.55, 0.32, 0.16][i];
          ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
        }
      }
      ctx.globalAlpha = 1;
    };

    const drawFrame = () => {
      const g = glyphs[frame.index];
      if (!g || frame.alpha < 0.01) return;
      const a = frame.alpha;
      const x1 = crisp(frame.x1);
      const y1 = crisp(frame.y1);
      const x2 = crisp(frame.x2);
      const y2 = crisp(frame.y2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = t.accent;
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 1;

      const moved = Math.hypot(g.offset.x, g.offset.y);
      if (moved > 1) {
        const hx = (g.box.x1 + g.box.x2) / 2;
        const hy = (g.box.y1 + g.box.y2) / 2;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + g.offset.x, hy + g.offset.y);
        ctx.setLineDash([3, 4]);
        ctx.globalAlpha = 0.45 * a;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.rect(Math.round(hx) - 2, Math.round(hy) - 2, 4, 4);
        ctx.globalAlpha = 0.7 * a;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.rect(x1, y1, x2 - x1, y2 - y1);
      ctx.globalAlpha = 0.5 * a;
      ctx.stroke();

      ctx.beginPath();
      for (const [cx, cy] of [
        [x1, y1],
        [x2, y1],
        [x2, y2],
        [x1, y2],
      ]) {
        ctx.rect(Math.round(cx) - 2, Math.round(cy) - 2, 5, 5);
      }
      ctx.globalAlpha = 0.95 * a;
      ctx.fill();
      ctx.globalAlpha = 1;

      if (!reducedMotion && t.specks > 0) drawSpecks(a);

      ctx.font = t.labelFont;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = t.accent;
      ctx.globalAlpha = 0.62 * a;
      const label =
        moved > 1
          ? `${signed(Math.round(g.offset.x))}, ${signed(Math.round(-g.offset.y))}`
          : `${g.char}  ${Math.round(g.box.x2 - g.box.x1)} × ${Math.round(g.box.y2 - g.box.y1)}`;
      ctx.fillText(label, Math.round(frame.x1), Math.round(frame.y1) - t.labelGap);
      ctx.globalAlpha = 1;
    };

    const setHidden = (g: Glyph, hidden: number) => {
      const v = Math.round(hidden * 100) / 100;
      if (v === g.hidden) return;
      g.hidden = v;
      g.span.style.opacity = v === 0 ? '' : String(1 - v);
    };

    const tick = (now: number) => {
      raf = 0;
      if (dirty) measure();
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      pulse += dt;
      const active = pointer.inside || dragging >= 0;

      let moving = false;
      glyphs.forEach((g, i) => {
        if (i === dragging) {
          g.offset.x = approach(g.offset.x, pointer.x - grab.x, dt, reducedMotion ? 0 : t.dragGlide);
          g.offset.y = approach(g.offset.y, pointer.y - grab.y, dt, reducedMotion ? 0 : t.dragGlide);
          g.velocity.x = 0;
          g.velocity.y = 0;
          moving = true;
          return;
        }
        const { offset, velocity } = g;
        if (
          reducedMotion ||
          (Math.abs(offset.x) < 0.05 && Math.abs(offset.y) < 0.05 && Math.hypot(velocity.x, velocity.y) < 0.5)
        ) {
          offset.x = 0;
          offset.y = 0;
          velocity.x = 0;
          velocity.y = 0;
          return;
        }
        velocity.x += (-t.spring * offset.x - damping * velocity.x) * dt;
        velocity.y += (-t.spring * offset.y - damping * velocity.y) * dt;
        offset.x += velocity.x * dt;
        offset.y += velocity.y * dt;
        moving = true;
      });

      const focus = dragging >= 0 ? dragging : active ? glyphAt(pointer.x, pointer.y) : -1;
      if (focus >= 0) {
        const g = glyphs[focus];
        const bx1 = g.box.x1 + g.offset.x - t.framePad;
        const by1 = g.box.y1 + g.offset.y - t.framePad;
        const bx2 = g.box.x2 + g.offset.x + t.framePad;
        const by2 = g.box.y2 + g.offset.y + t.framePad;
        if (frame.index < 0 || frame.alpha < 0.02) {
          frame.x1 = bx1;
          frame.y1 = by1;
          frame.x2 = bx2;
          frame.y2 = by2;
        }
        const glide = reducedMotion ? 0 : focus === dragging ? 0.02 : t.frameGlide;
        frame.x1 = approach(frame.x1, bx1, dt, glide);
        frame.y1 = approach(frame.y1, by1, dt, glide);
        frame.x2 = approach(frame.x2, bx2, dt, glide);
        frame.y2 = approach(frame.y2, by2, dt, glide);
        frame.index = focus;
      }
      frame.alpha = approach(frame.alpha, focus >= 0 ? 1 : 0, dt, reducedMotion ? 0 : 0.1);

      glyphs.forEach((g, i) => {
        const target = i === focus && i !== dragging ? 1 : 0;
        g.outline = approach(g.outline, target, dt, reducedMotion ? 0 : t.outlineFade);
        if (Math.abs(g.outline - target) > 0.002) moving = true;
        else g.outline = target;
      });

      const hovering = focus >= 0 && pointer.inside;
      const nextCursor = dragging >= 0 ? 'grabbing' : hovering ? 'grab' : '';
      if (nextCursor !== cursor) {
        cursor = nextCursor;
        container.style.cursor = nextCursor;
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // A moved letter leaves its outline at home
      for (const g of glyphs) {
        const moved = Math.hypot(g.offset.x, g.offset.y);
        if (moved > 1) {
          ctx.globalAlpha = Math.min(1, moved / 24) * 0.55;
          blit(g.dashes, 0, 0);
          ctx.globalAlpha = 1;
        }
      }
      for (const g of glyphs) {
        const moved = Math.hypot(g.offset.x, g.offset.y) > 0.05;
        // At home the real text shows the fill; once moved, the canvas carries the whole letter
        setHidden(g, moved ? 1 : g.outline);
        if (moved && g.outline < 0.999) {
          ctx.globalAlpha = 1 - g.outline;
          blit(g.fill, g.offset.x, g.offset.y);
        }
        if (g.outline > 0.001) {
          ctx.globalAlpha = g.outline;
          blit(g.dashes, g.offset.x, g.offset.y);
        }
        ctx.globalAlpha = 1;
      }
      drawFrame();

      const settling = moving || (frame.alpha > 0.01 && frame.alpha < 0.99);
      const animating = frame.alpha > 0.01 && !reducedMotion; // specks blink while a letter is framed
      if ((active || settling || animating) && alive) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (raf || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const invalidate = () => {
      if (dragging >= 0) return;
      dirty = true;
      wake();
    };

    const locate = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = (e.clientX - rect.left) / zoom;
      pointer.y = (e.clientY - rect.top) / zoom;
    };
    const onMove = (e: PointerEvent) => {
      locate(e);
      // A pointer already resting on the title after a reload never fires pointerenter, so the first move counts as one
      if (!pointer.inside && dragging < 0 && glyphs.every((g) => g.offset.x === 0 && g.offset.y === 0)) dirty = true;
      pointer.inside = true;
      wake();
    };
    const onEnter = (e: PointerEvent) => {
      if (dragging < 0 && glyphs.every((g) => g.offset.x === 0 && g.offset.y === 0)) dirty = true;
      onMove(e);
    };
    const onLeave = () => {
      if (dragging >= 0) return;
      pointer.inside = false;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      locate(e);
      pointer.inside = true;
      const primary = e.pointerType !== 'mouse' || e.button === 0;
      const index = primary ? glyphAt(pointer.x, pointer.y) : -1;
      if (index >= 0) {
        dragging = index;
        grab.x = pointer.x - glyphs[index].offset.x;
        grab.y = pointer.y - glyphs[index].offset.y;
        container.setPointerCapture?.(e.pointerId);
      }
      wake();
    };
    const onUp = (e: PointerEvent) => {
      if (dragging >= 0) {
        dragging = -1;
        container.releasePointerCapture?.(e.pointerId);
        const rect = container.getBoundingClientRect();
        pointer.inside =
          e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
      }
      wake();
    };

    container.addEventListener('pointermove', onMove, { passive: true });
    container.addEventListener('pointerenter', onEnter, { passive: true });
    container.addEventListener('pointerdown', onDown, { passive: true });
    container.addEventListener('pointerup', onUp, { passive: true });
    container.addEventListener('pointercancel', onUp, { passive: true });
    container.addEventListener('pointerleave', onLeave, { passive: true });
    const style = container.style as CSSStyleDeclaration;
    style.touchAction = 'pan-y';
    style.userSelect = 'none';
    style.webkitUserSelect = 'none';

    const resizeObserver = new ResizeObserver(invalidate);
    resizeObserver.observe(container);
    window.addEventListener('resize', invalidate, { passive: true });
    document.fonts?.ready.then(invalidate, invalidate);
    // Any font that finishes loading later can move or resize the letters without changing the title's box
    document.fonts?.addEventListener('loadingdone', invalidate);
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener('resize', invalidate);
      document.fonts?.removeEventListener('loadingdone', invalidate);
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerenter', onEnter);
      container.removeEventListener('pointerdown', onDown);
      container.removeEventListener('pointerup', onUp);
      container.removeEventListener('pointercancel', onUp);
      container.removeEventListener('pointerleave', onLeave);
      container.style.cursor = '';
      for (const g of glyphs) g.span.style.opacity = '';
    };
  }, [containerRef, canvasRef, ready, reducedMotion]);
}
