import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useRef, type ReactNode } from 'react';
import { Platform, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { AskVisual } from '@/components/AskVisual';
import { BringVisual } from '@/components/BringVisual';
import { Button } from '@/components/Button';
import { CompareVisual } from '@/components/CompareVisual';
import { type CrewCardProps } from '@/components/CrewCard';
import { CrewHelpers } from '@/components/CrewHelpers';
import { CrewLineUp } from '@/components/CrewLineUp';
import { CrewMosaic } from '@/components/CrewMosaic';
import { Fit } from '@/components/Fit';
import { PublicNav } from '@/components/PublicNav';
import { Reveal } from '@/components/Reveal';
import { HeroMate } from '@/components/HeroMate';
import { HeroTitle } from '@/components/HeroTitle';
import { HomeStory, type HomeStoryHandle } from '@/components/HomeStory';
import { MovaPuzzle } from '@/components/MovaPuzzle';
import { VersionsCard } from '@/components/VersionsCard';
import { useAuth } from '@/lib/auth';
import { useLayout } from '@/lib/layout';
import { useReducedMotion } from '@/lib/motion';
import { asset } from '@/lib/ui';
import { opacity, radius, size, space, story } from '@/tokens';

type Section = 'how' | 'example' | 'plans';

/** Figma: CH00 · Welcome · Homepage v3 (Refined 11125:38701) */
export default function Home() {
  const { session } = useAuth();
  const scroll = useRef<{ scrollTo: (o: { y: number; animated: boolean }) => void } | null>(null);
  const offsets = useRef<Record<Section, number>>({ how: 0, example: 0, plans: 0 });
  const mark = (id: Section, e: { nativeEvent: { layout: { y: number } } }) => {
    offsets.current[id] = e.nativeEvent.layout.y;
  };
  const jump = (id: Section) => scroll.current?.scrollTo({ y: offsets.current[id], animated: true });
  const start = () => router.push(session ? '/projects' : '/create-account');
  const example = () => router.push(session ? '/projects/example' : { pathname: '/sign-in', params: { project: 'example' } });
  const plan = (name: string) => (name === 'Free Preview' ? start() : router.push(session ? '/account/plans' : '/create-account'));

  // Web desktop: the scroll story (approved motion study, 2026-12-07). Phones, tablets, short windows and
  // "reduce motion" keep the stacked page below.
  const room = useWindowDimensions();
  const reduced = useReducedMotion();
  const storyScale = Math.min(room.width / story.stage.width, (room.height - size.homeNavHeight) / story.stage.height);
  const storyFits = Platform.OS === 'web' && !reduced && room.width >= story.fits.minWidth && storyScale >= story.fits.minScale;
  const storyRef = useRef<HomeStoryHandle>(null);
  const chapters: Record<Section, number> = { how: 2, example: 5, plans: 9 };
  if (storyFits) {
    return (
      <View className="flex-1 bg-paper">
        <PublicNav variant="home" onSection={(id) => storyRef.current?.go(chapters[id])} onHome={() => storyRef.current?.go(0)} />
        <HomeStory ref={storyRef} onStart={start} onExample={example} onPlan={plan} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-paper">
      <PublicNav variant="home" onSection={jump} onHome={() => scroll.current?.scrollTo({ y: 0, animated: true })} />
      <ScrollView ref={scroll as never} className="flex-1">
        <Hero onStart={start} onExample={example} />
        <Reveal>
          <ValueStrip />
        </Reveal>
        <View onLayout={(event) => mark('how', event)}>
          <HowItWorks />
        </View>
        <View onLayout={(event) => mark('example', event)}>
          <Reveal>
            <ExampleProject onExample={example} />
          </Reveal>
        </View>
        <Reveal>
          <CrewSection />
        </Reveal>
        <Reveal>
          <Tools />
        </Reveal>
        <View onLayout={(event) => mark('plans', event)}>
          <Reveal>
            <Plans onPlan={plan} />
          </Reveal>
        </View>
        <Reveal>
          <Faq />
        </Reveal>
        <Reveal>
          <Cta onStart={start} onExample={example} />
        </Reveal>
        <Footer onSection={jump} />
      </ScrollView>
    </View>
  );
}

function Hero({ onStart, onExample }: { onStart: () => void; onExample: () => void }) {
  const { wide, large } = useLayout();
  // Figma: Homepage v3 hero copy column. Each block sits at its Figma y, less the 81 nav.
  // The page side matches the sections below: 64 from lg up, 32 on tablets.
  const left = large ? space[64] : space[32];
  const copy = (
    <>
      <View style={{ position: 'absolute', left, top: size.heroEyebrowTop }}>
        <Text className="font-bold text-eyebrow text-ink">GUIDED DESIGN PRACTICE</Text>
      </View>
      <View className="w-heroText" style={{ position: 'absolute', left, top: size.heroTitleTop }}>
        <HeroTitle />
      </View>
      <Text
        className="w-heroLead font-regular text-lead text-secondaryText"
        style={{ position: 'absolute', left, top: size.heroLeadTop }}
      >
        Upload a screenshot, compare two versions, and save why you picked one.
      </Text>
      <View className="flex-row gap-14" style={{ position: 'absolute', left, top: size.heroButtonsTop }}>
        <Button label="Create free account" size="hero" arrow onPress={onStart} />
        <Button label="Try the example project" size="hero" variant="outline" arrow onPress={onExample} />
      </View>
      <View className="flex-row items-center gap-8" style={{ position: 'absolute', left, top: size.heroNoteTop }}>
        <Image source={asset.checkInk} style={{ width: size.check, height: size.checkHeight }} />
        <Text className="font-medium text-labelUi text-secondaryText">One free critique. No card needed.</Text>
      </View>
    </>
  );
  const arch = (
    <View
      className="bg-mateOrange"
      style={{
        position: 'absolute',
        left: size.heroArchLeft,
        top: size.heroArchTop,
        width: size.heroArch,
        height: size.heroArchHeight,
        borderTopLeftRadius: radius.arch,
        borderTopRightRadius: radius.arch,
      }}
    >
      {/* Figma: Workspace preview (11125:38771), exported with its 0 24 48 shadow. */}
      <Image
        source={asset.heroPreview}
        accessibilityLabel="Campus café ordering at Make, v2, with feedback on your screen"
        style={{
          position: 'absolute',
          left: size.heroPreviewArtLeft,
          top: size.heroPreviewArtTop,
          width: size.heroPreviewArt,
          height: size.heroPreviewArtHeight,
        }}
        contentFit="fill"
      />
    </View>
  );
  if (!wide) {
    // Tablet: the copy column first, then the Mate arch below it, scaled to fit, still cut by the hero's bottom.
    return (
      <View className="overflow-hidden bg-paper">
        <CrewMosaic opacity={opacity.patternWelcome} originY={size.homeNavHeight} />
        <View style={{ height: size.heroStackCopyHeight }}>{copy}</View>
        <Fit width={size.heroArch}>
          <View style={{ width: size.heroArch, height: size.heroHeight - size.heroArchTop }}>
            {/* The arch and Mate keep their hero coordinates, shifted so the arch starts at this box. */}
            <View style={{ position: 'absolute', left: -size.heroArchLeft, top: -size.heroArchTop, width: size.page, height: size.heroHeight }}>
              {arch}
              <HeroMate />
            </View>
          </View>
        </Fit>
      </View>
    );
  }
  // Desktop: the 1440 frame. Narrower rooms (1280–1439, or a Windows scrollbar) see it scaled as a whole;
  // wider ones keep the copy 64 from the left and the arch 64 from the right, like every section below.
  return (
    <View className="overflow-hidden bg-paper">
      {/* Figma: MOVA · Decorative background / Welcome. The repeat starts at the frame top, under the nav. */}
      <CrewMosaic opacity={opacity.patternWelcome} originY={size.homeNavHeight} />
      <Fit width={size.page} className="self-stretch">
        <View className="self-stretch" style={{ height: size.heroHeight }}>
          <View style={{ position: 'absolute', right: 0, top: 0, width: size.page, height: size.heroHeight }}>
            {arch}
            {/* Figma: Hero · Mate looks (interactive). Mate's eyes follow the pointer; press Mate to say hi. */}
            <HeroMate />
          </View>
          {copy}
        </View>
      </Fit>
    </View>
  );
}

const values = [
  { title: 'Follow a clear project path', body: 'Brief → Make → Revise → Reflect' },
  { title: 'Get feedback on your screen', body: 'Add a screenshot and choose one decision to work on.' },
  { title: 'Keep every version', body: 'Save each attempt and one useful takeaway.' },
];

/** Figma: Value strip (11125:38848) */
function ValueStrip() {
  const { wide } = useLayout();
  return (
    <View
      className="justify-center gap-36 bg-mateOrange px-32 py-80 lg:px-64 xl:py-0"
      style={wide ? { height: size.valueStripHeight } : undefined}
    >
      <Text className="font-bold text-headline text-ink">Get help only{'\n'}where you need it</Text>
      {/* Approved motion study: the value page is Mate orange with ink type (7.63:1). One column on phones. */}
      <View className="gap-24 md:flex-row md:gap-32">
        {values.map((v) => (
          <View key={v.title} className="gap-8 border-t pt-24 md:flex-1 md:pt-32" style={{ borderColor: story.ink.ruleSoft }}>
            <Text className="font-bold text-h4 text-ink">{v.title}</Text>
            <Text className="font-regular text-bodyLarge" style={{ color: story.ink.valueBody }}>{v.body}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Figma: How it works steps. */
const steps: { badge: number; title: string; body: string; sub: string; subBody: string; visual: ReactNode }[] = [
  {
    badge: asset.step1,
    title: 'Bring your work',
    body: 'Start the café brief or bring your own screen.',
    sub: 'Know your next step',
    subBody: 'A brief, a stage goal, and one practical task.',
    visual: <BringVisual />,
  },
  {
    badge: asset.step2,
    title: 'Ask about one decision',
    body: 'Feedback points to your screen and explains one principle.',
    sub: 'Understand the feedback',
    subBody: 'See which part of your screen to change and why.',
    visual: <AskVisual />,
  },
  {
    badge: asset.step3,
    title: 'Compare, revise, reflect',
    body: 'Compare two directions, save your pick and why.',
    sub: 'See how you improved',
    subBody: 'Save the version you chose and one lesson for next time.',
    visual: <CompareVisual />,
  },
];

function HowItWorks() {
  return (
    <View className="gap-80 bg-paper px-32 pb-120 pt-80 lg:px-64">
      <Text className="font-bold text-section text-ink">How a project works</Text>
      <View className="gap-120">
        {steps.map((s, i) => (
          <View
            key={s.title}
            className={`items-start gap-96 xl:items-center xl:justify-between xl:gap-72 ${i % 2 ? 'xl:flex-row-reverse' : 'xl:flex-row'}`}
          >
            <Reveal className="w-stepText gap-20">
              <Image source={s.badge} style={{ width: size.stepBadge, height: size.stepBadge }} />
              <Text className="font-bold text-stepTitle text-ink">{s.title}</Text>
              <Text className="w-stepBody font-regular text-leadSmall text-secondaryText">{s.body}</Text>
              <View className="mt-48 w-stepBody gap-6 border-t border-border pt-24">
                <Text className="font-bold text-nav text-ink">{s.sub}</Text>
                <Text className="font-regular text-nav text-secondaryText">{s.subBody}</Text>
              </View>
            </Reveal>
            {/* The visual hugs the page edge it sits on (Figma: left 64 or right 64), the room left over is the gap. */}
            <Reveal from={i % 2 ? 'left' : 'right'} className={`self-stretch xl:flex-1 xl:self-auto ${i % 2 ? 'xl:items-start' : 'xl:items-end'}`}>
              <Fit width={size.visualWidth} className="self-stretch">
                {s.visual}
              </Fit>
            </Reveal>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Figma: Example project (11125:39110) */
function ExampleProject({ onExample }: { onExample: () => void }) {
  return (
    <View className="gap-48 bg-paper px-32 py-110 lg:px-64 xl:flex-row xl:items-start xl:justify-between xl:gap-72">
      <View className="w-exampleText gap-24">
        <Text className="font-bold text-section text-ink">Look inside the{'\n'}café project</Text>
        <Text className="font-regular text-leadSmall text-secondaryText">
          Bring one screen and a goal. Every version stays saved.
        </Text>
        <View className="self-start pt-16">
          <Button label="Try the example project" variant="outline" size="hero" arrow onPress={onExample} />
        </View>
      </View>
      <Fit width={size.versionsPreview} className="self-stretch xl:flex-1 xl:items-end xl:self-auto">
        <VersionsCard />
      </Fit>
    </View>
  );
}

const crew: CrewCardProps[] = [
  { name: 'Mate', tag: 'm  ·  make', body: 'Your guide. Shows the brief and the next step.', bg: 'bg-mateOrange', shape: asset.crewMate, crew: 'mate', width: size.crewCardMate, left: size.crewCardMateLeft, top: size.crewCardMateTop },
  { name: 'Versa', tag: 'v · compare', body: 'Lays two versions side by side.', bg: 'bg-versaPink', shape: asset.crewVersa, crew: 'versa', width: size.crewCardVersa, left: size.crewCardVersaLeft, top: size.crewCardVersaTop },
  { name: 'Opus', tag: 'o · teach', body: 'Explains the why behind a tip.', bg: 'bg-opusYellow', shape: asset.crewMate, crew: 'opus', width: size.crewCardOpus, left: size.crewCardOpusLeft, top: size.crewCardOpusTop },
  { name: 'Arti', tag: 'a · critique', body: 'Points out what to improve.', bg: 'bg-artiBlue', light: true, shape: asset.crewArti, crew: 'arti', width: size.crewCardArti, left: size.crewCardArtiLeft, top: size.crewCardArtiTop },
];

/** Figma: The crew (11125:39199 – 39447). Each v3 character stands on its card's ink shape. */
function CrewSection() {
  const { wide } = useLayout();
  return (
    <View className="gap-56 bg-paper px-32 pb-64 pt-100 lg:px-64">
      <Text className="font-bold text-section text-ink">Meet your{'\n'}four helpers</Text>
      {/* Wide: one row of four, scaled down a little under 1440. Tablet: two by two. */}
      {wide ? (
        <Fit width={size.puzzle}>
          <CrewHelpers crew={crew} />
        </Fit>
      ) : (
        <CrewHelpers crew={crew} />
      )}
      <MovaPuzzle />
    </View>
  );
}

const toolRows = [
  { name: 'Critique', body: 'Find what to improve.', price: '5 credits / new run', icon: asset.toolIconCritique },
  { name: 'Compare', body: 'View versions side by side.', price: 'Manual comparison · Free', icon: asset.toolIconCompare },
  { name: 'Tutorials', body: 'Learn a tool or principle.', price: 'Short guides · Free', icon: asset.toolIconTutorials },
];

/** Figma: Tools (11125:39448) */
function Tools() {
  return (
    <View className="gap-40 bg-white px-32 py-100 lg:px-64 xl:flex-row xl:justify-between xl:gap-0">
      <View className="w-column gap-20">
        <Text className="font-bold text-headline text-ink">What each{'\n'}tool costs</Text>
        <Text className="w-stepBody font-regular text-leadSmall text-secondaryText">
          You always see the cost before you run something new.
        </Text>
      </View>
      <View className="border-b border-border xl:w-preview">
        {toolRows.map((t) => (
          <View key={t.name} className="flex-row items-center gap-28 border-t border-border py-30">
            <Image source={t.icon} style={{ width: size.toolIcon72, height: size.toolIcon72 }} />
            <View className="flex-1 gap-4">
              <Text className="font-bold text-heading text-ink">{t.name}</Text>
              <Text className="font-regular text-bodyLarge text-secondaryText">{t.body}</Text>
            </View>
            <View className="rounded-pill bg-paper px-16 py-10">
              <Text className="font-bold text-bodySmall text-ink">{t.price}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const plans = [
  {
    name: 'Free Preview',
    price: '$0',
    lead: 'Try the first stages',
    items: ['1 included critique', 'Project setup and first-stage guidance', 'Continue with a Project Pass'],
    cta: 'Create free account',
    tone: 'ink' as const,
    icon: asset.planFree,
  },
  {
    name: 'Project Pass',
    price: '$19',
    per: ' one-time',
    lead: 'One guided project',
    items: ['4 included critiques', 'All stages, revisions and reflection', 'Extra use priced before you start'],
    cta: 'Get Project Pass',
    tone: 'yellow' as const,
    icon: asset.planPass,
  },
  {
    name: 'Studio',
    price: '$12',
    per: ' / month',
    lead: 'Ongoing practice',
    items: ['400 credits each month', '2 active projects', 'History and decisions across projects'],
    cta: 'Choose Studio',
    tone: 'ink' as const,
    icon: asset.planStudio,
  },
];

/** Figma: Plans & AI credits (11125:39474). Plan buttons lead to Account · Plans when signed in. */
function Plans({ onPlan }: { onPlan: (name: string) => void }) {
  return (
    <View className="gap-40 bg-ink px-32 pb-80 pt-100 lg:px-64">
      <View className="gap-20">
        <Text className="font-bold text-section text-white">Start free, add AI help{'\n'}when you need it</Text>
        <Text className="font-regular text-leadSmall text-onDarkMuted">
          Credits are only used for new AI requests. You see the price first.
        </Text>
      </View>
      <View className="mt-56 flex-row flex-wrap items-center justify-center gap-32 xl:flex-nowrap xl:justify-start">
        {plans.map((p) => {
          const yellow = p.tone === 'yellow';
          return (
            <View key={p.name} className={`w-full gap-12 md:w-planCard rounded-32 p-32 xl:w-auto xl:flex-1 ${yellow ? 'bg-opusYellow' : 'border border-inkDivider bg-inkRaised'}`}>
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-10">
                  <Image source={p.icon} style={{ width: size.planDot, height: size.planDot }} contentFit="contain" />
                  <Text className={`font-bold text-cardTitle ${yellow ? 'text-ink' : 'text-white'}`}>{p.name}</Text>
                </View>
                {yellow && (
                  <View className="rounded-pill bg-ink px-12 py-4">
                    <Text className="font-bold text-labelSmall text-white">Full project</Text>
                  </View>
                )}
              </View>
              <Text className={`pt-12 font-bold text-price ${yellow ? 'text-ink' : 'text-white'}`}>
                {p.price}
                {/* Same small words as Account · Plans (11125:52604), in this card's muted colour */}
                {'per' in p ? (
                  <Text className={`font-medium text-nav ${yellow ? 'text-secondaryText' : 'text-onDarkMuted'}`}>{p.per}</Text>
                ) : null}
              </Text>
              <Text className={`font-medium text-nav ${yellow ? 'text-ink' : 'text-onDarkMuted'}`}>{p.lead}</Text>
              <View className={`mt-8 gap-20 border-t pt-24 ${yellow ? 'border-yellowDivider' : 'border-inkDivider'}`}>
                {p.items.map((it) => (
                  <View key={it} className="flex-row items-center gap-12">
                    <Image source={yellow ? asset.checkInk : asset.checkWhite} style={{ width: size.check, height: size.checkHeight }} />
                    <Text className={`font-medium text-action ${yellow ? 'text-ink' : 'text-white'}`}>{it}</Text>
                  </View>
                ))}
              </View>
              <View className="pt-64">
                <Button
                  label={p.cta}
                  variant={yellow ? 'primary' : 'outlineOnDark'}
                  size="plan"
                  full
                  onPress={() => onPlan(p.name)}
                />
              </View>
            </View>
          );
        })}
      </View>
      <View className="flex-row items-start gap-12">
        <Image source={asset.planNote} style={{ width: size.iconSmall, height: size.iconSmall }} contentFit="contain" />
        <View className="gap-4">
          <Text className="font-bold text-action text-white">Some tools need Project Pass or Studio</Text>
          <Text className="font-regular text-labelUi text-onDarkMuted">Deeper AI tools use credits. Manual compare and notes stay free.</Text>
        </View>
      </View>
    </View>
  );
}

const faqs = [
  ['Do I need my own project?', 'No. You can start with the café project and bring your own screen any time.'],
  ['What uses credits?', 'Only new AI requests. You see the price first; manual work is free.'],
  ['Will the AI redesign my work?', 'No. It gives feedback. You make the changes.'],
  ['What do I keep at the end?', 'Every version you made, why you chose one, and a lesson for next time.'],
];

/** Figma: FAQ (11125:39526 – 39540) */
function Faq() {
  return (
    <View className="gap-40 bg-paper px-32 pt-100 lg:px-64 xl:flex-row xl:justify-between xl:gap-72">
      <Text className="font-bold text-headline text-ink xl:w-column">Common{'\n'}questions</Text>
      <View className="border-b border-border xl:max-w-visual xl:flex-1">
        {faqs.map(([q, a]) => (
          <View key={q} className="gap-8 border-t border-border pb-28 pt-26">
            <Text className="font-bold text-h4 text-ink">{q}</Text>
            <Text className="font-regular text-bodyLarge text-secondaryText">{a}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function Cta({ onStart, onExample }: { onStart: () => void; onExample: () => void }) {
  return (
    <View className="items-center gap-24 overflow-hidden bg-paper px-32 pt-60 lg:px-64">
      <Text className="text-center font-bold text-cta text-ink">Try the café project first</Text>
      <Text className="font-regular text-leadSmall text-secondaryText">Keep your projects and versions in one place.</Text>
      <View className="flex-row flex-wrap justify-center gap-12 pt-12">
        <Button label="Create free account" size="hero" arrow onPress={onStart} />
        <Button label="Try the example project" size="hero" variant="outline" arrow onPress={onExample} />
      </View>
      <Fit width={size.page - 2 * space[64]} className="self-stretch">
        <CrewLineUp />
      </Fit>
    </View>
  );
}

function Footer({ onSection }: { onSection: (s: Section) => void }) {
  // Figma: Footer (11125:39783). Privacy and Contact have no prototype link yet.
  const links: [string, Section | null][] = [
    ['How it works', 'how'],
    ['Example project', 'example'],
    ['Plans', 'plans'],
    ['Privacy', null],
    ['Contact', null],
  ];
  return (
    <View className="gap-24 bg-ink px-32 py-48 lg:h-footerHeight lg:flex-row lg:items-center lg:justify-between lg:px-64 lg:py-0">
      <View className="gap-6">
        <Text className="font-bold text-footerBrand text-white">makemova</Text>
        <Text className="font-regular text-labelUi text-onDarkMuted">Project-based design learning</Text>
      </View>
      <View className="flex-row flex-wrap gap-32">
        {links.map(([l, s]) => (
          <Text key={l} onPress={s ? () => onSection(s) : undefined} className="font-medium text-labelUi text-white">
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}
