import { Image } from 'expo-image';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Animated } from 'react-native';

import { Button } from '@/components/Button';
import { Footer } from '@/components/Footer';
import { CrewLayers } from '@/components/CrewFigure';
import { HeroTitle } from '@/components/HeroTitle';
import { ImageCompare, type ImageCompareHandle } from '@/components/ImageCompare';
import type { HomeStoryHandle, HomeStoryProps } from '@/components/HomeStory';
import {
  ACTORS,
  actorParticipates,
  arrival as arrivalOf,
  boardOpacity,
  chapterPhase,
  clamp,
  ease,
  exitZoom,
  footerLayout,
  glyphPosition,
  helperExits,
  heroExpansion,
  introLayout,
  mix,
  mixColor,
  nearestEdgePose,
  owners,
  scrollUnit,
  smooth,
  wordLayout,
  type ActorName,
  type Glyph,
  type Pose,
} from '@/lib/homeStory';
import { FAQS } from '@/lib/faqs';
import { useEvery, useGlide, useReducedMotion } from '@/lib/motion';
import { alpha, asset, stickerShadow } from '@/lib/ui';
import { artiGlass, border, color, compareJelly, crewLayers, fontFamily, opacity, play, shadow, size, space, story as S } from '@/tokens';

/**
 * Homepage scroll story (web, desktop). The approved motion study of 2026-12-07, ported 1:1 from its reference demo
 * (index.html, app.js, style.css + refinement.css, motion-geometry.js) onto the real page:
 * - one pinned 1440 × 900 stage in the page's own scroll box (one scroll source), scrubbed by scroll, reversible;
 * - every finished chapter holds for a reading plateau, then travels at the study's original pace;
 * - the hero arch widens into the orange value page; four introduction boards alternate right / left with
 *   nearest-edge character paths; helpers scatter; the crew stands on the footer.
 * Kept from the existing homepage: the hero title's TechText hover and drag (HeroTitle), Mate's eyes, arm and
 * hellos (HeroMate's behaviour, here for every role), each role's own act (CrewLayers), the jelly compare line
 * (ImageCompare) with Versa following it, the Crew mosaic tile, the real Buttons and their routes.
 */

type Introduction = { name: ActorName; wash: string; board: string; actor: Pose; card: number[]; image: number[] };
const INTRO = S.introduction as unknown as Record<number, Introduction>;
const INTRO_KEYS = [2, 3, 4, 5];
type BoardShape = readonly ['arch' | 'circle' | 'ring', number, number, number, number, string, number, number];
const SHAPES = S.boardShapes as unknown as Record<number, readonly BoardShape[] | undefined>;
/** Footer section links jump to their chapter. */
const FOOTER_TO = { how: 2, example: 5, plans: 9, faq: 10 } as const;
const LAST = S.models.length - 1;
const STAGE_W = S.stage.width;
const STAGE_H = S.stage.height;
const [FRAME_W, FRAME_H] = S.actor.frame;

const LABELS = [
  'Welcome',
  'Get help only where you need it',
  'Bring your work',
  'Ask about one decision',
  'Compare revise reflect',
  'Look inside the café project',
  'Meet your four helpers',
  'Make mova',
  'What each tool costs',
  'Plans',
  'Common questions',
  'Try the café project first',
];
const VERSION_NOTES: Record<number, [string, string]> = {
  1: ['v1 · Original', 'The original screen gives both actions similar emphasis.'],
  2: ['v2 · Alternative', 'Pickup is primary. Check whether the menu stays easy to find.'],
  3: ['v3 · Saved revision', 'Pickup stays the primary action. An outlined menu button keeps the second action easy to find.'],
};
/** "Order pickup" in the café screen, as shares of the image (the old visual's ring on its 420 shot). */
const RING = {
  x: size.askRingLeft / size.askShot,
  y: size.askRingTop / size.askShotHeight,
  w: size.askRing / size.askShot,
  h: size.askRingHeight / size.askShotHeight,
};
const CAFE = { 1: asset.cafe1, 2: asset.cafe2, 3: asset.cafe3 } as Record<number, number>;
const CREW_COLORS: Record<ActorName, string> = { mate: color.mateOrange, versa: color.versaPink, opus: color.opusYellow, arti: color.artiBlue };
/** In MOVA order: m, o, v, a. */
const CREW_CARDS: [ActorName, string, string, string][] = [
  ['mate', 'Mate', 'm · make', 'Your guide. Shows the brief and the next step.'],
  ['opus', 'Opus', 'o · teach', 'Explains the why behind a tip.'],
  ['versa', 'Versa', 'v · compare', 'Lays two versions side by side.'],
  ['arti', 'Arti', 'a · critique', 'Points out what to improve.'],
];

type Model = { card: number[]; image: number[]; slab: number[] } & Partial<Record<ActorName, Pose>>;

const px = (n: number) => `${n}px`;
const abs = (left: number, top: number, extra: CSSProperties = {}): CSSProperties => ({ position: 'absolute', left, top, ...extra });
const h2 = (left: number, top: number, extra: CSSProperties = {}): CSSProperties => ({
  ...abs(left, top),
  fontSize: S.type.h2.fontSize,
  lineHeight: px(S.type.h2.lineHeight),
  letterSpacing: S.type.h2.letterSpacing,
  ...extra,
});
const lead = (left: number, top: number, extra: CSSProperties = {}): CSSProperties => ({
  ...abs(left, top),
  fontSize: S.type.lead.fontSize,
  lineHeight: px(S.type.lead.lineHeight),
  ...extra,
});
const pill = (dark: boolean, extra: CSSProperties = {}): CSSProperties => ({
  display: 'inline-flex',
  gap: S.pill.gap,
  alignItems: 'center',
  justifyContent: 'center',
  border: `${S.pill.border}px solid ${color.ink}`,
  borderRadius: 999,
  padding: `${S.pill.padY}px ${S.pill.padX}px`,
  background: dark ? color.ink : color.white,
  color: dark ? color.white : color.ink,
  fontSize: S.pill.size,
  fontFamily: fontFamily.bold,
  whiteSpace: 'nowrap',
  ...extra,
});
const white = (extra: CSSProperties = {}): CSSProperties => ({ background: color.white, borderRadius: S.card.radius, ...extra });

/* ── A role on the stage ─────────────────────────────────── */

type ActorHandle = { glassOut: (out: boolean) => void; greet: () => void; look: (x: number, y: number) => void; rest: () => void; idle: (on: boolean) => void };

/**
 * One crew role, drawn as CrewLayers (its own act, eyes and arm) inside the study's 233 × 245 frame. The engine
 * moves the frame; this keeps HeroMate's behaviour: eyes and arm follow the pointer, hover waves, press hops,
 * and it says hi every few seconds while it stands still on screen.
 */
const StoryActor = forwardRef<ActorHandle, { name: ActorName; reduced: boolean; frameRef: (el: HTMLDivElement | null) => void }>(
  function StoryActor({ name, reduced, frameRef }, ref) {
    const look = useRef(new Animated.ValueXY()).current;
    const aim = useRef(new Animated.Value(0)).current;
    const box = useRef<HTMLDivElement | null>(null);
    const [turn, setTurn] = useState(0);
    const [hop, setHop] = useState(0);
    const [idle, setIdle] = useState(false);
    const [glassOut, setGlassOut] = useState(false);
    const glide = useGlide([0, 0, 0], ([x, y, arm]) => {
      look.setValue({ x, y });
      aim.setValue(arm);
    });
    const wave = () => setTurn((t) => t + 1);
    useEvery(play.hiEvery, wave, idle && !reduced, play.helloDelay);
    const [vw, vh] = crewLayers[name].view;
    const k = Math.min(FRAME_W / vw, FRAME_H / vh);
    const art = { w: vw * k, h: vh * k };

    useImperativeHandle(ref, () => ({
      greet: () => {
        wave();
        setHop((h) => h + 1);
      },
      idle: (on) => setIdle(on),
      glassOut: (out) => setGlassOut((was) => (was === out ? was : out)),
      rest: () => glide.to([0, 0, 0]),
      look: (cx, cy) => {
        if (reduced || !box.current) return;
        const m = box.current.getBoundingClientRect();
        if (!m.width) return;
        const scale = m.width / vw;
        const dx = cx - (m.left + m.width * S.eyes.face[0]);
        const dy = cy - (m.top + m.height * S.eyes.face[1]);
        const d = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, d / play.lookDistance);
        const arm = name === 'mate' ? Math.max(-1, Math.min(1, dx / play.aimReach)) * play.aimHero : 0;
        glide.to([
          ((play.lookBase[0] + (dx / d) * play.lookReach[0]) * reach) / Math.max(1, scale),
          ((play.lookBase[1] + (dy / d) * play.lookReach[1]) * reach) / Math.max(1, scale),
          arm,
        ]);
      },
    }));

    return (
      <div
        ref={frameRef}
        data-hs-actor={name}
        style={{ position: 'absolute', left: 0, top: 0, width: FRAME_W, height: FRAME_H, transformOrigin: 'top left', willChange: 'transform', visibility: 'hidden' }}
      >
        <div ref={box} style={abs((FRAME_W - art.w) / 2, (FRAME_H - art.h) / 2, { width: art.w, height: art.h, pointerEvents: 'none' })}>
          <CrewLayers crew={name} width={art.w} height={art.h} look={look} aim={aim} turn={turn} hop={hop} glassOut={glassOut} />
        </div>
        <button
          type="button"
          aria-label={`Say hi to ${name[0].toUpperCase()}${name.slice(1)}`}
          onClick={() => {
            wave();
            setHop((h) => h + 1);
          }}
          onPointerEnter={wave}
          style={{ position: 'absolute', inset: 0, borderRadius: '45%', pointerEvents: 'auto' }}
        />
      </div>
    );
  },
);

/* ── The story ───────────────────────────────────────────── */

export const HomeStory = forwardRef<HomeStoryHandle, HomeStoryProps>(function HomeStory({ onStart, onExample, onPlan, lead: leadContent }, ref) {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const goRef = useRef<(i: number) => void>(() => {});
  const hasLead = Boolean(leadContent);
  const actorFrames = useRef<Partial<Record<ActorName, HTMLDivElement | null>>>({});
  const actors = useRef<Partial<Record<ActorName, ActorHandle | null>>>({});
  const jelly = useRef<ImageCompareHandle>(null);
  const [scene, setScene] = useState(0);
  const [version, setVersion] = useState(3);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [compareBox, setCompareBox] = useState<[number, number]>([616, 393]);
  const chosen = useRef(false);

  useImperativeHandle(ref, () => ({ go: (i: number) => goRef.current(i) }));

  // Versa watches the jelly line and cheers when v3 is chosen, as on the old compare visual.
  const onCompare = (p: number) => {
    const versa = actors.current.versa;
    const frame = actorFrames.current.versa;
    if (versa && frame) {
      const r = frame.getBoundingClientRect();
      const imageBox = root.current?.querySelector<HTMLElement>('[data-hs="image"]')?.getBoundingClientRect();
      if (imageBox) versa.look(imageBox.left + imageBox.width * p, imageBox.top + imageBox.height / 2);
      else versa.look(r.left, r.top);
    }
    const picked = p * 100 <= play.pickedAt;
    if (picked && !chosen.current) versa?.greet();
    chosen.current = picked;
  };

  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const q = <T extends HTMLElement = HTMLElement>(name: string) => el.querySelector<T>(`[data-hs="${name}"]`)!;
    const qa = <T extends HTMLElement = HTMLElement>(sel: string) => Array.from(el.querySelectorAll<T>(sel));
    const scroller = el;
    const story = q('story');
    const leadBox = q('lead');
    // With a lead (hero and value strip, 2026-12-08), those scroll by as a normal page and the pinned story starts at
    // How a project works, like whyspace: a still first screen, then the motion.
    const first = hasLead ? 2 : 0;
    let leadTop = 0;
    // Mate on How a project works hides behind the board's top edge and peeks over it once the story comes into view.
    let peekStart = 0;
    const peekRise = () => (reduced ? 1 : peekStart ? smooth((performance.now() - peekStart - S.peek.delay) / S.peek.ms) : 0);
    const peeking = () => !reduced && peekStart > 0 && performance.now() - peekStart < S.peek.delay + S.peek.ms;
    const sticky = q('sticky');
    const stage = q('stage');
    const scenes = INDEXES.map((i) => q(`scene-${i}`));
    const boards: Record<number, HTMLElement> = {};
    const inners: Record<number, HTMLElement> = {};
    const copies: Record<number, HTMLElement> = {};
    INTRO_KEYS.forEach((i) => {
      boards[i] = q(`board-${i}`);
      inners[i] = q(`inner-${i}`);
      copies[i] = q(`copy-${i}`);
    });
    const toneBase = q('tone');
    const pattern = q('pattern');
    const arch = q('arch');
    const slab = q('slab');
    const surface = q('surface');
    const imageBox = q('image');
    const pin = q('pin');
    const glass = q('glass');
    const glassCopy = q('glass-copy');
    const glassRing = q('glass-ring');
    const glassMarks = q('glass-marks');
    const glassArt = qa('[data-hs-glass-art]');
    const base = q('base');
    const keep = q('keep');
    const keepImage = q('keep-image');
    const ring = q('ring');
    const crewTitle = q('crew-title');
    const crewGrid = q('crew-grid');
    const crewCards = qa('[data-hs-card]');
    const game = q('game');
    const slots = qa('[data-hs-slot]');
    const letters = qa<HTMLButtonElement>('[data-hs-letter]');
    const compareWrap = () => el.querySelector<HTMLElement>('[data-hs="compare"]');

    let scale = 1;
    let extra = 0;
    let unit = 1;
    let progress = first;
    let desired = first;
    let raf = 0;
    let active = -1;
    let holdInput = false;
    let currentScene = 0;
    const lastPose: Partial<Record<ActorName, number[]>> = {};
    const introLayouts: Record<number, ReturnType<typeof introLayout>> = {};
    let wordSlots: Glyph[] = [];
    const idle: Partial<Record<ActorName, boolean>> = {};

    const rect = (node: HTMLElement, v: number[]) => {
      node.style.left = px(v[0]);
      node.style.top = px(v[1]);
      node.style.width = px(v[2]);
      node.style.height = px(v[3]);
    };
    const box = (a: number[], b: number[], t: number) => a.map((v, i) => mix(v, b[i], t));
    const toChapter = (top: number) => clamp(first + (top - leadTop) / unit, first, LAST);
    const topOf = (i: number) => (i < first ? 0 : leadTop + (i - first) * unit);
    const width = () => STAGE_W + extra;

    const layoutWord = () => {
      wordSlots = wordLayout(game.offsetWidth || S.game.width + extra);
      slots.forEach((img, i) => {
        const g = wordSlots[i];
        rect(img, [g.x, g.y, g.w, g.h]);
      });
      letters.forEach((b, i) => {
        const g = glyphPosition(wordSlots, i, b.dataset.placed === '1');
        rect(b, [g.x, g.y, g.w, g.h]);
      });
    };

    const layout = () => {
      const h = scroller.clientHeight;
      // Fills the room: tall, wide screens scale the stage up rather than leave an empty band under it.
      scale = Math.min(scroller.clientWidth / STAGE_W, h / STAGE_H);
      extra = Math.max(0, scroller.clientWidth / scale - STAGE_W);
      sticky.style.height = px(h);
      stage.style.width = px(STAGE_W + extra);
      stage.style.transform = `translate(0px,${(h - STAGE_H * scale) / 2}px) scale(${scale})`;
      el.style.setProperty('--hs-extra', px(extra));
      el.style.setProperty('--hs-half', px(extra / 2));
      INTRO_KEYS.forEach((i) => {
        const l = introLayout(width(), i);
        introLayouts[i] = l;
        rect(boards[i], [l.board.x, l.board.y, l.board.w, l.board.h]);
        inners[i].style.transform = `translate(${l.ox - l.board.x}px,${l.oy - l.board.y}px) scale(${l.scale})`;
        rect(copies[i], [l.copy.x, S.intro.copyTop, l.copy.w, S.intro.copyHeight]);
      });
      const compare = poseOf(4).image;
      setCompareBox((c) => (Math.abs(c[0] - compare[2]) < 0.5 && Math.abs(c[1] - compare[3]) < 0.5 ? c : [compare[2], compare[3]]));
      layoutWord();
      unit = scrollUnit(window.innerHeight, h, LAST);
      leadTop = leadBox.offsetHeight;
      story.style.height = px(unit * (LAST - first) + h);
      desired = toChapter(scroller.scrollTop);
      requestRender();
    };

    const poseOf = (k: number): Model => {
      const original = S.models[k] as unknown as Model;
      const p: Model = { card: [...original.card], image: [...original.image], slab: [...original.slab] };
      const d = INTRO[k];
      if (d) {
        const l = introLayouts[k] ?? introLayout(width(), k);
        const s = l.scale;
        p.card = d.card.map((v, n) => v * s + (n === 0 ? l.ox : n === 1 ? l.oy : 0));
        p.image = d.image.map((v) => v * s);
        ACTORS.forEach((name) => (p[name] = [...((original[name] as Pose | undefined) ?? (S.off as unknown as Pose))] as Pose));
        p[d.name] = [l.ox + d.actor[0] * s, l.oy + d.actor[1] * s, d.actor[2] * s];
      } else {
        p.card[0] += extra * (k === 6 ? 0.5 : 1);
        ACTORS.forEach((name) => {
          const at = [...((original[name] as Pose | undefined) ?? (S.off as unknown as Pose))] as Pose;
          if (owners[k].includes(name)) at[0] += extra * (k === 6 || k === 11 ? 0.5 : 1);
          p[name] = at;
        });
      }
      if (k === 11) Object.assign(p, footerLayout(width()));
      return p;
    };

    const setSceneState = (i: number) => {
      if (active === i) return;
      active = i;
      currentScene = i;
      setScene(i);
      pin.style.display = i === 3 ? 'grid' : 'none';
      imageBox.style.cursor = i === 3 ? 'none' : 'default';
      surface.setAttribute('aria-hidden', String(i >= 6 || i === 0));
      surface.style.overflow = i >= 6 ? 'hidden' : 'visible';
      if (i !== 3) resetGlass();
    };

    const draw = () => {
      const i = Math.min(LAST - 1, Math.floor(progress));
      const raw = progress >= LAST ? 1 : progress - i;
      const travel = chapterPhase(raw);
      const t = ease(travel);
      const arrive = arrivalOf(travel);
      const a = poseOf(i);
      const b = poseOf(i + 1);
      const state = travel < S.surface.hero ? i : i + 1;
      const W = width();
      setSceneState(state);
      const outgoing = 1 - smooth(travel / S.arrival.copyOut);

      scenes.forEach((s, j) => {
        const present = j === i || j === i + 1;
        const source = j === i;
        s.style.visibility = present ? 'visible' : 'hidden';
        s.style.opacity = '1';
        s.style.transform = 'none';
        let readable = source ? outgoing : arrive.copy;
        if (INTRO[j]) {
          const amount = boardOpacity(travel, source);
          boards[j].style.opacity = String(amount);
          boards[j].style.transform = `translateY(${source ? -S.board.leave * (1 - amount) : S.board.enter * (1 - amount)}px) scale(${S.board.scaleFrom + (1 - S.board.scaleFrom) * amount})`;
          copies[j].style.opacity = String(readable);
          copies[j].style.transform = `translateY(${source ? -S.board.copyLeave * (1 - readable) : S.board.copyEnter * (1 - readable)}px)`;
        } else if (j === 6 && i === 6) {
          const H = S.helpers;
          crewTitle.style.opacity = String(outgoing);
          const gone = smooth((travel - H.cards[0]) / H.cards[1]);
          crewGrid.style.opacity = String(1 - gone);
          crewGrid.style.filter = `blur(${gone * H.blur}px)`;
          crewCards.forEach((card, n) => {
            card.style.transform = `translate(${(n < 2 ? -1 : 1) * gone * H.spreadX}px,${(n % 2 ? -1 : 1) * gone * H.spreadY}px) scale(${1 - H.shrink * gone})`;
            card.querySelectorAll<HTMLElement>('[data-hs-text]').forEach((e) => (e.style.opacity = String(outgoing)));
          });
        } else {
          if (j === 6) {
            crewTitle.style.opacity = '1';
            crewGrid.style.opacity = '1';
            crewGrid.style.filter = 'none';
            crewCards.forEach((card) => {
              card.style.transform = 'none';
              card.querySelectorAll<HTMLElement>('[data-hs-text]').forEach((e) => (e.style.opacity = '1'));
            });
          }
          if (j === 7 && i === 6) readable = smooth((travel - S.helpers.letters[0]) / S.helpers.letters[1]);
          s.style.opacity = String(readable);
          s.style.transform = `translateY(${source ? -S.board.sceneLeave * (1 - readable) : S.board.sceneEnter * (1 - readable)}px)`;
        }
        if (progress >= LAST && j === LAST) {
          readable = 1;
          s.style.opacity = '1';
        }
        const enabled = present && readable > 0.97;
        s.classList.toggle('hs-on', enabled);
        s.inert = !enabled;
        s.setAttribute('aria-hidden', String(!enabled));
      });

      // The shared café screen arrives with the board, before the role's colour spreads and the copy shows.
      const move = smooth((travel - S.surface.start) / S.surface.span);
      let c = box(a.card, b.card, move);
      let im = box(a.image, b.image, move);
      if ((i === 2 || i === 3 || i === 4) && travel > 0) {
        const zoom = 1 + S.surface.zoom * Math.sin(Math.PI * move);
        c = [c[0] - (c[2] * (zoom - 1)) / 2, c[1] - (c[3] * (zoom - 1)) / 2, c[2] * zoom, c[3] * zoom];
        im = im.map((v) => v * zoom);
      }
      rect(surface, c);
      rect(imageBox, im);
      surface.style.visibility = i <= 5 ? 'visible' : 'hidden';
      // The hero's own preview picture covers the shared screen until the hero starts to leave.
      surface.style.opacity = i === 0 ? String(smooth(travel / S.heroPreview.fade)) : '1';
      const cw = compareWrap();
      if (cw) cw.style.transform = `scale(${im[2] / Math.max(1, Number(cw.dataset.w))})`;
      if (state === 3) {
        const [rl, rt, rw, rh] = [im[2] * RING.x, im[3] * RING.y, im[2] * RING.w, im[3] * RING.h];
        rect(keep, [rl, rt, rw, rh]);
        keepImage.style.width = px(im[2]);
        keepImage.style.height = px(im[3]);
        keepImage.style.left = px(-rl);
        keepImage.style.top = px(-rt);
        const pad = (space[4] * im[2]) / size.askShot;
        rect(ring, [rl - pad, rt - pad, rw + pad * 2, rh + pad * 2]);
        pin.style.left = px(im[0] + im[2] * S.pin.at[0] - S.pin.size / 2);
        pin.style.top = px(im[1] + im[3] * S.pin.at[1] - S.pin.size / 2);
      }

      // One paper page under every chapter (2026-12-08): colour lives on the boards, the crew pattern stays light and
      // still. No full-screen colour wash, no per-frame blend or filter, so the scroll stays smooth.
      toneBase.style.background = mixColor(S.tones[i], S.tones[i + 1], arrive.wash);
      // The hero's orange arch stays its own shape and fades as the hero leaves, instead of filling the screen.
      const hero = heroExpansion(W, 0);
      arch.style.visibility = i === 0 && travel < S.heroArch.fade ? 'visible' : 'hidden';
      arch.style.opacity = i === 0 ? String(1 - smooth(travel / S.heroArch.fade)) : '0';
      rect(arch, [hero.x, hero.y, hero.w, hero.h]);
      arch.style.borderRadius = `${hero.r}px ${hero.r}px 0 0`;
      arch.style.zIndex = travel > 0 ? '0' : '1';
      const patternAlpha = (k: number) => (k === 9 ? 0 : S.pattern.page);
      pattern.style.opacity = String(mix(patternAlpha(i), patternAlpha(i + 1), t));

      const sl = box(a.slab, b.slab, t);
      if (i >= 8) sl[2] += extra;
      rect(slab, sl);
      const slabColor = (k: number) => (k >= 9 ? color.ink : color.white);
      slab.style.background = mixColor(slabColor(i), slabColor(i + 1), t);
      slab.style.visibility = i >= 8 && i <= 9 ? 'visible' : 'hidden';

      const exits = helperExits(W);
      const H = S.helpers;
      const seen = scroller.scrollTop > leadTop - scroller.clientHeight * S.peek.start;
      if (seen && !peekStart) peekStart = performance.now();
      if (!seen) peekStart = 0;
      ACTORS.forEach((name) => {
        const frame = actorFrames.current[name];
        if (!frame) return;
        const handle = actors.current[name];
        const setIdle = (on: boolean) => {
          if (idle[name] === on) return;
          idle[name] = on;
          handle?.idle(on);
        };
        if (!actorParticipates(name, i, i + 1)) {
          frame.style.visibility = 'hidden';
          frame.style.opacity = '0';
          setIdle(false);
          return;
        }
        const from = owners[i].includes(name);
        const to = owners[i + 1].includes(name);
        const near = nearestEdgePose((from ? a[name] : b[name]) as Pose, W);
        const start = from ? (a[name] as Pose) : [near.x, near.y, near.w];
        const end = to ? (b[name] as Pose) : [near.x, near.y, near.w];
        let amount = from && to ? 1 : from ? 1 - smooth(travel / S.arrival.out) : arrive.actor;
        let v = box(start, end, from && to ? smooth((travel - H.leave[0]) / H.leave[1]) : from ? smooth(travel / S.arrival.out) : arrive.actor);
        let angle = 0;
        if (i === 6) {
          const run = smooth((travel - H.run[0]) / H.run[1]);
          const e = exits[name];
          const base = a[name] as Pose;
          v = box(base, [e.x, e.y, base[2]], run);
          v[2] *= exitZoom(travel);
          v[1] += Math.sin(travel * Math.PI * H.bobs) * H.bob * Math.sin(travel * Math.PI);
          angle = (name === 'mate' || name === 'opus' ? -1 : 1) * run * H.tilt;
          amount = 1 - smooth((travel - H.fade[0]) / H.fade[1]);
        }
        let wall = -1;
        if (name === 'mate' && i === 2) {
          // Rises from behind the board as the story shows, and sinks back down as the chapter leaves.
          const rise = Math.min(peekRise(), 1 - smooth(travel / S.arrival.out));
          const base = a.mate as Pose;
          v = [base[0], base[1] + (1 - rise) * base[2] * S.peek.depth, base[2]];
          angle = S.peek.lean * (1 - rise);
          amount = rise > 0.001 ? 1 : 0;
          wall = (introLayouts[2] ?? introLayout(W, 2)).board.y;
        }
        frame.style.clipPath = wall < 0 ? '' : `polygon(-100% -100%, 200% -100%, 200% ${(wall - v[1]) / (v[2] / FRAME_W)}px, -100% ${(wall - v[1]) / (v[2] / FRAME_W)}px)`;
        const still = (travel === 0 || travel === 1) && amount > 0.98;
        frame.style.visibility = amount > 0.001 ? 'visible' : 'hidden';
        frame.style.opacity = String(amount);
        frame.style.transform = `translate(${v[0]}px,${v[1]}px) scale(${v[2] / FRAME_W}) rotate(${angle}deg)`;
        lastPose[name] = v;
        frame.style.pointerEvents = still ? 'auto' : 'none';
        frame.setAttribute('aria-hidden', String(!still));
        const button = frame.querySelector('button');
        if (button) {
          button.tabIndex = still ? 0 : -1;
          button.style.pointerEvents = still ? 'auto' : 'none';
        }
        frame.dataset.entryEdge = near.edge;
        // No hello waves while Mate peeks: it just watches.
        setIdle(still && wall < 0);
      });

      const canUse = travel < S.surface.live[0] || travel > S.surface.live[1];
      surface.style.pointerEvents = canUse ? 'auto' : 'none';
      pin.tabIndex = state === 3 && canUse ? 0 : -1;

      el.dataset.scene = String(state);
      el.dataset.progress = progress.toFixed(4);
      el.dataset.transition = travel.toFixed(4);

    };

    const tick = () => {
      raf = 0;
      if (!holdInput) {
        progress = reduced ? desired : mix(progress, desired, S.follow);
        if (Math.abs(progress - desired) < S.settle) progress = desired;
      }
      draw();
      if ((Math.abs(progress - desired) > S.settle && !holdInput) || peeking()) raf = requestAnimationFrame(tick);
    };
    const requestRender = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      desired = toChapter(scroller.scrollTop);
      requestRender();
    };
    const go = (i: number) => scroller.scrollTo({ top: topOf(i), behavior: reduced ? 'instant' : 'smooth' });
    goRef.current = go;

    // Eyes follow the pointer for every role on screen; the lens follows it over the café screen.
    const onPointer = (e: PointerEvent) => {
      ACTORS.forEach((name) => {
        if (actorFrames.current[name]?.style.visibility === 'visible') actors.current[name]?.look(e.clientX, e.clientY);
      });
    };
    const onLeave = () => ACTORS.forEach((name) => actors.current[name]?.rest());

    /*
     * Arti's magnifier, as on the old homepage visual (Magnifier + AskVisual): it leaves Arti's hand, glides after
     * the pointer and really magnifies the screen, flies home when the pointer leaves. Near "Order pickup" it finds
     * something: it is pulled onto the button, grows, the rest of the screen dims, a blue ring draws round the
     * button and Arti hops. The pin, the note and "You decide what to change" hold it on the button too.
     */
    const G = { out: false, t: 0, at: [0, 0], goal: [0, 0], grow: 1, mouse: false, pinned: false, found: false, raf: 0, last: 0 };
    const stageBox = () => stage.getBoundingClientRect();
    const toStage = (cx: number, cy: number) => {
      const r = stageBox();
      return [(cx - r.left) / scale, (cy - r.top) / scale];
    };
    const imageRect = () => {
      const r = imageBox.getBoundingClientRect();
      const [x, y] = toStage(r.left, r.top);
      return { x, y, w: r.width / scale, h: r.height / scale };
    };
    const ringCentre = () => {
      const m = imageRect();
      return [m.x + m.w * (RING.x + RING.w / 2), m.y + m.h * (RING.y + RING.h / 2)];
    };
    const glassHome = () => {
      const v = lastPose.arti ?? [0, 0, FRAME_W];
      const f = v[2] / FRAME_W;
      const [vw, vh] = crewLayers.arti.view;
      const k = Math.min(FRAME_W / vw, FRAME_H / vh);
      return {
        x: v[0] + f * ((FRAME_W - vw * k) / 2 + artiGlass.centre[0] * k),
        y: v[1] + f * ((FRAME_H - vh * k) / 2 + artiGlass.centre[1] * k),
        r: artiGlass.radius * k * f,
      };
    };
    const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const paintGlass = () => {
      const m = imageRect();
      const R = (size.askLens * m.w) / size.askShot;
      const home = glassHome();
      const tt = reduced ? (G.out ? 1 : 0) : easeInOut(G.t);
      const cx = mix(home.x, G.at[0], tt);
      const cy = mix(home.y, G.at[1], tt);
      const s0 = mix(home.r / R, 1, tt) * G.grow;
      glass.style.visibility = G.out || G.t > 0 ? 'visible' : 'hidden';
      glass.style.width = px(R * 2);
      glass.style.height = px(R * 2);
      glass.style.transform = `translate(${cx - R}px,${cy - R}px) scale(${s0})`;
      const k = R / artiGlass.radius;
      glassArt.forEach((a) => rect(a, [R - artiGlass.inset * k, R - artiGlass.inset * k, artiGlass.box * k, artiGlass.box * k]));
      glassMarks.style.opacity = String(1 - tt);
      const zoom = play.lensZoom;
      glassCopy.style.width = px(m.w);
      glassCopy.style.height = px(m.h);
      glassCopy.style.transform = `translate(${R - (G.at[0] - m.x) * zoom}px,${R - (G.at[1] - m.y) * zoom}px) scale(${zoom})`;
      const on = G.found || G.pinned;
      rect(glassRing, [m.w * RING.x - 2, m.h * RING.y - 2, m.w * RING.w + 4, m.h * RING.h + 4]);
      glassRing.style.opacity = on ? '1' : '0';
      actors.current.arti?.glassOut(G.out || G.t > 0);
    };
    const glassTick = (now: number) => {
      const dt = Math.min(0.05, (now - (G.last || now)) / 1000);
      G.last = now;
      const goalT = G.out ? 1 : 0;
      const step = reduced ? 1 : (dt * 1000) / play.lensFly;
      G.t = goalT > G.t ? Math.min(goalT, G.t + step) : Math.max(goalT, G.t - step);
      const pull = 1 - Math.exp(-play.lensGlide * dt);
      G.at = reduced ? [...G.goal] : [mix(G.at[0], G.goal[0], pull), mix(G.at[1], G.goal[1], pull)];
      const growTo = G.found || G.pinned ? 1 + play.swell : 1;
      G.grow = reduced ? growTo : mix(G.grow, growTo, 1 - Math.exp(-12 * dt));
      paintGlass();
      const still = G.t === goalT && Math.hypot(G.at[0] - G.goal[0], G.at[1] - G.goal[1]) < 0.05 && Math.abs(G.grow - growTo) < 0.001;
      G.raf = still ? 0 : requestAnimationFrame(glassTick);
      if (still) G.last = 0;
    };
    const wakeGlass = () => {
      if (!G.raf) G.raf = requestAnimationFrame(glassTick);
    };
    const setOn = () => {
      const on = G.found || G.pinned;
      base.style.opacity = on ? String(play.dim) : '1';
      ring.style.clipPath = on ? 'inset(0 0 0 0 round 999px)' : 'inset(0 100% 0 0 round 999px)';
      ring.style.transitionDuration = `${on ? play.ring : play.hover}ms`;
      pin.style.transform = on ? `scale(${play.pinScale})` : 'none';
      pin.setAttribute('aria-expanded', String(on));
    };
    const setFound = (found: boolean, pinned: boolean) => {
      const was = G.found || G.pinned;
      G.found = found;
      G.pinned = pinned;
      const on = found || pinned;
      if (on && !was) actors.current.arti?.greet();
      if (on !== was) setOn();
    };
    const leaveHand = (to: number[]) => {
      if (!G.out) {
        G.out = true;
        G.at = [...to];
      }
      G.goal = [...to];
      wakeGlass();
    };
    const goHome = () => {
      G.out = false;
      wakeGlass();
    };
    function resetGlass() {
      cancelAnimationFrame(G.raf);
      Object.assign(G, { out: false, t: 0, grow: 1, mouse: false, pinned: false, found: false, raf: 0, last: 0 });
      glass.style.visibility = 'hidden';
      actors.current.arti?.glassOut(false);
      stage.style.cursor = 'auto';
      setOn();
    }
    const onGlassMove = (e: PointerEvent) => {
      if (currentScene !== 3 || e.pointerType === 'touch' || surface.style.pointerEvents === 'none') return;
      const box = boards[3].getBoundingClientRect();
      const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
      if (!inside) {
        if (G.mouse) onGlassLeave();
        return;
      }
      const [x, y] = toStage(e.clientX, e.clientY);
      const m = imageRect();
      const k = m.w / size.askShot;
      const rx = m.x + m.w * RING.x;
      const ry = m.y + m.h * RING.y;
      const dx = Math.max(0, rx - x, x - (rx + m.w * RING.w));
      const dy = Math.max(0, ry - y, y - (ry + m.h * RING.h));
      const near = Math.hypot(dx, dy) < play.findSlop * k;
      G.mouse = true;
      stage.style.cursor = 'none';
      setFound(near, G.pinned);
      const c = ringCentre();
      leaveHand(near ? [mix(x, c[0], S.glass.magnet), mix(y, c[1], S.glass.magnet)] : [x, y]);
    };
    const onGlassLeave = () => {
      G.mouse = false;
      stage.style.cursor = 'auto';
      setFound(false, G.pinned);
      if (G.pinned) leaveHand(ringCentre());
      else goHome();
    };
    const pinOn = () => {
      setFound(G.found, true);
      if (!G.mouse) leaveHand(ringCentre());
    };
    const pinOff = () => {
      setFound(G.found, false);
      if (!G.mouse) goHome();
    };
    const onPinKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') pinOff();
    };
    const onPinFocus = () => pin.matches(':focus-visible') && pinOn();
    const onPinClick = () => (G.pinned && !G.mouse ? pinOff() : pinOn());
    const holders = qa('[data-hs-lens]');

    // A finger on the compare line holds the page still, so a drag never scrubs the story.
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest?.('.cmp')) holdInput = true;
    };
    const onUp = () => {
      if (!holdInput) return;
      holdInput = false;
      requestRender();
    };

    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest?.('input,button,a,[role="slider"],[role="dialog"],textarea') || document.querySelector('[role="dialog"]')) return;
      // Over the lead the page scrolls as usual.
      if (scroller.scrollTop < leadTop - 1 && e.key !== 'End') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        go(Math.min(LAST, Math.floor(desired + 0.001) + 1));
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        // From the first story chapter, one step up returns to the top of the lead.
        go(Math.max(0, Math.ceil(desired - 0.001) - 1));
      } else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(LAST);
    };

    // The mova letters: drag with pointer capture, or click / Enter to place and again to reset.
    const setLetter = (b: HTMLButtonElement, placed: boolean) => {
      b.dataset.placed = placed ? '1' : '0';
      const i = letters.indexOf(b);
      const g = glyphPosition(wordSlots, i, placed);
      rect(b, [g.x, g.y, g.w, g.h]);
      b.setAttribute('aria-pressed', String(placed));
      b.setAttribute('aria-label', placed ? `Letter ${b.dataset.hsLetter} placed. Click to reset` : `Place letter ${b.dataset.hsLetter}`);
      slots[i].style.opacity = placed ? String(S.game.placedSlot) : '1';
    };
    let letterDrag: { b: HTMLButtonElement; x: number; y: number; left: number; top: number; moved: boolean; placed: boolean } | null = null;
    const letterOff: (() => void)[] = letters.map((b) => {
      const click = () => {
        if (b.dataset.ignoreClick === '1') return;
        setLetter(b, b.dataset.placed !== '1');
      };
      const down = (e: PointerEvent) => {
        if (e.button !== 0) return;
        b.focus({ preventScroll: true });
        try {
          b.setPointerCapture(e.pointerId);
        } catch {
          /* a scripted pointer */
        }
        letterDrag = { b, x: e.clientX, y: e.clientY, left: b.offsetLeft, top: b.offsetTop, moved: false, placed: b.dataset.placed === '1' };
        b.dataset.dragging = '1';
      };
      const moveLetter = (e: PointerEvent) => {
        if (!letterDrag || letterDrag.b !== b) return;
        const d = letterDrag;
        const dx = (e.clientX - d.x) / scale;
        const dy = (e.clientY - d.y) / scale;
        if (Math.hypot(dx, dy) > S.word.dragStart) d.moved = true;
        if (d.moved) {
          b.style.left = px(d.left + dx);
          b.style.top = px(d.top + dy);
          e.preventDefault();
        }
      };
      const release = (e: PointerEvent) => {
        if (!letterDrag || letterDrag.b !== b) return;
        const d = letterDrag;
        letterDrag = null;
        delete b.dataset.dragging;
        if (b.hasPointerCapture(e.pointerId)) b.releasePointerCapture(e.pointerId);
        if (d.moved) {
          const g = wordSlots[letters.indexOf(b)];
          const dist = Math.hypot(b.offsetLeft + b.offsetWidth / 2 - g.x - g.w / 2, b.offsetTop + b.offsetHeight / 2 - g.y - g.h / 2);
          setLetter(b, e.type !== 'pointercancel' && dist < S.word.snap);
          b.dataset.ignoreClick = '1';
          setTimeout(() => delete b.dataset.ignoreClick, 0);
        } else setLetter(b, d.placed);
      };
      b.addEventListener('click', click);
      b.addEventListener('pointerdown', down);
      b.addEventListener('pointermove', moveLetter);
      b.addEventListener('pointerup', release);
      b.addEventListener('pointercancel', release);
      return () => {
        b.removeEventListener('click', click);
        b.removeEventListener('pointerdown', down);
        b.removeEventListener('pointermove', moveLetter);
        b.removeEventListener('pointerup', release);
        b.removeEventListener('pointercancel', release);
      };
    });
    letters.forEach((b) => (b.dataset.placed = '0'));

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', layout);
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('keydown', onKey);
    stage.addEventListener('pointermove', onGlassMove);
    stage.addEventListener('pointerleave', onGlassLeave);
    pin.addEventListener('keydown', onPinKey);
    pin.addEventListener('focus', onPinFocus);
    pin.addEventListener('blur', pinOff);
    pin.addEventListener('click', onPinClick);
    holders.forEach((h) => {
      h.addEventListener('pointerenter', pinOn);
      h.addEventListener('pointerleave', pinOff);
      h.addEventListener('click', pinOn);
    });
    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(scroller);

    layout();
    draw();
    const asked = Number(new URLSearchParams(window.location.search).get('scene'));
    if (Number.isFinite(asked) && asked >= first && asked > 0 && asked <= LAST) {
      scroller.scrollTo({ top: topOf(asked), behavior: 'instant' });
      desired = progress = asked;
      draw();
    }

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', layout);
      window.removeEventListener('pointermove', onPointer);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('keydown', onKey);
      cancelAnimationFrame(G.raf);
      stage.removeEventListener('pointermove', onGlassMove);
      stage.removeEventListener('pointerleave', onGlassLeave);
      pin.removeEventListener('keydown', onPinKey);
      pin.removeEventListener('focus', onPinFocus);
      pin.removeEventListener('blur', pinOff);
      pin.removeEventListener('click', onPinClick);
      holders.forEach((h) => {
        h.removeEventListener('pointerenter', pinOn);
        h.removeEventListener('pointerleave', pinOff);
        h.removeEventListener('click', pinOn);
      });
      letterOff.forEach((off) => off());
      goRef.current = () => {};
    };
  }, [reduced, hasLead]);

  const vars = {
    '--hs-regular': fontFamily.regular,
    '--hs-bold': fontFamily.bold,
    '--hs-ink': color.ink,
    '--hs-muted': color.secondaryText,
    '--hs-signal': color.artiBlue,
    '--hs-yellow': color.opusYellow,
    '--hs-focus': px(S.misc.focus),
    '--hs-focus-gap': px(S.misc.focusGap),
    '--hs-plan-focus': px(S.plans.focus[0]),
    '--hs-plan-gap': px(S.plans.focus[1]),
    '--hs-snap': `${S.misc.snapMs}ms cubic-bezier(.2,.8,.2,1)`,
    '--hs-lift': `drop-shadow(0 ${S.game.lift}px ${S.game.liftBlur}px ${alpha(color.ink, S.game.liftOpacity)})`,
    '--hs-nudge': px(S.cue.nudge),
    '--hs-tool-delay': `${S.tools.clickDelay}ms`,
    '--hs-tool-step': `${S.tools.clickStep}ms`,
  } as CSSProperties;

  const copyP: CSSProperties = { fontSize: S.introCopy.p[0], lineHeight: px(S.introCopy.p[1]), color: S.ink.text, marginTop: S.introCopy.pGap };
  const stepCopy = (step: 1 | 2 | 3, title: string, body: string, note: string, noteBody: string, how?: boolean) => (
    <>
      {/* The section title, full size above the boards, as in Figma (How a project works, 11125:38863). */}
      {how && <h2 style={h2(0, S.introCopy.howTop - S.intro.copyTop, { whiteSpace: 'nowrap' })}>How a project works</h2>}
      <div>
        {step === 1 ? (
          // Step 1: a solid Mate arch with the number in the middle (the open arch hid the 1).
          <div
            role="img"
            aria-label="Step 1"
            style={{
              width: S.introCopy.icon,
              height: S.introCopy.icon,
              marginBottom: S.introCopy.iconGap,
              background: color.mateOrange,
              borderRadius: `${S.introCopy.icon / 2}px ${S.introCopy.icon / 2}px 0 0`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: fontFamily.bold,
              fontSize: S.introCopy.badgeNumber,
              paddingTop: S.introCopy.badgeNumber / 4,
            }}
          >
            1
          </div>
        ) : (
          <Image
            source={[asset.step2, asset.step3][step - 2]}
            accessibilityLabel={`Step ${step}`}
            style={{ width: S.introCopy.icon, height: S.introCopy.icon, marginBottom: S.introCopy.iconGap }}
            contentFit="contain"
          />
        )}
        <h3 style={{ fontSize: S.introCopy.h3[0], lineHeight: px(S.introCopy.h3[1]), letterSpacing: S.introCopy.h3[2] }}>{title}</h3>
        <p style={copyP}>{body}</p>
        <aside style={{ borderTop: `1px solid ${S.ink.ruleSoft}`, marginTop: S.introCopy.asideGap, paddingTop: S.introCopy.asidePad }}>
          <b>{note}</b>
          <p style={{ ...copyP, fontSize: S.introCopy.asideP[0], lineHeight: px(S.introCopy.asideP[1]), marginTop: S.introCopy.asidePGap }}>{noteBody}</p>
        </aside>
      </div>
    </>
  );
  const board = (i: number, children: ReactNode) => (
    <div
      data-hs={`board-${i}`}
      className="hs-board"
      style={{
        position: 'absolute',
        borderRadius: S.board.radius,
        transformOrigin: 'center',
        boxShadow: S.shadow.board,
        border: `${S.board.edge}px solid ${S.shadow.boardEdge}`,
        background: INTRO[i].board,
        willChange: 'transform,opacity',
      }}
    >
      {SHAPES[i] && (
        <div aria-hidden style={{ position: 'absolute', inset: 0, borderRadius: S.board.radius, overflow: 'hidden', pointerEvents: 'none' }}>
          {SHAPES[i].map(([shape, x, y, w, h, tone, amount, stroke], n) => (
            <span
              key={n}
              style={{
                position: 'absolute',
                left: `${x * 100}%`,
                top: `${y * 100}%`,
                width: w,
                height: h,
                opacity: amount,
                borderRadius: shape === 'arch' ? `${w / 2}px ${w / 2}px 0 0` : 999,
                background: shape === 'ring' ? 'none' : tone,
                border: shape === 'ring' ? `${stroke}px solid ${tone}` : 'none',
                boxSizing: 'border-box',
              }}
            />
          ))}
        </div>
      )}
      <div data-hs={`inner-${i}`} style={{ position: 'absolute', left: 0, top: 0, width: S.intro.inner[0], height: S.intro.inner[1], transformOrigin: 'top left' }}>
        {children}
      </div>
    </div>
  );
  const copy = (i: number, children: ReactNode) => (
    <div
      data-hs={`copy-${i}`}
      className="hs-copy"
      style={{ position: 'absolute', display: 'flex', flexDirection: 'column', justifyContent: 'center', willChange: 'transform,opacity' }}
    >
      {children}
    </div>
  );
  const chapter = (i: number, children: ReactNode) => (
    <section key={i} data-hs={`scene-${i}`} className="hs-scene" aria-label={LABELS[i]} style={{ zIndex: 3 }}>
      {children}
    </section>
  );
  // Fix 9: the file and goal chips float over the board, turned a little.
  const chip = (dark: boolean, top: number, children: ReactNode) => (
    <div
      style={abs(S.brief.chip[0] + S.brief.chipShift[dark ? 1 : 0], top, {
        transform: `rotate(${S.brief.chipTilt[dark ? 1 : 0]}deg)`,
        display: 'flex',
        alignItems: 'center',
        gap: space[8],
        padding: `${S.brief.chipPad[0]}px ${S.brief.chipPad[1]}px`,
        border: `1px solid ${color.ink}`,
        borderRadius: 999,
        background: dark ? color.ink : color.white,
        color: dark ? color.white : color.ink,
        fontSize: S.brief.chipSize,
        fontFamily: fontFamily.bold,
        whiteSpace: 'nowrap',
      })}
    >
      {children}
    </div>
  );
  const tag = (mark: ReactNode, label: string) => (
    <span style={{ display: 'flex', alignItems: 'center', gap: space[6], padding: S.brief.tagPad, background: color.paper, borderRadius: S.brief.tagRadius }}>
      {mark}
      {label}
    </span>
  );
  const arch = <Image source={asset.tagArch} style={{ width: space[14], height: size.bringArch }} contentFit="fill" />;
  const arrow = (dark: boolean) => <Image source={dark ? asset.iconArrowRightWhite : asset.iconArrowRight} style={{ width: size.icon, height: size.icon }} contentFit="contain" />;

  return (
    <div ref={root} className="hs" aria-label="Homepage. Scroll to move through the sections." style={{ ...vars, flex: 1, overflowY: 'auto', overflowX: 'hidden', position: 'relative', fontSize: S.type.body }}>
      <div data-hs="lead">{leadContent}</div>
      <div data-hs="story" style={{ position: 'relative', height: '4300vh' }}>
        <div data-hs="sticky" style={{ position: 'sticky', top: 0, overflow: 'hidden', background: color.paper }}>
          <div data-hs="stage" style={{ position: 'absolute', width: STAGE_W, height: STAGE_H, transformOrigin: 'top left', isolation: 'isolate', overflow: 'hidden' }}>
            <div data-hs="tone" style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }} />
            <div data-hs="pattern" style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', overflow: 'hidden' }}>
              <Mosaic />
            </div>
            <div data-hs="arch" style={{ position: 'absolute', background: color.mateOrange, zIndex: 1 }} />
            <div data-hs="slab" style={{ position: 'absolute', zIndex: 2, borderRadius: S.misc.slabRadius }} />

            {chapter(
              0,
              <>
                <div style={abs(space[64], size.heroTitleTop, { width: size.heroText })}>
                  <HeroTitle />
                </div>
                <p style={lead(space[64], size.heroLeadTop, { width: size.heroLead })}>Upload a screenshot, compare two versions, and save why you picked one.</p>
                <div style={abs(space[64], size.heroButtonsTop, { display: 'flex', gap: space[14] })}>
                  <Button label="Create free account" size="hero" arrow onPress={onStart} />
                  <Button label="Try the example project" size="hero" variant="outline" arrow onPress={onExample} />
                </div>
                <div style={abs(space[64], size.heroNoteTop, { display: 'flex', alignItems: 'center', gap: space[8] })}>
                  <Image source={asset.checkInk} style={{ width: size.check, height: size.checkHeight }} />
                  <span style={{ fontFamily: fontFamily.medium, fontSize: S.misc.noteSize, color: color.secondaryText }}>One free critique. No card needed.</span>
                </div>
                <div style={{ position: 'absolute', left: `calc(${size.heroArchLeft + size.heroPreviewArtLeft}px + var(--hs-extra))`, top: size.heroArchTop + size.heroPreviewArtTop }}>
                  <Image
                    source={asset.heroPreview}
                    accessibilityLabel="Campus café ordering at Make, v2, with feedback on your screen"
                    style={{ width: size.heroPreviewArt, height: size.heroPreviewArtHeight }}
                    contentFit="fill"
                  />
                </div>
              </>,
            )}

            {chapter(
              1,
              <>
                <h2 style={h2(S.value.titleLeft, S.value.titleTop)}>
                  Get help only
                  <br />
                  where you need it
                </h2>
                <div
                  style={abs(S.value.left, S.value.top, {
                    width: `calc(${S.value.width}px + var(--hs-extra))`,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: S.value.gap,
                  })}
                >
                  {[
                    ['Follow a clear project path', 'Brief → Make → Revise → Reflect'],
                    ['Get feedback on your screen', 'Add a screenshot and choose one decision to work on.'],
                    ['Keep every version', 'Save each attempt and one useful takeaway.'],
                  ].map(([title, body]) => (
                    <article key={title} style={{ borderTop: `${border.chosen}px solid ${color.mateOrange}`, paddingTop: S.value.pad }}>
                      <h3 style={{ fontSize: S.value.h3[0], lineHeight: px(S.value.h3[1]), marginBottom: S.value.h3Gap, color: color.ink }}>{title}</h3>
                      <p style={{ fontSize: S.value.p[0], lineHeight: px(S.value.p[1]), color: color.secondaryText }}>{body}</p>
                    </article>
                  ))}
                </div>
              </>,
            )}

            {chapter(
              2,
              <>
                {board(
                  2,
                  <>
                    <div style={white(abs(S.brief.box[0], S.brief.box[1], { width: S.brief.box[2], height: S.brief.box[3], padding: S.brief.pad, boxSizing: 'border-box' }))}>
                      <b style={{ display: 'block', fontSize: S.brief.eyebrow, letterSpacing: S.type.eyebrow.letterSpacing, marginBottom: S.brief.eyebrowGap }}>THE BRIEF</b>
                      <h4 style={{ fontSize: S.brief.h4[0], lineHeight: px(S.brief.h4[1]) }}>
                        Make pickup the first thing
                        <br />
                        students see.
                      </h4>
                      <p style={{ fontSize: S.brief.p[0], lineHeight: px(S.brief.p[1]), marginTop: S.brief.pGap }}>
                        Students order between classes. Pickup has to be obvious, and the menu still easy to find.
                      </p>
                      <div style={{ display: 'flex', gap: S.brief.tagGap, marginTop: S.brief.tagsGap, fontSize: S.brief.tags }}>
                        {tag(arch, 'Students')}
                        {tag(<span style={{ width: space[10], height: space[10], borderRadius: 999, background: color.opusYellow }} />, 'Pickup first')}
                        {tag(<Image source={asset.tagTriangle} style={{ width: space[14], height: size.bringTriangle }} contentFit="fill" />, '8am rush')}
                      </div>
                    </div>
                    {chip(false, S.brief.chip[1], '↑  cafe-home-v1.png')}
                    {chip(
                      true,
                      S.brief.chip[2],
                      <>
                        {arch}
                        Goal · pickup easy to find
                      </>,
                    )}
                    <b style={abs(S.brief.caption[0], S.brief.caption[1], { fontSize: S.brief.caption[2] })}>Your screen and goal stay side by side</b>
                  </>,
                )}
                {copy(2, stepCopy(1, 'Bring your work', 'Start the café brief or bring your own screen.', 'Know your next step', 'A brief, a stage goal, and one practical task.', true))}
              </>,
            )}

            {chapter(
              3,
              <>
                {board(
                  3,
                  <>
                    <div data-hs-lens="" style={abs(S.askChat.box[0], S.askChat.box[1], { width: S.askChat.box[2] })}>
                      <AskChat on={scene === 3} reduced={reduced} />
                    </div>
                    <b style={abs(S.brief.caption[0], S.brief.caption[1], { fontSize: S.brief.caption[2] })}>Feedback is pinned to what is visible</b>
                  </>,
                )}
                {copy(3, stepCopy(2, 'Ask about one decision', 'Feedback points to your screen and explains one principle.', 'Understand the feedback', 'See which part of your screen to change and why.'))}
              </>,
            )}

            {chapter(
              4,
              <>
                {board(
                  4,
                  <>
                    <div style={abs(S.compare.buttons[0], S.compare.buttons[1], { width: S.compare.buttons[2], display: 'flex', justifyContent: 'space-between' })}>
                      <button
                        type="button"
                        aria-label="Show v2, the alternative"
                        onClick={() => jelly.current?.glide(1)}
                        style={pill(false, { fontSize: S.compare.buttonSize, padding: `${S.compare.buttonPad[0]}px ${S.compare.buttonPad[1]}px` })}
                      >
                        v2 · Alternative
                      </button>
                      <button
                        type="button"
                        aria-label="Show v3, the chosen version"
                        onClick={() => jelly.current?.glide(0)}
                        style={pill(true, { fontSize: S.compare.buttonSize, padding: `${S.compare.buttonPad[0]}px ${S.compare.buttonPad[1]}px` })}
                      >
                        ✓ v3 · chosen
                      </button>
                    </div>
                    <div
                      style={white(
                        abs(S.compare.lesson[0], S.compare.lesson[1], {
                          width: S.compare.lesson[2],
                          height: S.compare.lesson[3],
                          padding: S.compare.lessonPad,
                          boxSizing: 'border-box',
                          fontSize: S.compare.lessonSize,
                          display: 'flex',
                          flexDirection: 'column',
                        }),
                      )}
                    >
                      <VersaAnswer on={scene === 4} reduced={reduced} />
                    </div>
                  </>,
                )}
                {copy(4, stepCopy(3, 'Compare, revise, reflect', 'Compare two directions, save your pick and why.', 'See how you improved', 'Save the version you chose and one lesson for next time.'))}
              </>,
            )}

            {chapter(
              5,
              <>
                {board(
                  5,
                  <>
                  <div style={white(abs(S.versions.box[0], S.versions.box[1], { width: S.versions.box[2], height: S.versions.box[3], padding: S.versions.pad, boxSizing: 'border-box' }))}>
                    <b>Versions</b>
                    <div style={abs(S.versions.thumbs[0], S.versions.thumbs[1], { width: S.versions.thumbs[2], display: 'grid', gap: S.versions.thumbGap })}>
                      {[1, 2, 3].map((v) => {
                        const T = S.versions.thumb;
                        return (
                          <button
                            key={v}
                            type="button"
                            className="hs-thumb"
                            data-selected={version === v || undefined}
                            aria-pressed={version === v}
                            aria-label={`View version ${v}`}
                            onClick={() => setVersion(v)}
                            style={{
                              background: color.paper,
                              padding: `${T.pad[0]}px ${T.pad[1]}px`,
                              borderRadius: T.radius,
                              border: `${T.border}px solid transparent`,
                              fontSize: T.size,
                              height: T.height,
                              boxSizing: 'border-box',
                              textAlign: 'left',
                            }}
                          >
                            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                              <b>v{v}</b>
                              <span style={{ fontSize: T.tag, color: S.ink.thumbText }}>{['Original', 'Alternative', 'Saved revision'][v - 1]}</span>
                            </span>
                            <Image source={CAFE[v]} style={{ width: T.img[0], height: T.img[1], marginTop: T.imgGap }} contentFit="contain" />
                          </button>
                        );
                      })}
                    </div>
                    <div style={abs(S.versions.saved[0], S.versions.saved[1], { width: S.versions.saved[2], fontSize: S.versions.savedSize })} aria-live="polite">
                      <b>{VERSION_NOTES[version][0]}</b>
                      <p style={{ fontSize: S.versions.savedP[0], lineHeight: px(S.versions.savedP[1]), marginTop: S.versions.savedGap }}>{VERSION_NOTES[version][1]}</p>
                    </div>
                  </div>
                  {/* Fix 11: what was decided, which version, who helped. */}
                  {DECIDED.map(([tag, tone, title, who], n) => {
                    const [x, y, tilt] = S.decided.cards[n];
                    const D = S.decided;
                    return (
                      <div
                        key={tag}
                        style={white(
                          abs(x, y, {
                            width: D.width,
                            padding: `${D.pad[0]}px ${D.pad[1]}px`,
                            boxSizing: 'border-box',
                            borderRadius: D.radius,
                            boxShadow: D.shadow,
                            transform: `rotate(${tilt}deg)`,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: D.gap,
                          }),
                        )}
                      >
                        <b style={{ display: 'flex', alignItems: 'center', gap: space[6], fontSize: D.tag, color: color.secondaryText }}>
                          <span style={{ width: D.dot, height: D.dot, borderRadius: 999, background: tone }} />
                          {tag}
                        </b>
                        <b style={{ fontSize: D.h[0], lineHeight: px(D.h[1]) }}>{title}</b>
                        <span style={{ fontSize: D.who, color: color.secondaryText }}>{who}</span>
                      </div>
                    );
                  })}
                  </>,
                )}
                {copy(
                  5,
                  <>
                    <h2 style={{ fontSize: S.introCopy.h2[0], lineHeight: px(S.introCopy.h2[1]), letterSpacing: S.type.h2.letterSpacing, marginBottom: S.introCopy.h2Gap }}>
                      Look inside the café project
                    </h2>
                    <p style={{ fontSize: S.introCopy.lead[0], lineHeight: px(S.introCopy.lead[1]), color: S.ink.lead, marginBottom: S.introCopy.leadGap }}>
                      Bring one screen and a goal. Every version stays saved.
                    </p>
                    <button
                      type="button"
                      onClick={onExample}
                      style={pill(false, { width: 'max-content', maxWidth: '100%', fontSize: S.introCopy.pillSize, padding: `${S.introCopy.pillPad[0]}px ${S.introCopy.pillPad[1]}px` })}
                    >
                      Try the example project {arrow(false)}
                    </button>
                  </>,
                )}
              </>,
            )}

            {chapter(
              6,
              <>
                <h2 data-hs="crew-title" style={h2(S.crew.left, S.crew.titleTop, { whiteSpace: 'nowrap' })}>Meet your four helpers</h2>
                <div data-hs="crew-grid" style={{ position: 'absolute', left: `calc(${S.crew.left}px + var(--hs-half))`, top: S.crew.top, display: 'flex', gap: S.crew.gap, willChange: 'transform,opacity,filter' }}>
                  {CREW_CARDS.map(([name, title, job, body]) => {
                    const C = S.crew;
                    const onBlue = name === 'arti';
                    return (
                      <button
                        key={name}
                        type="button"
                        data-hs-card=""
                        aria-label={`${title}, ${job}. ${body} Say hi.`}
                        onClick={() => actors.current[name]?.greet()}
                        style={{
                          position: 'relative',
                          width: C.card[0],
                          height: C.card[1],
                          padding: C.pad,
                          boxSizing: 'border-box',
                          borderRadius: C.radius,
                          overflow: 'hidden',
                          background: CREW_COLORS[name],
                          color: onBlue ? color.white : color.ink,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                          justifyContent: 'flex-start',
                          willChange: 'transform',
                        }}
                      >
                        <h3 data-hs-text="" style={{ fontSize: C.h3[0], lineHeight: px(C.h3[1]) }}>
                          {title}
                        </h3>
                        <b data-hs-text="" style={{ display: 'block', fontSize: C.b, marginTop: C.bGap }}>
                          {job}
                        </b>
                        <p data-hs-text="" style={{ color: 'inherit', fontSize: C.p[0], lineHeight: px(C.p[1]), marginTop: C.pGap }}>
                          {body}
                        </p>
                        {name === 'opus' ? (
                          <span
                            style={abs(C.pedestal[0], C.pedestal[1], {
                              width: C.pedestal[2],
                              height: C.pedestal[2],
                              border: `${C.ring}px solid ${color.ink}`,
                              borderRadius: '50%',
                              boxSizing: 'border-box',
                              pointerEvents: 'none',
                            })}
                          />
                        ) : (
                          <Image
                            source={{ mate: asset.crewShapeMate, versa: asset.crewShapeVersa, arti: asset.crewShapeArti }[name]}
                            style={abs(C.pedestal[0], C.pedestal[1], { width: C.pedestal[2], height: C.shape[name], pointerEvents: 'none' }) as object}
                            contentFit="fill"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </>,
            )}

            {chapter(
              7,
              <>
                <div data-hs="game" style={white(abs(S.game.left, S.game.top, { width: `calc(${S.game.width}px + var(--hs-extra))`, height: S.game.height }))}>
                  {(['m', 'o', 'v', 'a'] as const).map((l) => (
                    <div key={l} data-hs-slot="" style={{ position: 'absolute', pointerEvents: 'none' }}>
                      <Image source={asset.letterSlot[l]} accessibilityLabel={`${l} slot`} style={{ width: '100%', height: '100%' }} contentFit="fill" />
                    </div>
                  ))}
                  {(['m', 'o', 'v', 'a'] as const).map((l) => (
                    <button key={l} type="button" className="hs-letter" data-hs-letter={l} aria-pressed="false" aria-label={`Place letter ${l}`} style={{ position: 'absolute' }}>
                      <Image source={asset.letter[l]} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' } as object} contentFit="fill" />
                    </button>
                  ))}
                </div>
                <b style={abs(S.game.caption[0], S.game.caption[1], { fontSize: S.game.caption[2] })}>m + o + v + a = mova. You bring the make.</b>
              </>,
            )}

            {chapter(
              8,
              <>
                <h2 style={h2(space[64], S.tools.titleTop)}>
                  What each
                  <br />
                  tool costs
                </h2>
                <p style={lead(space[64], S.tools.leadTop)}>
                  You always see the cost before you run something
                  <br />
                  new.
                </p>
                <div style={{ position: 'absolute', left: `calc(${S.tools.left}px + var(--hs-extra))`, top: S.tools.top, width: S.tools.width }}>
                  {[
                    [asset.toolIconCritique, 'Critique', 'Find what to improve.', '5 credits / new run'],
                    [asset.toolIconCompare, 'Compare', 'View versions side by side.', 'Manual comparison · Free'],
                    [asset.toolIconTutorials, 'Tutorials', 'Learn a tool or principle.', 'Short guides · Free'],
                  ].map(([icon, title, body, cost], n) => (
                    <article
                      key={title as string}
                      className="hs-tool"
                      style={{ display: 'flex', alignItems: 'center', gap: S.tools.rowGap, borderTop: `1px solid ${S.ink.rule}`, padding: `${S.tools.rowPad}px 0`, '--hs-row': n } as CSSProperties}
                    >
                      {/* Each row is tapped in turn as the chapter shows: the icon presses, a ring spreads, the cost pops in. */}
                      <span className="hs-tool-icon" style={{ position: 'relative', display: 'block', width: S.tools.icon, height: S.tools.icon, flexShrink: 0 }}>
                        <span className="hs-tool-ring" style={{ position: 'absolute', inset: 0, borderRadius: 999, border: `${S.tools.ring}px solid ${color.ink}` }} />
                        <Image source={icon as number} style={{ width: S.tools.icon, height: S.tools.icon }} contentFit="contain" />
                      </span>
                      <div>
                        <h3 style={{ fontSize: S.tools.h3 }}>{title as string}</h3>
                        <p style={{ fontSize: S.tools.p, marginTop: S.tools.pGap }}>{body as string}</p>
                      </div>
                      <b className="hs-tool-cost" style={{ fontSize: S.tools.tag, background: color.paper, borderRadius: 999, padding: S.tools.tagPad, marginLeft: 'auto' }}>{cost as string}</b>
                    </article>
                  ))}
                </div>
              </>,
            )}

            {chapter(
              9,
              <>
                <h2 style={h2(space[64], S.plans.titleTop, { color: color.white })}>
                  Start free,
                  <br />
                  add AI help when you need it
                </h2>
                <p style={lead(space[64], S.plans.leadTop, { color: S.ink.muted })}>Credits are only used for new AI requests. You see the price first.</p>
                <div style={{ position: 'absolute', left: `calc(${S.plans.left}px + var(--hs-half))`, top: S.plans.top, display: 'flex', gap: S.plans.gap }}>
                  {(
                    [
                      ['Free Preview', asset.planFree, '$0', '', 'Try the first stages', ['1 included critique', 'Project setup and first-stage guidance', 'Continue with a Project Pass'], 'Create free account'],
                      ['Project Pass', asset.planPass, '$19', 'one-time', 'One guided project', ['4 included critiques', 'All stages, revisions and reflection', 'Extra use priced before you start'], 'Get Project Pass'],
                      ['Studio', asset.planStudio, '$12', '/ month', 'Ongoing practice', ['400 credits each month', '2 active projects', 'History and decisions across projects'], 'Choose Studio'],
                    ] as const
                  ).map(([name, icon, price, per, blurb, items, action]) => {
                    const P = S.plans;
                    const featured = name === 'Project Pass';
                    return (
                      <article
                        key={name}
                        style={{
                          width: P.card,
                          minHeight: P.cardMin,
                          boxSizing: 'border-box',
                          display: 'flex',
                          flexDirection: 'column',
                          border: `1px solid ${featured ? color.opusYellow : S.ink.planBorder}`,
                          background: featured ? color.opusYellow : S.ink.planCard,
                          color: featured ? color.ink : color.white,
                          borderRadius: P.radius,
                          padding: P.pad,
                        }}
                      >
                        <b style={{ display: 'flex', alignItems: 'center', gap: P.iconGap, minHeight: P.heading[2], lineHeight: px(P.heading[1]), fontSize: P.heading[0], whiteSpace: 'nowrap' }}>
                          <Image source={icon} style={{ width: P.icon[0], height: P.icon[1] }} contentFit="contain" />
                          {name}
                          {featured && (
                            <span
                              style={{
                                marginLeft: 'auto',
                                fontSize: P.badge[0],
                                lineHeight: px(P.badge[1]),
                                padding: `${P.badgePad[0]}px ${P.badgePad[1]}px`,
                                background: color.ink,
                                color: color.white,
                                borderRadius: S.misc.badgeRadius,
                              }}
                            >
                              Full project
                            </span>
                          )}
                        </b>
                        <h3 style={{ fontSize: P.price, marginTop: P.priceGap }}>
                          {price} {per && <small style={{ fontSize: P.unit }}>{per}</small>}
                        </h3>
                        <p style={{ color: 'inherit' }}>{blurb}</p>
                        <ul style={{ fontSize: P.list[0], lineHeight: px(P.list[1]), paddingLeft: P.listPad, margin: `${P.listGap}px 0` }}>
                          {items.map((it) => (
                            <li key={it}>{it}</li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          className="hs-plan"
                          onClick={() => onPlan(name)}
                          style={pill(featured, {
                            display: 'flex',
                            fontSize: P.button[0],
                            padding: P.button[1],
                            minHeight: P.button[2],
                            marginTop: 'auto',
                            borderColor: featured ? color.ink : color.white,
                          })}
                        >
                          {action}
                        </button>
                      </article>
                    );
                  })}
                </div>
                <small style={abs(space[64], S.plans.noteTop, { color: S.ink.note })}>
                  Some tools need Project Pass or Studio. Deeper AI tools use credits. Manual compare and notes stay free.
                </small>
              </>,
            )}

            {chapter(
              10,
              <>
                <h2 style={h2(space[64], S.faq.titleTop, { whiteSpace: 'nowrap' })}>Common questions</h2>
                <div style={{ position: 'absolute', left: `calc(${S.faq.left}px + var(--hs-extra))`, top: S.faq.top, width: S.faq.width }}>
                  {FAQS.map(([qn, an], i) => {
                    const shown = faqOpen === i;
                    return (
                      <article key={qn} style={{ padding: `${S.faq.pad[0]}px 0 ${S.faq.pad[1]}px`, borderTop: `1px solid ${S.ink.rule}` }}>
                        <button
                          type="button"
                          aria-expanded={shown}
                          onClick={() => setFaqOpen(shown ? null : i)}
                          style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', gap: space[16], textAlign: 'left', cursor: 'pointer' }}
                        >
                          <h3 style={{ fontSize: S.faq.h3, fontFamily: fontFamily.bold }}>{qn}</h3>
                          <Image
                            accessibilityLabel=""
                            source={asset.iconChevronDown}
                            style={{ width: size.icon, height: size.icon, transform: [{ rotate: shown ? '180deg' : '0deg' }] }}
                            contentFit="contain"
                          />
                        </button>
                        {shown && <p style={{ fontSize: S.faq.p, marginTop: S.faq.h3Gap }}>{an}</p>}
                      </article>
                    );
                  })}
                </div>
              </>,
            )}

            {chapter(
              11,
              <>
                <h2 style={h2(0, S.cta.titleTop, { width: `calc(${STAGE_W}px + var(--hs-extra))`, textAlign: 'center' })}>Try the café project first</h2>
                <p style={lead(0, S.cta.leadTop, { width: `calc(${STAGE_W}px + var(--hs-extra))`, textAlign: 'center', color: S.ink.text })}>
                  Keep your projects and versions in one place.
                </p>
                <div style={{ position: 'absolute', left: 0, width: `calc(${STAGE_W}px + var(--hs-extra))`, top: S.cta.actionsTop, display: 'flex', justifyContent: 'center', gap: S.cta.actionsGap }}>
                  <Button label="Create free account" size="hero" arrow onPress={onStart} />
                  <Button label="Try the example project" size="hero" variant="outline" arrow onPress={onExample} />
                </div>
                <div style={{ position: 'absolute', left: 0, top: S.footer.top, bottom: 0, display: 'flex', width: `calc(${STAGE_W}px + var(--hs-extra))` }}>
                  <Footer compact onSection={(id) => goRef.current(FOOTER_TO[id])} onHome={() => goRef.current(0)} />
                </div>
              </>,
            )}

            {/* One café screen travels between the sections; the text around it stays real. */}
            <div data-hs="surface" style={{ position: 'absolute', zIndex: 5, background: color.white, borderRadius: S.card.radius, willChange: 'left,top,width,height' }}>
              <div data-hs="image" style={{ position: 'absolute', borderRadius: S.card.imageRadius, overflow: 'hidden', touchAction: 'pan-y' }}>
                <div data-hs="base" style={{ position: 'absolute', inset: 0, transition: `opacity ${play.settle}ms ease-out` }}>
                  <Image
                    source={CAFE[scene === 2 ? 1 : scene === 3 || scene <= 1 ? 2 : scene === 5 ? version : 3]}
                    accessibilityLabel="Café project screen"
                    style={{ width: '100%', height: '100%' }}
                    contentFit="cover"
                  />
                </div>
                {/* "Order pickup" keeps its full strength while the rest dims, and the blue ring draws round it. */}
                <div data-hs="keep" style={{ position: 'absolute', overflow: 'hidden', borderRadius: 999, display: scene === 3 ? 'block' : 'none' }}>
                  <div data-hs="keep-image" style={{ position: 'absolute' }}>
                    <Image source={asset.cafe2} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                  </div>
                </div>
                <div
                  data-hs="ring"
                  style={{
                    position: 'absolute',
                    display: scene === 3 ? 'block' : 'none',
                    boxSizing: 'border-box',
                    border: `${border.focus}px solid ${color.artiBlue}`,
                    borderRadius: 999,
                    clipPath: 'inset(0 100% 0 0 round 999px)',
                    transition: 'clip-path 600ms cubic-bezier(0.16, 1, 0.3, 1)',
                    pointerEvents: 'none',
                  }}
                />
                {scene === 4 && (
                  <div data-hs="compare" data-w={compareBox[0]} style={{ position: 'absolute', left: 0, top: 0, transformOrigin: 'top left' }}>
                    <ImageCompare
                      ref={jelly}
                      w={compareBox[0]}
                      h={compareBox[1]}
                      corner={0}
                      labels={false}
                      before={<Image source={asset.cafe2} style={{ width: compareBox[0], height: compareBox[1] }} contentFit="cover" />}
                      after={<Image source={asset.cafe3} style={{ width: compareBox[0], height: compareBox[1] }} contentFit="cover" />}
                      knob={
                        <span style={{ display: 'flex', alignItems: 'center' }}>
                          <span style={{ transform: 'scaleX(-1)', display: 'flex' }}>
                            <Image source={asset.iconArrowRightWhite} style={{ width: size.iconXs, height: size.iconXs }} contentFit="contain" />
                          </span>
                          <Image source={asset.iconArrowRightWhite} style={{ width: size.iconXs, height: size.iconXs }} contentFit="contain" />
                        </span>
                      }
                      look={compareJelly}
                      label="Compare v2 and v3"
                      valueText={(n) => `${n}% v2, ${100 - n}% v3`}
                      onChange={(p) => onCompare(p)}
                      reduced={reduced}
                    />
                  </div>
                )}
              </div>
              <button
                type="button"
                data-hs="pin"
                aria-label="Show what this feedback refers to"
                style={{
                  position: 'absolute',
                  display: 'none',
                  placeItems: 'center',
                  width: S.pin.size,
                  height: S.pin.size,
                  background: color.ink,
                  color: color.white,
                  border: `${S.pin.border}px solid ${color.white}`,
                  borderRadius: '50%',
                  boxSizing: 'border-box',
                  zIndex: 8,
                  fontFamily: fontFamily.bold,
                  transition: `transform ${play.settle}ms ease-out`,
                }}
              >
                1
              </button>
            </div>

            <div style={{ position: 'absolute', inset: 0, zIndex: 8, pointerEvents: 'none' }}>
              {ACTORS.map((name) => (
                <StoryActor
                  key={name}
                  name={name}
                  reduced={reduced}
                  ref={(h) => {
                    actors.current[name] = h;
                  }}
                  frameRef={(f) => {
                    actorFrames.current[name] = f;
                  }}
                />
              ))}
            </div>

            <div
              data-hs="glass"
              aria-hidden
              style={{ position: 'absolute', left: 0, top: 0, zIndex: 9, visibility: 'hidden', pointerEvents: 'none', transformOrigin: 'center', ...stickerShadow }}
            >
              <div data-hs-glass-art="" style={{ position: 'absolute' }}>
                <Image source={asset.lens.back} style={{ width: '100%', height: '100%' }} contentFit="fill" />
              </div>
              <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: color.white }}>
                <div data-hs="glass-copy" style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0' }}>
                  <Image source={asset.cafe2} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                  <div
                    data-hs="glass-ring"
                    style={{ position: 'absolute', boxSizing: 'border-box', border: `${border.focus}px solid ${color.artiBlue}`, borderRadius: 999, opacity: 0 }}
                  />
                </div>
              </div>
              <div data-hs-glass-art="" style={{ position: 'absolute' }}>
                <Image source={asset.lens.ring} style={{ width: '100%', height: '100%' }} contentFit="fill" />
              </div>
              <div data-hs-glass-art="" data-hs="glass-marks" style={{ position: 'absolute' }}>
                <Image source={asset.lens.marks} style={{ width: '100%', height: '100%' }} contentFit="fill" />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
});

const NOTE = '“Order pickup” is the only filled button, so it reads first. Is “View menu” still easy to find?';

function Dots() {
  return (
    <span className="hs-dots" aria-hidden style={{ gap: space[4] }}>
      {[0, 1, 2].map((d) => (
        <i key={d} style={{ width: space[6], height: space[6] }} />
      ))}
    </span>
  );
}

const ANSWER_WORDS = NOTE.split(' ');
const CHAT_SUMMARY =
  'Example: you ask Arti "Does pickup stand out?" about cafe-home-v2.png. Arti answers: ' +
  NOTE +
  ' The answer is saved to v2 notes, and you decide: keep pickup filled, make "View menu" a text link with an arrow.';

/**
 * Ask about one decision · AI answers live (after whyspace.app, 2026-12-08). The hero stays still; this chapter is
 * where the AI shows itself. A short thread plays on a loop while the chapter is on screen: you ask, Arti looks, the answer writes itself, "saved", your decision.
 * Steps: 0 empty, 1 question, 2 Arti looking, 3 answer writing, 4 (pause), 5 saved, 6 decided.
 */
const DECIDED = [
  ['Decided · v2', color.mateOrange, 'Pickup is the only filled button', 'Arti · critique'],
  ['Decided · v3', color.versaPink, 'The menu keeps an outline', 'Versa · compare'],
] as const;

const VERSA_WORDS = 'v3 keeps pickup as the only filled button, so it reads first. The outlined menu button keeps the second action easy to find.'.split(' ');

/** Fix 10: Versa types its comparison while the chapter is on screen, then the lesson is saved. Plays once per visit. */
function VersaAnswer({ on, reduced }: { on: boolean; reduced: boolean }) {
  const C = S.compare;
  const [words, setWords] = useState(reduced ? VERSA_WORDS.length : 0);
  useEffect(() => {
    if (reduced) {
      setWords(VERSA_WORDS.length);
      return undefined;
    }
    setWords(0);
    if (!on) return undefined;
    let n = 0;
    let tick: ReturnType<typeof setInterval> | undefined;
    const wait = setTimeout(() => {
      tick = setInterval(() => {
        n += 1;
        setWords(n);
        if (n >= VERSA_WORDS.length && tick) clearInterval(tick);
      }, play.aiWord * 2);
    }, play.aiThink);
    return () => {
      clearTimeout(wait);
      if (tick) clearInterval(tick);
    };
  }, [on, reduced]);
  const done = words >= VERSA_WORDS.length;
  return (
    <>
      <b style={{ display: 'flex', alignItems: 'center', gap: space[8] }}>
        <span style={{ width: space[14], height: space[14], borderRadius: 999, background: color.versaPink, flex: 'none' }} />
        Versa · comparing v2 and v3
      </b>
      <p aria-label={VERSA_WORDS.join(' ')} style={{ fontSize: C.answer[0], lineHeight: px(C.answer[1]), color: color.ink, marginTop: C.answerGap }}>
        <span aria-hidden>{VERSA_WORDS.slice(0, words).join(' ')}</span>
        {!done && <span aria-hidden className="hs-caret" style={{ color: color.artiBlue }}> |</span>}
      </p>
      <span
        style={{
          marginTop: 'auto',
          alignSelf: 'flex-start',
          display: 'inline-flex',
          alignItems: 'center',
          gap: space[6],
          padding: `${C.savedPad[0]}px ${C.savedPad[1]}px`,
          borderRadius: 999,
          background: color.paper,
          fontFamily: fontFamily.bold,
          fontSize: C.saved,
          opacity: done ? 1 : 0,
          transition: reduced ? 'none' : `opacity ${play.settle}ms ease-out`,
        }}
      >
        <span style={{ width: space[10], height: space[10], borderRadius: 999, background: color.opusYellow }} />
        Lesson saved
      </span>
    </>
  );
}

function AskChat({ on, reduced }: { on: boolean; reduced: boolean }) {
  const C = S.askChat;
  const [step, setStep] = useState(reduced ? 6 : 0);
  const [words, setWords] = useState(reduced ? ANSWER_WORDS.length : 0);
  useEffect(() => {
    if (reduced) {
      setStep(6);
      setWords(ANSWER_WORDS.length);
      return undefined;
    }
    setStep(0);
    setWords(0);
    if (!on) return undefined;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let tick: ReturnType<typeof setInterval> | undefined;
    const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));
    const run = () => {
      setStep(0);
      setWords(0);
      at(play.aiStep, () => setStep(1));
      at(play.aiStep * 2, () => setStep(2));
      at(play.aiStep * 2 + play.aiThink, () => {
        setStep(3);
        let n = 0;
        tick = setInterval(() => {
          n += 1;
          setWords(n);
          if (n < ANSWER_WORDS.length) return;
          if (tick) clearInterval(tick);
          at(play.aiStep, () => setStep(4));
          at(play.aiStep * 2, () => setStep(5));
          at(play.aiStep * 3, () => setStep(6));
          at(play.aiStep * 3 + play.aiLoop, run);
        }, play.aiWord);
      });
    };
    run();
    return () => {
      timers.forEach(clearTimeout);
      if (tick) clearInterval(tick);
    };
  }, [on, reduced]);
  const show = (from: number): CSSProperties => ({
    opacity: step >= from ? 1 : 0,
    transform: step >= from ? 'none' : `translateY(${C.rise}px)`,
    transition: reduced ? 'none' : `opacity ${play.settle}ms ease-out, transform ${play.settle}ms ease-out`,
  });
  const pill = (bg: string, pad: readonly number[], radius: number): CSSProperties => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: space[8],
    background: bg,
    padding: `${pad[0]}px ${pad[1]}px`,
    borderRadius: radius,
  });
  const dot = (c: string) => <span aria-hidden style={{ width: C.dot, height: C.dot, borderRadius: 999, background: c, flex: 'none' }} />;
  const writing = step === 3 && words < ANSWER_WORDS.length;
  return (
    <div
      role="group"
      aria-label={CHAT_SUMMARY}
      style={{
        boxSizing: 'border-box',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: C.gap,
        padding: `${C.pad[0]}px ${C.pad[1]}px`,
        borderRadius: C.radius,
        background: color.white,
        boxShadow: `0 ${shadow.preview.offsetY}px ${shadow.preview.blur}px ${alpha(color.previewShadow, shadow.preview.opacity)}`,
        color: color.ink,
      }}
    >
      <div aria-hidden style={{ display: 'flex', flexDirection: 'column', gap: C.gap }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', alignItems: 'center', gap: space[8], ...show(1) }}>
          <span style={{ ...pill(color.chip, C.chipPad, C.attachRadius), fontSize: C.small, fontFamily: fontFamily.medium }}>cafe-home-v2.png</span>
          <span style={{ ...pill(color.ink, C.bubblePad, C.bubbleRadius), color: color.white, fontSize: C.question, fontFamily: fontFamily.medium }}>Does pickup stand out?</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: space[8], minHeight: C.answerHeight, ...show(2) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: space[8], fontSize: C.small, fontFamily: fontFamily.bold }}>
            <span style={{ width: 0, height: 0, borderLeft: `${C.mark[0] / 2}px solid transparent`, borderRight: `${C.mark[0] / 2}px solid transparent`, borderBottom: `${C.mark[1]}px solid ${color.artiBlue}` }} />
            {step === 2 ? 'Arti is looking at your screen' : 'Arti · looked at your screen'}
            {step === 2 && <Dots />}
          </div>
          {step >= 3 && (
            <p style={{ fontSize: C.body[0], lineHeight: px(C.body[1]) }}>
              {ANSWER_WORDS.slice(0, words).join(' ')}
              {writing && <span className="hs-caret" style={{ display: 'inline-block', width: C.caret[0], height: C.caret[1], marginLeft: space[2], verticalAlign: 'middle', background: color.artiBlue }} />}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: space[8], fontSize: C.small, fontFamily: fontFamily.medium, color: color.secondaryText, ...show(5) }}>
          {dot(color.artiBlue)}
          Saved to v2 notes
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: space[6], padding: `${C.decidedPad[0]}px ${C.decidedPad[1]}px`, borderRadius: C.decidedRadius, background: color.guidance, ...show(6) }}>
          <b style={{ display: 'flex', alignItems: 'center', gap: space[8], fontSize: C.small }}>
            {dot(color.ink)}
            You decided · v3
          </b>
          <span style={{ fontSize: C.question }}>Keep pickup filled. Make “View menu” a text link with an arrow.</span>
        </div>
      </div>
    </div>
  );
}

const INDEXES = Array.from({ length: S.models.length }, (_, i) => i);

/** Pattern 05 · Crew mosaic, the existing 288 tile, edge to edge from a stable origin (as CrewMosaic). */
function Mosaic() {
  const tile = S.pattern.tile;
  const cols = Math.ceil((STAGE_W * 3) / tile);
  const rows = Math.ceil(STAGE_H / tile);
  const tiles: ReactNode[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      tiles.push(
        <Image key={`${r}-${c}`} source={asset.crewMosaicTile} style={{ position: 'absolute', left: c * tile, top: r * tile, width: tile, height: tile }} contentFit="fill" />,
      );
  return <>{tiles}</>;
}
