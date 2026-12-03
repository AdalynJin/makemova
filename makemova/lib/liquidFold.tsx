import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type RefObject,
} from "react";
import { Platform, type View } from "react-native";

type ViewRef = ComponentRef<typeof View>;

import { useReducedMotion } from "@/lib/motion";
import { liquidFold as T } from "@/tokens";

/* Bencho Create menu's open and close, MIT licensed (bencho.dev/licence), for the workspace's fold-out panels.
   Only the motion is taken: each panel keeps its own content, size, fill, edge, shadow, type and trigger. Web only;
   on native a panel simply shows and hides as before. The CSS is in lib/global.css (the .lq rules) and every number
   is in tokens.ts (liquidFold).

   Changes from the source, for Makemova:
   - The shape grows from the panel's own trigger (the round toggle, the Edit button, the Decision pill, the Critique
     card) into the panel's own card, rather than from a pill and a panel that share one centre.
   - Its fill, edge, corner and shadow are read off that card, so --board / --fill-slab / --pane-edge map to whatever
     the panel already is, and nothing new is defined globally. Bencho's --ink / --fill-on / --font-ui are not needed:
     the words are the panel's own and keep their own colour and face.
   - The rows are the card's own children, marked while it opens and unmarked once it lands, so at rest the panel is
     exactly what it was.
   - It closes the same way it opens, run down, back into the trigger.

   ── what is kept from the source, and why ───────────────
   One shape, and no filter on it — the other Liquid studies fuse two or more shapes, this has exactly one, so a blur
   could only damage it. The liquid here is entirely in the timing: the press sinks, and the spread starts while the
   sink is still running so there is never a still frame. */

const WEB = Platform.OS === "web";

/* ── the same liquid, without the overshoot ────────────────
   For shapes whose corner radius is animating: a spring that passes its target drags the radius past it too, and
   corners that dip under and come back read as a wobble rather than as a bounce.

   NOT just LIQUID with more damping, which is what this was. Raising damping alone to 30 against the same stiffness
   put ζ at 1.43 — comfortably overdamped, so it stopped overshooting by creeping: about 470ms to settle, against
   LIQUID's 290ms. It read as slow because it was.

   Stiffness comes up with the damping instead, which holds ζ at 1.03 — no overshoot, and it lands in about 180ms.
   (LIQUID_STILL = { stiffness: 420, damping: 30, mass: 0.5 }, tokens.ts liquidFold.) Stepped here by hand rather
   than by Framer Motion, which this project does not carry: the same equation, so the same curve. */
type Spring = { p: number; v: number; to: number };

function stepSpring(s: Spring, seconds: number) {
  let left = Math.min(seconds, T.frameMost);
  while (left > 0) {
    const h = Math.min(T.substep, left);
    const a = (-T.stiffness * (s.p - s.to) - T.damping * s.v) / T.mass;
    s.v += a * h;
    s.p += s.v * h;
    left -= h;
  }
  if (Math.abs(s.p - s.to) < T.settle && Math.abs(s.v) < T.settle * 10) {
    s.p = s.to;
    s.v = 0;
    return true;
  }
  return false;
}

type Box = {
  left: number;
  top: number;
  width: number;
  height: number;
  r: number;
};

function dom(ref: RefObject<unknown>): HTMLElement | null {
  const el = ref.current as HTMLElement | null;
  return el && typeof el.getBoundingClientRect === "function" ? el : null;
}

/** An element's box, with its corner capped at half its own height, past which a bigger number draws the same shape. */
function boxOf(el: HTMLElement): Box {
  const b = el.getBoundingClientRect();
  // a plain wrapper around the real button: the corner is the button's
  let r = 0;
  for (
    let at: Element | null = el, depth = 0;
    at && depth < 3 && !r;
    at = at.firstElementChild, depth++
  ) {
    r = parseFloat(getComputedStyle(at).borderTopLeftRadius) || 0;
  }
  return {
    left: b.left,
    top: b.top,
    width: b.width,
    height: b.height,
    r: Math.min(r, b.width / 2, b.height / 2),
  };
}

/* ══ The trigger ═══════════════════════════════════════════
   The first beat: pressed down. A plain uniform shrink — the button gets smaller, nothing squashes and nothing
   spreads. In fast, because a press should be felt at once and not eased into.

   Written as an inline `scale` rather than `transform`: CSS `translate` and `scale` resolve BEFORE `transform`, so
   anything the renderer writes into `transform` cannot take the press with it, and the press cannot take theirs. */
export type LiquidTrigger = {
  /** Put this on the trigger's visible shape (the circle, the button). */
  ref: RefObject<ViewRef | null>;
  /** Sink, then run `then` once the spread can start. */
  press: (then: () => void) => void;
  /** Where the trigger is now, or where it last was if it has gone. */
  box: () => Box | null;
};

export function useLiquidTrigger(): LiquidTrigger {
  const ref = useRef<ViewRef | null>(null);
  const last = useRef<Box | null>(null);
  const beat = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reduced = useReducedMotion();
  const still = useRef(reduced);
  still.current = reduced;
  const [api] = useState<LiquidTrigger>(() => ({
    ref,
    box: () => {
      const el = dom(ref);
      if (el && el.isConnected) last.current = boxOf(el);
      return last.current;
    },
    press: (then) => {
      const el = dom(ref);
      if (el) last.current = boxOf(el);
      if (!WEB || !el || still.current) return then();
      clearTimeout(beat.current);
      el.style.transition = `scale ${T.sinkIn}ms ${T.ease}`;
      el.style.scale = String(T.sink);
      /* 60ms handoff against a 160ms sink: the spread begins while the press is still running. It was 95, which is
         most of the sink — long enough to read as a pause before anything opened. */
      beat.current = setTimeout(() => {
        el.style.transition = `scale ${T.sinkOut}ms ${T.ease}`;
        el.style.scale = "";
        then();
        beat.current = setTimeout(() => {
          el.style.transition = "";
        }, T.sinkOut);
      }, T.handoff);
    },
  }));
  useEffect(() => () => clearTimeout(beat.current), []);
  return api;
}

/* ══ The panel ═════════════════════════════════════════════ */

/** The panel's card: the first thing inside it with a fill. Its fill, edge and shadow become the moving shape's. */
function findCard(root: HTMLElement): HTMLElement | null {
  let level: HTMLElement[] = [root];
  for (let depth = 0; depth < 4 && level.length; depth++) {
    const next: HTMLElement[] = [];
    for (const el of level) {
      for (const child of Array.from(el.children) as HTMLElement[]) {
        if (child.dataset.lqBody !== undefined) continue;
        const bg = getComputedStyle(child).backgroundColor;
        if (bg && bg !== "transparent" && !/^rgba\(.*,\s*0\)$/.test(bg))
          return child;
        next.push(child);
      }
    }
    level = next;
  }
  return null;
}

/** The rows that arrive one after another: the card's children, a plain column inside it opened up into its own. */
function findRows(root: HTMLElement, card: HTMLElement | null) {
  const rows: HTMLElement[] = [];
  if (!card) {
    rows.push(
      ...(Array.from(root.children) as HTMLElement[]).filter(
        (el) => el.dataset.lqBody === undefined,
      ),
    );
    return { rows, loose: [] as HTMLElement[] };
  }
  for (const child of Array.from(card.children) as HTMLElement[]) {
    const kids = Array.from(child.children) as HTMLElement[];
    const style = getComputedStyle(child);
    const plain = !/^rgba\(.*,\s*0\)$|transparent/.test(style.backgroundColor)
      ? false
      : style.borderTopWidth === "0px";
    if (
      plain &&
      style.flexDirection === "column" &&
      kids.length > 1 &&
      style.position !== "absolute"
    )
      rows.push(...kids);
    else rows.push(child);
  }
  // Anything beside the card, such as the crew peeking over its edge, arrives with the first row.
  const loose: HTMLElement[] = [];
  for (
    let el: HTMLElement | null = card;
    el && el !== root;
    el = el.parentElement
  ) {
    const parent: HTMLElement | null = el.parentElement;
    if (!parent) break;
    for (const sib of Array.from(parent.children) as HTMLElement[]) {
      if (sib !== el && sib.dataset.lqBody === undefined) loose.push(sib);
    }
  }
  return { rows, loose };
}

type Props = {
  open: boolean;
  /**
   * Where it grows from and shrinks back to. Without one it unfolds from its own top edge, for a panel that opens
   * in place inside another, where growing across its neighbours would cover them.
   */
  from?: LiquidTrigger;
  /** Only presses inside this count as leaving (the work area), so the header's own actions do not fold it away. */
  within?: RefObject<unknown>;
  /**
   * No close button and no title bar — anywhere but the panel puts it away. Leave out for panels that hold writing
   * in progress, which a stray press must not throw away.
   */
  onOutside?: () => void;
  children: ReactNode;
};

/**
 * Bencho Create menu's open and close, on any panel: the trigger sinks, the shape grows from it into the panel on
 * LIQUID_STILL, the rows arrive one after another, and it runs the same way back to close.
 */
export function LiquidFold({ open, from, within, onOutside, children }: Props) {
  const reduced = useReducedMotion();
  const [was, setWas] = useState(open);
  const [leaving, setLeaving] = useState(false);
  // Open from the start (the page loading, a stage changing): no entrance, it is simply there.
  const [entered, setEntered] = useState(false);
  if (was !== open) {
    setWas(open);
    setLeaving(!open && WEB);
    if (open) setEntered(true);
  }

  if (!WEB) return open ? <>{children}</> : null;
  if (!open && !leaving) return null;
  return (
    <Stage
      open={open}
      from={from}
      within={within}
      onOutside={onOutside}
      reduced={reduced}
      enter={entered}
      onGone={() => setLeaving(false)}
    >
      {children}
    </Stage>
  );
}

function Stage({
  open,
  from,
  within,
  onOutside,
  reduced,
  enter,
  onGone,
  children,
}: Props & { reduced: boolean; enter: boolean; onGone: () => void }) {
  const root = useRef<HTMLDivElement | null>(null);
  const body = useRef<HTMLDivElement | null>(null);
  const spring = useRef<Spring>({ p: 1, v: 0, to: 1 });
  const run = useRef<{
    raf: number;
    timer?: ReturnType<typeof setTimeout>;
    undo?: () => void;
  }>({ raf: 0 });
  const first = useRef(true);
  const now = useRef({ onGone, onOutside, from, within, reduced });
  now.current = { onGone, onOutside, from, within, reduced };

  useLayoutEffect(() => {
    const el = root.current;
    const shape = body.current;
    if (!el || !shape) return;
    if (first.current) {
      first.current = false;
      if (open && !enter) return;
    }
    const reduced = now.current.reduced;
    const a = run.current;
    el.style.removeProperty('visibility');
    cancelAnimationFrame(a.raf);
    clearTimeout(a.timer);
    a.undo?.();
    a.undo = undefined;

    const card = findCard(el);
    const { rows, loose } = findRows(el, card);
    const marked = [...loose, ...rows];
    marked.forEach((row, i) => {
      row.setAttribute("data-lq-row", "");
      row.style.setProperty("--lq-i", String(Math.max(0, i - loose.length)));
    });
    // Closing: lifted out of the flow, so whatever replaces it (the Decision pill) is already in its place.
    if (!open) {
      el.style.width = `${el.getBoundingClientRect().width}px`;
      el.style.position = "absolute";
      el.style.left = "0px";
      el.style.top = "0px";
    }

    const end = card ? boxOf(card) : null;
    // no trigger: a strip along its own top edge, the full width, opening downward
    const start = now.current.from
      ? now.current.from.box()
      : end && { ...end, height: 0 };
    const morph = !reduced && !!start && !!end && !!card;

    /* rows start where the other state left them, then the attribute flips and the transitions run */
    el.dataset.lq = open ? "start" : "open";
    if (reduced) el.dataset.lqFade = "";
    void el.offsetWidth;
    el.dataset.lq = open ? "open" : "shut";

    const finish = () => {
      /* ── CLOSED STAYS CLOSED UNTIL IT IS GONE ─────────────
         Putting the card back (its fill, edge, shadow, uncut, rows at full strength) is right once it has OPENED.
         Done at the end of a close it drew the whole panel again, for the frame between this and React taking it
         away — a flash on every close. So a closed panel is hidden first and put back only once it is gone. */
      if (!open) {
        el.style.visibility = 'hidden';
        now.current.onGone();
        return;
      }
      a.undo?.();
      a.undo = undefined;
    };
    const clean = (saved?: { bg: string; edge: string; shadow: string }) => {
      marked.forEach((row) => {
        row.removeAttribute("data-lq-row");
        row.style.removeProperty("--lq-i");
      });
      delete el.dataset.lq;
      delete el.dataset.lqFade;
      shape.style.display = "none";
      if (card && saved) {
        card.style.backgroundColor = saved.bg;
        card.style.borderColor = saved.edge;
        card.style.boxShadow = saved.shadow;
        card.style.removeProperty("clip-path");
      }
      el.style.removeProperty("width");
      el.style.removeProperty("position");
      el.style.removeProperty("left");
      el.style.removeProperty("top");
    };

    if (!morph) {
      a.undo = () => clean();
      a.timer = setTimeout(
        finish,
        Math.max(
          T.reducedFade,
          T.rowFirst + marked.length * T.rowStep + T.rowTravel,
        ),
      );
      return;
    }

    /* ── a panel, not a slab of ink ───────────────────────────
       The moving shape wears the card's own fill, edge and shadow (Bencho's --board / --fill-slab and --pane-edge),
       read off the card rather than defined again, and the card lends them out while it moves: its own are set aside
       and its contents are cut to the moving shape, so there is one outline on screen and not two. */
    const look = getComputedStyle(card!);
    const saved = {
      bg: card!.style.backgroundColor,
      edge: card!.style.borderColor,
      shadow: card!.style.boxShadow,
    };
    shape.style.display = "block";
    shape.style.background = look.backgroundColor;
    shape.style.border = `${look.borderTopWidth} ${look.borderTopStyle} ${look.borderTopColor}`;
    shape.style.boxShadow = look.boxShadow;
    card!.style.backgroundColor = "transparent";
    card!.style.borderColor = "transparent";
    card!.style.boxShadow = "none";
    a.undo = () => clean(saved);

    const base = el.getBoundingClientRect();
    const s = spring.current;
    if (s.p === s.to) s.p = open ? 0 : 1;
    s.to = open ? 1 : 0;

    /* One move: position, size and the corner all run the same curve for the same time. Staggering them made the
       open read as two animations queued up rather than one thing changing size. */
    const draw = () => {
      const t = s.p;
      const mix = (x: number, y: number) => x + (y - x) * t;
      const left = mix(start!.left, end!.left) - base.left;
      const top = mix(start!.top, end!.top) - base.top;
      const width = mix(start!.width, end!.width);
      const height = mix(start!.height, end!.height);
      const r = mix(start!.r, end!.r);
      shape.style.left = `${left}px`;
      shape.style.top = `${top}px`;
      shape.style.width = `${width}px`;
      shape.style.height = `${height}px`;
      shape.style.borderRadius = `${r}px`;
      const cl = left - (end!.left - base.left);
      const ct = top - (end!.top - base.top);
      card!.style.clipPath = `inset(${ct}px ${end!.width - cl - width}px ${end!.height - ct - height}px ${cl}px round ${r}px)`;
    };
    draw();
    let then = performance.now();
    const tick = (time: number) => {
      const done = stepSpring(s, (time - then) / 1000);
      then = time;
      draw();
      if (done) return finish();
      a.raf = requestAnimationFrame(tick);
    };
    a.raf = requestAnimationFrame(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs on open and close only; the rest is read live
  }, [open]);

  useEffect(
    () => () => {
      const a = run.current;
      cancelAnimationFrame(a.raf);
      clearTimeout(a.timer);
      a.undo?.();
    },
    [],
  );

  /* Registered only while it is open, and in an effect, so the very press that opened it cannot close it on the same
     click. */
  useEffect(() => {
    if (!open || !onOutside) return;
    const away = (e: PointerEvent) => {
      /* ── a press by SOMEBODY, not by the page ─────────────
         "Anywhere but the menu puts it away" was always about a person reaching past it. A scripted press is not
         somebody deciding to leave. */
      if (!e.isTrusted) return;
      const target = e.target as Node | null;
      if (!target) return;
      // A dialog opened from the panel is still the panel's business.
      if (document.querySelector('[aria-modal="true"]')) return;
      if (root.current?.contains(target)) return;
      const area = dom(now.current.within ?? { current: null });
      if (area && !area.contains(target)) return;
      // The trigger toggles on its own.
      const trigger = dom(now.current.from?.ref ?? { current: null });
      if (trigger?.contains(target) || trigger?.parentElement?.contains(target))
        return;
      now.current.onOutside?.();
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, onOutside]);

  return (
    <div ref={root} className="lq" style={liquidVars}>
      <div ref={body} className="lq-body" data-lq-body="" aria-hidden="true" />
      {children}
    </div>
  );
}

/* the numbers, on the component's own root, so nothing leaks out */
const liquidVars = {
  "--lq-ease": T.ease,
  "--lq-fade": `${T.rowFade}ms`,
  "--lq-travel": `${T.rowTravel}ms`,
  "--lq-rise": `${T.rowRise}px`,
  "--lq-first": `${T.rowFirst}ms`,
  "--lq-step": `${T.rowStep}ms`,
  "--lq-reduced": `${T.reducedFade}ms`,
} as React.CSSProperties;
