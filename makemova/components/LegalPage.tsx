import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';

import { CrewMosaic } from '@/components/CrewMosaic';
import { Footer } from '@/components/Footer';
import { PublicNav } from '@/components/PublicNav';
import { LEGAL_UPDATED, type LegalPoint, type LegalSection } from '@/lib/legal';
import { alpha, asset, legalCardShadow } from '@/lib/ui';
import { breakpoint, color, opacity, radius, size, space } from '@/tokens';

type Props = {
  /** The pill above the title, e.g. "Privacy policy". */
  eyebrow: string;
  /** Two lines; the second sits on the yellow highlight. */
  title: [string, string];
  lead: string;
  /** Three "In short" points: Mate, Versa and Arti marks. */
  inShort: LegalPoint[];
  sections: LegalSection[];
  /** Which Mate peeks over the In short card: the lock (privacy) or the pencil (terms). */
  peek: 'privacy' | 'terms';
};

const WEB = Platform.OS === 'web';

/** The crew shape beside an "In short" point: Mate's circle, Versa's triangle, Arti's square. */
function Mark({ mark }: { mark: LegalPoint['mark'] }) {
  const box = size.legalMark;
  if (mark === 'versa') {
    const [left, top, w, h] = size.legalTriangle;
    return (
      <View style={{ width: box, height: box }}>
        <View
          style={{
            position: 'absolute',
            left,
            top,
            width: 0,
            height: 0,
            borderLeftWidth: w / 2,
            borderRightWidth: w / 2,
            borderTopWidth: h,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderTopColor: color.versaPink,
          }}
        />
      </View>
    );
  }
  return (
    <View
      style={{
        width: box,
        height: box,
        borderRadius: mark === 'mate' ? box / 2 : radius[6],
        backgroundColor: mark === 'mate' ? color.mateOrange : color.artiBlue,
      }}
    />
  );
}

/**
 * Figma: CH00e · Privacy and CH00f · Terms v2 (Refined 12000:80358, 12002:81860).
 * Hero on the crew mosaic fading to paper: eyebrow pill, two-line title with the second line on the yellow mark,
 * lead and date; the "In short" card with Mate peeking over its top edge. Below: "On this page" and the numbered sections.
 */
export function LegalPage({ eyebrow, title, lead, inShort, sections, peek }: Props) {
  const scroll = useRef<ScrollViewInstance>(null);
  const body = useRef(0);
  const tops = useRef<number[]>([]);
  const [active, setActive] = useState(0);
  // Wide screens: "On this page" stays put on the left while the sections scroll past it.
  const { width } = useWindowDimensions();
  const pinned = WEB && width >= breakpoint.xl;

  const onScroll = (y: number) => {
    const at = y - body.current + space[120];
    let current = 0;
    tops.current.forEach((top, i) => {
      if (top <= at) current = i;
    });
    if (current !== active) setActive(current);
  };
  const jump = (i: number) => scroll.current?.scrollTo({ y: body.current + (tops.current[i] ?? 0), animated: true });

  const [bleed, markTop, markHeight] = size.legalHighlight;
  const fade = WEB
    ? ({ backgroundImage: `linear-gradient(to bottom, ${alpha(color.paper, 0)}, ${color.paper})` } as object)
    : { backgroundColor: alpha(color.paper, opacity.scrim) };

  return (
    <View className="flex-1 bg-paper">
      <PublicNav variant="home" onHome={() => router.push('/')} />
      <ScrollView ref={scroll} className="flex-1" scrollEventThrottle={32} onScroll={(e) => onScroll(e.nativeEvent.contentOffset.y)}>
        {/* Hero */}
        <View
          className="gap-48 overflow-hidden bg-paper px-32 pb-48 pt-120 lg:px-64 xl:flex-row xl:items-start xl:justify-between xl:pb-0"
          style={{ minHeight: size.legalHero }}
        >
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: size.legalHeroField }}>
            <CrewMosaic opacity={opacity.patternWelcome} originY={size.homeNavHeight} />
          </View>
          <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }, fade]} />

          <View className="items-start">
            <View className="flex-row items-center gap-8 rounded-pill border border-border bg-white py-8 pl-14 pr-16">
              <View style={{ width: space[8], height: space[8], borderRadius: space[4], backgroundColor: color.mateOrange }} />
              <Text className="font-medium text-labelUi text-ink">{eyebrow}</Text>
            </View>
            <View accessible accessibilityRole="header" accessibilityLabel={title.join(' ')} className="mt-26">
              <Text className="font-bold text-legalTitle text-ink">{title[0]}</Text>
              <View className="self-start">
                <View
                  style={{ position: 'absolute', left: bleed, right: bleed, top: markTop, height: markHeight, borderRadius: radius[18], backgroundColor: color.opusYellow }}
                />
                <Text className="font-bold text-legalTitle text-ink">{title[1]}</Text>
              </View>
            </View>
            <Text className="mt-32 font-regular text-lead text-secondaryText" style={{ maxWidth: size.legalLead }}>
              {lead}
            </Text>
            <Text className="mt-30 font-medium text-labelUi text-secondaryText">Last updated {LEGAL_UPDATED}</Text>
          </View>

          <View className="mt-36 xl:mt-38" style={{ width: size.legalCard, maxWidth: '100%' }}>
            <View className="gap-24 rounded-24 border border-border bg-white p-32" style={legalCardShadow}>
              <Text className="font-medium text-labelUi text-secondaryText">In short</Text>
              {inShort.map((p) => (
                <View key={p.title} className="flex-row gap-16">
                  <Mark mark={p.mark} />
                  <View className="flex-1 gap-4" style={{ maxWidth: size.legalCopy }}>
                    <Text className="font-semibold text-cardTitle text-ink">{p.title}</Text>
                    <Text className="font-regular text-body text-secondaryText">{p.body}</Text>
                  </View>
                </View>
              ))}
            </View>
            {/* Figma (Privacy 12145:84425, Terms 12149:84425): Mate alone peeks over the card's top edge, holding the page's prop. */}
            <Image
              accessibilityLabel=""
              source={peek === 'privacy' ? asset.peekMatePrivacy : asset.peekMateTerms}
              style={{ position: 'absolute', left: size.legalPeek[0], top: size.legalPeek[1], width: size.legalPeek[2], height: size.legalPeek[3] }}
              contentFit="contain"
            />
          </View>
        </View>

        {/* Body */}
        <View
          onLayout={(e) => (body.current = e.nativeEvent.layout.y)}
          className="gap-40 bg-paper px-32 pb-64 pt-40 lg:px-64 xl:flex-row xl:gap-0"
        >
          <View className="gap-14 xl:w-legalToc" style={pinned ? ({ position: 'sticky', top: space[40], alignSelf: 'flex-start' } as object) : undefined}>
            <Text className="font-medium text-labelUi text-secondaryText">On this page</Text>
            <View className="gap-12 self-start border-l border-border pl-14">
              {sections.map(({ heading }, i) => (
                <Pressable key={heading} accessibilityRole="link" onPress={() => jump(i)}>
                  {i === active && (
                    <View
                      style={{
                        position: 'absolute',
                        left: -space[14] - size.legalMarker[0] / 2,
                        top: 0,
                        width: size.legalMarker[0],
                        height: size.legalMarker[1],
                        backgroundColor: color.mateOrange,
                      }}
                    />
                  )}
                  <Text className={`text-bodyUi ${i === active ? 'font-semibold text-ink' : 'font-medium text-secondaryText'}`}>{heading}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <View style={{ width: size.legalSections, maxWidth: '100%' }}>
            {sections.map(({ heading, paragraphs }, i) => (
              <View
                key={heading}
                onLayout={(e) => (tops.current[i] = e.nativeEvent.layout.y)}
                className={`gap-10 pb-32 ${i === 0 ? '' : 'border-t border-border pt-28'}`}
              >
                <View className="flex-row items-baseline gap-14">
                  <Text className="font-semibold text-bodyUi text-mateOrange">{String(i + 1).padStart(2, '0')}</Text>
                  <Text accessibilityRole="header" className="flex-1 font-semibold text-legalHeading text-ink">
                    {heading}
                  </Text>
                </View>
                {paragraphs.map((p) => (
                  <Text key={p} className="font-regular text-legalBody text-ink">
                    {p}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        </View>
        <Footer />
      </ScrollView>
    </View>
  );
}
