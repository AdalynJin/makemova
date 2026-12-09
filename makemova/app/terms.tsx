import { LegalPage } from '@/components/LegalPage';
import { terms, termsInShort } from '@/lib/legal';

/** Figma: CH00f · Terms (Refined 12002:81860) */
export default function Terms() {
  return (
    <LegalPage
      eyebrow="Terms of service"
      title={['How Makemova works', 'with you']}
      lead="The short version: bring your work, keep it yours, and use the AI as a second opinion."
      inShort={termsInShort}
      peek="terms"
      sections={terms}
    />
  );
}
