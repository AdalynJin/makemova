/**
 * Makemova design tokens — Week 8 "Makemova / Geometric crew".
 * Source of truth: Figma variable collection "Makemova · Geometric crew"
 * and the "Makemova geometric" text styles.
 * Do not rename tokens. Do not use raw hex values outside this file.
 */

export const color = {
  // Core
  paper: '#F8F7F4', // workspace background
  white: '#FFFFFF', // cards
  ink: '#151718', // text and actions
  inkHover: '#313436', // primary hover
  secondaryText: '#5C5F63', // supporting text
  border: '#E3E1DC', // dividers, resting inputs (Ash)

  // Crew — one job each
  mateOrange: '#FF8A1F', // primary: start and resume, current stage, errors with words
  opusYellow: '#FFE14D', // guidance and tutorials
  versaPink: '#FF9CCB', // critique and focus
  artiBlue: '#2F55FF', // compare and select, focus ring

  // Tool surfaces — soft fills for larger areas
  critique: '#FFE2F0',
  compare: '#E4EAFF',
  guidance: '#FFF2B2',
  selected: '#FFEBD6', // current / selected (Move)
  tutorials: '#FFF6CC', // Tutorials tool card (11159:21034)
  softBlue: '#E4EAFF', // current version, Explore templates choice, account notice, homepage step 3 (Arti)
  softPink: '#FFE2F0', // homepage step 2 (Versa)

  // Week 8 hi-fi screens (added, not renamed)
  chip: '#F3F2EE', // thumbnails, quiet chips
  sand: '#EFEDE7', // example project section
  canvas: '#F7F7F5', // account and project backgrounds
  stageDone: '#E3E1DC', // finished stage marker (Ash)
  onDarkMuted: '#C9CBCF', // supporting text on ink
  inkRaised: '#24272A', // card on ink
  inkDivider: '#3A3E42', // divider on ink
  inkSoft: '#3A3B3E', // quote text
  yellowDivider: '#D9BF2E', // divider on Opus yellow
  tutorialIcon: '#FFE3C7',
  shadow: '#121318', // card shadow colour (used at low opacity)
  previewShadow: '#14171A', // Refined homepage workspace preview shadow (used at low opacity)
  dialogShadow: '#000000', // R4 dialog shadow (used at low opacity)
  // R7 · Tools (11125:41996) and MOVA · Hover preview (11125:42023, 42028, 42033)
  toolsShadow: '#141717', // tools panel shadow (used at low opacity)
  hoverShadow: '#171717', // hover preview shadow (used at low opacity)
  previewCritique: '#FFE1EE',
  previewCritiqueBorder: '#FFA0C7',
  previewCompare: '#E4EAFF',
  previewCompareBorder: '#E4EAFF', // no stroke in Figma
  previewTutorials: '#FFF2B4',
  previewTutorialsBorder: '#FFDF49',
} as const;

/** Semantic roles. Use these in components. */
export const role = {
  surfaceCanvas: color.paper,
  surfaceCard: color.white,
  textPrimary: color.ink,
  textSecondary: color.secondaryText,
  textInverse: color.white,
  borderDefault: color.border,
  actionPrimary: color.ink,
  actionPrimaryHover: color.inkHover,
  actionSecondary: color.paper,
  selectedSurface: color.selected,
  focusRing: color.artiBlue,
  critiqueSurface: color.critique,
  compareSurface: color.compare,
  guidanceSurface: color.guidance,
  needsYou: color.mateOrange,
} as const;

export const fontFamily = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  bold: 'DMSans_700Bold',
  semibold: 'DMSans_600SemiBold',
  extrabold: 'DMSans_800ExtraBold', // Account · Credits & usage / Plans titles and stat numbers
} as const;

/**
 * Responsive breakpoints (min width, px). The site is designed at 1440 and must also lay out at tablet width.
 * Base classes are the tablet layout; lg: and xl: add the wider layouts (Tailwind screens, from here).
 */
export const breakpoint = {
  md: 768, // tablet portrait, the narrowest supported width
  lg: 1024, // tablet landscape, small laptop
  xl: 1280, // laptop and the 1440 design
} as const;

/** Type scale: size / line height in px. */
export const type = {
  display: { size: 56, lineHeight: 60, weight: 'bold' },
  title: { size: 36, lineHeight: 40, weight: 'bold' },
  panel: { size: 28, lineHeight: 32, weight: 'bold' },
  label: { size: 18, lineHeight: 24, weight: 'bold' },
  action: { size: 15, lineHeight: 20, weight: 'bold' },
  body: { size: 16, lineHeight: 24, weight: 'regular' },
  step: { size: 14, lineHeight: 18, weight: 'medium' }, // learning path stages
  caption: { size: 13, lineHeight: 18, weight: 'regular' },
  small: { size: 12, lineHeight: 16, weight: 'bold' },
} as const;

/** Week 8 hi-fi text styles: size / line height / letter spacing in px. */
export const textStyle = {
  hero: { size: 96, lineHeight: 96, letterSpacing: -3.84 },
  cta: { size: 80, lineHeight: 80, letterSpacing: -3.2 },
  section: { size: 64, lineHeight: 64, letterSpacing: -2.56 },
  headline: { size: 56, lineHeight: 58, letterSpacing: -2.24 },
  legalTitle: { size: 72, lineHeight: 80, letterSpacing: -2 }, // CH00e/f · Privacy, Terms v2 title
  stepTitle: { size: 44, lineHeight: 48, letterSpacing: -1.76 },
  price: { size: 44, lineHeight: 48, letterSpacing: -1.32 },
  footerBrand: { size: 40, lineHeight: 44, letterSpacing: -1.2 },
  crewName: { size: 36, lineHeight: 40, letterSpacing: -1.08 },
  pageTitle: { size: 32, lineHeight: 40, letterSpacing: -0.64 },
  choiceTitle: { size: 28, lineHeight: 34, letterSpacing: -0.56 },
  briefTitle: { size: 25, lineHeight: 30, letterSpacing: -0.5 },
  heading: { size: 24, lineHeight: 32, letterSpacing: -0.4 },
  lesson: { size: 22, lineHeight: 30, letterSpacing: -0.22 },
  sectionUi: { size: 22, lineHeight: 28, letterSpacing: -0.22 },
  lead: { size: 20, lineHeight: 30, letterSpacing: 0 },
  h4: { size: 20, lineHeight: 26, letterSpacing: -0.2 },
  howBody: { size: 19, lineHeight: 28, letterSpacing: 0 },
  leadSmall: { size: 18, lineHeight: 27, letterSpacing: 0 },
  cardTitle: { size: 18, lineHeight: 24, letterSpacing: 0 },
  bodyLarge: { size: 17, lineHeight: 25, letterSpacing: 0 },
  legalBody: { size: 17, lineHeight: 28, letterSpacing: 0 }, // Privacy, Terms v2 section paragraphs
  legalHeading: { size: 24, lineHeight: 32, letterSpacing: 0 }, // Privacy, Terms v2 section titles
  toolTitle: { size: 17, lineHeight: 22, letterSpacing: -0.17 },
  nav: { size: 16, lineHeight: 24, letterSpacing: 0 },
  bodyUi: { size: 15, lineHeight: 22, letterSpacing: 0 },
  labelUi: { size: 14, lineHeight: 20, letterSpacing: 0 },
  askTitle: { size: 16, lineHeight: 21, letterSpacing: 0 }, // Visual · Ask about one decision, note title
  bodySmall: { size: 13, lineHeight: 20, letterSpacing: 0 },
  eyebrow: { size: 13, lineHeight: 16, letterSpacing: 1.3 },
  labelSmall: { size: 12, lineHeight: 16, letterSpacing: 0 },
  meta: { size: 11, lineHeight: 14, letterSpacing: 0.22 },
  pinSource: { size: 11, lineHeight: 16, letterSpacing: 0.8 }, // Feedback pin · Source (11125:65114)
  pinNumber: { size: 10, lineHeight: 12, letterSpacing: 0 }, // Feedback pin · Number (11125:65102)
  // MOVA tool card · 8.2 icon edge (11159:20888): the card is drawn at 104 / 140 scale
  toolName: { size: 16.714, lineHeight: 22.286, letterSpacing: 0 },
  toolIntro: { size: 12.071, lineHeight: 16.714, letterSpacing: 0 },
  toolMeta: { size: 11.143, lineHeight: 14.857, letterSpacing: 0 },
  // MOVA · Hover preview (11125:42023)
  bringTitle: { size: 24, lineHeight: 28.32, letterSpacing: -0.48 }, // Visual · Bring your work
  bringLabel: { size: 11, lineHeight: 14, letterSpacing: 1.1 },
  previewName: { size: 22, lineHeight: 29, letterSpacing: 0 },
  previewIntro: { size: 14, lineHeight: 18, letterSpacing: 0 },
  // R5 · Tutorials category (11125:60129)
  category: { size: 11, lineHeight: 16, letterSpacing: 0 },
  panelTitle: { size: 18, lineHeight: 26, letterSpacing: -0.2 }, // R7 · Tools title
  // Shared · Explore practice templates (11125:41603)
  templateTitle: { size: 48, lineHeight: 51.84, letterSpacing: -1.152 },
  templateName: { size: 28, lineHeight: 39.2, letterSpacing: 0 },
  templateLead: { size: 18, lineHeight: 25.2, letterSpacing: 0 },
  // 08 · Rare states (State card 12028:96411): page-not-found and private-project titles, and the big 4 o 4
  stateTitle: { size: 32, lineHeight: 32, letterSpacing: -0.4 },
  stateDigit: { size: 220, lineHeight: 220, letterSpacing: 0 },
  offline: { size: 16, lineHeight: 21, letterSpacing: 0 }, // Offline banner (12021:85141)
  templateBody: { size: 16, lineHeight: 22.4, letterSpacing: 0 },
  templateNote: { size: 15, lineHeight: 21, letterSpacing: 0 },
  templateMeta: { size: 13, lineHeight: 18.2, letterSpacing: 0 },
  templateEyebrow: { size: 12, lineHeight: 16.8, letterSpacing: 0 },
  // Account · Credits & usage (11125:52489) and Account · Plans (11125:52604)
  accountTitle: { size: 44, lineHeight: 48, letterSpacing: -0.88 },
  planPrice: { size: 30, lineHeight: 36, letterSpacing: -0.3 },
  tableHead: { size: 13, lineHeight: 18, letterSpacing: 0.52 },
  compareLabel: { size: 12.174, lineHeight: 17.391, letterSpacing: 0 }, // Compare versions · A / B labels and actions
} as const;

/** Spacing scale in px. */
export const space = {
  4: 4, // icon to label
  8: 8, // button group
  12: 12, // control row
  16: 16, // panel gap
  20: 20, // button side
  24: 24, // panel edge
  32: 32, // section gap
  40: 40,
  48: 48,
  64: 64, // page side
  2: 2,
  6: 6,
  10: 10,
  14: 14,
  18: 18,
  28: 28,
  36: 36,
  56: 56,
  72: 72,
  80: 80,
  96: 96,
  120: 120,
  9: 9, // MOVA · Hover preview gap
  15: 15, // MOVA · Hover preview side padding inside its 1 stroke
  26: 26, // homepage example bullets, FAQ rows
  30: 30, // homepage tool rows
  44: 44, // homepage line-up gap
  60: 60, // homepage CTA top
  100: 100, // homepage section top
  110: 110, // homepage example section
  38: 38, // Privacy, Terms v2 · In short card below the hero top
} as const;

export const radius = {
  12: 12, // tags, chips
  16: 16, // inputs, cards
  24: 24, // panels, menus
  32: 32, // tools panel
  pill: 100, // all buttons
  6: 6,
  10: 10, // app cards, icon boxes, stage pills
  14: 14, // thumbnails, set-up form
  18: 18, // hero highlight
  20: 20,
  22: 22, // tool cards
  28: 28, // hero buttons, preview card
  arch: 338, // Refined homepage Mate arch top corners
  toolMova: 22.286, // MOVA tool card
  compareFrame: 8.696, // Compare versions · design frame
} as const;

/** Fixed component sizes in px, from the Week 8 components. */
export const size = {
  fieldMinHeight: 120, // text field surface
  statusMark: 32, // status notice mark
  noteMark: 40, // feedback note mark
  stepNumber: 24, // learning path number
  dot: 12, // mark inner dot
  progress: 4, // upload progress track
  connector: 16, // learning path connector length
  connectorThickness: 2,
  sticker: 56, // crew sticker in upload (width)
  stickerHeight: 46,
  // CH00e/f · Privacy, Terms v2 (12000:80358, 12002:81860)
  legalHero: 560,
  legalHeroField: 900, // the decorative background runs from under the nav (82) to 900
  legalLead: 500,
  legalToc: 552, // On this page column: the sections start at 616
  legalCard: 520,
  legalCopy: 410,
  legalSections: 680,
  legalMark: 28,
  legalTriangle: [-2, -1, 32, 30], // Versa's triangle, pointing down, overhangs its 28 box
  legalPeek: [276, -119, 204, 212.5], // Mate peeks over the In short card: left, top, width, height (the art's cut line, 140 of 250, sits on the card's edge)
  legalHighlight: [-12, 14, 64], // yellow mark behind the title's second line: side bleed, top, height
  legalMarker: [2, 22], // On this page · active bar
  stickerRender: [-1.3, -7.2, 57.3, 58.2], // Mate · Orient art in the 56 × 46 frame, rising above it (Screenshot upload 11125:32629)

  // Week 8 hi-fi layout (added)
  page: 1440, // desktop frame
  navHeight: 64,
  homeNavHeight: 81,
  authCard: 480,
  control: 44, // inputs and auth buttons
  controlSmall: 36,
  controlHeader: 40, // R8 · Compact workspace header buttons, R9 · Edit dropdown items
  controlLarge: 48,
  heroButton: 56,
  iconBox: 44,
  avatar: 32,
  column: 416, // homepage columns, project cards, search
  heroText: 620,
  visual: 760, // how-it-works visuals
  preview: 676,
  crewCard: 310,
  crewCardHeight: 460,
  setupContent: 864,
  choiceCard: 644,
  choiceCardHeight: 238,
  thumbHeight: 148,
  panel: 448, // workspace side panel
  toolCardHeight: 104,
  nextButton: 228,
  startButton: 240,
  stageButton: 32,
  icon: 20,
  iconSmall: 16,
  iconTiny: 12,
  iconXs: 14,
  iconMd: 18,
  iconLg: 22,
  logo: 36, // the orange m, in the app and account navs
  logoHome: 44, // in the homepage nav
  footerWordmark: [199, 30], // Footer · Logo: Makemova geometric / Wordmark / Reverse (11997:80405)
  peekClip: 124,
  // Homepage (10551:4788)
  halfCircleHeight: 12, // half-circle shape (24 × 12)
  triangleHeight: 17.2, // 20-wide triangle
  triangleLargeHeight: 20.64, // 24-wide triangle
  check: 16,
  checkHeight: 12.5,
  askImage: 360,
  askImageHeight: 230,
  pinLeft: 60,
  pinTop: 140,
  compareThumb: 300,
  compareThumbHeight: 191,
  crewShapeLeft: 35,
  crewShapeTop: 340,
  crewStickerTop: 170,
  lineUpA: 100,
  lineUpC: 180,
  lineUpD: 178,
  heroHeight: 820,
  heroArt: 692,
  heroArtHeight: 780,
  heroArtLeft: 700,
  heroArtTop: 39,
  heroDot: 24,
  highlight: 421,
  highlightHeight: 84,
  /** Hero arch light (Fix 7, 2026-12-08): a faint glow and two soft inner arches, white over Mate orange. */
  heroGlow: { size: 920, centre: 0.58, blur: 90, opacity: 0.2, arches: [[70, 36, 0.07], [150, 44, 0.09]] }, // arches: [inset, blur, opacity]
  valueHeight: 420,
  visualHeight: 560,
  previewHeight: 500,
  previewThumb: 180,
  previewThumbHeight: 112,
  previewMain: 612,
  previewMainHeight: 300,
  crewSticker: 140,
  crewStickerSmall: 120,
  shape: 24,
  crewShape: 240,
  lineUp: 200,
  planCard: 416,
  planButton: 54,
  pinDot: 32,
  visualImage: 520,
  visualImageHeight: 332,
  // Workspace (Flow A · CH02–CH05)
  artwork: 1120,
  artworkHeight: 736,
  artworkImage: 1088,
  artworkImageHeight: 694,
  artworkLeft: 136,
  panelTop: 48,
  panelMake: 368,
  panelMakeLeft: 80,
  versionTop: 306, // one version; each further one lifts the list by half a row
  versionRow: 44,
  versionLabel: 100,
  versionLabelHeight: 34,
  versionDot: 6,
  versionDotCurrent: 8,
  stageMarker: 20,
  toolCard: 320,
  toolEdge: 121,
  compareCard: 548,
  compareCardHeight: 346,
  compareCanvas: 514,
  compareCanvasHeight: 280,
  compareImage: 401.6,
  compareImageHeight: 256,
  reflectChangedText: 524,
  reflectPanel: 548, // What I learned, under After
  reflectPanelLeft: 572, // from the artwork's left edge
  reflectPanelTop: 436,
  reflectSurfaceTop: 44,
  reflectMotionLeft: 398.6, // inside the panel's 1 border
  reflectMotionTop: -42.3,
  reflectHeight: 771,
  motionRevise: 80,
  motionReviseHeight: 74,
  motionReflect: 100,
  motionReflectHeight: 92,
  peekGoalLeft: 317,
  collapse: 36,
  segment: 4,
  fileIcon: 36,
  connector16: 16,
  peekMateMoveLeft: 555,
  radioOuter: 16,
  radioInner: 8,
  radioChosen: 18, // Explain answers
  peekMateMove: 145,
  peekMateMoveHeight: 69,
  peekMateGoal: 81,
  peekMateGoalHeight: 48,
  projectsBg: 947,
  firstVisitBg: 900,
  setupBg: 896,
  peekInsetX: 35,
  peekInsetY: 47,
  peekClipHeight: 61,
  peekOffset: 316, // sign-in Mate peek from the card's left edge
  mateShowTheWay: 155.755,
  mateShowTheWayHeight: 150,
  accountBg: 836,
  navButton: 50, // Homepage v3 · Create account
  badge: 56,
  toolIcon: 72,

  // Week 8 Refined (11085:17520) — brand pattern and crew v2 placements
  crewMosaicTile: 288, // Brand pattern · 05 · Crew mosaic, 72 × 72 cells
  heroArch: 676, // Mate arch (11125:38770)
  heroArchHeight: 780,
  heroArchLeft: 700,
  heroArchTop: 39, // 120 in the frame, minus the 81 nav
  heroPreview: 596, // Workspace preview (11125:38771)
  heroPreviewHeight: 440,
  heroPreviewLeft: 40,
  heroPreviewTop: 260,
  heroMate: 256.679, // Refined crew · visual (11214:30742), Mate · Orient
  heroMateLeft: 226.296,
  heroMateTop: 21.813,
  // Homepage v3 (Refined 11125:38701). Hero values are in the hero section (Figma y minus the 81 nav).
  heroPreviewArt: 692, // Workspace preview 11125:38771 exported with its shadow (render −48, −24)
  heroPreviewArtHeight: 442,
  heroPreviewArtLeft: -8, // inside the Mate arch
  heroPreviewArtTop: 306,
  heroMateArt: 303.5, // Hero · Mate looks 11523:36009 · Mate, exported without pupils
  heroMateArtHeight: 319.5,
  heroMateArtLeft: 719, // 750 − 31
  heroMateArtTop: 72, // 188 − 81 − 35
  valueStripHeight: 420,
  valueColumn: 416,
  stepBadge: 56,
  stepText: 480,
  stepBody: 440,
  visualWidth: 760, // how-it-works visual frames
  visualBringHeight: 431,
  visualAskHeight: 462,
  visualCompareHeight: 659,
  // Visual · Bring your work (11125:38872)
  bringCard: 380,
  bringCardHeight: 234,
  bringTitle: 320,
  bringBody: 330,
  bringTagStudents: 100,
  bringTagPickup: 113,
  bringTagRush: 102,
  bringArch: 7,
  bringTriangle: 12.04,
  bringShotLeft: 452,
  bringShot: 268,
  bringShotHeight: 170.85,
  bringFileTop: 258.85,
  bringFile: 169,
  bringGoalTop: 302.85,
  bringGoal: 208,
  bringCaptionTop: 373,
  bringMate: 145.1,
  bringMateLeft: 257.45,
  bringMateTop: -42,
  // Visual · Ask about one decision (11125:38958)
  askCard: 448,
  askCardHeight: 295.8,
  askCardLeft: 40,
  askCardTop: 72,
  askShot: 420,
  askShotHeight: 267.8,
  askPin: 30,
  askPinTarget: 44,
  askPinLeft: 43, // 50 − 7: the 44 target sits around the 30 pin
  askPinTop: 209,
  askNote: 224,
  askNoteHeight: 232,
  askNoteLeft: 500,
  askNoteTop: 96,
  askNoteText: 188,
  askNoteMark: 22,
  askCaptionTop: 404,
  askVersa: 190, // Versa with the magnifier, feet on the answer card, as on the wide story
  askVersaLeft: 520,
  askVersaTop: -73,
  askRingLeft: 13.9, // around "Order pickup" inside the 420 shot
  askRingTop: 134.5,
  askRing: 83.1,
  askRingHeight: 19.2,
  askRingRadius: 2.2, // the button's own corner in the 420 shot, so the ring follows its shape
  askShotLeft: 55, // the 420 shot inside the visual
  askShotTop: 87,
  askLens: 58, // lens radius
  // Visual · Compare, revise, reflect (11125:39038). One draggable frame replaces the two side-by-side ones.
  compareCardWidth: 544,
  compareCardTop: 40,
  compareSlide: 520,
  compareSlideHeight: 331.5,
  compareHandle: 40,
  compareLine: 3,
  compareChipsTop: 411.5,
  compareChip: 34,
  compareLessonTop: 469,
  compareLesson: 680,
  compareLessonHeight: 150,
  compareLessonText: 600,
  compareArti: 200, // Arti with the ruler, feet on the lesson card
  compareArtiLeft: 565,
  compareArtiTop: 291,
  compareMarkWidth: 14,
  compareMarkHeight: 12,
  // The crew · mova puzzle. Letter boxes come from the old wordmark at 5 ×.
  puzzle: 1312,
  puzzleHeight: 240,
  puzzleHintRoom: 95, // the box shrinks with the letters; this much (× the shrink) stays for the hint and Reset line
  puzzleLetterHeight: 112.55,
  puzzleSnap: 70,
  versionsPreview: 676,
  exampleText: 560, // Example project (11125:39110)
  versionsPreviewHeight: 500,
  examplePreviewOpus: 84.3, // Example project · Opus
  examplePreviewOpusLeft: 558, // from the versions card's left edge
  examplePreviewOpusTop: -94,
  crewCardMate: 157.2, // crew card characters (left, top inside the 310 × 460 card)
  crewCardMateLeft: 59,
  crewCardMateTop: 218.9,
  crewCardOpus: 92.7,
  crewCardOpusLeft: 108.6,
  crewCardOpusTop: 238,
  lineUpHeight: 170, // Crew line-up 11125:39552
  lineUpMate: 127,
  lineUpMateLeft: 150,
  lineUpMateTop: 65,
  lineUpOpus: 73.7,
  lineUpOpusLeft: 470,
  lineUpOpusTop: 82.5,
  lineUpVersa: 261.5, // with the magnifier; the art has air around it
  lineUpVersaLeft: 824,
  lineUpVersaTop: -54.6,
  lineUpArti: 243.8, // with the ruler
  lineUpArtiLeft: 1132,
  lineUpArtiTop: -39,
  toolIcon72: 72,
  planDot: 20,
  // CH00 account screens (Refined): characters stand on the 480 auth card. Left is from the card's left edge.
  peekShowTheWay: 124, // Character peek · Mate · Show the way (sign in, create account)
  peekShowTheWayLeft: 316,
  peekSetTheGoal: 99, // Character peek · Mate · Set the goal (email sent)
  peekSetTheGoalLeft: 341,
  peekReflectDone: 99.2, // Character peek · Mate · Reflect · done (password saved)
  peekReflectDoneLeft: 341,
  resetMotion: 113.4, // MOVA · Motion · brief on Reset password
  resetMotionLeft: 312,
  resetMotionTop: -59,
  newPasswordMotion: 157.7, // MOVA · Motion · revise on Set new password
  newPasswordMotionLeft: 295,
  newPasswordMotionTop: -92,
  // Homepage v3 hero copy column, Figma y minus the 81 nav (11125:38739–38769)
  heroTitleTop: 129,
  heroLead: 520,
  heroLeadTop: 445,
  heroButtonsTop: 571,
  heroNoteTop: 652,
  heroStackCopyHeight: 720, // tablet hero: the copy column (note at 652 + its line + 48) before the arch
  heroDivider: 560,
  heroDividerTop: 711,
  heroPathLabelTop: 732,
  heroPathTop: 765,
  pathHalfDisc: 8, // Brief half disc, 16 × 8
  pathTriangle: 13.76, // Make / Revise triangles, 16 wide
  pathArrow: 15.6,
  pathArrowHeight: 12.8,
  // Flow B · CH01 · Bring existing work (11125:41492) and its dialogs
  dialog: 560, // R4 · Dialog · Review screen (11125:60453), R6 · Upload tips (11125:60036)
  dialogClose: 32,
  iconHover: 40, // Icon button · hover state: the circle behind ✕ and ←, and the close button's hit area
  reviewPreviewHeight: 350, // Review screen · Preview (11125:60456)
  fileThumb: 36, // R4/File chip · Thumb
  motionBrief: 99, // MOVA · Motion · brief, Frame=01 (11125:62759), exported with its flag
  motionBriefHeight: 89,
  motionBriefLeft: 25.79, // from the dialog's left edge
  motionBriefTop: -67, // feet rest on the dialog
  motionDialog: 96.4, // MOVA · Motion · brief / guide instance on dialog pages
  // Shared · Explore practice templates (11125:41603)
  pageContent: 1312, // 1440 frame minus the 64 sides
  templateArt: 260,
  templateCafe: 358, // Your design · v2, 358 × 228
  templateCafeHeight: 228,
  templateTandem: 228, // Artifact / Tandem app icon / Version=2
  templateBringOwn: 280,
  edgePeekOwnWork: 98, // My projects · Bring your own work (11125:41239)
  edgePeekPractice: 118.9, // My projects · Explore practice templates, Arti with the ruler (11125:41069)
  edgePeekChoiceRight: 48,
  edgePeekBrief: 102.5, // Brief panel · Mate with the flag (11125:41684)
  edgePeekBriefRight: 40, // clear of the collapse arrow
  edgePeekSetup: 89.9, // Flow B · CH01 · Bring existing work: Mate holding up a file (11125:41492)
  edgePeekGuided: 100.9, // Flow A · CH02 · Set up a guided project: Mate holding a little map (11125:41362)
  edgePeekSetupRight: 230, // clear of the Four-stage guide button
  edgePeekTemplates: 90.4, // Practice templates · Opus on the Tandem card (11125:41603)
  // 08 · Rare states · State card (12028:96411, 12028:96522): white card on the crew mosaic, art box on top
  stateCard: 590,
  stateCardPadTop: 56,
  stateCardPadBottom: 48,
  stateCardPadX: 64,
  stateCardGap: 20,
  stateCardBody: 460,
  stateArt: [420, 250],
  // Page not found art: the two 4s, the Opus-yellow o and Opus · Read standing on it, each [left, top, width, height] in the art box
  stateDigitLeft: [-16, 299],
  stateDigitTop: 40,
  stateLetterO: [135, 90, 150, 150],
  stateOpus: [152.1, -20, 122.5, 132.2], // the sticker export at 0.482 scale, white edge and shadow included
  // Private project art: Arc assembly tile, Private project pill, Versa · Evidence with a question mark
  stateTile: [74, 30, 200, 200],
  statePill: [110, 113],
  stateVersa: [221.8, 126, 110.7, 121.7], // the sticker export at 0.42 scale, white edge and shadow included
  offlineBannerTop: 152, // Offline banner, from the page top (24 under the project toolbar)
  offlineBannerTopDialog: 24, // over a dialog: near the window top, clear of the peeking crew
  offlineDot: 10,
  uploadRetry: 208, // Screenshot upload · Upload stopped: the Try again pill
  // Account · Credits & usage (11125:52489) and Plans (11125:52604)
  creditsGuide: 110, // MOVA · Motion · guide, 1121,104
  creditsGuideLeft: 1057,
  creditsGuideTop: -8,
  creditsColumn: 421, // stat cards and Always free
  usageBar: 8,
  creditCost: 28,
  creditPlanColumn: 220, // Available on column
  creditTopicColumn: 440,
  plansBrief: 96, // MOVA · Motion · brief, 647,125
  plansBriefGap: 25, // from the end of the title
  plansBriefTop: -45,
  // Week 8 Refined · Edit menu, project actions, tools (Task: Edit / ⋯ / Tools)
  editDropdown: 240, // R9 · Edit dropdown (11125:41814)
  editDropdownTop: 48, // below the 40 Edit button, 4 above the header edge
  dialogSmall: 480, // R5 · Delete project confirmation, Confirm critique, Choose a focus
  projectActions: 240, // R5 · Project actions (11125:60029)
  motionRevise96: 96.417, // MOVA · Motion · revise in R4 · Dialog · Edit source
  motionTutorialsDialog: 94, // MOVA · Motion · tutorials in R5 · Tutorials
  motionTutorialsDialogHeight: 87,
  motionTutorialsDialogLeft: 442,
  toastUndo: 112,
  tutorialThumb: 64,
  tutorialIcon: 28,
  toolMovaCard: 319.429, // MOVA tool card (11125:42016)
  toolCopy: 183.9,
  toolCopyGap: 3.714,
  toolCardLeft: 14.857,
  toolEdgeWidth: 120.714,
  toolWash: 208, // Pattern wash, behind the copy and the edge
  toolWashLeft: 111.429,
  toolPreview: 344, // MOVA · Hover preview
  toolPreviewHeight: 246,
  toolPreviewLeft: -440, // from the tools panel's left edge (anchor x −360, panel x 80)
  toolPreviewTopCritique: 7, // from the tools panel's top (anchor y 55, panel y 48)
  toolPreviewTopCompare: 115,
  toolPreviewTopTutorials: 223,
  toolPreviewIntro: 224,
  toolPreviewShot: 312,
  toolPreviewShotHeight: 132,
  toolPreviewMotion: 101,
  toolPreviewMotionHeight: 93.2,
  toolPreviewMotionLeft: 235,
  toolPreviewMotionTop: -23.6,
  toolPreviewCrew: [120, 285.5, 69.6], // v2 hover crew: height, centre x and feet y in the preview card (the old motion's feet and centre)
  critiqueFocusValue: 176,
  // Compare versions · Selection only (11125:41951): A and B columns drawn at 560 / 644 scale
  compareMode: 1144,
  compareModeLeft: 124, // centred in the 1392 work area
  compareColumn: 560,
  compareFrameHeight: 367,
  compareShot: 532,
  compareShotHeight: 339,
  compareControl: 31.304,
  compareChange: 136,
  compareExit: 172, // Action · Exit comparison
  compareGap: 10.435,
  comparePad: 13.913,
  compareStroke: 0.87,
  // R5 · Choose left / right version (11125:60079, 60104)
  versionIcon: 24,
  versionView: 144,
  // Prototype flow sync (Refined 11085:17520): the workspace is the 1440 frame, centred in wider windows.
  versionThumb: 56, // Own project · Saved versions row thumbnail, version hover preview
  versionThumbHeight: 40,
  versionHoverPreview: 216, // Version · Select thumbnail (R9 · Versions sidebar)
  versionHoverPreviewHeight: 138,
  portraitMaxHeight: 640, // a tall screen (phone UI) is shown whole, at most this tall
  compareSlotHeight: 364, // Own project · Add a comparison version (11125:44606)
  addVersionMark: 40, // the round plus in the empty B slot
  feedbackPin: 32, // Makemova / Feedback pin / Versa (11125:65033)
  feedbackPinCard: 240,
  feedbackPin1Left: 243, // Feedback 1 · vN at 403,486 on a 1088 × 694 artwork drawn at 160,152
  feedbackPin2Left: 442, // Feedback 2 · vN at 602,486
  feedbackPinTop: 334,
  critiqueToast: 314, // Critique saved · Status cue (11125:42048)
  critiqueToastRight: 36,
  critiqueToastBottom: 16,
  dialogTutorial: 640, // R5 · Tutorial · Make the main action stand out (11125:60346)
  dialogRecord: 512, // R6 · Saved record (11125:60310), R6 · Saved decision (11125:60284)
  dialogSummary: 600, // R4 · Dialog · Project summary (11125:60402)
  decisionPanel: 448, // Own project · Context panel · Explain your choice
  chosenVersion: 792, // Own project · Chosen vN (11125:44606)
  chosenVersionHeight: 510,
  reflectField: 64, // What I learned answers
} as const;

/**
 * Crew v3 character geometry, from the Refined prototype placements (11085:17520).
 * box = the placement frame in Figma (the size you pass as width scales it);
 * render = where the exported art (die-cut edge included, shadow drawn in code) sits against that frame: [x, y, w, h].
 * Peeks overflow their frame upward so the character stands on the card edge.
 */
export const crewArt = {
  mate: { box: [145.1, 120], render: [-28, -78.7, 214.2, 225.4] }, // Homepage · Visual · Bring your work · Mate 11125:38886
  arti: { box: [112, 100], render: [-30.8, -80.8, 194.2, 204.3] }, // Visual · Ask about one decision · Arti 11125:38972
  versa: { box: [111.2, 100], render: [-35, -32.2, 150.9, 151.8] }, // Visual · Compare, revise, reflect · Versa 11125:39052
  opus: { box: [84.3, 100], render: [-56.2, -85, 198.2, 208.6] }, // Example project · Opus 11125:39145
  mateShowTheWay: { box: [124, 61], render: [0, -22.9, 124, 86.2] }, // Character peek · Mate · Show the way 11125:39953
  mateSetTheGoal: { box: [99, 62], render: [0, -23.3, 99, 87.6] }, // Character peek · Mate · Set the goal 11125:40412
  mateReflectDone: { box: [99.2, 82], render: [0, -2.4, 99.2, 86.7] }, // Character peek · Mate · Reflect · done 11125:40811
  mateMake: { box: [125, 58], render: [0, -25.7, 125, 85.9] }, // Character peek · Mate · Make 11125:41190
  artiInspect: { box: [119, 63], render: [0, -29.3, 119, 95.1] }, // Character peek · Arti · Inspect 11125:41216
  mateMoveIt: { box: [145, 69], render: [0, -30.5, 145, 102.2] }, // Character peek · Mate · Move it 11125:41444
  opusGuide: { box: [97, 56], render: [0, -28.1, 97, 86.7] }, // Character peek · Opus · Here’s a guide 11125:59904
  versaMagnifier: { box: [273, 273], render: [0, 0, 273, 273] }, // Versa · critique 12181:79897
  artiRuler: { box: [235, 231], render: [0, 0, 235, 231] }, // Arti · compare 12181:79977
} as const;

/**
 * Figma: Vector motion component sets (Refined, 11125:62314). Each set plays Frame=01 → last and loops
 * (After delay 20 ms, Smart animate). Values are the per-frame transition times in ms, in play order.
 * Sprite strips in assets/figma/motion are 156×144 frames exported at 2x.
 */
export const motion = {
  frame: [156, 144],
  brief: [320, 380, 140, 360, 300, 300, 360, 380], // 11125:62758
  revise: [180, 180, 180, 180, 140, 360, 500, 340, 200], // 11125:62984
  hello: [320, 380, 140, 360, 300, 300, 360, 380], // 11125:62315
  critique: [320, 380, 140, 360, 300, 300, 360, 380], // 11125:64276
  compare: [320, 380, 140, 360, 300, 300, 360, 380], // 11125:63779
  tutorials: [320, 380, 140, 360, 300, 300, 360, 380], // 11125:64050
  saved: [320, 380, 140, 360, 300, 300, 360, 380], // 11125:63508
  reflect: [300, 300, 160, 360, 360, 300], // 11125:63255
  guide: [320, 380, 140, 360, 300, 300, 360, 380], // 11125:62550
} as const;

/** Sticker motions dissolve frame to frame: the next frame is fully in by `in`, the current one leaves after `hold` (shares of each transition). */
export const motionBlend = { in: 0.7, hold: 0.7 } as const;

/**
 * Crew v3 split into layers (assets/figma/crew-layers) so one part can move. Coordinates are SVG units of `view`.
 * render = where the art sits against the sticker frame; pivot = shoulder or elbow the moving arm turns around.
 */
export const crewLayers = {
  mate: { view: [233, 245], pivot: [173, 112], render: [-28, -78.7, 214.2, 225.4] },
  versa: { view: [184, 197], pivot: [129.5, 62], render: [-35, -31.4, 140.9, 150.9] },
  opus: { view: [219, 230], pivot: [0, 0], render: [-56.2, -85, 198.2, 208.6] },
  arti: { view: [234, 246], pivot: [166, 143], render: [-30.8, -80.8, 194.2, 204.3] },
  // One layer each, with their tools: pivot is the point between the shoes they sway on.
  versaMagnifier: { view: [273, 273], pivot: [139.5, 246], render: [0, 0, 273, 273] },
  artiRuler: { view: [235, 231], pivot: [126, 212], render: [0, 0, 235, 231] },
} as const;

/** Arti's magnifier, in Arti's SVG units: ring centre and radius, and the square the lens layers are cut from. */
export const artiGlass = { centre: [159.49, 111.24], radius: 17.48, box: 82, inset: 30 } as const;
/** Where light can catch: the inside of the magnifier and of the monocle, and the hand the magnifier grows from. */
export const artiShine = { lens: [159.49, 111.24, 15.5], eye: [97.47, 119.94, 11.1], grip: [198.34, 150.09] } as const;

/** The fold of Opus's book, in Opus's SVG units. */
export const opusSpine = [109.02, 150.3] as const;

/** The four letters in the mova puzzle: width and scattered position (left, top, degrees) at 1312 wide. */
export const puzzleLetters = {
  m: { width: 174.45, left: 405.5, loose: [60, 40, -12] },
  o: { width: 112.6, left: 586.7, loose: [262, 112, 9] },
  v: { width: 112.55, left: 690.3, loose: [940, 106, -7] },
  a: { width: 112.55, left: 793.85, loose: [1124, 36, 14] },
} as const;

/** Homepage motion: durations in ms, distances in px or SVG units, curves as cubic-bezier. */
export const play = {
  handoffSettle: 300, // stacked page: place the hero → Get help Mate once the page has laid out
  aiThink: 1200, // Ask chapter: Arti looks before the answer writes itself
  aiWord: 45, // per word while the note writes itself
  aiLoop: 3600, // Ask chapter: the finished thread stays this long, then it plays again
  aiStep: 700, // Ask chapter: between beats of the thread
  motionFade: 160, // Vector motions: each new frame fades in over the last for up to this long
  easeOut: [0.16, 1, 0.3, 1],
  overshoot: [0.34, 1.56, 0.64, 1], // characters and letters only
  hover: 180,
  settle: 260,
  look: 220,
  slide: 600,
  ring: 600,
  snap: 550,
  hop: 600,
  hopStagger: 90,
  hopHeight: 22,
  words: 800,
  wordStagger: 80,
  wordRise: 40,
  highlight: 600,
  highlightDelay: 700,
  lift: 4,
  tapSlop: 5, // px a press may wander and still count as a tap
  pinScale: 1.15,
  dim: 0.38,
  eyeReach: 4, // SVG units
  lookDistance: 120, // px from Mate's face at which the eyes reach their full offset
  lookBase: [-3.16, 1.9], // Hero · Mate looks: centre of the eight looks
  lookReach: [8, 7],
  compareKeyStep: 5, // percent
  lensFly: 420,
  cheerStep: 140, // ms between the helpers' hops when the MOVA word is whole
  lensAuto: 350, // ms after arriving on Ask about one decision before the magnifier flies out by itself
  lensZoom: 1.8,
  findSlop: 28, // px around "Order pickup" that counts as found
  helloDelay: 1500, // after the title has settled
  aimHero: 9, // degrees Mate's raised arm leans toward the pointer
  aimReach: 520, // px from Mate at which the arm is at its furthest
  lean: [-6.5, 6], // Arti's body, degrees, with the handle at v3 and at v2
  step: [-3, 4], // px Arti steps, same ends
  tug: 0.012, // degrees Arti leans per px a second of the line
  tugMost: 3.5,
  opusGain: 1.5, // Opus on the versions card
  opusLean: 5, // degrees toward the pointer
  pickedAt: 3, // percent: dragged this close to v3 counts as choosing it
  crewHop: { ms: 620, at: [0, 0.14, 0.45, 0.76, 0.88, 1], y: [0, 0, -0.09, 0, 0, 0], squash: [1, 0.95, 1.03, 0.95, 1.01, 1] }, // y as a share of the height
  // Keyframes: position 0–1, then the value
  // Characters: every move eases in and out. Spring speeds are per second; a higher number follows more closely.
  glide: 7, // eyes, arms, bodies
  lensGlide: 16, // the magnifier behind the mouse
  strollGlide: 4, // footer crew
  act: {
    mate: { ms: 2200, arm: 15, swings: 3, lean: 1.5 }, // waves hi
    versa: { ms: 3400, arm: 12, lean: 5, eyes: 4 }, // weighs one side, then the other, then picks
    opus: { ms: 4000, lean: 4, sway: 2.2, rise: 0.03, eyesX: 4, eyesDown: 3, eyesUp: 3 }, // reads a line, turns the page, reads on, then "aha"
    brief: { ms: 3600, lean: 3.5, arm: 46, eyesX: 4, eyesDown: 4, dip: 0.03 }, // Mate reads the brief, then shows the screen
    arti: { ms: 3000, arm: 7, lean: 2, swell: 0.32 }, // the magnifier grows, then the glass catches the light
    versaMagnifier: { ms: 3400, lean: 5 }, // sways, magnifier in hand
    artiRuler: { ms: 3400, lean: 5 }, // sways, ruler in hand
  },
  seesaw: 3.5, // degrees Versa's ink shape tips while comparing
  swell: 0.16, // how much the loose magnifier grows when it finds something
  // Makemova / Feedback pin / Versa (11125:65033): Smart animate 420 ms to open, 280 ms to close after a 120 ms leave delay.
  pinOpen: 420,
  pinClose: 280,
  pinLeaveDelay: 120,
  pinIdle: 1800, // Versa bobs and tips while it waits on the screen
  pinIdleRise: 2,
  pinIdleTip: 4, // degrees
  pinIdleStagger: 260,
  pinHop: 5,
  pageTilt: 14, // degrees Opus's page lifts while turning
  glintAngle: 24,
  glintOpacity: 0.85,
  hiEvery: 4600, // hero Mate says hi again
  actEvery: 5200, // Mate on the brief, Versa and Opus
  idleEvery: 6500, // one quiet act when the section is on screen
  turnEvery: 4200, // the four helpers act one after another
  firstTurn: 900,
  strollEvery: 5200,
  strollIn: 150, // px the footer crew walks in from
  strollSpeed: 120, // px per second
  strollReach: 56, // px they come toward the pointer
  strollPull: 0.14,
  strollIdle: 34,
  bring: { start: -195, pace: -120, most: 6, near: 24, rest: 24, point: 46, lean: 6, tilt: 3, follow: 0.05, glide: 2.6 }, // Mate on the brief card: px along it, then degrees
  stride: 26, // px per step
  stepTilt: 3.2, // degrees
  stepLift: 4, // px
} as const;

/** Brand pattern layer opacity per surface (Refined pattern repair). */
export const opacity = {
  patternWelcome: 0.05,
  patternAccount: 0.125,
  patternProjects: 0.04,
  scrim: 0.32, // dialog page backdrop, ink at 32%
} as const;

/** Background blur in px. */
export const blur = {
  scrim: 6, // dialog page backdrop
} as const;

export const border = {
  resting: 1, // empty inputs, unselected choices
  focus: 2, // the field you are typing in
  dash: 1.5, // drop zones, drafts, locked steps (dashed)
  chosen: 3, // chosen version
  radio: 5, // chosen answer
  motionEdge: 4, // motions have no die-cut of their own, so they get the full sticker edge here
} as const;

/** Card shadow from the Week 8 hi-fi (0 8 24, 14%). */
export const shadow = {
  card: { offsetY: 8, blur: 24, opacity: 0.14 },
  preview: { offsetY: 24, blur: 48, opacity: 0.14 }, // Refined homepage workspace preview
  soft: { offsetY: 4, blur: 12, opacity: 0.08 },
  legalCard: { offsetY: 8, blur: 24, opacity: 0.08 }, // Privacy, Terms v2 · In short card
  // R4 dialogs: 0 16 48 −8 at 12% and 0 2 6 at 6%, black
  dialog: { offsetY: 16, blur: 48, spread: -8, opacity: 0.12, nearOffsetY: 2, nearBlur: 6, nearOpacity: 0.06 },
  tools: { offsetY: 10, blur: 28, opacity: 0.14 }, // R7 · Tools panel
  hover: { offsetY: 8, blur: 24, opacity: 0.16 }, // MOVA · Hover preview
  // Sticker / Lift effect style: a soft contact shadow plus a gentle lift, ink. The art carries its own white die-cut edge.
  sticker: { contactY: 1, contactBlur: 1, contactOpacity: 0.1, offsetY: 6, blur: 12, opacity: 0.12 },
  stickerOnCard: { contactY: 1, contactBlur: 1, contactOpacity: 0.1, offsetY: 6, blur: 12, opacity: 0.12 }, // same as on the page, so every sticker reads alike
} as const;

/**
 * Crew peek animations (AI Studio, WebP): [width, height, cut] in the file's pixels. cut: the row where the art is cut
 * flat, which sits on the edge it peeks over. One size everywhere; only the right offset differs (peekPlace).
 */
// A 4th number is the width the art is scaled by. The crew is drawn at one scale in every half-body file, so they all
// use the account peeks' 361 and come out the same size as Welcome back (2026-12-09).
// A 5th number, in file pixels, moves the peek right (or left when negative) so every dialog Mate's body lines up with Welcome back.
export const peekArt = {
  mateCreateAccount: [361, 277, 190], // account peek, 2026-12-09: one shared canvas and scale for all 7
  mateForgotPassword: [361, 277, 190], // account peek, 2026-12-09: one shared canvas and scale for all 7
  mateNewPassword: [361, 277, 190], // account peek, 2026-12-09: one shared canvas and scale for all 7
  matePasswordUpdated: [361, 277, 190], // account peek, 2026-12-09: one shared canvas and scale for all 7
  mateResetEmailSent: [361, 277, 190], // account peek, 2026-12-09: one shared canvas and scale for all 7
  mateSignupEmailSent: [361, 277, 190], // account peek, 2026-12-09: one shared canvas and scale for all 7
  mateWelcomeBack: [361, 277, 190], // account peek, 2026-12-09: one shared canvas and scale for all 7
  mateDialogAdd: [364, 239, 219, 361, 4],
  mateDialogGuide: [353, 246, 226, 361, -6],
  mateDialogNotes: [319, 330, 241, 361, -46],
  mateDialogSaved: [319, 227, 153, 361, -47],
  mateDialogTips: [319, 254, 153, 361, -46],
  mateContent: [274, 172, 152, 361],
  mateThinking: [272, 172, 152, 361],
  mateWink: [273, 173, 153, 361],
  artiCompare: [268, 301, 252, 361], // the blue body, not its white edge, meets the card
  opusTips: [308, 233, 203, 361],
  opusTutorial: [360, 213, 183, 361],
  versaCritiqueSaved: [274, 250, 132, 361],
  versaCritiqueFailed: [259, 252, 134, 361],
  matePlansLeadTheWay: [298, 316, 292, 271], // the shoes run between rows 281 and 299: the middle of the stride sits on the edge
  mateRevise: [351, 237, 212, 311], // the standing shoe, not its white edge, meets the card
  versaTool: [307, 289, 285], // hover preview · Critique (v3: the lens pops once per loop)
  artiTool: [269, 272, 268], // hover preview · Compare (v3: the ruler stays in the hand)
  opusTool: [302, 273, 258], // hover preview · Tutorials (2026-12-09 refit: as tall as Versa and Arti)
} as const;
/** Figma slots: the artwork width stays consistent despite different WebP canvas sizes. */
/** Icon button · hover state (Figma 4. Components): ink at 7% behind the icon, fading in over 150 ms. */
export const iconHover = { tint: '#15171812', fade: 150 } as const;
/** Workspace panel peeks: a deeper die-cut shadow that stops at the card's top edge (pad: room for the blur above and beside). */
export const peekPanelShadow = { filter: 'drop-shadow(0px 4px 10px #15171838)', pad: 16 } as const;
/**
 * Edge peeks (2026-12-09): @2x stickers in two layers of the same size, the body and its sparkles.
 * [file width, file height, the row that sits on the card's top edge, sparkle centre x %, sparkle centre y %,
 *  idle hop delay ms (peeks that share a page hop at different times)].
 */
export const edgePeek = {
  mateOwnWork: [466, 349, 347, 93, 50, 0],
  artiPracticeRuler: [384, 224, 203, 89, 41, 1500],
  mateBriefFlag: [486, 332, 311, 11, 11, 0],
  opusTemplatesFan: [430, 244, 213, 91, 18, 0],
  mateUploadFile: [428, 346, 327, 92, 15, 0],
  mateGuidedMap: [480, 302, 283, 78, 9, 0],
} as const;
/**
 * Finish confetti (Flow A · CH08 · Reflect · Finished · confetti, 12310:44636): a small burst over Mate's head on the
 * What I learned panel, then Finish goes on to My projects. box: the burst area [width, height], centred over Mate.
 * Each piece: [shape, colour, end x, peak y (up is negative), land y, turn in degrees, delay ms].
 */
export const confetti = {
  box: [120, 60],
  duration: 1200,
  dot: 7,
  strip: [5, 11],
  wave: [11, 6, 2],
  pieces: [
    ['dot', color.mateOrange, -46, -44, -18, 0, 0],
    ['strip', color.artiBlue, -30, -56, -30, 140, 40],
    ['dot', color.versaPink, -16, -60, -36, 0, 80],
    ['wave', color.opusYellow, -38, -30, -6, -60, 30],
    ['strip', color.mateOrange, 4, -64, -40, -120, 20],
    ['dot', color.artiBlue, 18, -58, -30, 0, 60],
    ['wave', color.versaPink, 30, -46, -20, 70, 0],
    ['strip', color.opusYellow, 44, -36, -8, 160, 90],
    ['dot', color.opusYellow, 52, -22, 4, 0, 50],
    ['strip', color.versaPink, -54, -20, 6, -150, 70],
    ['wave', color.artiBlue, 10, -40, -14, -40, 110],
  ],
} as const;
/** Status notice · running: the card width, so the cost fits on one line beside the lattice. */
export const statusRunning = { width: 364 } as const;
/**
 * Status notice · running: React Bits LatticeLoader's working wave (orbit, 3 × 3). Dot and gap in px, ms between dots
 * (its step 85 × the pattern's 1.2), each dot's turn (null: the centre), and the resting opacity of a dot and the centre.
 * One lap is 8 turns, 816 ms: lib/global.css, data-mm="lattice".
 */
export const workingLattice = { cell: 8, gap: 2, step: 102, orbit: [0, 1, 2, 7, null, 3, 6, 5, 4], idle: 0.13, hole: 0.06 } as const;
/** Peek sizes ×0.76 (2026-12-09): Adalyn found them big next to the new edge peeks; offsets from the card edge stay. */
export const peekPlace = {
  dialog: { width: 100, right: 32 },
  toast: { width: 100, right: 24 },
  panel: { width: 100, right: 72 },
  title: { width: 49, gap: 16 },
} as const;
export const peekTitleWidth = { matePlansLeadTheWay: 53 } as const;



export const tokens = { breakpoint, color, role, fontFamily, type, textStyle, space, radius, size, border, shadow, crewArt, opacity, blur, motion, crewLayers, artiGlass, artiShine, opusSpine, puzzleLetters, play, peekArt, peekPlace };
export default tokens;

/**
 * Makemova / Feedback pin / Versa (11125:65033), px from the 32 × 32 pin frame.
 * Closed: the Versa · Compare sticker with a number badge on its body. Open: a pink shell grows from behind
 * Versa's head into the feedback card (Smart animate), joined to it by the neck.
 */
export const feedbackPinArt = {
  sticker: [0, 0, 40.5, 49.2], // Character / Versa sticker frame
  art: [-7, -2.1, 51.4, 51.6], // sticker-versa.png drawn so its die-cut edge lands on the Figma art (-5.4, -0.2, 47.4 × 50.8)
  badge: [8, 24, 16, 14],
  neck: [9, 28, 14, 24],
  shellClosed: [-6, -8, 44, 44],
  shellRight: [-6, 44, 304, 156],
  shellLeft: [-266, 44, 304, 156],
  bellyRight: [2, 52, 288, 140],
  bellyLeft: [-258, 52, 288, 140],
  shellRadius: 20,
  neckRadius: 7,
  badgeRadius: 7,
  bellyRadius: 12,
  bellyPadding: 16,
  bellyGap: 8, // Source → title → body
  bellyMaxHeight: 320, // longer AI feedback grows the card up to here, then scrolls inside it
} as const;

/**
 * Product emails (emails/build.mjs), from Week 11 "Team 6 · Product emails" (11777:60), Dec 10 single-card format:
 * one white card on a tinted canvas, the email's crew member peeking over its top edge, the tonal crew pattern
 * fading in at its bottom. Email clients cannot load DM Sans everywhere, so the stack falls back to system fonts.
 * Colours come from `color` above; these are only the email sizes in px. Phone values apply under 632 px.
 */
export const email = {
  width: 600, // the card, edge to edge
  widthPhone: 341, // 375 screen minus the 16 gutters
  canvasTop: 48,
  canvasBottom: 56,
  canvasTopPhone: 24,
  canvasBottomPhone: 32,
  gutter: 16, // phone side gutter
  // Card top and bottom are PNGs (public/email/<crew>-top|bottom[-phone]@2x.png): rounded corners, 1 px Ash edge,
  // wordmark header, sticker and pattern baked in. Heights below are those PNGs at 1x.
  top: 213, // 12 headroom for hats + 104 peek strip + 1 edge + 96 header
  topPhone: 167, // 10 + 68 + 1 + 88
  topPlain: 97, // no sticker: edge + header
  topPlainPhone: 89,
  stickerHeadroom: 12, // part of `top` that sits in the canvas's top padding
  stickerHeadroomPhone: 10,
  bottom: 97, // 96 tonal crew pattern + 1 edge
  bottomPhone: 81,
  edge: 1, // card border, Ash
  cardPadding: 40,
  cardPaddingPhone: 22,
  contentBottom: 24, // content → footer
  footerPadding: 24, // footer inside the card, top and bottom
  footerGap: 8, // footer line → links
  linkGap: 8, // around the · between links
  titleGap: 24, // title → greeting
  lineGap: 12, // greeting → line, button → note
  blockGap: 28, // between body blocks
  signOffGap: 32,
  stepPadding: 8, // above and below each step
  stepNumber: 24,
  stepGap: 12, // number → text
  panelPadding: 20,
  panelPaddingWide: 24, // credits and receipt panels
  panelRadius: 20,
  panelGap: 6, // label → strong line → divider
  panelNextGap: 2, // "Next" label → its value
  panelNextTop: 12, // divider → "Next" label (6 gap + 6 padding)
  creditGap: 20, // big number → its words
  creditLineGap: 4, // "credits left" → its note
  receiptRow: 12, // receipt row padding, top and bottom
  receiptLabel: 140, // receipt label column
  receiptGap: 16,
  receiptTotalGap: 12, // item and price → detail rows
  receiptPriceGap: 12,
  buttonPaddingY: 14,
  buttonPaddingX: 28,
  buttonRadius: 100, // pill
  marker: { x: 7, y: 71, height: 68 }, // highlight: px past the words on each side; vertical position and height in %
  title: { size: 36, lineHeight: 44, tracking: -0.54 }, // Bold
  titlePhone: { size: 28, lineHeight: 34, tracking: -0.42 },
  body: { size: 17, lineHeight: 26 },
  bodyPhone: { size: 16, lineHeight: 24 },
  step: { size: 16, lineHeight: 24 },
  stepLabel: { size: 12, lineHeight: 16 }, // Bold, in the number circle
  label: { size: 13, lineHeight: 18 }, // panel label, Medium, grey
  strong: { size: 17, lineHeight: 24 }, // panel's main line, Bold
  value: { size: 15, lineHeight: 22 }, // panel value
  credit: { size: 72, lineHeight: 72 }, // Bold, the number of credits left
  creditTitle: { size: 18, lineHeight: 24 }, // Bold
  creditNote: { size: 14, lineHeight: 20 },
  price: { size: 36, lineHeight: 40 }, // Bold
  receipt: { size: 14, lineHeight: 20 }, // Medium
  button: { size: 16, lineHeight: 20 }, // Bold
  small: { size: 13, lineHeight: 20 }, // notes and footer, grey
  fontStack: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
} as const;

/**
 * Hero title · TechText (React Bits TechText, hover and drag only): the letter under the pointer turns into a
 * dashed outline inside a selection frame with blinking specks; letters can be dragged and spring home.
 * Sizes in px, times in seconds. Accent is Mate orange.
 */
export const techText = {
  accent: color.mateOrange,
  dashLength: 4,
  dashGap: 2,
  strokeWidth: 1.5,
  specks: 15,
  bounce: 0.4, // 0 none, 1 very springy
  spring: 320,
  framePad: 6, // frame around the letter's ink
  hitSlop: 28, // how far from a letter the pointer still picks it
  bleed: 48, // canvas reaches this far past the title, for the frame, specks and labels
  labelGap: 7,
  labelFont: '10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  outlineFade: 0.09,
  frameGlide: 0.08,
  dragGlide: 0.03,
  fontCheckSlack: 1.5, // px a canvas letter's width may differ from the page before the canvas font counts as wrong
  inkAlpha: 32, // a canvas pixel at least this opaque (of 255) counts as the letter's ink for its frame
  canvasFontPrefix: 'makemovaCanvas_', // the canvas's private copy of the page font is loaded under this family name
} as const;

/**
 * Workspace stage nav · GooeyNav (React Bits GooeyNav, effect only): when the stage changes, the ink pill breaks
 * into droplets that flow to the new stage and melt back into a pill that wobbles as it forms. Hovering a stage
 * shows a soft highlight behind it. At rest the pill is the same ink stage pill as before.
 * Sizes in px, times in ms unless noted.
 */
export const gooeyNav = {
  particleCount: 20,
  spread: 28,
  animationTime: 450,
  timeVariance: 300,
  gooeyness: 1, // 0 to 1, how readily droplets and pills melt together
  wobble: 0.5, // 0 to 1
  hover: 'rgba(21, 23, 24, 0.06)', // ink at 6%
  hoverGlide: 0.06, // seconds
  hoverFade: 0.08, // seconds
  bleedX: 48, // how far droplets may travel past the nav, sideways
  bleedY: 22, // and above or below, kept inside the header row
  verticalTravel: 0.45, // droplet paths are squashed vertically by this much to stay in the header row
} as const;

/**
 * Image compare (Bencho Image compare, MIT, bencho.dev/licence): the drag line between two versions is jelly.
 * The knob stays under the finger while the ends of the line follow on a spring, so a fast drag bows the line
 * and the before side is cut along the same curve. A flick glides to the edge it was thrown at.
 * Sizes in px, times in ms unless noted. Bencho's own tokens (--ink, --card, --fill-on, --fill-slab, --signal,
 * --font-ui) are set from these on the component's root, so nothing leaks into the rest of the page.
 */
export const imageCompare = {
  // Bencho tokens, mapped to ours
  ink: color.ink, // --ink: text and actions
  card: color.white, // --card: cards
  fillOn: color.ink, // --fill-on: what sits on a fill, and the ground under the pictures
  fillSlab: color.white, // --fill-slab: the knob
  signal: color.artiBlue, // --signal: focus ring
  fontUi: fontFamily.medium, // --font-ui
  // Bencho's look, used where a caller does not override it
  width: 270,
  height: 360,
  corner: 20,
  cornerMost: 28,
  line: '#FFFFFF', // a 2px white curve
  lineWidth: 2,
  lineGlow: 'drop-shadow(0 0 6px rgba(255, 255, 255, 0.5))', // with a soft glow
  knob: 36,
  knobShadow: '0 2px 12px rgba(23, 24, 26, 0.25)',
  knobHover: 1.08, // scale
  knobHeld: 0.9, // scale
  knobSpring: 'scale 220ms cubic-bezier(0.24, 1.34, 0.38, 1)',
  cursor: 'pointer',
  touch: 'none',
  focusRing: 2,
  tagInset: 12,
  tagPadY: 4,
  tagPadX: 12,
  tagFill: 'rgba(23, 24, 26, 0.36)',
  tagText: color.white,
  tagBlur: 'blur(10px)',
  tagSize: 12,
  tagCut: 'opacity 120ms ease', // a quick cut, not a fade along the drag
  tagOffBefore: 0.3, // the Before tag goes once the line is left of this
  tagOffAfter: 0.7, // the After tag goes once the line is right of this
  // Motion
  start: 0.5, // where the line starts, 0 to 1
  keyStep: 0.1, // arrow keys move the line this far, 0 to 1
  glideRest: 0.0004, // the glide leaves this much of the way still to go after one second
  glideDone: 0.0005,
  spring: 620, // the jelly: stiffness of the spring from the ends to the middle
  damping: 44, // firm enough that it flexes and settles without a wobble
  bendMost: 9, // the bow is held to this many px either way
  bendGain: 0.5,
  stillAt: 0.0006,
  stillSpeed: 0.002,
  flick: 0.0025, // a release faster than this (of the width per ms) is a flick
  flickWindow: 80, // and only if the last move was this recent; held still, then let go, it stays
  frameMost: 0.033, // seconds: one frame never steps the spring further than this
} as const;

/**
 * Homepage · Compare, revise, reflect: the jelly line keeps this slider's own look, an ink line with the round
 * ink knob, its white arrows and the ink focus ring.
 */
export const compareJelly = {
  line: color.ink,
  lineWidth: size.compareLine,
  lineGlow: 'none',
  knob: size.compareHandle,
  knobFill: color.ink,
  knobShadow: 'none',
  signal: color.ink,
  cursor: 'ew-resize',
  touch: 'pan-y', // a vertical swipe still scrolls the page
  keyStep: play.compareKeyStep / 100,
} as const;

/**
 * Workspace fold-out panels: Bencho Create menu's open and close (MIT, bencho.dev/licence), lib/liquidFold.tsx.
 * The panels keep their own fill, edge, shadow and type; these are only the motion's numbers.
 * Bencho's colour and font tokens are not needed here: --board / --fill-slab (the fill) and --pane-edge (the edge)
 * are read from each panel's own card, and --ink / --fill-on / --font-ui stay with the panel's own text.
 */
export const liquidFold = {
  // LIQUID_STILL: ζ ≈ 1.03, so no overshoot, and it lands in about 180ms
  stiffness: 420,
  damping: 30,
  mass: 0.5,
  frameMost: 0.033, // seconds: one frame never steps the spring further than this
  substep: 1 / 240, // seconds: the spring is stepped this finely inside a frame
  settle: 0.001, // close enough to the end to stop
  sink: 0.94, // scale of the pressed trigger
  sinkIn: 160, // ms
  sinkOut: 420, // ms, back up once the panel is on its way
  handoff: 60, // ms: the spread starts while the sink is still running
  ease: 'cubic-bezier(0.22, 1, 0.36, 1)',
  rowFade: 160, // ms
  rowTravel: 220, // ms
  rowRise: 6, // px each row rises as it arrives
  rowFirst: 30, // ms
  rowStep: 22, // ms between rows
  reducedFade: 160, // ms: reduce motion fades the panel in place
} as const;

/**
 * Homepage scroll story (web, desktop): the approved motion study of 2026-12-07, ported from its reference demo.
 * One pinned 1440 × 900 stage (wider rooms add `extra` width, like the sections below), twelve chapters, scroll
 * scrubs between them. Layout numbers are in stage units; colours come from `color` where the page already has them.
 */
const storyInk = {
  text: '#34393D', // introduction copy on the tinted boards
  lead: '#303438', // café project lead
  valueBody: '#242627', // value strip body on bright orange (6.45:1)
  rule: '#DFDDD7', // dividers between rows
  ruleSoft: '#15171833', // divider inside the introduction copy
  planCard: '#25282A', // Free Preview / Studio cards on the dark plans page
  planBorder: '#434648',
  muted: '#C4C4C4', // plans lead
  note: '#CCCCCC', // plans note and footer subline
  thumbText: '#666666',
} as const;

export const story = {
  stage: { width: 1440, height: 900, sideMargin: 96, content: [40, 780], maxScale: 1.15 }, // content: the band the pinned steps use, fitted to the window; pages scale with the width, up to maxScale
  /** Desktop only: the story needs this much room, else the stacked page shows (phones, tablets, short windows). */
  fits: { minWidth: breakpoint.lg, minScale: 0.6 },
  /**
   * Per chapter: hold the finished page, travel, hold the next. Was 0.34 / 0.82 in the study; the user asked for
   * slightly shorter holds (2026-12-08), so the reading plateau is about 1.35 screens instead of 1.95.
   * Travel keeps the study's exact scroll distance (legacy): (vh × 24 − stage) / 11 × 0.86, stretched by 1 / active.
   */
  holds: { start: 0.22, end: 0.87 },
  legacy: { screens: 24, active: 0.86 },
  /**
   * 2026-12-09 (user: moving between steps took many wheel turns and half scrolls jerked back; then 1.15 felt too
   * loose, so the midpoint): each step is `step` windows of scroll (was about 3.5, then 1.15), holds above between
   * the two. A scroll that stops mid-way glides on in the direction you scrolled, unless it went less than
   * `snapBack` of the way, then it settles back.
   */
  step: 2,
  snapBack: 0.25,
  chapters: 11,
  follow: 0.12, // scrub smoothing per frame
  snapAfter: 220, // ms with no scrolling before the story glides on to the next whole step, in the direction you scrolled
  snapSlack: 0.02, // closer than this to a whole step counts as on it
  settle: 0.00025,
  /** Inside a chapter's travel (0–1): outgoing board clears by .24, the next board .28–.48, role .30–.54, wash .56–.82, copy .84–1. */
  /** Copy floats in: opacity and rise trail the scroll by a short ease, so a quick snap still reads as text drifting up. */
  copyEase: { ms: 750, ease: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  /** Boards float in the same way, a little ahead of their copy. */
  boardEase: { ms: 600 },
  arrival: { board: [0.3, 0.4], actor: [0.3, 0.24], wash: [0.56, 0.26], copy: [0.7, 0.3], out: 0.24, copyOut: 0.22 },
  /** Shared café surface travel: starts at .06, lands by .54, and pushes 8% closer mid-way between the boards. */
  surface: { start: 0.1, span: 0.6, zoom: 0.03, follow: 0.025, live: [0.035, 0.98], hero: 0.4, handoff: [0.72, 0.22] }, // handoff: in the café project the travelling screen fades into the board's own versions preview
  /**
   * How a project works (Figma 12079:89334 – 89537): three 760-wide boards at their Figma size, copy 440 wide beside
   * them. boards: [left, top, width, height] on the stage, below the nav. Only these three steps are pinned.
   */
  intro: { design: 760, designs: { 5: 680 }, copyWidth: 440, boards: { 2: [576, 200, 800, 454], 3: [64, 150, 800, 486], 4: [576, 212, 800, 452], 5: [64, 110, 680, 602] }, copyX: { 2: 64, 3: 912, 4: 64, 5: 816 } }, // boards drawn at 760, shown at 800 (2026-12-09); the café project (step 4) keeps its 680 board
  board: { radius: 36, edge: 1, enter: 28, leave: 18, scaleFrom: 0.97, copyEnter: 32, copyLeave: 16, sceneEnter: 32, sceneLeave: 18 },
  /** Per introduction (by chapter): owner, wash and board colour, the owner's pose and the café screen inside the 960 × 600 board. */
  introduction: {
    2: { name: 'mate', wash: '#FFAD5F', board: color.selected, actor: [0, 0, 0], card: [452, 92, 268, 171], image: [0, 0, 268, 171] }, // Mate is the Lead the way sticker on the board (mateLead)
    3: { name: 'versa', wash: '#FFB8DA', board: color.softPink, actor: [604, -47, 160], card: [40, 72, 448, 296], image: [14, 14, 420, 268] },
    4: { name: 'arti', wash: '#B5C7FF', board: color.softBlue, actor: [595, -114, 142], card: [40, 40, 440, 288], image: [9, 9, 422, 270] }, // the drag compare leads the board
    5: { name: 'opus', wash: '#FFE57B', board: color.guidance, actor: [509, -59, 176], card: [216, 153, 403, 257], image: [0, 0, 403, 257] }, // card: the versions preview (versions.box + versions.image)
  },
  /** Which roles each chapter owns (only steps 2–4 move). */
  owners: [[], ['mate'], [], [], [], ['opus'], ['mate', 'versa', 'opus', 'arti'], [], [], [], [], ['mate', 'versa', 'opus', 'arti']],
  /**
   * Resting pose of every chapter: café surface card and its image box, the slab (pricing plane), and each role as
   * [x, y, width] of its 233 × 245 frame. `off` parks a role out of sight.
   */
  off: [1550, 420, 110],
  models: [
    { card: [740, 370, 596, 346], image: [24, 82, 384, 244], slab: [700, 40, 676, 1000], mate: [719, 72, 303.5] },
    { card: [1510, 310, 470, 300], image: [12, 12, 446, 276], slab: [1500, 300, 600, 400], mate: [1080, 120, 250] }, // Mate lands top right of Get help (handoff)
    { card: [1068, 372, 268, 171], image: [0, 0, 268, 171], slab: [616, 300, 760, 460], mate: [872, 200, 164] },
    { card: [104, 372, 448, 296], image: [14, 14, 420, 267], slab: [64, 300, 760, 462], mate: [1520, 200, 164], arti: [663, 236, 150] },
    { card: [656, 260, 544, 346], image: [12, 12, 520, 331.5], slab: [616, 220, 760, 660], versa: [1234, 555, 112], arti: [-300, 236, 150] },
    { card: [898, 318, 454, 289], image: [0, 0, 454, 289], slab: [700, 260, 676, 500], versa: [1540, 550, 112], opus: [1210, 105, 140] },
    { card: [1010, 580, 1, 1], image: [0, 0, 1, 1], slab: [700, 260, 676, 500], mate: [123, 520, 180], opus: [464, 532, 170], versa: [803, 548, 160], arti: [1125, 520, 180] },
    { card: [1500, 580, 1, 1], image: [0, 0, 1, 1], slab: [700, 260, 676, 500], mate: [-260, 520, 140], versa: [1540, 548, 160], opus: [1500, 532, 170], arti: [1540, 520, 180] },
    { card: [1500, 580, 1, 1], image: [0, 0, 1, 1], slab: [700, 260, 676, 500] },
    { card: [1500, 580, 1, 1], image: [0, 0, 1, 1], slab: [-100, -100, 1640, 1100] },
    { card: [1500, 580, 1, 1], image: [0, 0, 1, 1], slab: [-100, -1200, 1640, 1100] },
    { card: [1500, 580, 1, 1], image: [0, 0, 1, 1], slab: [-100, -1200, 1640, 1100], mate: [340, 570, 150], opus: [620, 580, 138], versa: [850, 585, 132], arti: [1100, 570, 150] },
  ],
  actor: { frame: [233, 245], edgeGap: 28 },
  /** Roles that stay between two chapters. */
  helpers: { leave: [0.1, 0.44] }, // leave: a role that stays between chapters moves over this share of the travel
  /** Final crew: 240 wide, equal spacing, visible shoe outlines on the footer top (y 750). */
  /** Step background (2026-12-09): one flat crew shape per pinned chapter on the window's edge, in that step's soft colour; it slides in from that edge. */
  edgeShapes: {
    1: { kind: 'arch', tone: color.selected, at: { right: -40, bottom: -220 }, w: 300, h: 360 },
    2: { kind: 'arch', tone: color.selected, at: { left: -300, bottom: -380 }, w: 520, h: 600 },
    3: { kind: 'down', tone: color.softPink, at: { right: -160, bottom: -260 }, w: 560, h: 480 }, // Versa (critique)'s V under the right column, clear of the text
    4: { kind: 'up', tone: color.softBlue, at: { left: -100, bottom: -290 }, w: 560, h: 480 }, // Arti (compare)'s triangle under the left column, a whole triangle
    5: { kind: 'circle', tone: color.guidance, at: { right: -280, bottom: -208 }, w: 620, h: 620 },
  },
  edgeTravel: 160,
  /**
   * Hero → Get help (2026-12-09): the hero's Mate leaves the arch and slides down with the scroll, landing in the
   * empty top right of Get help (models[1].mate on desktop, MateLanding on the stacked page). tilt: degrees Mate leans
   * mid-way; dip: px it sinks below the straight line mid-way; look: share of the eyes' reach, looking down where it goes.
   * stacked: the travel starts when the hero's Mate is at this share of the window's height and ends when the landing is.
   */
  handoff: { tilt: 8, dip: 40, look: [0.35, 1], stacked: { start: 0.5, end: 0.22 }, layer: 4, melt: { wash: [6, 68], sink: 160, fade: 0.55 } },
  // melt (2026-12-09): with the same travel the hero dissolves into Get help: its pattern fades out, the arch sinks
  // (px) and fades by `fade`, and a paper wash rises from the hero's bottom from wash[0] to wash[1] % of its height.
  /** The café project → Meet your four helpers (2026-12-09): over `span` windows of scroll the pinned steps fade by `fade` under a paper wash rising to `height` % of the window. */
  release: { span: 0.7, fade: 0.85, height: 100, layer: 6 },
  /** Mate's landing spot on the stacked page (phones, tablets): art width, inset from the strip's top right. */
  /**
   * Scroll guide (2026-12-09): from Bring your work on, Mate · Lead the way leaves the board and rides beside the
   * scrollbar, level with how far down the page you are, saying where you are and what comes next. Click: next section.
   * art: sticker px; right/top/bottom: px from the scroll area's edges; fly: share of the 2 → 3 travel it flies over;
   * fadeAt: share of a window before the last section where it hands over to the crew on the footer.
   */
  guide: { art: 84, ratio: 316 / 260, crop: [90, 30, 260, 316, 375], tuck: { pages: [6, 8, 9], scale: 0.8, out: 18, bottom: 14, ease: 0.15 }, right: 10, top: 40, bottom: 16, fly: 0.4, fadeAt: 0.5, say: [0.12, 2], clear: [24, 32], clearBy: 0.3, halo: 5, bubble: { size: 11 }, layer: 5 }, // art: width of the plain, cropped Mate (mate-lead-plain.svg); say: the line's right end, in from Mate's right (share) and how far it dips into the art's top (px); top leaves room for it; clear: px kept free beside and above Mate (its line included) so it never covers a step's words; clearBy: how visible the words are when Mate is fully out of their way; crop: where the plain figure (x, y, width, height) sits in the 375 sticker, so the sticker can take its place on dark sections; tuck: on sections whose content runs to the right edge (helpers, tool costs, plans) Mate shrinks to scale and hides in the bottom right corner, `out` px of its sticker past the window edge, `bottom` px up, its line hidden; ease: share of the window it takes to slide there (Figma Website fixes · Dec 10, 12506:19209)
  landing: { tablet: [150, 48, 56], desktop: [170, 96, 24] }, // [art width, right inset, top inset] below xl (phones zoom the 768 page), xl up
  /** Confetti when the MOVA word is whole: pieces, piece size, how long the drops are spread over (ms). */
  confetti: { count: 28, piece: [8, 14], spread: 700 },
  glowBlur: 84,
  glowSpread: 12,
  /** A faint glow round each step's board in its crew colour, breathing slowly. */
  glow: { 2: '#FF8A1F4D', 3: '#FF9CCB59', 4: '#2F55FF29', 5: '#FFE14D66' },
  /** Footer: Versa and Arti carry their props (magnifier, ruler) as stickers, placed in the 233 × 245 frame so their shoes sit on the same line. */
  footerProps: { versa: [-46, -58, 325, 325], arti: [-35, -44.5, 303, 298] }, // 1.3× the first cut (2026-12-09, user: as big as Mate and Opus), shoes kept on the same line
  footer: { centres: { mate: 405, opus: 615, versa: 825, arti: 1035 }, width: 160, top: 1301, lift: 0, offstage: 80, walk: 2200, stagger: 160, arriveAt: 0.35, lean: 4, settle: 300, step: 340 }, // shoes on the footer's edge; they walk in from both sides (walk ms, one stride = step ms) and stand together in the middle // gather: how far each role steps toward the pointer; reach: how far above the footer the pointer counts // Crew line-up 12079:90204: shoes on the footer's top edge
  /** Where each role's visible shoe outline sits in its 233 × 245 frame (artwork-aware, SVG meet mapping). */
  footBaselines: {
    mate: 225.29 + 18.37 / 2,
    versa: ((181.44 + 14.5 / 2) * 245) / 197,
    opus: (245 - (230 * 233) / 219) / 2 + ((211.7 + 17.26 / 2) * 233) / 219,
    arti: (245 - (246 * 233) / 234) / 2 + ((226.27 + 18.45 / 2) * 233) / 234,
  },
  /** MOVA (12082:89774): grey slots 140 tall in the middle, the coloured letters 100 tall at the ends; M keeps its wider ratio. */
  word: { height: 140, gap: 16, top: 70, ratios: [34.89 / 22.51, 22.52 / 22.51, 1, 22.52 / 22.51], home: [[40, 30], [200, 150], [1040, 30], [1170, 150]], homeHeight: 100, snap: 115, dragStart: 4 },
  pattern: { tile: 288, page: opacity.patternWelcome }, // one light, still crew pattern on every paper chapter
  pin: { at: [0.18, 0.58], size: 30, border: 2 },
  glass: { magnet: 0.55 }, // near "Order pickup" the magnifier is pulled this far from the pointer onto the button
  lens: { size: 210, window: 108, inset: 23, half: 82, image: [1000, 638], centre: 50, clampX: [0.05, 0.95], clampY: [0.08, 0.92] },
  eyes: { reach: 300, x: 2.5, y: 2, face: [0.52, 0.4] },
  cue: { bottom: 8, size: 18, line: 26, icon: 21, gap: 11, minHeight: 40, pad: 8, transit: 0.75, nudge: 3, fade: 220 }, // fade: ms out, then the same in
  ink: storyInk,
  /** Element styles, in stage units, resolved from the study's style.css + refinement.css. */
  type: {
    h2: { fontSize: 60, lineHeight: 64, letterSpacing: -2 },
    lead: { fontSize: 20, lineHeight: 30 },
    eyebrow: { fontSize: 13, letterSpacing: 1.04, marginBottom: 24 },
    body: 16,
  },
  pill: { gap: 16, padY: 16, padX: 27, size: 16, arrow: 22, arrowLine: 20, border: 1 },
  value: { title: 56, titleLeft: 64, titleTop: 250, top: 398, left: 64, width: 1312, gap: 32, pad: 33, h3: [20, 26], h3Gap: 8, p: [17, 25] },
  hero: { height: 819 }, // at least one screen tall, the arch on its bottom edge // 900 less the 81 nav
  introCopy: { howTop: 60, how: 64, icon: 56, badgeNumber: 22, iconGap: 28, h3: [44, 44, -1.76], p: [18, 27], pGap: 20, asideGap: 72, asidePad: 24, asideP: [16, 24], asidePGap: 6, h2: [44, 48], h2Gap: 22, lead: [18, 27], leadGap: 30, pillSize: 14, pillPad: [15, 20] },
  brief: { box: [40, 72, 380, 234], pad: 24, eyebrow: 11, eyebrowGap: 10, h4: [24, 28], p: [15, 22], pGap: 12, tags: 13, tagGap: 8, tagsGap: 18, tagPad: [6, 12], tagRadius: 15, chips: [[452, 300, -3], [500, 360, 2]], chipPad: [9, 16], chipSize: 13, dot: 14, caption: [40, 373, 14], mate: [528, -158, 240, 240] }, // mate: Mate · Lead the way (30 moods, 11125:56660), feet on the board's top-right edge
  critique: { box: [500, 96, 224, 232], pad: 18, radius: 20, title: 16, gap: 13, badge: 22, badgeNumber: 11, head: 14, p: [14, 20], pGap: 14, chip: 11, chipPad: [8, 12], chipGap: 14, caption: [40, 404, 14], versa: [520, -73, 190, 190], versaLens: { view: 273, centre: [213.25, 89], radius: 14 } }, // versa: Versa holding the magnifier upright (12181:79897), feet on the answer card
  compare: { chips: [40, 352, 10], buttonSize: 13, buttonPad: [8, 14], lessonPad: [8, 14], lessonSize: 13, lessonDot: 10, box: [500, 40, 220, 288], boxPad: 20, boxRadius: 22, title: 14, titleLine: 20, dot: 12, answer: [15, 22], answerGap: 10, arti: [520, -178, 200, 197], lean: 8, wipe: 0.34 }, // lean: deg; wipe: share of the step 3 → 4 travel in which the line slides all the way left, so the screen is fully v3 when it leavesrees Arti leans toward the jelly line at either end; arti: Arti holding the ruler upright (12181:79977), feet on the board's top edge
  /** Tonal shapes inside a board, each in its owner's own shape (m arch, a triangle up, v triangle down, o circle): [shape, left and top as a share of the board, width, height, colour, opacity, ring stroke]. */
  boardShapes: {
    2: [['arch', 0.684, 0.58, 300, 340, color.mateOrange, 0.12, 0], ['arch', -0.066, 0.696, 170, 190, color.mateOrange, 0.16, 0], ['ring', 0.434, -0.139, 150, 150, color.mateOrange, 0.12, 26]],
    3: [['down', 0.56, 0.332, 340, 290, color.versaPink, 0.18, 0], ['down', 0.015, 0.302, 200, 180, color.versaPink, 0.18, 0], ['down', 0.395, 0.027, 150, 130, color.versaPink, 0.18, 0]], // Versa (critique): whole Vs, 12 inside the 800 × 486 board
    4: [['up', 0.56, 0.33, 340, 290, color.artiBlue, 0.18, 0], ['up', 0.015, 0.57, 200, 180, color.artiBlue, 0.18, 0], ['up', 0.395, 0.025, 150, 130, color.artiBlue, 0.18, 0]], // Arti (compare): whole triangles, 12 inside the 800 × 452 board
    5: [['circle', -0.176, 0.548, 420, 420, color.opusYellow, 0.2, 0], ['circle', 0.882, -0.249, 300, 300, color.opusYellow, 0.2, 0], ['circle', 0.941, 0.831, 160, 160, color.opusYellow, 0.2, 0]],
  },
  /**
   * What was decided (Figma 12079:89723, 89729): solid white cards with a dot in the helper's colour. One pops out over
   * the yellow board's top-left edge, one over its bottom-right edge, so neither covers the versions.
   * cards: [left, top, tilt] in the board. pop: first delay, duration, gap (ms), a bubble pop 0 → 1.08 → 1.
   */
  decided: { cards: [[16, -26, -4], [457, 466, 3.5]], width: 254, pop: [450, 520, 380], pad: [14, 16], radius: 16, dot: 8, tag: 12, h: [16, 22], who: 12, gap: 8, shadow: '0px 8px 24px #1112171A' },
  versions: { box: [40, 100, 600, 444], pad: 21, radius: 25, title: 13, thumbs: [21, 53, 133], thumbGap: 11, thumb: { height: 114, pad: [7, 9], radius: 12, border: 2, size: 11, tag: 10, img: [115, 74], imgGap: 6 }, image: [176, 53, 403, 257], imageRadius: 12, saved: [176, 320, 391], savedSize: 12, savedP: [12, 18], savedGap: 7 },
  /** Look inside the café project (12079:89639): a 932 page, Opus board on the left, copy on the right. */
  cafe: { lead: [18, 27], buttonGap: 40 }, // the café project is step 4 of the pinned story now
  crew: { height: 1159, title: 64, titleTop: 71, left: 64, top: 199, gap: 24, card: [310, 460], pad: 28, radius: 32, h3: [36, 47], b: 13, bGap: 3, p: [15, 23], pGap: 16, pedestal: [35, 340, 240], stickers: { versa: [28, 164, 252, 252], arti: [17, 134, 270, 265] }, mBase: [25, 342, 260, 168], ring: 72, actors: { mate: [123, 389, 180], opus: [451, 374, 196], versa: [803, 417, 160], arti: [1125, 389, 180] }, shape: { mate: 120, versa: 219, arti: 240 } }, // shape: each ink shape's own height, so its top sits on the pedestal line
  game: { pop: [250, 140], left: 64, top: 715, width: 1312, height: 280, caption: [64, 1011, 20], hint: { bottom: 20, size: 14, fade: 400 }, reset: { inset: 8, hit: 44, pad: 16, phoneText: 1.4 }, shadow: '0px 24px 60px #1417170A', lift: 12, liftBlur: 10, liftOpacity: 0.13, placedSlot: 0.18 }, // pop: the coloured letters pop in, first delay and gap (ms)
  tools: { height: 720, title: 56, titleTop: 180, leadTop: 320, left: 640, top: 180, width: 736, rowGap: 28, rowPad: 32, icon: 72, h3: 26, p: 17, pGap: 6, tag: 16, tagPad: [10, 18], ring: 2, clickDelay: 250, clickStep: 450 }, // click: each row is tapped in turn as the chapter shows (ms)
  plans: { titleTop: 140, leadTop: 295, left: 64, top: 385, gap: 24, card: 421, cardMin: 420, pad: 28, radius: 24, heading: [14, 22, 28], icon: [20, 20], iconGap: 8, badge: [11, 16], badgePad: [4, 9], price: 52, priceGap: 20, unit: 15, list: [14, 32], listPad: 24, listGap: 24, tick: [16, 12.5], button: [14, 12, 46], noteTop: 816, focus: [2, 3] },
  faq: { title: 56, titleTop: 80, left: 640, top: 80, width: 736, pad: [24, 30], h3: 20, h3Gap: 8, p: 17 },
  /** Common questions, the last call and the crew on the footer: one 1211 page (12079:90155), the full footer under it. */
  cta: { height: 1301, title: 80, titleTop: 867, leadTop: 971, actionsTop: 1031, actionsGap: 14 },
  card: { radius: 24, imageRadius: 12 },
  /** Stacked page (phones, tablets, short windows): each section rises in as it scrolls into view, visuals slide from their side. */
  reveal: { rise: 32, side: 48, ms: 700, threshold: 0.12, ease: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  misc: { slabRadius: 32, badgeRadius: 20, noteSize: 14, focus: 3, focusGap: 5, snapMs: 300, pinNumber: 12 },
  shadow: { board: '0px 24px 60px #1517180A', boardEdge: '#FFFFFF80' },
} as const;
