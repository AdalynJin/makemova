import { blur, border, color, opacity, shadow } from '@/tokens';

/** Hex + alpha → rgba(), so shadows stay built from tokens. */
export function alpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** Card shadow from the Week 8 hi-fi. */
export const cardShadow = {
  boxShadow: `0px ${shadow.card.offsetY}px ${shadow.card.blur}px ${alpha(color.shadow, shadow.card.opacity)}`,
};
/** Refined homepage workspace preview shadow (0 24 48, 14%). */
export const previewShadow = {
  boxShadow: `0px ${shadow.preview.offsetY}px ${shadow.preview.blur}px ${alpha(color.previewShadow, shadow.preview.opacity)}`,
};
export const legalCardShadow = {
  boxShadow: `0px ${shadow.legalCard.offsetY}px ${shadow.legalCard.blur}px ${alpha(color.shadow, shadow.legalCard.opacity)}`,
};
export const softShadow = {
  boxShadow: `0px ${shadow.soft.offsetY}px ${shadow.soft.blur}px ${alpha(color.shadow, shadow.soft.opacity)}`,
};
/** R4 dialog shadow (two layers) and the 32% ink scrim behind it. */
export const dialogShadow = {
  boxShadow: `0px ${shadow.dialog.offsetY}px ${shadow.dialog.blur}px ${shadow.dialog.spread}px ${alpha(color.dialogShadow, shadow.dialog.opacity)}, 0px ${shadow.dialog.nearOffsetY}px ${shadow.dialog.nearBlur}px ${alpha(color.dialogShadow, shadow.dialog.nearOpacity)}`,
};
export const scrim = {
  backgroundColor: alpha(color.ink, opacity.scrim),
  backdropFilter: `blur(${blur.scrim}px)`,
} as object;
/** R7 · Tools panel shadow (0 10 28, 14%). */
export const toolsShadow = {
  boxShadow: `0px ${shadow.tools.offsetY}px ${shadow.tools.blur}px ${alpha(color.toolsShadow, shadow.tools.opacity)}`,
};
/** MOVA · Hover preview shadow (0 8 24, 16%). */
export const hoverShadow = {
  boxShadow: `0px ${shadow.hover.offsetY}px ${shadow.hover.blur}px ${alpha(color.hoverShadow, shadow.hover.opacity)}`,
};

/**
 * Crew sticker effect, drawn around the art itself (web). Two layers only, so animated characters stay light to repaint.
 */
type Lift = { contactY: number; contactBlur: number; contactOpacity: number; offsetY: number; blur: number; opacity: number };
/** Figma: Sticker / Lift. A soft contact shadow, then a gentle lift. */
const lift = (s: Lift) => [
  `drop-shadow(0px ${s.contactY}px ${s.contactBlur}px ${alpha(color.ink, s.contactOpacity)})`,
  `drop-shadow(0px ${s.offsetY}px ${s.blur}px ${alpha(color.ink, s.opacity)})`,
];
/** CSS drop-shadows chain, so four nudges (right, left, down, up) already cover the corners: an even edge w wide. */
const edge = (w: number) => [[w, 0], [-w, 0], [0, w], [0, -w]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0px ${color.white})`);
const filter = (parts: string[]) => ({ filter: parts.join(' ') }) as object;
/** Crew art already carries its white die-cut edge, so a sticker only gets the lift. */
export const stickerShadow = filter(lift(shadow.sticker));
export const stickerShadowOnCard = filter(lift(shadow.stickerOnCard));
/** Motions carry no die-cut edge in their art, so theirs is drawn here, even all the way round. */
export const motionShadow = filter([...edge(border.motionEdge), ...lift(shadow.sticker)]);
export const motionShadowOnCard = filter([...edge(border.motionEdge), ...lift(shadow.stickerOnCard)]);

/** Every static Figma export the screens use. */
export const asset = {
  logoMark: require('@/assets/figma/logo-mark.svg'),
  wordmarkReverse: require('@/assets/figma/wordmark-reverse.svg'),
  mateUploadGuide: require('@/assets/figma/crew-v3/mate-upload-guide.png'), // Figma: Screenshot upload · Mate · Orient (v3)
  heroPreview: require('@/assets/figma/home/workspace-preview.png'),
  tagArch: require('@/assets/figma/home/tag-arch.svg'),
  peekMatePrivacy: require('@/assets/figma/home/peek-mate-privacy.svg'), // Privacy · In short: Mate peeks holding a lock (12145:84425)
  peekMateTerms: require('@/assets/figma/home/peek-mate-terms.svg'), // Terms · In short: Mate peeks holding a pencil (12149:84425)
  stateOpus: require('@/assets/figma/states/opus-read.svg'), // 08 · Rare states · Opus · Read sticker on the 404 o (12029:78386)
  stateLetterO: require('@/assets/figma/states/letter-o.svg'), // Makemova geometric / Letter / o, Opus yellow (12029:78479)
  stateTile: require('@/assets/figma/states/arc-assembly.svg'), // Pattern tile / Arc assembly on the private-project card (12028:96524)
  stateVersa: require('@/assets/figma/states/versa-evidence.svg'), // Versa · Evidence with a question mark (12029:78436)
  mateLead: require('@/assets/figma/home/mate-lead-the-way.svg'), // Mate · Lead the way (30 moods, 11125:56660), step 1
  mateLeadPlain: require('@/assets/figma/home/mate-lead-plain.svg'), // the same, without its white sticker edge, cropped to the figure: the scroll guide
  versaMagnifier: require('@/assets/figma/home/versa-magnifier.svg'), // Versa · critique, holding the magnifier upright (12181:79897)
  // Edge peeks (2026-12-09): static stickers peeking over a card's top edge.
  mateOwnWork: require('@/assets/figma/peeks/mate-own-work.png'),
  mateOwnWorkSparkles: require('@/assets/figma/peeks/mate-own-work-sparkles.png'),
  artiPracticeRuler: require('@/assets/figma/peeks/arti-practice-ruler.png'),
  artiPracticeRulerSparkles: require('@/assets/figma/peeks/arti-practice-ruler-sparkles.png'),
  mateBriefFlag: require('@/assets/figma/peeks/mate-brief-flag.png'),
  mateBriefFlagSparkles: require('@/assets/figma/peeks/mate-brief-flag-sparkles.png'),
  opusTemplatesFan: require('@/assets/figma/peeks/opus-templates-fan.png'),
  opusTemplatesFanSparkles: require('@/assets/figma/peeks/opus-templates-fan-sparkles.png'),
  mateUploadFile: require('@/assets/figma/peeks/mate-upload-file.png'),
  mateUploadFileSparkles: require('@/assets/figma/peeks/mate-upload-file-sparkles.png'),
  mateGuidedMap: require('@/assets/figma/peeks/mate-guided-map.png'),
  mateGuidedMapSparkles: require('@/assets/figma/peeks/mate-guided-map-sparkles.png'),
  artiRuler: require('@/assets/figma/home/arti-ruler.svg'), // Arti · compare, holding the ruler upright (12181:79977)
  mateMBase: require('@/assets/figma/home/mate-m-base.svg'), // the ink m Mate stands on in its helper card: the MOVA letter m in ink
  heroMarker: require('@/assets/figma/home/marker.svg'),
  tagTriangle: require('@/assets/figma/home/tag-triangle.svg'),
  versionsPreview: require('@/assets/figma/home/versions-preview.png'),
  step1: require('@/assets/figma/home/step-1.svg'),
  step2: require('@/assets/figma/home/step-2.svg'),
  step3: require('@/assets/figma/home/step-3.svg'),
  toolIconCritique: require('@/assets/figma/tool-icon-critique.svg'),
  toolIconCompare: require('@/assets/figma/tool-icon-compare.svg'),
  toolIconTutorials: require('@/assets/figma/tool-icon-tutorials.svg'),
  crewMosaicTile: require('@/assets/figma/crew-mosaic-tile.svg'),
  crewV3: {
    mate: require('@/assets/figma/crew-v3/sticker-mate.png'),
    arti: require('@/assets/figma/crew-v3/sticker-arti.png'),
    versa: require('@/assets/figma/crew-v3/sticker-versa.png'),
    opus: require('@/assets/figma/crew-v3/sticker-opus.png'),
    mateShowTheWay: require('@/assets/figma/crew-v3/peek-mate-show-the-way.png'),
    mateSetTheGoal: require('@/assets/figma/crew-v3/peek-mate-set-the-goal.png'),
    mateReflectDone: require('@/assets/figma/crew-v3/peek-mate-reflect-done.png'),
    mateMake: require('@/assets/figma/crew-v3/peek-mate-make.png'),
    artiInspect: require('@/assets/figma/crew-v3/peek-arti-inspect.png'),
    mateMoveIt: require('@/assets/figma/crew-v3/peek-mate-move-it.png'),
    opusGuide: require('@/assets/figma/crew-v3/peek-opus-guide.png'),
  },
  /** Crew v3 in layers, back to front. The arm, hand and eyes layers move. */
  crewLayers: {
    mate: {
      back: require('@/assets/figma/crew-layers/mate-back.svg'),
      arm: require('@/assets/figma/crew-layers/mate-arm.svg'),
      body: require('@/assets/figma/crew-layers/mate-body.svg'),
      hand: require('@/assets/figma/crew-layers/mate-hand.svg'),
      eyes: require('@/assets/figma/crew-layers/mate-eyes.svg'),
    },
    versa: {
      back: require('@/assets/figma/crew-layers/versa-back.svg'),
      arm: require('@/assets/figma/crew-layers/versa-arm.svg'),
      body: require('@/assets/figma/crew-layers/versa-body.svg'),
      hand: require('@/assets/figma/crew-layers/versa-hand.svg'),
      eyes: require('@/assets/figma/crew-layers/versa-eyes.svg'),
    },
    opus: {
      back: require('@/assets/figma/crew-layers/opus-back.svg'),
      body: require('@/assets/figma/crew-layers/opus-body.svg'),
      page: require('@/assets/figma/crew-layers/opus-page.svg'),
      eyes: require('@/assets/figma/crew-layers/opus-eyes.svg'),
    },
    arti: {
      back: require('@/assets/figma/crew-layers/arti-back.svg'),
      glassBack: require('@/assets/figma/crew-layers/arti-glass-back.svg'),
      arm: require('@/assets/figma/crew-layers/arti-arm.svg'),
      body: require('@/assets/figma/crew-layers/arti-body.svg'),
      glass: require('@/assets/figma/crew-layers/arti-glass.svg'),
      hand: require('@/assets/figma/crew-layers/arti-hand.svg'),
    },
    versaMagnifier: { whole: require('@/assets/figma/home/versa-magnifier.svg') },
    artiRuler: { whole: require('@/assets/figma/home/arti-ruler.svg') },
  },
  /** Arti's magnifier on its own, in three layers: die-cut edge, ring and handle, glass tint and marks. */
  lens: {
    back: require('@/assets/figma/crew-layers/lens-back.svg'),
    ring: require('@/assets/figma/crew-layers/lens-ring.svg'),
    marks: require('@/assets/figma/crew-layers/lens-marks.svg'),
  },
  letter: {
    m: require('@/assets/figma/crew-layers/letter-m.svg'),
    o: require('@/assets/figma/crew-layers/letter-o.svg'),
    v: require('@/assets/figma/crew-layers/letter-v.svg'),
    a: require('@/assets/figma/crew-layers/letter-a.svg'),
  },
  letterSlot: {
    m: require('@/assets/figma/crew-layers/slot-m.svg'),
    o: require('@/assets/figma/crew-layers/slot-o.svg'),
    v: require('@/assets/figma/crew-layers/slot-v.svg'),
    a: require('@/assets/figma/crew-layers/slot-a.svg'),
  },
  motion: {
    brief: require('@/assets/figma/motion/brief.png'),
    revise: require('@/assets/figma/motion/revise.png'),
    hello: require('@/assets/figma/motion/hello.png'),
    critique: require('@/assets/figma/motion/critique.png'),
    compare: require('@/assets/figma/motion/compare.png'),
    tutorials: require('@/assets/figma/motion/tutorials.png'),
    saved: require('@/assets/figma/motion/saved.png'),
    reflect: require('@/assets/figma/motion/reflect.png'),
    guide: require('@/assets/figma/motion/guide.png'),
  },

  cafe1: require('@/assets/figma/cafe-sample-v1.jpg'),
  cafe2: require('@/assets/figma/cafe-sample-v2.jpg'),
  cafe3: require('@/assets/figma/cafe-sample-v3.jpg'),
  templateCafe: require('@/assets/figma/templates/campus-cafe.png'),
  templateTandem: require('@/assets/figma/templates/tandem-icon.png'),
  edgeCritique: require('@/assets/figma/tool-edge-critique.svg'),
  edgeCompare: require('@/assets/figma/tool-edge-compare.svg'),
  edgeTutorials: require('@/assets/figma/tool-edge-tutorials.svg'),
  washCritique: require('@/assets/figma/tool-wash-critique.svg'),
  washCompare: require('@/assets/figma/tool-wash-compare.svg'),
  washTutorials: require('@/assets/figma/tool-wash-tutorials.svg'),
  previewShotCritique: require('@/assets/figma/hover-preview-critique.png'),
  previewShotCompare: require('@/assets/figma/hover-preview-compare.png'),
  previewShotTutorials: require('@/assets/figma/hover-preview-tutorials.png'),
  iconBulb: require('@/assets/figma/icon-bulb.svg'),
  iconBook: require('@/assets/figma/icon-book.svg'),
  crewShapeMate: require('@/assets/figma/crew-shape-mate.svg'),
  crewShapeVersa: require('@/assets/figma/crew-shape-versa.svg'),
  crewShapeArti: require('@/assets/figma/crew-shape-arti.svg'),
  planFree: require('@/assets/figma/plan-free.svg'),
  planPass: require('@/assets/figma/plan-pass.svg'),
  planStudio: require('@/assets/figma/plan-studio.svg'),
  chosenMark: require('@/assets/figma/chosen-mark.svg'),
  planNote: require('@/assets/figma/plan-note.svg'),
  checkWhite: require('@/assets/figma/check-white.svg'),
  checkInk: require('@/assets/figma/check-ink.svg'),
  crewMate: require('@/assets/figma/crew-shape-mate.svg'),
  crewVersa: require('@/assets/figma/crew-shape-versa.svg'),
  crewArti: require('@/assets/figma/crew-shape-arti.svg'),
  iconHelp: require('@/assets/figma/icon-help.svg'),
  iconMessage: require('@/assets/figma/icon-message.svg'),
  iconCheck: require('@/assets/figma/icon-check.svg'),
  iconHelpSmall: require('@/assets/figma/icon-help-small.svg'),
  iconFolder: require('@/assets/figma/icon-folder.svg'),
  iconArrowRight: require('@/assets/figma/icon-arrow-right.svg'),
  iconArrowRightWhite: require('@/assets/figma/icon-arrow-right-white.svg'),
  iconArrowLeft: require('@/assets/figma/icon-arrow-left.svg'),
  iconChevronDown: require('@/assets/figma/icon-chevron-down.svg'),
  iconZap: require('@/assets/figma/icon-zap.svg'),
  iconCheckSmall: require('@/assets/figma/icon-check-small.svg'),
  iconEdit: require('@/assets/figma/icon-edit.svg'),
  iconFinish: require('@/assets/figma/icon-finish.svg'),
  iconUpload: require('@/assets/figma/icon-upload.svg'),
  iconUploadWhite: require('@/assets/figma/icon-upload-white.svg'),
  iconX: require('@/assets/figma/icon-x.svg'),
  iconImage: require('@/assets/figma/icon-image.svg'),
} as const;
