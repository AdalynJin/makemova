import { CONTACT_EMAIL } from '@/lib/legal';

/** Figma: FAQ · Accordion (12039:91725). Shared by the scroll story and the stacked homepage. */
export const FAQS: [string, string][] = [
  ['Do I need my own project?', 'No. You can start with the café project and bring your own screen any time.'],
  ['Is Makemova an app I download?', "No. It runs in your browser on a computer. Phones aren't supported yet."],
  ['What uses credits?', 'Only new AI requests. You see the price first; manual work is free.'],
  ['Will the AI redesign my work?', 'No. It gives feedback. You make the changes.'],
  ['Who can see my screens?', "Only you. Your work isn't used to train AI."],
  ['What do I keep at the end?', 'Every version you made, why you chose one, and a lesson for next time.'],
  ['How do I delete my account?', `Email ${CONTACT_EMAIL} and we delete everything.`],
];
