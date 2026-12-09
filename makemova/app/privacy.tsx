import { LegalPage } from '@/components/LegalPage';
import { privacy, privacyInShort } from '@/lib/legal';

/** Figma: CH00e · Privacy (Refined 12000:80358) */
export default function Privacy() {
  return (
    <LegalPage
      eyebrow="Privacy policy"
      title={['Your work stays', 'yours']}
      lead="What we keep, who can see it, and how to delete it. Short, because the rules are simple."
      inShort={privacyInShort}
      peek="privacy"
      sections={privacy}
    />
  );
}
