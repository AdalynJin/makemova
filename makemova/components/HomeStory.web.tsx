import { Image } from 'expo-image';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Animated } from 'react-native';

import { Button } from '@/components/Button';
import { Footer } from '@/components/Footer';
import { CrewLayers } from '@/components/CrewFigure';
import { HeroArch } from '@/components/HeroArch';
import { HeroMate } from '@/components/HeroMate';
import { HeroTitle } from '@/components/HeroTitle';
import { HeroWash } from '@/components/HeroWash';
import { ImageCompare, type ImageCompareHandle } from '@/components/ImageCompare';
import { MateTravel, type MateTravelHandle } from '@/components/MateTravel';
import { meltHero } from '@/lib/mateTravel';
import type { HomeStoryHandle, HomeStoryProps } from '@/components/HomeStory';
import {
  ACTORS,
  actorParticipates,
  arrival as arrivalOf,
  boardOpacity,
  chapterPhase,
  clamp,
  ease,
  footerLayout,
  glyphPosition,
  puzzleConfetti,
  introLayout,
  mix,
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
import { artiGlass, border, color, compareJelly, crewLayers, imageCompare, fontFamily, play, size, space, story as S } from '@/tokens';

/**
 * Homepage (web, desktop), as the approved Figma strip Homepage v4 (12079:89218, 2026-12-08):
 * - every section is its 1440 Figma frame, scaled down to fit a smaller window and centred on a wider one;
 * - Get help and How a project works' four steps are pinned (2026-12-09): one 1440 × 900 stage scrubbed by scroll,
 *   where the café screen travels between the steps and lands in the café project (step 4). Each step brings one
 *   flat crew shape in from the window's edge and a soft breathing glow in its colour round the board.
 * Kept from the existing homepage: the hero title's TechText hover and drag (HeroTitle), Mate's eyes, arm and
 * hellos (HeroMate's behaviour, here for every role), each role's own act (CrewLayers), the jelly compare line
 * (ImageCompare) with Versa following it, the Crew mosaic tile, the real Buttons and their routes.
 */

type Introduction = { name: ActorName; wash: string; board: string; actor: Pose; card: number[]; image: number[] };
const INTRO = S.introduction as unknown as Record<number, Introduction>;
const INTRO_KEYS = [2, 3, 4, 5];
type BoardShape = readonly ['arch' | 'circle' | 'ring' | 'up' | 'down', number, number, number, number, string, number, number];
const SHAPES = S.boardShapes as unknown as Record<number, readonly BoardShape[] | undefined>;
/** Footer section links jump to their chapter. */
const FOOTER_TO = { how: 2, example: 5, plans: 9, faq: 10 } as const;
/** Pinned (2026-12-09): Get help only where you need it, then How a project works' four steps (chapters 1–5). Every other section scrolls as a plain page. */
const FIRST = 1;
const LAST = 5;
type EdgeShape = {
  kind: 'arch' | 'up' | 'down' | 'circle';
  tone: string;
  at: Partial<Record<'left' | 'right' | 'top' | 'bottom', number>>;
  w: number;
  h: number;
};
const EDGE = S.edgeShapes as unknown as Record<number, EdgeShape>;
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
  ['versa', 'Versa', 'v · critique', 'Points out what to improve.'],
  ['arti', 'Arti', 'a · compare', 'Lays two versions side by side.'],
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
/** A button that is only its sticker. */
const bare: CSSProperties = { display: 'block', background: 'none', border: 0, padding: 0, margin: 0, cursor: 'pointer' };
/** Click and hover feedback for a sticker role (hs-hop): it jumps once, then goes back to its idle cheer. Hover hops from JS, not :hover, so a resting pointer never freezes the idle or swallows a click. */
const hopEl = (el: Element | null | undefined) => {
  if (!(el instanceof HTMLElement)) return;
  el.classList.remove('hs-hop');
  void el.offsetWidth;
  el.classList.add('hs-hop');
};
const endHop = (e: { currentTarget: HTMLElement; animationName: string }) => {
  if (e.animationName === 'hs-jump') e.currentTarget.classList.remove('hs-hop');
};

/* ── A role on the stage ─────────────────────────────────── */

type ActorHandle = { glassOut: (out: boolean) => void; greet: () => void; look: (x: number, y: number) => void; rest: () => void; idle: (on: boolean) => void };

/**
 * One crew role, drawn as CrewLayers (its own act, eyes and arm) inside the study's 233 × 245 frame. The engine
 * moves the frame; this keeps HeroMate's behaviour: eyes and arm follow the pointer, hover waves, press hops,
 * and it says hi every few seconds while it stands still on screen.
 */
const StoryActor = forwardRef<ActorHandle, { name: ActorName; reduced: boolean; frameRef: (el: HTMLDivElement | null) => void }>(function StoryActor(
  { name, reduced, frameRef },
  ref,
) {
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
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: FRAME_W,
        height: FRAME_H,
        transformOrigin: 'top left',
        willChange: 'transform',
        visibility: 'hidden',
      }}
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
});

/* ── The story ───────────────────────────────────────────── */

export const HomeStory = forwardRef<HomeStoryHandle, HomeStoryProps>(function HomeStory({ onStart, onExample, onPlan }, ref) {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const goRef = useRef<(i: number) => void>(() => {});
  const actorFrames = useRef<Partial<Record<ActorName, HTMLDivElement | null>>>({});
  const actors = useRef<Partial<Record<ActorName, ActorHandle | null>>>({});
  const jelly = useRef<ImageCompareHandle>(null);
  const helpers = useRef<CrewHandle>(null);
  const travelMate = useRef<MateTravelHandle>(null);
  /** The section the scroll guide's click goes to. */
  const guideNext = useRef<() => void>(() => {});
  const [scene, setScene] = useState(FIRST);
  const [version, setVersion] = useState(3);
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [compareBox, setCompareBox] = useState<[number, number]>([616, 393]);
  const chosen = useRef(false);
  /** Where the visitor left the compare line, and whether the story is sliding it to v3 on the way to the café project. */
  const compareAt = useRef<number>(imageCompare.start);
  const wiping = useRef(false);

  useImperativeHandle(ref, () => ({ go: (i: number) => goRef.current(i) }));

  // Arti (compare) leans after the jelly line and hops when v3 is chosen, as Versa did on the old compare visual.
  const onCompare = (p: number) => {
    if (!wiping.current) compareAt.current = p;
    const arti = root.current?.querySelector<HTMLElement>('[data-hs="compare-arti"]');
    if (arti && !reduced) arti.style.transform = `rotate(${(p - 0.5) * 2 * S.compare.lean}deg)`;
    const picked = p * 100 <= play.pickedAt;
    if (picked && !chosen.current && arti && !reduced) {
      arti.classList.remove('hs-hop');
      void arti.offsetWidth;
      arti.classList.add('hs-hop');
    }
    chosen.current = picked;
  };

  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const q = <T extends HTMLElement = HTMLElement>(name: string) => el.querySelector<T>(`[data-hs="${name}"]`)!;
    const qa = <T extends HTMLElement = HTMLElement>(sel: string) => Array.from(el.querySelectorAll<T>(sel));
    const scroller = el;
    const story = q('story');
    const sticky = q('sticky');
    const stage = q('stage');
    const scenes = INDEXES.map((i) => q(`scene-${i}`));
    const boards: Record<number, HTMLElement> = {};
    const copies: Record<number, HTMLElement> = {};
    const inners: Record<number, HTMLElement> = {};
    INTRO_KEYS.forEach((i) => {
      boards[i] = q(`board-${i}`);
      copies[i] = q(`copy-${i}`);
      inners[i] = q(`inner-${i}`);
    });
    const floatIn = `opacity ${S.copyEase.ms}ms ${S.copyEase.ease}, transform ${S.copyEase.ms}ms ${S.copyEase.ease}`;
    // Only arriving copy trails the scroll; leaving copy follows it at once, so two chapters' text never overlap.
    // A scene that just became visible starts from its own resting values, not from a stale fade.
    const shown = new Set<number>();
    const boardIn = `opacity ${S.boardEase.ms}ms ${S.copyEase.ease}, transform ${S.boardEase.ms}ms ${S.copyEase.ease}`;
    const trail = (el: HTMLElement | undefined, arriving: boolean, how = floatIn) => {
      if (el) el.style.transition = arriving && !reduced ? how : 'none';
    };
    const edges = qa('[data-hs-edge]');
    const surface = q('surface');
    const cafeShot = el.querySelector<HTMLElement>('[data-hs="cafe-shot"]');
    let wipeTo = -1;
    const imageBox = q('image');
    const pin = q('pin');
    const glass = q('glass');
    const askVersa = q('ask-versa');
    const glassCopy = q('glass-copy');
    const glassRing = q('glass-ring');
    const glassMarks = q('glass-marks');
    const glassArt = qa('[data-hs-glass-art]');
    const base = q('base');
    const keep = q('keep');
    const keepImage = q('keep-image');
    const ring = q('ring');
    const game = q('game');
    const slots = qa('[data-hs-slot]');
    const letters = qa<HTMLButtonElement>('[data-hs-letter]');
    const compareWrap = () => el.querySelector<HTMLElement>('[data-hs="compare"]');

    let scale = 1;
    let pageScale = 1;
    let autoPinned = false;
    let unit = 1;
    let progress = FIRST;
    /** The café screen trails the story a little, so its slide from board to board stays calm even after a quick snap. */
    let screenAt = FIRST;
    let desired = FIRST;
    let raf = 0;
    let active = -1;
    let holdInput = false;
    // eslint-disable-next-line prefer-const -- set below, read when the scroll settles
    let letterHeld = () => false;
    let currentScene = FIRST;
    const lastPose: Partial<Record<ActorName, number[]>> = {};
    const introLayouts: Record<number, ReturnType<typeof introLayout>> = {};
    let wordSlots: Glyph[] = [];
    const idle: Partial<Record<ActorName, boolean>> = {};
    let pointed = false;
    // Hero → Get help handoff: 0 while the hero is at the top, 1 once Get help is pinned.
    let handoff = 0;
    const handoffOf = () => (reduced ? 1 : clamp(scroller.scrollTop / Math.max(1, story.offsetTop)));

    const rect = (node: HTMLElement, v: number[]) => {
      node.style.left = px(v[0]);
      node.style.top = px(v[1]);
      node.style.width = px(v[2]);
      node.style.height = px(v[3]);
    };
    const box = (a: number[], b: number[], t: number) => a.map((v, i) => mix(v, b[i], t));
    const toChapter = (top: number) => FIRST + clamp((top - story.offsetTop) / unit, 0, LAST - FIRST);
    const topOf = (i: number) =>
      i >= FIRST && i <= LAST ? story.offsetTop + (i - FIRST) * unit : (el.querySelector<HTMLElement>(`[data-hs-page="${i}"]`)?.offsetTop ?? 0);
    const width = () => STAGE_W;

    const layoutWord = () => {
      wordSlots = wordLayout(game.offsetWidth || S.game.width);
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
      // Every section keeps its 1440 frame, centred, scaled with the window's width (a little past 1 on big screens).
      // The pinned steps also fit their used band to the window's height.
      pageScale = Math.min(scroller.clientWidth / STAGE_W, S.stage.maxScale);
      const [c0, c1] = S.stage.content;
      scale = Math.min(pageScale, h / (c1 - c0));
      const left = (scroller.clientWidth - STAGE_W * scale) / 2;
      sticky.style.height = px(h);
      stage.style.transform = `translate(${left}px,${h / 2 - ((c0 + c1) / 2) * scale}px) scale(${scale})`;
      el.style.setProperty('--hs-left', px((scroller.clientWidth - STAGE_W * pageScale) / 2));
      el.style.setProperty('--hs-scale', String(pageScale));
      el.style.setProperty('--hs-vh', px(h));
      INTRO_KEYS.forEach((i) => {
        const l = introLayout(i);
        introLayouts[i] = l;
        rect(boards[i], [l.board.x, l.board.y, l.board.w, l.board.h]);
        rect(copies[i], [l.copy.x, l.copy.y, l.copy.w, l.copy.h]);
        inners[i].style.width = px(l.board.w / l.scale);
        inners[i].style.height = px(l.board.h / l.scale);
        inners[i].style.transform = `scale(${l.scale})`;
      });
      const compare = poseOf(4).image;
      setCompareBox((c) => (Math.abs(c[0] - compare[2]) < 0.5 && Math.abs(c[1] - compare[3]) < 0.5 ? c : [compare[2], compare[3]]));
      layoutWord();
      unit = scrollUnit(h);
      story.style.height = px(unit * (LAST - FIRST) + h);
      desired = toChapter(scroller.scrollTop);
      handoff = handoffOf();
      measureGuide();
      requestRender();
    };

    const poseOf = (k: number): Model => {
      const original = S.models[k] as unknown as Model;
      const p: Model = { card: [...original.card], image: [...original.image], slab: [...original.slab] };
      const d = INTRO[k];
      if (!d) {
        // Get help (chapter 1) keeps its own Mate, landed there from the hero; everyone else is parked.
        ACTORS.forEach((name) => (p[name] = [...((owners[k].includes(name) && original[name]) || (S.off as unknown as Pose))] as Pose));
        return p;
      }
      const l = introLayouts[k] ?? introLayout(k);
      p.card = d.card.map((v, n) => v * l.scale + (n === 0 ? l.ox : n === 1 ? l.oy : 0));
      p.image = d.image.map((v) => v * l.scale);
      ACTORS.forEach((name) => (p[name] = [...((original[name] as Pose | undefined) ?? (S.off as unknown as Pose))] as Pose));
      if (owners[k].includes(d.name)) p[d.name] = [l.ox + d.actor[0] * l.scale, l.oy + d.actor[1] * l.scale, d.actor[2] * l.scale];
      return p;
    };

    const setSceneState = (i: number) => {
      if (active === i) return;
      active = i;
      currentScene = i;
      setScene(i);
      pin.style.display = i === 3 ? 'grid' : 'none';
      imageBox.style.cursor = i === 3 ? 'none' : 'default';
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
      const si = Math.min(LAST - 1, Math.floor(screenAt));
      const sTravel = chapterPhase(screenAt >= LAST ? 1 : screenAt - si);
      // Arriving copy waits for the café screen to pass, so the screen never slides over words.
      const copyIn = arrivalOf(si < i ? 0 : si === i ? Math.min(travel, sTravel) : travel).copy;

      scenes.forEach((s, n) => {
        const j = INDEXES[n];
        const present = j === i || j === i + 1;
        const source = j === i;
        s.style.visibility = present ? 'visible' : 'hidden';
        s.style.opacity = '1';
        s.style.transform = 'none';
        let readable = source ? outgoing : copyIn;
        trail(INTRO[j] ? copies[j] : s, present && !source && shown.has(j));
        if (INTRO[j]) trail(boards[j], present && !source && shown.has(j), boardIn);
        if (present) shown.add(j);
        else shown.delete(j);
        if (INTRO[j]) {
          const amount = boardOpacity(travel, source);
          boards[j].style.opacity = String(amount);
          boards[j].style.transform =
            `translateY(${source ? -S.board.leave * (1 - amount) : S.board.enter * (1 - amount)}px) scale(${S.board.scaleFrom + (1 - S.board.scaleFrom) * amount})`;
          copies[j].style.opacity = String(readable);
          copies[j].style.transform = `translateY(${source ? -S.board.copyLeave * (1 - readable) : S.board.copyEnter * (1 - readable)}px)`;
        } else {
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

      // Each step's crew shape comes in from its own window edge as the step arrives and slides back out as it leaves.
      edges.forEach((e) => {
        const j = Number(e.dataset.hsEdge);
        let on = j === i ? 1 - smooth(travel / S.arrival.out) : j === i + 1 ? arrive.board : 0;
        // Get help's soft arch rises from its corner as the hero's orange arch melts away (handoff).
        if (j === FIRST) on *= smooth(handoff);
        const [dx, dy] = (e.dataset.hsFrom ?? '0,0').split(',').map(Number);
        e.style.opacity = String(on);
        e.style.visibility = on > 0.001 ? 'visible' : 'hidden';
        e.style.transform = `translate(${dx * (1 - on) * S.edgeTravel}px,${dy * (1 - on) * S.edgeTravel}px)`;
      });

      // The shared café screen arrives with the board, before the role's colour spreads and the copy shows.
      const move = smooth((sTravel - S.surface.start) / S.surface.span);
      const sa = si === i ? a : poseOf(si);
      const sb = si === i ? b : poseOf(si + 1);
      let c = box(sa.card, sb.card, move);
      let im = box(sa.image, sb.image, move);
      if ((si === 2 || si === 3 || si === 4) && sTravel > 0) {
        const zoom = 1 + S.surface.zoom * Math.sin(Math.PI * move);
        c = [c[0] - (c[2] * (zoom - 1)) / 2, c[1] - (c[3] * (zoom - 1)) / 2, c[2] * zoom, c[3] * zoom];
        im = im.map((v) => v * zoom);
      }
      rect(surface, c);
      rect(imageBox, im);
      // Step 3 → 4: wherever the compare line was left, it slides right to left until the screen is all v3,
      // the same screen the café project opens on, so the change reads as one wipe rather than a cut.
      if (i === LAST - 1 && jelly.current) {
        wiping.current = travel > 0;
        if (travel > 0) {
          const to = compareAt.current * (1 - smooth(travel / S.compare.wipe));
          if (Math.abs(to - wipeTo) > 0.001) {
            wipeTo = to;
            jelly.current.glide(to);
          }
        } else wipeTo = -1;
      }
      // The café project's own screen stays hidden while the travelling screen flies in over it, so only one shows.
      if (cafeShot) cafeShot.style.opacity = si === LAST - 1 && sTravel < S.surface.handoff[0] ? '0' : '1';
      // On Get help the café screen is not there yet: it fades in as it flies to step 1.
      // In the café project (step 4) it lands on the versions preview, then gives way to the board's own screen.
      const fade =
        si === FIRST
          ? smooth((sTravel - S.surface.start) / S.surface.span)
          : si === LAST - 1
            ? 1 - smooth((sTravel - S.surface.handoff[0]) / S.surface.handoff[1])
            : 1;
      surface.style.opacity = String(fade);
      surface.style.visibility = fade > 0.001 ? 'visible' : 'hidden';
      const cw = compareWrap();
      if (cw) cw.style.transform = `scale(${im[2] / Math.max(1, Number(cw.dataset.w))})`;
      if (state === 3) {
        const [rl, rt, rw, rh] = [im[2] * RING.x, im[3] * RING.y, im[2] * RING.w, im[3] * RING.h];
        const corner = (size.askRingRadius * im[2]) / size.askShot;
        rect(keep, [rl, rt, rw, rh]);
        keep.style.borderRadius = px(corner);
        keepImage.style.width = px(im[2]);
        keepImage.style.height = px(im[3]);
        keepImage.style.left = px(-rl);
        keepImage.style.top = px(-rt);
        const pad = (space[4] * im[2]) / size.askShot;
        rect(ring, [rl - pad, rt - pad, rw + pad * 2, rh + pad * 2]);
        ring.style.borderRadius = px(corner + pad);
        pin.style.left = px(im[0] + im[2] * S.pin.at[0] - S.pin.size / 2);
        pin.style.top = px(im[1] + im[3] * S.pin.at[1] - S.pin.size / 2);
      }

      const H = S.helpers;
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
        // On the brief Mate doesn't keep waving: it points at your screen once (below), then follows the cursor.
        setIdle(still && !(name === 'mate' && state === 2));
        // Until Get help is pinned, the hero's Mate is still on its way down (MateTravel draws it).
        if (name === 'mate' && handoff < 1) {
          frame.style.visibility = 'hidden';
          frame.style.pointerEvents = 'none';
          setIdle(false);
        }
      });
      paintHandoff();
      paintGuide(i, travel, state);
      paintRelease();
      if (held()) wakeGlass();

      const canUse = travel < S.surface.live[0] || travel > S.surface.live[1];
      surface.style.pointerEvents = canUse && fade > 0.5 ? 'auto' : 'none';
      pin.tabIndex = state === 3 && canUse ? 0 : -1;

      if (state === 2 && travel === 0 && !pointed) {
        pointed = true;
        const r = imageBox.getBoundingClientRect();
        actors.current.mate?.look(r.left + r.width / 2, r.top + r.height / 2);
      }
      if (state !== 2) pointed = false;
      // Arriving on Ask about one decision, Arti's magnifier flies out by itself and settles on "Order pickup".
      if (state === 3 && (travel === 0 || travel === 1) && !autoPinned) {
        autoPinned = true;
        setTimeout(() => currentScene === 3 && pinOn(), play.lensAuto);
      }
      if (state !== 3) autoPinned = false;

      el.dataset.scene = String(state);
      el.dataset.progress = progress.toFixed(4);
      el.dataset.transition = travel.toFixed(4);
    };

    // The hero's Mate slides down with the scroll and lands in Get help's empty top right, where the stage's Mate takes over.
    function paintHandoff() {
      const hero = scroller.querySelector<HTMLElement>('#hero-mate');
      const art = actorFrames.current.mate?.firstElementChild as HTMLElement | null | undefined;
      if (hero) hero.style.visibility = handoff > 0 ? 'hidden' : '';
      meltHero(scroller, handoff);
      if (!hero || !art || handoff <= 0 || handoff >= 1) {
        travelMate.current?.hide();
        return;
      }
      const a = hero.getBoundingClientRect();
      const b = art.getBoundingClientRect();
      travelMate.current?.paint({ x: a.left, y: a.top, w: a.width }, { x: b.left, y: b.top, w: b.width }, handoff);
    }
    /*
     * Scroll guide: from Bring your work on, Mate · Lead the way leaves the board (over the first part of the 2 → 3
     * travel) and rides beside the scrollbar, level with how far down the page you are. Its bubble says what comes next.
     */
    const guide = q('guide');
    const guideArt = q('guide-art');
    const guideSticker = q('guide-sticker');
    const guidePlain = q('guide-plain');
    const guideBubble = q('guide-bubble');
    const lead = q('lead-mate');
    const Gd = S.guide;
    let guideAt = -1;
    const guideBox = { rect: { left: 0, top: 0 }, room: 0, tops: [] as number[], floors: {} as Record<number, number>, dark: [] as [number, number][], tuck: [] as [number, number][] };
    let guideDark = false;
    const measureGuide = () => {
      const b = scroller.getBoundingClientRect();
      guideBox.rect = { left: b.left, top: b.top };
      guideBox.room = scroller.scrollHeight - scroller.clientHeight;
      guideBox.tops = pages.map((k) => topOf(k));
      // Dark sections (plans, footer), in page coordinates: over them Mate wears its white edge and the line turns white.
      guideBox.dark = qa('[data-hs-dark]').map((d) => {
        const e = d.getBoundingClientRect();
        return [e.top - b.top + scroller.scrollTop, e.bottom - b.top + scroller.scrollTop];
      });
      // Sections whose content reaches the right edge: there Mate tucks into the corner.
      // Neighbours (tool costs → plans) join into one stretch, so Mate stays tucked across the seam.
      guideBox.tuck = [];
      Gd.tuck.pages.forEach((k) => {
        const e = el.querySelector<HTMLElement>(`[data-hs-page="${k}"]`)?.getBoundingClientRect();
        if (!e) return;
        const span: [number, number] = [e.top - b.top + scroller.scrollTop, e.bottom - b.top + scroller.scrollTop];
        const last = guideBox.tuck[guideBox.tuck.length - 1];
        if (last && span[0] - last[1] < 1) last[1] = span[1];
        else guideBox.tuck.push(span);
      });
      // A step with its words on the right: how low Mate has to ride to stay clear of the lines that reach its lane.
      const lane = b.left + scroller.clientWidth - Gd.right - Gd.art - Gd.clear[0];
      const stageTop = b.top + scroller.clientHeight / 2 - ((S.stage.content[0] + S.stage.content[1]) / 2) * scale;
      const words = document.createRange();
      INTRO_KEYS.forEach((k) => {
        const copy = copies[k].getBoundingClientRect();
        const copyTop = stageTop + introLayouts[k].copy.y * scale;
        guideBox.floors[k] = 0;
        copies[k].querySelectorAll('h3, p, b').forEach((line) => {
          words.selectNodeContents(line);
          const w = words.getBoundingClientRect();
          if (w.right > lane) guideBox.floors[k] = Math.max(guideBox.floors[k], copyTop + w.bottom - copy.top + Gd.clear[1]);
        });
      });
    };
    const pages = qa('[data-hs-page]')
      .map((e) => Number(e.dataset.hsPage))
      .filter((k) => k > LAST);
    function paintGuide(i: number, travel: number, state: number) {
      // Sizes are measured on layout (guideBox), so a scroll frame only writes styles and never forces a layout.
      const r = guideBox.rect;
      const room = guideBox.room;
      const f = room > 0 ? clamp(scroller.scrollTop / room) : 0;
      const artH = Gd.art * Gd.ratio;
      const dock = {
        x: r.left + scroller.clientWidth - Gd.right - Gd.art,
        y: r.top + Gd.top + f * (scroller.clientHeight - Gd.top - Gd.bottom - artH),
        w: Gd.art,
        h: artH,
      };
      // Ride under a step's words while they show; past the last step they scroll away with the page.
      const past = Math.max(0, scroller.scrollTop - topOf(LAST));
      const lowest = r.top + scroller.clientHeight - Gd.bottom - artH;
      const level = dock.y;
      [i, i + 1].forEach((k) => {
        const floor = Math.min(lowest, (guideBox.floors[k] ?? 0) - past);
        if (INTRO[k] && floor > level) dock.y = Math.max(dock.y, mix(level, floor, smooth(Number(copies[k].style.opacity) / Gd.clearBy)));
      });
      // Where it is: a pinned step while the story runs, then the plain page under the window's middle.
      let at = state;
      pages.forEach((k, n) => {
        if (guideBox.tops[n] <= scroller.scrollTop + scroller.clientHeight * Gd.fadeAt) at = k;
      });
      const flight = progress < 2 ? 0 : i === 2 ? smooth(travel / Gd.fly) : 1;
      // Near the bottom it hands over to the crew on the footer.
      const away = smooth(1 - (room - scroller.scrollTop) / (scroller.clientHeight * Gd.fadeAt));
      lead.style.visibility = flight > 0 ? 'hidden' : '';
      if (flight <= 0 || away >= 1) {
        guide.style.visibility = 'hidden';
        return;
      }
      let p: { x: number; y: number; w: number; h: number } = dock;
      if (flight < 1) {
        // From the board's sticker, measured on its figure (the part the plain guide shows).
        const b = lead.getBoundingClientRect();
        const [cx, cy, cw, ch, full] = Gd.crop;
        const a = { left: b.left + (b.width * cx) / full, top: b.top + (b.height * cy) / full, width: (b.width * cw) / full, height: (b.height * ch) / full };
        p = { x: mix(a.left, dock.x, flight), y: mix(a.top, dock.y, flight), w: mix(a.width, dock.w, flight), h: mix(a.height, dock.h, flight) };
      }
      // On a section that runs to the right edge, Mate slides into the bottom right corner, smaller, line hidden.
      const mid = scroller.scrollTop + scroller.clientHeight / 2;
      const ramp = scroller.clientHeight * Gd.tuck.ease;
      const tuck = flight < 1 ? 0 : guideBox.tuck.reduce((t, [t0, t1]) => Math.max(t, smooth(Math.min(mid - t0, t1 - mid) / ramp)), 0);
      if (tuck > 0) {
        const [cx, cy, cw, ch, full] = Gd.crop;
        const w = Gd.art * Gd.tuck.scale;
        const h = w * Gd.ratio;
        const sw = (w * full) / cw; // the sticker around the figure
        const sh = (h * full) / ch;
        const corner = {
          x: r.left + scroller.clientWidth - sw + Gd.tuck.out + (w * cx) / cw,
          y: r.top + scroller.clientHeight - Gd.tuck.bottom - sh + (h * cy) / ch,
          w,
          h,
        };
        p = { x: mix(p.x, corner.x, tuck), y: mix(p.y, corner.y, tuck), w: mix(p.w, corner.w, tuck), h: mix(p.h, corner.h, tuck) };
      }
      // How much of Mate is over a dark section, and whether its line is.
      const top = p.y - r.top + scroller.scrollTop;
      const over = guideBox.dark.reduce((sum, [d0, d1]) => sum + Math.max(0, Math.min(d1, top + p.h) - Math.max(d0, top)), 0);
      const dark = Math.max(tuck, clamp(over / p.h)); // tucked, it wears the sticker's white edge
      const lineDark = guideBox.dark.some(([d0, d1]) => top >= d0 && top < d1);
      guide.style.visibility = 'visible';
      guide.style.opacity = String(1 - away);
      guide.style.transform = `translate(${p.x}px,${p.y}px)`;
      guideArt.style.width = px(p.w);
      guideArt.style.height = px(p.h);
      // The board's sticker (white edge) turns into the plain guide on the way to the scrollbar.
      guideSticker.style.opacity = String(1 - flight * (1 - dark));
      guidePlain.style.opacity = String(flight * (1 - dark));
      if (lineDark !== guideDark) {
        guideDark = lineDark;
        const [ink, halo] = lineDark ? [color.white, color.ink] : [color.ink, color.paper];
        guideBubble.style.color = ink;
        guideBubble.style.textShadow = `0 0 ${Gd.halo}px ${halo}, 0 0 ${Gd.halo}px ${halo}`;
      }
      guideBubble.style.opacity = String(smooth((flight - 0.7) / 0.3) * (1 - tuck));
      const next = Math.min(LABELS.length - 1, at + 1);
      if (at !== guideAt) {
        guideAt = at;
        // A section without its own page (Make mova, the last call) is reached by scrolling to it.
        const target = next <= LAST || pages.includes(next) ? next : pages.find((k) => k > next);
        guideNext.current = () =>
          target === undefined ? scroller.scrollTo({ top: room, behavior: 'smooth' }) : goRef.current(target);
      }
    }
    // The café project → Meet your four helpers: as the pinned steps scroll away, they fade under a paper wash rising
    // from the bottom and the café's yellow circle slides back out, so the steps hand over to the page without a hard edge.
    const releaseWash = q('release-wash');
    const releaseEdge = el.querySelector<HTMLElement>(`[data-hs-edge="${LAST}"]`);
    function paintRelease() {
      const e = smooth((scroller.scrollTop - topOf(LAST)) / (scroller.clientHeight * S.release.span));
      releaseWash.style.transform = `scaleY(${e})`;
      stage.style.opacity = String(1 - S.release.fade * e);
      if (releaseEdge && e > 0) {
        releaseEdge.style.opacity = String(1 - e);
        releaseEdge.style.translate = `${S.edgeTravel * e}px ${S.edgeTravel * e}px`;
      } else if (releaseEdge) releaseEdge.style.translate = '';
    }
    const setHandoff = () => {
      const was = handoff;
      handoff = handoffOf();
      if (was < 1 && handoff >= 1) actors.current.mate?.greet();
    };

    const tick = () => {
      raf = 0;
      if (!holdInput) {
        progress = reduced ? desired : mix(progress, desired, S.follow);
        if (Math.abs(progress - desired) < S.settle) progress = desired;
      }
      screenAt = reduced ? progress : mix(screenAt, progress, S.surface.follow);
      if (Math.abs(screenAt - progress) < S.settle) screenAt = progress;
      draw();
      if ((Math.abs(progress - desired) > S.settle && !holdInput) || screenAt !== progress) raf = requestAnimationFrame(tick);
    };
    const requestRender = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    // When the scroll stops mid-way between two steps, glide on to the next whole step in the direction you were
    // scrolling (back only if you barely moved), so nothing is left half drawn. Inside a step's hold it stays put.
    let snapTimer = 0;
    let lastTop = scroller.scrollTop;
    let heading = 1;
    const snap = () => {
      const top = scroller.scrollTop;
      if (holdInput || letterHeld() || top <= story.offsetTop || top >= topOf(LAST)) return;
      const at = toChapter(top);
      const phase = chapterPhase(at - Math.floor(at));
      if (phase <= S.snapSlack || phase >= 1 - S.snapSlack) return;
      const from = Math.floor(at);
      if (heading > 0) go(phase < S.snapBack ? from : from + 1);
      else go(phase > 1 - S.snapBack ? from + 1 : from);
    };
    const onScroll = () => {
      const top = scroller.scrollTop;
      if (top !== lastTop) heading = top > lastTop ? 1 : -1;
      lastTop = top;
      setHandoff();
      desired = toChapter(scroller.scrollTop);
      requestRender();
      clearTimeout(snapTimer);
      snapTimer = window.setTimeout(snap, S.snapAfter);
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
    // The lens leaves Versa's hand (the upright magnifier on the Ask board) and flies home there.
    const glassHome = () => {
      const L = S.critique.versaLens;
      const r = askVersa.getBoundingClientRect();
      const k = r.width / L.view;
      const [x, y] = toStage(r.left + L.centre[0] * k, r.top + L.centre[1] * k);
      return { x, y, r: (L.radius * k) / scale };
    };
    const hop = () => {
      if (reduced) return;
      askVersa.classList.remove('hs-hop');
      void askVersa.offsetWidth;
      askVersa.classList.add('hs-hop');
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
      // The ring keeps the button's own small corner, so no square corner shows past it.
      glassRing.style.borderRadius = px((size.askRingRadius * m.w) / size.askShot + 2);
      glassRing.style.opacity = on ? '1' : '0';
      actors.current.arti?.glassOut(G.out || G.t > 0);
    };
    // Held on "Order pickup" without the mouse, the glass stays on the button even while the screen is still sliding in.
    const held = () => G.out && G.pinned && !G.mouse;
    const glassTick = (now: number) => {
      if (held()) G.goal = ringCentre();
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
      ring.style.clipPath = on ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)';
      ring.style.transitionDuration = `${on ? play.ring : play.hover}ms`;
      pin.style.transform = on ? `scale(${play.pinScale})` : 'none';
      pin.setAttribute('aria-expanded', String(on));
    };
    const setFound = (found: boolean, pinned: boolean) => {
      const was = G.found || G.pinned;
      G.found = found;
      G.pinned = pinned;
      const on = found || pinned;
      if (on && !was) hop();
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
      // Inside the three pinned steps the arrow keys move one step; around them the page scrolls as usual.
      const top = scroller.scrollTop;
      if (top < topOf(FIRST) - 1 || top > topOf(LAST) + 1) return;
      if ((e.key === 'ArrowDown' || e.key === 'PageDown') && desired < LAST - 0.001) {
        e.preventDefault();
        go(Math.min(LAST, Math.floor(desired + 0.001) + 1));
      } else if ((e.key === 'ArrowUp' || e.key === 'PageUp') && desired > FIRST + 0.001) {
        e.preventDefault();
        go(Math.max(FIRST, Math.ceil(desired - 0.001) - 1));
      }
    };

    // The mova letters: drag with pointer capture, or click / Enter to place and again to reset.
    const hint = q('game-hint');
    const reset = q('game-reset');
    let cheerTimer: ReturnType<typeof setTimeout> | undefined;
    const setLetter = (b: HTMLButtonElement, placed: boolean) => {
      b.dataset.placed = placed ? '1' : '0';
      const i = letters.indexOf(b);
      const g = glyphPosition(wordSlots, i, placed);
      rect(b, [g.x, g.y, g.w, g.h]);
      b.setAttribute('aria-pressed', String(placed));
      b.setAttribute('aria-label', placed ? `Letter ${b.dataset.hsLetter} placed. Click to reset` : `Place letter ${b.dataset.hsLetter}`);
      slots[i].style.opacity = placed ? String(S.game.placedSlot) : '1';
      const solved = letters.every((l) => l.dataset.placed === '1');
      // Reset shows only while there is something to reset.
      reset.toggleAttribute('data-on', letters.some((l) => l.dataset.placed === '1'));
      clearTimeout(cheerTimer);
      if (solved && !game.classList.contains('hs-solved')) {
        // The word is whole: the letters give a little shake and the four helpers come alive.
        cheerTimer = setTimeout(() => {
          game.classList.add('hs-solved');
          helpers.current?.cheer();
        }, S.misc.snapMs);
      } else if (!solved) game.classList.remove('hs-solved');
    };
    letterHeld = () => letterDrag !== null;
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
        hint.style.opacity = '0';
        b.dataset.dragging = '1';
      };
      const moveLetter = (e: PointerEvent) => {
        if (!letterDrag || letterDrag.b !== b) return;
        const d = letterDrag;
        const dx = (e.clientX - d.x) / pageScale;
        const dy = (e.clientY - d.y) / pageScale;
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
    // Reset: every letter glides home, the confetti state clears and the hint is back, ready to play again.
    const onReset = () => {
      const keyboard = reset.matches(':focus-visible');
      letters.forEach((b) => setLetter(b, false));
      helpers.current?.rest();
      hint.style.opacity = '1';
      // The button hides itself, so a keyboard user goes on from the first letter.
      if (keyboard) letters[0].focus({ preventScroll: true });
      else reset.blur();
    };
    reset.addEventListener('click', onReset);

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

    // Page sections after the story play their small entrance (the tool taps) once they are mostly on screen.
    const pageSeen = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('hs-on', e.isIntersecting)), {
      root: scroller,
      threshold: 0.3,
    });
    el.querySelectorAll('[data-hs-page]').forEach((p) => pageSeen.observe(p));

    layout();
    draw();
    const asked = Number(new URLSearchParams(window.location.search).get('scene'));
    if (Number.isFinite(asked) && asked >= FIRST && asked <= LAST) {
      scroller.scrollTo({ top: topOf(asked), behavior: 'instant' });
      desired = progress = screenAt = asked;
      draw();
    }

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      scroller.removeEventListener('scroll', onScroll);
      clearTimeout(snapTimer);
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
      reset.removeEventListener('click', onReset);
      clearTimeout(cheerTimer);
      goRef.current = () => {};
      pageSeen.disconnect();
    };
  }, [reduced]);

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
    '--hs-left': '0px',
    '--hs-scale': '1',
    '--hs-vh': '0px',
  } as CSSProperties;

  const copyP: CSSProperties = { fontSize: S.introCopy.p[0], lineHeight: px(S.introCopy.p[1]), color: S.ink.text, marginTop: S.introCopy.pGap };
  const stepCopy = (step: 1 | 2 | 3 | 4, title: ReactNode, body: string, note: string, noteBody: string, how?: boolean, action?: ReactNode) => (
    <>
      {/* The section title, full size above the boards, as in Figma (How a project works, 11125:38863). */}
      {how && (
        <h2 style={h2(0, S.introCopy.howTop - S.intro.boards[2][1], { whiteSpace: 'nowrap', fontSize: S.introCopy.how, lineHeight: px(S.introCopy.how) })}>
          How a project works
        </h2>
      )}
      <div>
        {step === 1 || step === 4 ? (
          // Step 1: a solid Mate arch with the number in the middle (the open arch hid the 1). Step 4: Opus's circle.
          <div
            role="img"
            aria-label={`Step ${step}`}
            style={{
              width: S.introCopy.icon,
              height: S.introCopy.icon,
              marginBottom: S.introCopy.iconGap,
              background: step === 1 ? color.mateOrange : color.opusYellow,
              borderRadius: step === 1 ? `${S.introCopy.icon / 2}px ${S.introCopy.icon / 2}px 0 0` : '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: fontFamily.bold,
              fontSize: S.introCopy.badgeNumber,
              paddingTop: step === 1 ? S.introCopy.badgeNumber / 4 : 0,
            }}
          >
            {step}
          </div>
        ) : (
          <Image
            source={step === 2 ? asset.step2 : asset.step3}
            accessibilityLabel={`Step ${step}`}
            style={{ width: S.introCopy.icon, height: S.introCopy.icon, marginBottom: S.introCopy.iconGap }}
            contentFit="contain"
          />
        )}
        <h3 style={{ fontSize: S.introCopy.h3[0], lineHeight: px(S.introCopy.h3[1]), letterSpacing: S.introCopy.h3[2], whiteSpace: 'nowrap' }}>{title}</h3>
        <p style={copyP}>{body}</p>
        {action ?? (
          <aside style={{ borderTop: `1px solid ${S.ink.ruleSoft}`, marginTop: S.introCopy.asideGap, paddingTop: S.introCopy.asidePad }}>
            <b>{note}</b>
            <p style={{ ...copyP, fontSize: S.introCopy.asideP[0], lineHeight: px(S.introCopy.asideP[1]), marginTop: S.introCopy.asidePGap }}>{noteBody}</p>
          </aside>
        )}
      </div>
    </>
  );
  const board = (i: number, children: ReactNode, at?: readonly number[]) => (
    <div
      data-hs={at ? undefined : `board-${i}`}
      className="hs-board"
      style={{
        position: 'absolute',
        ...(at ? { left: at[0], top: at[1], width: at[2], height: at[3] } : {}),
        borderRadius: S.board.radius,
        transformOrigin: 'center',
        boxShadow: S.shadow.board,
        border: `${S.board.edge}px solid ${S.shadow.boardEdge}`,
        background: INTRO[i].board,
        willChange: 'transform,opacity',
      }}
    >
      {/* A faint glow in the crew colour; only its opacity breathes, so the browser never repaints the board. */}
      <span
        aria-hidden
        className="hs-glow"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: S.board.radius,
          boxShadow: `0 0 ${S.glowBlur}px ${S.glowSpread}px ${S.glow[i as 2 | 3 | 4 | 5]}`,
          pointerEvents: 'none',
        }}
      />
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
                borderRadius: shape === 'arch' ? `${w / 2}px ${w / 2}px 0 0` : shape === 'up' || shape === 'down' ? 0 : 999,
                clipPath: shape === 'up' ? 'polygon(50% 0, 100% 100%, 0 100%)' : shape === 'down' ? 'polygon(0 0, 100% 0, 50% 100%)' : undefined,
                background: shape === 'ring' ? 'none' : tone,
                border: shape === 'ring' ? `${stroke}px solid ${tone}` : 'none',
                boxSizing: 'border-box',
              }}
            />
          ))}
        </div>
      )}
      <div
        data-hs={at ? undefined : `inner-${i}`}
        style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', transformOrigin: 'top left' }}
      >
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
  /** A plain section: its 1440-wide Figma frame at the page's scale, centred in the window, scrolling like a normal page. */
  const page = (i: number, height: number, children: ReactNode, options: { dark?: boolean; pattern?: boolean; fill?: boolean } = {}) => (
    <section
      key={i}
      data-hs-page={i}
      data-hs-dark={options.dark ? '' : undefined}
      aria-label={LABELS[i]}
      style={{
        position: 'relative',
        height: options.fill ? `max(calc(${height}px * var(--hs-scale)), var(--hs-vh))` : `calc(${height}px * var(--hs-scale))`,
        overflow: 'hidden',
        background: options.dark ? color.ink : color.paper,
      }}
    >
      {options.pattern && (
        <div aria-hidden style={{ position: 'absolute', inset: 0, opacity: S.pattern.page, pointerEvents: 'none', overflow: 'hidden' }}>
          {/* The hero's pattern fades out as the page scrolls into Get help (meltHero). */}
          <div id={i === 0 ? 'hero-pattern' : undefined} style={{ position: 'absolute', inset: 0, willChange: i === 0 ? 'opacity' : undefined }}>
            <Mosaic height={height * 2} />
          </div>
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          left: 'var(--hs-left)',
          // A section taller than its frame (the hero on a tall window) keeps the frame on its bottom edge, so the arch meets it.
          ...(options.fill ? { bottom: 0, transformOrigin: 'bottom left' } : { top: 0, transformOrigin: 'top left' }),
          width: STAGE_W,
          height,
          transform: 'scale(var(--hs-scale))',
        }}
      >
        {children}
      </div>
      {i === 0 && <HeroWash />}
    </section>
  );
  /** A crew role standing still: [x, y, width] of its 233 × 245 frame. */
  const still = (name: ActorName, [x, y, w]: readonly number[]) => {
    const [vw, vh] = crewLayers[name].view;
    const k = Math.min(FRAME_W / vw, FRAME_H / vh);
    return (
      <div
        key={name}
        aria-hidden
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: FRAME_W,
          height: FRAME_H,
          transform: `scale(${w / FRAME_W})`,
          transformOrigin: 'top left',
          pointerEvents: 'none',
        }}
      >
        <div style={abs((FRAME_W - vw * k) / 2, (FRAME_H - vh * k) / 2)}>
          <CrewLayers crew={name} width={vw * k} height={vh * k} />
        </div>
      </div>
    );
  };
  const chapter = (i: number, children: ReactNode) => (
    <section key={i} data-hs={`scene-${i}`} className="hs-scene" aria-label={LABELS[i]} style={{ zIndex: 3 }}>
      {children}
    </section>
  );
  const chip = (dark: boolean, [x, y, tilt]: readonly number[], children: ReactNode) => (
    <div
      style={abs(x, y, {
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
        rotate: `${tilt}deg`,
      })}
    >
      {children}
    </div>
  );
  const tag = (mark: ReactNode, label: string) => (
    <span
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: space[6],
        padding: `${S.brief.tagPad[0]}px ${S.brief.tagPad[1]}px`,
        background: color.paper,
        borderRadius: S.brief.tagRadius,
        fontFamily: fontFamily.medium,
      }}
    >
      {mark}
      {label}
    </span>
  );
  const arch = <Image source={asset.tagArch} style={{ width: space[14], height: size.bringArch }} contentFit="fill" />;
  const cost = (label: string) => (
    <b
      className="hs-tool-cost"
      style={{
        fontSize: S.tools.tag,
        color: color.ink,
        background: color.white,
        borderRadius: 999,
        padding: `${S.tools.tagPad[0]}px ${S.tools.tagPad[1]}px`,
        marginLeft: 'auto',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </b>
  );
  const sectionTitle = (left: number, top: number, sizeOf: number, extra: CSSProperties = {}) =>
    h2(left, top, { fontSize: sizeOf, lineHeight: px(sizeOf), ...extra });
  const V = S.versions;
  const C3 = S.compare;

  return (
    <div
      ref={root}
      className="hs"
      aria-label="Homepage"
      style={{ ...vars, flex: 1, overflowY: 'auto', overflowX: 'hidden', position: 'relative', fontSize: S.type.body }}
    >
      {page(
        0,
        S.hero.height,
        <>
          {/* Figma: Mate arch and Hero · Mate looks (interactive): the same arch and Mate as the stacked page. Drawn first so the title's hover and drag stay on top. */}
          <div id="hero-arch" style={abs(0, 0, { width: STAGE_W, height: S.hero.height, pointerEvents: 'none', willChange: 'transform, opacity' })}>
            <HeroArch />
          </div>
          <div style={abs(0, 0, { width: STAGE_W, height: S.hero.height })}>
            <HeroMate />
          </div>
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
        </>,
        { pattern: true, fill: true },
      )}

      {/* Get help, then How a project works: the pinned part. One café screen travels between the three steps. */}
      <div data-hs="story" style={{ position: 'relative' }}>
        <div data-hs="sticky" style={{ position: 'sticky', top: 0, overflow: 'hidden', background: color.paper }}>
          {/* Rises as the pinned steps scroll away (paintRelease): the café step dissolves into the next page. */}
          <div
            data-hs="release-wash"
            aria-hidden
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: `${S.release.height}%`,
              zIndex: S.release.layer,
              background: `linear-gradient(to bottom, ${alpha(color.paper, 0)}, ${alpha(color.paper, 0.9)} 45%, ${color.paper})`,
              transform: 'scaleY(0)',
              transformOrigin: '50% 100%',
              willChange: 'transform',
              pointerEvents: 'none',
            }}
          />
          {/* One flat crew shape per step on the window's edge, in that step's soft colour only (design system: pattern at the edges, space for the work). */}
          {Object.entries(EDGE).map(([j, e]) => {
            const from = [e.at.left !== undefined ? -1 : e.at.right !== undefined ? 1 : 0, e.at.top !== undefined ? -1 : e.at.bottom !== undefined ? 1 : 0];
            return (
              <div
                key={j}
                aria-hidden
                data-hs-edge={j}
                data-hs-from={from.join(',')}
                style={{
                  position: 'absolute',
                  ...Object.fromEntries(Object.entries(e.at).map(([k, v]) => [k, `calc(${v}px * var(--hs-scale))`])),
                  width: `calc(${e.w}px * var(--hs-scale))`,
                  height: `calc(${e.h}px * var(--hs-scale))`,
                  background: e.tone,
                  borderRadius:
                    e.kind === 'circle' ? '50%' : e.kind === 'arch' ? `calc(${e.w / 2}px * var(--hs-scale)) calc(${e.w / 2}px * var(--hs-scale)) 0 0` : 0,
                  clipPath: e.kind === 'up' ? 'polygon(50% 0, 100% 100%, 0 100%)' : e.kind === 'down' ? 'polygon(0 0, 100% 0, 50% 100%)' : undefined,
                  visibility: 'hidden',
                  willChange: 'transform,opacity',
                  pointerEvents: 'none',
                }}
              />
            );
          })}
          <div
            data-hs="stage"
            style={{ position: 'absolute', width: STAGE_W, height: STAGE_H, transformOrigin: 'top left', isolation: 'isolate', willChange: 'transform, opacity' }}
          >
            {chapter(
              1,
              <>
                <h2 style={sectionTitle(S.value.titleLeft, S.value.titleTop, S.value.title)}>
                  Get help only
                  <br />
                  where you need it
                </h2>
                <div style={abs(S.value.left, S.value.top, { width: S.value.width, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: S.value.gap })}>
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
                    <div
                      style={white(
                        abs(S.brief.box[0], S.brief.box[1], { width: S.brief.box[2], height: S.brief.box[3], padding: S.brief.pad, boxSizing: 'border-box' }),
                      )}
                    >
                      <b style={{ display: 'block', fontSize: S.brief.eyebrow, letterSpacing: S.type.eyebrow.letterSpacing, marginBottom: S.brief.eyebrowGap }}>
                        THE BRIEF
                      </b>
                      <h4 style={{ fontSize: S.brief.h4[0], lineHeight: px(S.brief.h4[1]) }}>Make pickup the first thing students see.</h4>
                      <p style={{ fontSize: S.brief.p[0], lineHeight: px(S.brief.p[1]), marginTop: S.brief.pGap }}>
                        Students order between classes. Pickup has to be obvious, and the menu still easy to find.
                      </p>
                      <div style={{ display: 'flex', gap: S.brief.tagGap, marginTop: S.brief.tagsGap, fontSize: S.brief.tags }}>
                        {tag(arch, 'Students')}
                        {tag(<span style={{ width: space[10], height: space[10], borderRadius: 999, background: color.opusYellow }} />, 'Pickup first')}
                        {tag(<Image source={asset.tagTriangle} style={{ width: space[14], height: size.bringTriangle }} contentFit="fill" />, '8am rush')}
                      </div>
                    </div>
                    {chip(false, S.brief.chips[0], '↑  cafe-home-v1.png')}
                    {chip(
                      true,
                      S.brief.chips[1],
                      <>
                        <span style={{ width: S.brief.dot, height: S.brief.dot, borderRadius: 999, background: color.mateOrange }} />
                        Goal · pickup easy to find
                      </>,
                    )}
                    <b style={abs(S.brief.caption[0], S.brief.caption[1], { fontSize: S.brief.caption[2] })}>Your screen and goal stay side by side</b>
                    {/* Mate · Lead the way (30 moods): flag up, feet on the board's top-right edge. */}
                    <button
                      type="button"
                      data-hs="lead-mate"
                      aria-label="Say hi to Mate"
                      className="hs-hooray"
                      onClick={(e) => hopEl(e.currentTarget)}
                      onAnimationEnd={endHop}
                      onPointerEnter={(e) => hopEl(e.currentTarget)}
                      style={abs(S.brief.mate[0], S.brief.mate[1], { ...bare, width: S.brief.mate[2], height: S.brief.mate[3] })}
                    >
                      <Image
                        source={asset.mateLead}
                        accessibilityLabel="Mate leading the way with a flag"
                        style={{ width: '100%', height: '100%' }}
                        contentFit="contain"
                      />
                    </button>
                  </>,
                )}
                {copy(
                  2,
                  stepCopy(
                    1,
                    'Bring your work',
                    'Start the café brief or bring your own screen.',
                    'Know your next step',
                    'A brief, a stage goal, and one practical task.',
                    true,
                  ),
                )}
              </>,
            )}

            {chapter(
              3,
              <>
                {board(
                  3,
                  <>
                    <div data-hs-lens="" style={abs(S.critique.box[0], S.critique.box[1], { width: S.critique.box[2] })}>
                      <Critique on={scene === 3} reduced={reduced} />
                    </div>
                    <b style={abs(S.critique.caption[0], S.critique.caption[1], { fontSize: S.critique.caption[2] })}>Feedback is pinned to what is visible</b>
                    {/* Versa · critique holds the magnifier upright, feet on the answer card; the lens flies out of this hand. */}
                    <button
                      type="button"
                      data-hs="ask-versa"
                      aria-label="Say hi to Versa"
                      className="hs-hooray hs-stand"
                      onClick={(e) => hopEl(e.currentTarget)}
                      onAnimationEnd={endHop}
                      onPointerEnter={(e) => hopEl(e.currentTarget)}
                      style={abs(S.critique.versa[0], S.critique.versa[1], { ...bare, width: S.critique.versa[2], height: S.critique.versa[3] })}
                    >
                      <Image
                        source={asset.versaMagnifier}
                        accessibilityLabel="Versa holding a magnifier"
                        style={{ width: '100%', height: '100%' }}
                        contentFit="contain"
                      />
                    </button>
                  </>,
                )}
                {copy(
                  3,
                  stepCopy(
                    2,
                    'Ask about one decision',
                    'Feedback points to your screen and explains one principle.',
                    'Understand the feedback',
                    'See which part of your screen to change and why.',
                  ),
                )}
              </>,
            )}

            {chapter(
              4,
              <>
                {board(
                  4,
                  <>
                    {/* The drag compare is the point; the version chips and the saved lesson sit quietly under it. */}
                    <div style={abs(C3.chips[0], C3.chips[1], { display: 'flex', alignItems: 'center', gap: C3.chips[2] })}>
                      <button
                        type="button"
                        aria-label="Show v2, the alternative"
                        onClick={() => jelly.current?.glide(1)}
                        style={pill(false, { fontSize: C3.buttonSize, padding: `${C3.buttonPad[0]}px ${C3.buttonPad[1]}px` })}
                      >
                        v2 · Alternative
                      </button>
                      <button
                        type="button"
                        aria-label="Show v3, the chosen version"
                        onClick={() => jelly.current?.glide(0)}
                        style={pill(true, { fontSize: C3.buttonSize, padding: `${C3.buttonPad[0]}px ${C3.buttonPad[1]}px` })}
                      >
                        ✓ v3 · chosen
                      </button>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: space[8],
                          padding: `${C3.lessonPad[0]}px ${C3.lessonPad[1]}px`,
                          borderRadius: 999,
                          background: color.white,
                          fontFamily: fontFamily.bold,
                          fontSize: C3.lessonSize,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{ width: C3.lessonDot, height: C3.lessonDot, borderRadius: 999, background: color.opusYellow, flex: 'none' }} />
                        Lesson saved · Make the main button stand out
                      </div>
                    </div>
                    <div
                      style={abs(C3.box[0], C3.box[1], {
                        width: C3.box[2],
                        height: C3.box[3],
                        padding: C3.boxPad,
                        boxSizing: 'border-box',
                        borderRadius: C3.boxRadius,
                        background: color.white,
                      })}
                    >
                      <VersaAnswer on={scene === 4} reduced={reduced} />
                    </div>
                    {/* Arti · compare holds the ruler upright, feet on the board's top edge. */}
                    <button
                      type="button"
                      data-hs="compare-arti"
                      aria-label="Say hi to Arti"
                      className="hs-hooray"
                      onClick={(e) => hopEl(e.currentTarget)}
                      onAnimationEnd={endHop}
                      onPointerEnter={(e) => hopEl(e.currentTarget)}
                      style={abs(S.compare.arti[0], S.compare.arti[1], { ...bare, width: S.compare.arti[2], height: S.compare.arti[3] })}
                    >
                      <Image
                        source={asset.artiRuler}
                        accessibilityLabel="Arti holding a ruler"
                        style={{ width: '100%', height: '100%' }}
                        contentFit="contain"
                      />
                    </button>
                  </>,
                )}
                {copy(
                  4,
                  stepCopy(
                    3,
                    'Compare, revise, reflect',
                    'Compare two directions, save your pick and why.',
                    'See how you improved',
                    'Save the version you chose and one lesson for next time.',
                  ),
                )}
              </>,
            )}

            {chapter(
              5,
              <>
                {board(
                  5,
                  <>
                    <div
                      style={abs(V.box[0], V.box[1], {
                        width: V.box[2],
                        height: V.box[3],
                        padding: V.pad,
                        boxSizing: 'border-box',
                        borderRadius: V.radius,
                        background: color.white,
                      })}
                    >
                      <b style={{ fontSize: V.title }}>Versions</b>
                      <div style={abs(V.thumbs[0], V.thumbs[1], { width: V.thumbs[2], display: 'grid', gap: V.thumbGap })}>
                        {[1, 2, 3].map((v) => {
                          const T = V.thumb;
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
                              <Image
                                source={CAFE[v]}
                                style={{ width: T.img[0], height: T.img[1], marginTop: T.imgGap, borderRadius: T.radius / 2 }}
                                contentFit="cover"
                              />
                            </button>
                          );
                        })}
                      </div>
                      <div data-hs="cafe-shot" style={abs(V.image[0], V.image[1], { width: V.image[2], height: V.image[3], borderRadius: V.imageRadius, overflow: 'hidden' })}>
                        <Image
                          source={CAFE[version]}
                          accessibilityLabel={`Café project screen, version ${version}`}
                          style={{ width: '100%', height: '100%' }}
                          contentFit="cover"
                        />
                      </div>
                      <div style={abs(V.saved[0], V.saved[1], { width: V.saved[2], fontSize: V.savedSize })} aria-live="polite">
                        <b>{VERSION_NOTES[version][0]}</b>
                        <p style={{ fontSize: V.savedP[0], lineHeight: px(V.savedP[1]), marginTop: V.savedGap }}>{VERSION_NOTES[version][1]}</p>
                      </div>
                    </div>
                    {/* What was decided, which version, who helped: two cards pop out like bubbles over the board's edges. */}
                    {DECIDED.map(([label, tone, title, who], n) => {
                      const D = S.decided;
                      const [x, y, tilt] = D.cards[n];
                      return (
                        <div
                          key={label}
                          className="hs-decided"
                          style={abs(x, y, {
                            width: D.width,
                            padding: `${D.pad[0]}px ${D.pad[1]}px`,
                            boxSizing: 'border-box',
                            borderRadius: D.radius,
                            boxShadow: D.shadow,
                            background: color.white,
                            rotate: `${tilt}deg`,
                            ...({ '--hs-deal': `${D.pop[0] + n * D.pop[2]}ms`, '--hs-deal-ms': `${D.pop[1]}ms` } as CSSProperties),
                            display: 'flex',
                            flexDirection: 'column',
                            gap: D.gap,
                            zIndex: 2,
                          })}
                        >
                          <b style={{ display: 'flex', alignItems: 'center', gap: space[6], fontSize: D.tag, color: color.secondaryText }}>
                            <span style={{ width: D.dot, height: D.dot, borderRadius: 999, background: tone }} />
                            {label}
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
                  stepCopy(
                    4,
                    <>
                      Look inside the
                      <br />
                      café project
                    </>,
                    'Bring one screen and a goal. Every version stays saved.',
                    '',
                    '',
                    false,
                    <div style={{ display: 'flex', marginTop: S.cafe.buttonGap }}>
                      <Button label="Try the example project" size="hero" variant="outline" arrow onPress={onExample} />
                    </div>,
                  ),
                )}
              </>,
            )}

            {/* One café screen travels between the steps; the text around it stays real. */}
            <div
              data-hs="surface"
              style={{ position: 'absolute', zIndex: 5, background: color.white, borderRadius: S.card.radius, willChange: 'left,top,width,height' }}
            >
              <div data-hs="image" style={{ position: 'absolute', borderRadius: S.card.imageRadius, overflow: 'hidden', touchAction: 'pan-y' }}>
                <div data-hs="base" style={{ position: 'absolute', inset: 0, transition: `opacity ${play.settle}ms ease-out` }}>
                  <Image
                    source={CAFE[scene <= 2 ? 1 : scene === 3 ? 2 : 3]}
                    accessibilityLabel="Café project screen"
                    style={{ width: '100%', height: '100%' }}
                    contentFit="cover"
                  />
                </div>
                {/* "Order pickup" keeps its full strength while the rest dims, and the blue ring draws round it. */}
                <div data-hs="keep" style={{ position: 'absolute', overflow: 'hidden', display: scene === 3 ? 'block' : 'none' }}>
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
                    border: `${border.focus}px solid ${color.versaPink}`,
                    clipPath: 'inset(0 100% 0 0)',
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
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                zIndex: 9,
                visibility: 'hidden',
                pointerEvents: 'none',
                transformOrigin: 'center',
                ...stickerShadow,
              }}
            >
              <div data-hs-glass-art="" style={{ position: 'absolute' }}>
                <Image source={asset.lens.back} style={{ width: '100%', height: '100%' }} contentFit="fill" />
              </div>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  clipPath: 'circle(50%)',
                  isolation: 'isolate',
                  background: color.white,
                }}
              >
                <div data-hs="glass-copy" style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0' }}>
                  <Image source={asset.cafe2} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                  <div
                    data-hs="glass-ring"
                    style={{ position: 'absolute', boxSizing: 'border-box', border: `${border.focus}px solid ${color.versaPink}`, opacity: 0 }}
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

      {page(
        6,
        S.crew.height,
        <>
          <h2 style={sectionTitle(S.crew.left, S.crew.titleTop, S.crew.title, { whiteSpace: 'nowrap' })}>Meet your four helpers</h2>
          <div style={abs(S.crew.left, S.crew.top, { display: 'flex', gap: S.crew.gap })}>
            {CREW_CARDS.map(([name, title, job, body]) => {
              const C = S.crew;
              return (
                <button
                  key={name}
                  type="button"
                  aria-label={`${title}, ${job}. ${body} Say hi.`}
                  onClick={(e) => {
                    helpers.current?.greet(name);
                    hopEl(e.currentTarget.querySelector('[data-hs-sticker]'));
                  }}
                  style={{
                    position: 'relative',
                    width: C.card[0],
                    height: C.card[1],
                    padding: C.pad,
                    boxSizing: 'border-box',
                    borderRadius: C.radius,
                    overflow: 'hidden',
                    background: CREW_COLORS[name],
                    color: color.ink,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    justifyContent: 'flex-start',
                  }}
                >
                  <h3 style={{ fontSize: C.h3[0], lineHeight: px(C.h3[1]) }}>{title}</h3>
                  <b style={{ display: 'block', fontSize: C.b, marginTop: C.bGap }}>{job}</b>
                  <p style={{ color: 'inherit', fontSize: C.p[0], lineHeight: px(C.p[1]), marginTop: C.pGap }}>{body}</p>
                  {(name === 'versa' || name === 'arti') && (
                    // Versa · critique with the magnifier, Arti · compare with the ruler: the same stickers as on the steps.
                    <div
                      data-hs-sticker=""
                      className="hs-hooray hs-sway"
                      onAnimationEnd={endHop}
                      onPointerEnter={(e) => hopEl(e.currentTarget)}
                      style={abs(C.stickers[name][0], C.stickers[name][1], {
                        width: C.stickers[name][2],
                        height: C.stickers[name][3],
                        zIndex: 1,
                        pointerEvents: 'none',
                      })}
                    >
                      <Image
                        source={name === 'versa' ? asset.versaMagnifier : asset.artiRuler}
                        accessibilityLabel=""
                        style={{ width: '100%', height: '100%' }}
                        contentFit="contain"
                      />
                    </div>
                  )}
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
                  ) : name === 'mate' ? (
                    // Mate stands on an m (its own letter), not an O.
                    <Image
                      source={asset.mateMBase}
                      style={abs(C.mBase[0], C.mBase[1], { width: C.mBase[2], height: C.mBase[3], pointerEvents: 'none' }) as object}
                      contentFit="fill"
                    />
                  ) : (
                    <Image
                      source={{ versa: asset.crewShapeVersa, arti: asset.crewShapeArti }[name]}
                      style={abs(C.pedestal[0], C.pedestal[1], { width: C.pedestal[2], height: C.shape[name], pointerEvents: 'none' }) as object}
                      contentFit="fill"
                    />
                  )}
                </button>
              );
            })}
          </div>
          <LiveCrew
            ref={helpers}
            reduced={reduced}
            height={S.crew.height}
            poses={S.crew.actors as unknown as Record<ActorName, Pose>}
            only={['mate', 'opus']}
          />
          {/* MOVA: drag (or click) the coloured letters into the grey word. */}
          <div data-hs="game" style={white(abs(S.game.left, S.game.top, { width: S.game.width, height: S.game.height, boxShadow: S.game.shadow }))}>
            {/* The word is whole: a little crew-coloured confetti falls once. */}
            <div
              aria-hidden
              className="hs-confetti"
              style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 'inherit', pointerEvents: 'none' }}
            >
              {puzzleConfetti.map(([x, delay, turn, tone], n) => (
                <i
                  key={n}
                  style={
                    {
                      left: `${x * 100}%`,
                      width: S.confetti.piece[0],
                      height: S.confetti.piece[1],
                      background: tone,
                      '--hs-fall': `${S.game.height + S.confetti.piece[1] * 2}px`,
                      '--hs-turn': `${turn}deg`,
                      animationDelay: `${delay}ms`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
            {/* A quiet hint at the bottom of the white box; it fades after the first drag. */}
            <span
              data-hs="game-hint"
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: S.game.hint.bottom,
                textAlign: 'center',
                fontSize: S.game.hint.size,
                color: color.secondaryText,
                transition: `opacity ${S.game.hint.fade}ms ease`,
                pointerEvents: 'none',
              }}
            >
              Drag the letters in and see what happens
            </span>
            {(['m', 'o', 'v', 'a'] as const).map((l) => (
              <div key={l} data-hs-slot="" style={{ position: 'absolute', pointerEvents: 'none' }}>
                <Image source={asset.letterSlot[l]} accessibilityLabel={`${l} slot`} style={{ width: '100%', height: '100%' }} contentFit="fill" />
              </div>
            ))}
            {(['m', 'o', 'v', 'a'] as const).map((l, n) => (
              <button
                key={l}
                type="button"
                className="hs-letter"
                data-hs-letter={l}
                aria-pressed="false"
                aria-label={`Place letter ${l}`}
                style={{ position: 'absolute', '--hs-pop': `${S.game.pop[0] + n * S.game.pop[1]}ms` } as CSSProperties}
              >
                <Image
                  source={asset.letter[l]}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' } as object}
                  contentFit="fill"
                />
              </button>
            ))}
            {/* A quiet way to play again, in the corner no letter rests in; hidden until a letter is placed. */}
            <button
              type="button"
              data-hs="game-reset"
              className="hs-reset"
              aria-label="Reset the letters"
              style={{
                position: 'absolute',
                top: S.game.reset.inset,
                right: S.game.reset.inset,
                height: S.game.reset.hit,
                padding: `0 ${S.game.reset.pad}px`,
                fontSize: S.game.hint.size,
              }}
            >
              Reset
            </button>
          </div>
          <b style={abs(S.game.caption[0], S.game.caption[1], { fontSize: S.game.caption[2] })}>m + o + v + a = mova. You bring the make.</b>
        </>,
      )}

      {page(
        8,
        S.tools.height,
        <>
          <h2 style={sectionTitle(space[64], S.tools.titleTop, S.tools.title, { whiteSpace: 'nowrap' })}>
            What each
            <br />
            tool costs
          </h2>
          <p style={lead(space[64], S.tools.leadTop, { whiteSpace: 'nowrap', fontSize: S.cafe.lead[0], lineHeight: px(S.cafe.lead[1]) })}>
            You always see the cost before you run something new.
          </p>
          <div style={abs(S.tools.left, S.tools.top, { width: S.tools.width, borderBottom: `1px solid ${S.ink.rule}` })}>
            {[
              [asset.toolIconCritique, 'Critique', 'Find what to improve.', '5 credits / new run'],
              [asset.toolIconCompare, 'Compare', 'View versions side by side.', 'Manual comparison · Free'],
              [asset.toolIconTutorials, 'Tutorials', 'Learn a tool or principle.', 'Short guides · Free'],
            ].map(([icon, title, body, price], n) => (
              <article
                key={title as string}
                className="hs-tool"
                style={
                  {
                    display: 'flex',
                    alignItems: 'center',
                    gap: S.tools.rowGap,
                    borderTop: `1px solid ${S.ink.rule}`,
                    padding: `${S.tools.rowPad}px 0`,
                    '--hs-row': n,
                  } as CSSProperties
                }
              >
                {/* Each row is tapped in turn as the section shows: the icon presses, a ring spreads, the cost pops in. */}
                <span className="hs-tool-icon" style={{ position: 'relative', display: 'block', width: S.tools.icon, height: S.tools.icon, flexShrink: 0 }}>
                  <span
                    className="hs-tool-ring"
                    style={{ position: 'absolute', inset: 0, borderRadius: 999, border: `${S.tools.ring}px solid ${color.ink}` }}
                  />
                  <Image source={icon as number} style={{ width: S.tools.icon, height: S.tools.icon }} contentFit="contain" />
                </span>
                <div>
                  <h3 style={{ fontSize: S.tools.h3 }}>{title as string}</h3>
                  <p style={{ fontSize: S.tools.p, marginTop: S.tools.pGap }}>{body as string}</p>
                </div>
                {cost(price as string)}
              </article>
            ))}
          </div>
        </>,
      )}

      {page(
        9,
        STAGE_H,
        <>
          <h2 style={h2(space[64], S.plans.titleTop, { color: color.white })}>
            Start free,
            <br />
            add AI help when you need it
          </h2>
          <p style={lead(space[64], S.plans.leadTop, { color: S.ink.muted })}>Credits are only used for new AI requests. You see the price first.</p>
          <div style={abs(S.plans.left, S.plans.top, { display: 'flex', gap: S.plans.gap })}>
            {(
              [
                [
                  'Free Preview',
                  asset.planFree,
                  '$0',
                  '',
                  'Try the first stages',
                  ['1 included critique', 'Project setup and first-stage guidance', 'Continue with a Project Pass'],
                  'Create free account',
                ],
                [
                  'Project Pass',
                  asset.planPass,
                  '$19',
                  'one-time',
                  'One guided project',
                  ['4 included critiques', 'All stages, revisions and reflection', 'Extra use priced before you start'],
                  'Get Project Pass',
                ],
                [
                  'Studio',
                  asset.planStudio,
                  '$12',
                  '/ month',
                  'Ongoing practice',
                  ['400 credits each month', '2 active projects', 'History and decisions across projects'],
                  'Choose Studio',
                ],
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
                  <b
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: P.iconGap,
                      minHeight: P.heading[2],
                      lineHeight: px(P.heading[1]),
                      fontSize: P.heading[0],
                      whiteSpace: 'nowrap',
                    }}
                  >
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
                  <ul style={{ fontSize: P.list[0], lineHeight: px(P.list[1]), padding: 0, margin: `${P.listGap}px 0`, listStyle: 'none' }}>
                    {items.map((it) => (
                      <li key={it} style={{ position: 'relative', paddingLeft: P.listPad }}>
                        <Image
                          accessibilityLabel=""
                          source={featured ? asset.checkInk : asset.checkWhite}
                          style={{ position: 'absolute', left: 0, top: (P.list[1] - P.tick[1]) / 2, width: P.tick[0], height: P.tick[1] }}
                        />
                        {it}
                      </li>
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
        { dark: true },
      )}

      {page(
        10,
        S.cta.height,
        <>
          <h2 style={sectionTitle(space[64], S.faq.titleTop, S.faq.title)}>
            Common
            <br />
            questions
          </h2>
          <div style={abs(S.faq.left, S.faq.top, { width: S.faq.width, borderBottom: `1px solid ${S.ink.rule}` })}>
            {FAQS.map(([qn, an], i) => {
              const shown = faqOpen === i;
              return (
                <article key={qn} style={{ padding: `${S.faq.pad[0]}px 0 ${S.faq.pad[1]}px`, borderTop: `1px solid ${S.ink.rule}` }}>
                  <button
                    type="button"
                    aria-expanded={shown}
                    onClick={() => setFaqOpen(shown ? null : i)}
                    style={{
                      display: 'flex',
                      width: '100%',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: space[16],
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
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
          <h2 style={sectionTitle(0, S.cta.titleTop, S.cta.title, { width: STAGE_W, textAlign: 'center' })}>Try the café project first</h2>
          <p style={lead(0, S.cta.leadTop, { width: STAGE_W, textAlign: 'center', color: S.ink.text, fontSize: S.cafe.lead[0] })}>
            Keep your projects and versions in one place.
          </p>
          {/* The title invites a try, so the example project leads (Figma Website fixes · Dec 10). */}
          <div style={abs(0, S.cta.actionsTop, { width: STAGE_W, display: 'flex', justifyContent: 'center', gap: S.cta.actionsGap })}>
            <Button label="Try the example project" size="hero" arrow onPress={onExample} />
            <Button label="Create free account" size="hero" variant="outline" arrow onPress={onStart} />
          </div>
          {/* The four crew stand on the footer, shoes on its top edge. */}
          <LiveCrew reduced={reduced} height={S.cta.height} poses={footerLayout()} gather props />
        </>,
      )}
      <div data-hs-dark="" style={{ background: color.ink }}>
        <div style={{ maxWidth: STAGE_W, margin: '0 auto' }}>
          <Footer onSection={(id) => goRef.current(FOOTER_TO[id])} onHome={() => goRef.current(0)} />
        </div>
      </div>
      <MateTravel ref={travelMate} />
      {/* Scroll guide: Mate beside the scrollbar. Click: next section. */}
      <div
        data-hs="guide"
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          zIndex: S.guide.layer,
          visibility: 'hidden',
          pointerEvents: 'none',
          willChange: 'transform',
        }}
      >
        <button
          type="button"
          data-hs="guide-art"
          aria-label="Go to the next section"
          className="hs-hooray"
          onClick={(e) => {
            hopEl(e.currentTarget);
            guideNext.current();
          }}
          onAnimationEnd={endHop}
          onPointerEnter={(e) => hopEl(e.currentTarget)}
          style={{ ...bare, position: 'relative', width: S.guide.art, height: S.guide.art * S.guide.ratio, pointerEvents: 'auto' }}
        >
          {/* Mate says it: a short line just over its head that sways with it (no box, no white edge; user, 2026-12-09). */}
          <b
            data-hs="guide-bubble"
            className="hs-guide-float"
            style={{
              position: 'absolute',
              right: `${S.guide.say[0] * 100}%`,
              bottom: `calc(100% - ${S.guide.say[1]}px)`,
              whiteSpace: 'nowrap',
              fontSize: S.guide.bubble.size,
              fontFamily: fontFamily.bold,
              color: color.ink,
              textShadow: `0 0 ${S.guide.halo}px ${color.paper}, 0 0 ${S.guide.halo}px ${color.paper}`,
            }}
          >
            Keep scrolling ↓
          </b>
          <div data-hs="guide-plain" style={{ position: 'absolute', inset: 0 }}>
            <Image source={asset.mateLeadPlain} accessibilityLabel="" style={{ width: '100%', height: '100%' }} contentFit="contain" />
          </div>
          <div
            data-hs="guide-sticker"
            style={{
              position: 'absolute',
              left: `${(-S.guide.crop[0] / S.guide.crop[2]) * 100}%`,
              top: `${(-S.guide.crop[1] / S.guide.crop[3]) * 100}%`,
              width: `${(S.guide.crop[4] / S.guide.crop[2]) * 100}%`,
              height: `${(S.guide.crop[4] / S.guide.crop[3]) * 100}%`,
            }}
          >
            <Image source={asset.mateLead} accessibilityLabel="" style={{ width: '100%', height: '100%' }} contentFit="contain" />
          </div>
        </button>
      </div>
    </div>
  );
});

type CrewHandle = { greet: (name: ActorName) => void; cheer: () => void; rest: () => void };

/**
 * The crew standing still on a section (the helper cards, the footer), alive as on the old homepage: eyes follow the
 * pointer, hover waves, press hops, and every few seconds someone says hi. `gather`: when the footer comes into view
 * they walk in from both sides along the footer's edge and stand together in the middle, then wave. `cheer` (the MOVA word is
 * whole): everyone hops in turn and keeps bobbing.
 */
const LiveCrew = forwardRef<
  CrewHandle,
  { reduced: boolean; height: number; poses: Record<ActorName, Pose>; gather?: boolean; only?: ActorName[]; props?: boolean }
>(function LiveCrew({ reduced, height, poses, gather, only, props }, ref) {
  const F = S.footer;
  const area = useRef<HTMLDivElement>(null);
  const frames = useRef<Partial<Record<ActorName, HTMLDivElement | null>>>({});
  const handles = useRef<Partial<Record<ActorName, ActorHandle | null>>>({});
  const cheers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useImperativeHandle(ref, () => ({
    greet: (name) => handles.current[name]?.greet(),
    cheer: () => {
      cheers.current = ACTORS.map((name, n) =>
        setTimeout(() => {
          handles.current[name]?.greet();
          if (!reduced) frames.current[name]?.firstElementChild?.classList.add('hs-bob');
        }, n * play.cheerStep),
      );
    },
    // The puzzle was reset: the cheering stops.
    rest: () => {
      cheers.current.forEach(clearTimeout);
      ACTORS.forEach((name) => frames.current[name]?.firstElementChild?.classList.remove('hs-bob'));
    },
  }));

  useEffect(() => {
    const place = (name: ActorName, shift: number, walk: boolean, delay = 0) => {
      const f = frames.current[name];
      if (!f) return;
      const [x, y, w] = poses[name];
      const lean = walk ? (shift < 0 ? 1 : -1) * F.lean : 0;
      const body = f.firstElementChild as HTMLElement | null;
      f.style.transition = walk && !reduced ? `transform ${F.walk}ms cubic-bezier(.3,.1,.3,1) ${delay}ms` : 'none';
      f.style.transform = `translate(${x + shift}px,${y}px) scale(${w / FRAME_W})`;
      if (!body) return;
      body.style.rotate = walk && !reduced ? `${lean}deg` : '0deg';
      body.style.transition = `rotate ${F.settle}ms ease-out`;
      if (walk && !reduced) {
        // Waddle all the way in, then stand up straight and wave.
        setTimeout(() => body.classList.add('hs-walk'), delay);
        setTimeout(() => {
          body.classList.remove('hs-walk');
          body.style.rotate = '0deg';
          handles.current[name]?.greet();
        }, delay + F.walk);
      } else body.classList.remove('hs-walk');
    };
    // Before the footer shows, the two on the left wait past the left edge and the two on the right past the right edge.
    const away = (name: ActorName) => {
      const [x, , w] = poses[name];
      return x + w / 2 < STAGE_W / 2 ? -(x + w + F.offstage) : STAGE_W - x + F.offstage;
    };
    ACTORS.forEach((name) => {
      const f = frames.current[name];
      if (!f) return;
      f.style.visibility = 'visible';
      f.style.setProperty('--hs-step', `${F.step}ms`);
      place(name, gather && !reduced ? away(name) : 0, false);
      handles.current[name]?.idle(true);
    });
    let inside = false;
    const seen =
      gather && !reduced && area.current
        ? new IntersectionObserver(
            ([entry]) => {
              if (entry.intersectionRatio >= F.arriveAt && !inside) {
                inside = true;
                ACTORS.forEach((name) => place(name, 0, true, Math.abs(poses[name][0] + poses[name][2] / 2 - STAGE_W / 2) < F.width * 2 ? F.stagger : 0));
              } else if (entry.intersectionRatio === 0 && inside) {
                inside = false;
                ACTORS.forEach((name) => place(name, away(name), false));
              }
            },
            { threshold: [0, F.arriveAt] },
          )
        : null;
    if (seen && area.current) seen.observe(area.current);
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = area.current?.getBoundingClientRect();
        if (!box || box.bottom < 0 || box.top > window.innerHeight) return;
        ACTORS.forEach((name) => handles.current[name]?.look(e.clientX, e.clientY));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      seen?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
    // poses come from tokens and never change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, gather]);

  return (
    <div ref={area} style={{ position: 'absolute', left: 0, top: 0, width: STAGE_W, height, pointerEvents: 'none' }}>
      {ACTORS.filter((name) => !only || only.includes(name)).map((name) =>
        props && (name === 'versa' || name === 'arti') ? (
          // Versa with the magnifier, Arti with the ruler: their stickers walk in with the others.
          <div
            key={name}
            ref={(f) => {
              frames.current[name] = f;
            }}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: FRAME_W,
              height: FRAME_H,
              transformOrigin: 'top left',
              willChange: 'transform',
              visibility: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', inset: 0 }}>
              {/* Like Mate and Opus: an idle cheer, a jump on hover and on click, a hello when they arrive. */}
              <button
                type="button"
                aria-label={`Say hi to ${name === 'versa' ? 'Versa' : 'Arti'}`}
                className="hs-hooray hs-sway"
                ref={(b) => {
                  handles.current[name] = b && {
                    greet: () => !reduced && hopEl(b),
                    idle: () => {},
                    glassOut: () => {},
                    look: () => {},
                    rest: () => {},
                  };
                }}
                onClick={(e) => hopEl(e.currentTarget)}
                onAnimationEnd={endHop}
                onPointerEnter={(e) => hopEl(e.currentTarget)}
                style={abs(S.footerProps[name][0], S.footerProps[name][1], { ...bare, width: S.footerProps[name][2], height: S.footerProps[name][3] })}
              >
                <Image
                  source={name === 'versa' ? asset.versaMagnifier : asset.artiRuler}
                  accessibilityLabel=""
                  style={{ width: '100%', height: '100%' }}
                  contentFit="contain"
                />
              </button>
            </div>
          </div>
        ) : (
          <StoryActor
            key={name}
            name={name}
            reduced={reduced}
            ref={(h) => {
              handles.current[name] = h;
            }}
            frameRef={(f) => {
              frames.current[name] = f;
            }}
          />
        ),
      )}
    </div>
  );
});

const NOTE = '“Order pickup” is the only filled button, so it reads first. Is “View menu” still easy to find?';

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
  ['Decided · v2', color.versaPink, 'Pickup is the only filled button', 'Versa · critique'],
  ['Decided · v3', color.artiBlue, 'The menu keeps an outline', 'Arti · compare'],
] as const;

const VERSA_WORDS = 'v3 keeps pickup as the only filled button, so it reads first. The outlined menu button stays easy to find.'.split(' ');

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
      <b style={{ display: 'flex', alignItems: 'flex-start', gap: space[8], fontSize: C.title, lineHeight: px(C.titleLine) }}>
        <span style={{ width: C.dot, height: C.dot, borderRadius: 999, background: color.artiBlue, flex: 'none', marginTop: (C.titleLine - C.dot) / 2 }} />
        {/* Breaks after "comparing" so "v3" never sits alone on the second line. */}
        <span>
          Arti · comparing <span style={{ whiteSpace: 'nowrap' }}>v2 and v3</span>
        </span>
      </b>
      <p
        aria-label={VERSA_WORDS.join(' ')}
        style={{ fontSize: C.answer[0], lineHeight: px(C.answer[1]), fontFamily: fontFamily.medium, color: color.ink, marginTop: C.answerGap }}
      >
        <span aria-hidden>{VERSA_WORDS.slice(0, words).join(' ')}</span>
        {!done && (
          <span aria-hidden className="hs-caret" style={{ color: color.artiBlue }}>
            {' '}
            |
          </span>
        )}
      </p>
    </>
  );
}

/** Ask about one decision (Figma Critique 12079:89453): Arti's answer writes itself while the step is on screen, then you decide. */
function Critique({ on, reduced }: { on: boolean; reduced: boolean }) {
  const C = S.critique;
  const [words, setWords] = useState(reduced ? ANSWER_WORDS.length : 0);
  useEffect(() => {
    if (reduced) {
      setWords(ANSWER_WORDS.length);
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
        if (n >= ANSWER_WORDS.length && tick) clearInterval(tick);
      }, play.aiWord);
    }, play.aiThink);
    return () => {
      clearTimeout(wait);
      if (tick) clearInterval(tick);
    };
  }, [on, reduced]);
  const done = words >= ANSWER_WORDS.length;
  return (
    <div
      role="group"
      aria-label={CHAT_SUMMARY}
      style={{
        boxSizing: 'border-box',
        width: '100%',
        minHeight: C.box[3],
        padding: C.pad,
        borderRadius: C.radius,
        background: color.white,
        color: color.ink,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <b aria-hidden style={{ fontSize: C.title }}>
        Does pickup stand out?
      </b>
      <div aria-hidden style={{ display: 'flex', alignItems: 'center', gap: space[8], marginTop: C.gap }}>
        <span
          style={{
            width: C.badge,
            height: C.badge,
            borderRadius: 999,
            background: color.ink,
            color: color.white,
            display: 'grid',
            placeItems: 'center',
            fontSize: C.badgeNumber,
            fontFamily: fontFamily.bold,
            flex: 'none',
          }}
        >
          1
        </span>
        <b style={{ fontSize: C.head }}>Pickup reads first.</b>
      </div>
      <p aria-hidden style={{ fontSize: C.p[0], lineHeight: px(C.p[1]), marginTop: C.pGap, minHeight: C.p[1] * 4 }}>
        {ANSWER_WORDS.slice(0, words).join(' ')}
        {!done && (
          <span className="hs-caret" style={{ color: color.versaPink }}>
            {' '}
            |
          </span>
        )}
      </p>
      <span
        aria-hidden
        style={{
          alignSelf: 'flex-start',
          marginTop: C.chipGap,
          padding: `${C.chipPad[0]}px ${C.chipPad[1]}px`,
          borderRadius: 999,
          background: color.opusYellow,
          fontSize: C.chip,
          fontFamily: fontFamily.bold,
          opacity: done ? 1 : 0,
          transition: reduced ? 'none' : `opacity ${play.settle}ms ease-out`,
        }}
      >
        You decide what to change
      </span>
    </div>
  );
}

const INDEXES = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i);

/** Pattern 05 · Crew mosaic, the existing 288 tile, edge to edge from a stable origin (as CrewMosaic). */
function Mosaic({ height }: { height: number }) {
  const tile = S.pattern.tile;
  const cols = Math.ceil((STAGE_W * 3) / tile);
  const rows = Math.ceil(height / tile);
  const tiles: ReactNode[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      tiles.push(
        <Image
          key={`${r}-${c}`}
          source={asset.crewMosaicTile}
          style={{ position: 'absolute', left: c * tile, top: r * tile, width: tile, height: tile }}
          contentFit="fill"
        />,
      );
  return <>{tiles}</>;
}
