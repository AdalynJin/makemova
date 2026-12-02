import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import type { CSSProperties, ReactNode } from "react";

import { imageCompare as T } from "@/tokens";

/* Bencho Image compare, MIT licensed (bencho.dev/licence). Web only: it draws
   with DOM, SVG and CSS (lib/global.css, the .cmp rules). Changes from the
   source, for Makemova: every number and colour comes from tokens.ts
   (imageCompare); the two sides are always passed in, as there are no stock
   photographs here; it reports where the line is (onChange) and can be sent
   somewhere (ref.glide) so the rest of a visual can follow it; Home and End
   jump to the ends; and with reduce motion on, the line is straight and moves
   at once. */

/* ══ Image compare ════════════════════════════════════════
   One picture, two states of it, and a line to drag across.
   Left of the line is the raw shot, right of it the edit. Drag
   slowly and it stays where you leave it; flick it and it
   glides to the edge you threw it at.

   ── TWO PICTURES, ONE FRAME ─────────────────────────────
   The x-ray and the colour photograph are the same scene at the
   same size, so the two halves line up exactly and the line
   reads as seeing through the picture.

   ── THE LINE IS JELLY ───────────────────────────────────
   The knob is exactly where the finger is; the two ends of the
   line are not. They follow it on an under-damped spring, so a
   hard swing leaves them behind and the line bows into a curve,
   then wobbles straight when you stop. The before layer is cut
   along the SAME curve — clip-path: path(), in the block's own
   pixels — so the picture's edge bends with the line rather than
   the line bending over a straight cut.

   ── THE LAYERS DRIFT ────────────────────────────────────
   The back layer moves a few pixels against the line as it
   goes, so the wipe reads as two sheets with depth between them
   rather than a mask sliding over a flat picture. */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Where a caller can change Bencho's look, to keep its own. */
export type ImageCompareLook = Partial<{
  line: string;
  lineWidth: number;
  lineGlow: string;
  knob: number;
  knobFill: string;
  knobShadow: string;
  signal: string;
  cursor: string;
  touch: string;
  keyStep: number;
}>;

export type ImageCompareHandle = {
  /** Glide the line to p, 0 (left edge) to 1 (right edge). */
  glide: (p: number) => void;
};

type Props = {
  /* show the Before and After tags */
  labels?: boolean;
  corner?: number;
  /* reuse it with anything on the two sides, not only the two
     photographs (2026-11-21, the Blocks page's AI-slop tile): any
     node fills each side, and the frame takes its own size */
  before: ReactNode;
  after: ReactNode;
  w?: number;
  h?: number;
  tags?: [string, string];
  /** The knob's face. Bencho's two chevrons when left out. */
  knob?: ReactNode;
  look?: ImageCompareLook;
  label?: string;
  valueText?: (percent: number) => string;
  /** Every frame the line moves: where it is (0 to 1), and whether a finger is on it. */
  onChange?: (p: number, held: boolean) => void;
  reduced?: boolean;
};

export const ImageCompare = forwardRef<ImageCompareHandle, Props>(
  function ImageCompare(
    {
      labels = true,
      corner = T.corner,
      before,
      after,
      w = T.width,
      h = T.height,
      tags = ["Before", "After"],
      knob,
      look = {},
      label = "Image compare",
      valueText,
      onChange,
      reduced = false,
    },
    ref,
  ) {
    const [p, setP] = useState<number>(T.start);
    const [bend, setBend] = useState(0);
    const cur = useRef<number>(T.start);
    const target = useRef<number | null>(null);
    /* the ends of the line, and how fast they are moving */
    const ends = useRef({ x: T.start as number, v: 0 });
    const raf = useRef(0);
    const box = useRef<HTMLDivElement>(null);
    const drag = useRef<{ v: number; t: number; last: number } | null>(null);
    const [held, setHeld] = useState(false);
    const report = useRef(onChange);
    report.current = onChange;
    const holding = useRef(false);
    const keyStep = look.keyStep ?? T.keyStep;

    /* one loop for both motions: the glide toward a target, and
     the ends catching up with the middle. It stops itself once
     everything is still. */
    const loop = () => {
      if (raf.current) return;
      let prev = performance.now();
      const step = (t: number) => {
        const dt = Math.min(T.frameMost, (t - prev) / 1000);
        prev = t;
        if (target.current !== null) {
          cur.current +=
            (target.current - cur.current) * (1 - Math.pow(T.glideRest, dt));
          if (Math.abs(target.current - cur.current) < T.glideDone) {
            cur.current = target.current;
            target.current = null;
          }
        }
        /* the jelly: a spring from the ends to the middle, damped
         firmly enough that it flexes and settles without a wobble */
        const e = ends.current;
        e.v += ((cur.current - e.x) * T.spring - e.v * T.damping) * dt;
        e.x += e.v * dt;
        setP(cur.current);
        report.current?.(cur.current, holding.current);
        setBend(
          clamp((cur.current - e.x) * w * T.bendGain, -T.bendMost, T.bendMost),
        );
        const still =
          target.current === null &&
          Math.abs(cur.current - e.x) < T.stillAt &&
          Math.abs(e.v) < T.stillSpeed;
        if (still) {
          e.x = cur.current;
          e.v = 0;
          setBend(0);
          raf.current = 0;
          return;
        }
        raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    };
    /* reduce motion: no glide and no jelly, the line is simply there */
    const jump = (v: number) => {
      target.current = null;
      cur.current = v;
      ends.current = { x: v, v: 0 };
      setP(v);
      setBend(0);
      report.current?.(v, holding.current);
    };
    const glide = (to: number) => {
      if (reduced) return jump(to);
      target.current = to;
      loop();
    };
    /* under the finger: the knob is drawn this frame, not the next —
     only the ends are left to the loop */
    const place = (v: number) => {
      if (reduced) return jump(v);
      target.current = null;
      cur.current = v;
      setP(v);
      report.current?.(v, holding.current);
      loop();
    };
    useEffect(() => () => cancelAnimationFrame(raf.current), []);
    useImperativeHandle(ref, () => ({
      glide: (to: number) => glide(clamp(to, 0, 1)),
    }));

    const at = (cx: number) => {
      const r = box.current!.getBoundingClientRect();
      return clamp((cx - r.left) / r.width, 0, 1);
    };

    const r = clamp(corner, 0, T.cornerMost);
    /* the line as a curve: ends at x - bend, and a control point at
     x + bend so the curve passes exactly through the knob */
    const x = p * w;
    const top = x - bend;
    const curve = `M ${top.toFixed(2)} 0 Q ${(x + bend).toFixed(2)} ${h / 2} ${top.toFixed(2)} ${h}`;
    const cut = `path("M 0 0 L ${top.toFixed(2)} 0 Q ${(x + bend).toFixed(2)} ${h / 2} ${top.toFixed(2)} ${h} L 0 ${h} Z")`;
    const percent = Math.round(p * 100);

    /* Bencho's tokens, mapped to ours and set on this root only */
    const vars = {
      "--ink": T.ink,
      "--card": T.card,
      "--fill-on": T.fillOn,
      "--fill-slab": look.knobFill ?? T.fillSlab,
      "--signal": look.signal ?? T.signal,
      "--font-ui": T.fontUi,
      "--cmp-touch": look.touch ?? T.touch,
      "--cmp-cursor": look.cursor ?? T.cursor,
      "--cmp-ring": `${T.focusRing}px`,
      "--cmp-line": look.line ?? T.line,
      "--cmp-line-width": look.lineWidth ?? T.lineWidth,
      "--cmp-glow": look.lineGlow ?? T.lineGlow,
      "--cmp-knob": `${look.knob ?? T.knob}px`,
      "--cmp-knob-shadow": look.knobShadow ?? T.knobShadow,
      "--cmp-knob-hover": T.knobHover,
      "--cmp-knob-held": T.knobHeld,
      "--cmp-knob-spring": T.knobSpring,
      "--cmp-tag-inset": `${T.tagInset}px`,
      "--cmp-tag-pad-y": `${T.tagPadY}px`,
      "--cmp-tag-pad-x": `${T.tagPadX}px`,
      "--cmp-tag-fill": T.tagFill,
      "--cmp-tag-text": T.tagText,
      "--cmp-tag-blur": T.tagBlur,
      "--cmp-tag-size": `${T.tagSize}px`,
      "--cmp-tag-cut": T.tagCut,
    };

    return (
      <div
        ref={box}
        className="cmp"
        data-held={held || undefined}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={valueText?.(percent)}
        style={
          {
            width: w,
            height: h,
            borderRadius: r,
            "--p": p,
            ...vars,
          } as CSSProperties
        }
        onPointerDown={(e) => {
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            /* a scripted pointer */
          }
          const v = at(e.clientX);
          drag.current = { v: 0, t: performance.now(), last: v };
          holding.current = true;
          setHeld(true);
          glide(v);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const v = at(e.clientX);
          const now = performance.now();
          d.v = (v - d.last) / Math.max(1, now - d.t);
          d.t = now;
          d.last = v;
          place(v);
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          holding.current = false;
          setHeld(false);
          try {
            e.currentTarget.releasePointerCapture(e.pointerId);
          } catch {
            /* never captured */
          }
          /* a flick carries it to the edge it was thrown at */
          /* only if it was still moving: held still, then let go, it stays put */
          if (
            d &&
            performance.now() - d.t < T.flickWindow &&
            Math.abs(d.v) > T.flick
          ) {
            glide(d.v > 0 ? 1 : 0);
          }
        }}
        /* a picture passed in as a side can still be dragged by the browser, which cancels the pointer
         mid-swing; the photographs in the source had draggable={false} for the same reason */
        onDragStart={(e) => e.preventDefault()}
        onPointerCancel={() => {
          drag.current = null;
          holding.current = false;
          setHeld(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            glide(clamp((target.current ?? cur.current) - keyStep, 0, 1));
          }
          if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            glide(clamp((target.current ?? cur.current) + keyStep, 0, 1));
          }
          if (e.key === "Home") {
            e.preventDefault();
            glide(0);
          }
          if (e.key === "End") {
            e.preventDefault();
            glide(1);
          }
        }}
      >
        {/* the edit underneath, drifting a little with the line */}
        <div className="cmp-layer">{after}</div>
        {/* the raw shot on top, cut off at the line */}
        <div className="cmp-before" style={{ clipPath: cut }}>
          <div className="cmp-layer">{before}</div>
        </div>
        {labels && (
          <>
            {/* on or off, not a fade (2026-11-20): each label goes the moment
              the line reaches it, and comes back once the line has passed */}
            <span
              className="cmp-tag"
              data-off={p < T.tagOffBefore || undefined}
            >
              {tags[0]}
            </span>
            <span
              className="cmp-tag cmp-right"
              data-off={p > T.tagOffAfter || undefined}
            >
              {tags[1]}
            </span>
          </>
        )}
        <svg
          className="cmp-line"
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          aria-hidden="true"
        >
          <path d={curve} />
        </svg>
        <span className="cmp-grip" style={{ left: x }}>
          <span className="cmp-knob">
            {knob ?? (
              <svg
                width="16"
                height="10"
                viewBox="0 0 16 10"
                aria-hidden="true"
              >
                <path
                  d="M5 1 1 5l4 4M11 1l4 4-4 4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>
        </span>
      </div>
    );
  },
);
