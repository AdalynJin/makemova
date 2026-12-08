/** Where people write to us, and how they delete their account (there is no in-app delete yet). */
export const CONTACT_EMAIL = 'hello@makemova.design';

/** One row on a legal page: a heading and its short paragraphs. */
export type LegalSection = { heading: string; paragraphs: string[] };

export const LEGAL_UPDATED = 'December 7, 2026';

/** One "In short" point: the crew shape beside it, a title and one line. */
export type LegalPoint = { mark: 'mate' | 'versa' | 'arti'; title: string; body: string };

/** Figma: CH00e · Privacy v2 · In short */
export const privacyInShort: LegalPoint[] = [
  { mark: 'mate', title: 'Private to you', body: 'No other Makemova user can open your projects.' },
  { mark: 'versa', title: 'Not used for training', body: 'Anthropic writes the feedback and does not train on your screens.' },
  { mark: 'arti', title: 'Delete any time', body: 'Remove a project, or ask us to delete your whole account.' },
];

/** Figma: CH00f · Terms v2 · In short */
export const termsInShort: LegalPoint[] = [
  { mark: 'mate', title: 'Your work is yours', body: 'You own what you upload and write. We only store it and send it to the critique.' },
  { mark: 'versa', title: 'AI is a second opinion', body: 'Feedback can be wrong. You decide what to change.' },
  { mark: 'arti', title: 'Stop any time', body: `Email ${CONTACT_EMAIL} and we delete your account.` },
];

/** Figma: CH00e · Privacy (Refined 11947:63097) */
export const privacy: LegalSection[] = [
  {
    heading: 'What we keep',
    paragraphs: [
      'Your email and name, so you can sign in.',
      'Your projects: the brief, the screens you upload, the feedback you get, and the reasons you save.',
      'How many credits you have used.',
    ],
  },
  {
    heading: 'Who can see it',
    paragraphs: [
      'Only you. Your projects are private to your account, and no other Makemova user can open them.',
      'We only look at your account if you ask us to help with a problem.',
    ],
  },
  {
    heading: 'When the AI reads your screen',
    paragraphs: [
      'When you ask for a critique, we send that screen and your brief to Claude, made by Anthropic, to write the feedback.',
      'Anthropic does not train its models on it. Nothing is sent until you choose to use credits.',
    ],
  },
  {
    heading: 'Services we use',
    paragraphs: [
      'Supabase stores your account, projects and screens. Anthropic writes the critique. Resend sends our emails. Netlify runs the website.',
      'We don’t sell your data, and there are no ads.',
    ],
  },
  {
    heading: 'Emails',
    paragraphs: [
      'We send the emails your account needs, like sign-in and password links, and a short reminder when a project is waiting for you.',
    ],
  },
  {
    heading: 'Delete your data',
    paragraphs: [
      'Delete a project from My projects, and its screens, feedback and notes go with it.',
      `To delete your whole account, email ${CONTACT_EMAIL} from the address you signed up with. We delete it within 30 days.`,
    ],
  },
  {
    heading: 'Questions',
    paragraphs: [`Write to ${CONTACT_EMAIL}. Two people read every message.`],
  },
];

/** Figma: CH00f · Terms (Refined 11947:63157) */
export const terms: LegalSection[] = [
  { heading: 'Your account', paragraphs: ['Use your own email, one account per person. You need to be 13 or older.'] },
  {
    heading: 'Your work is yours',
    paragraphs: [
      'You own everything you upload and write.',
      'You let us store it and send it to the AI critique so Makemova can work. Nothing more.',
    ],
  },
  {
    heading: 'Upload what you can share',
    paragraphs: ['Only upload screens you made or have the right to use, and leave out other people’s private details.'],
  },
  {
    heading: 'AI feedback is a suggestion',
    paragraphs: ['Critique comes from AI, and it can be wrong. You decide what to change.'],
  },
  {
    heading: 'Credits and plans',
    paragraphs: [
      'New AI critiques use credits, and you see the cost before you spend them. Manual work is always free.',
      'Checkout isn’t open yet, so nobody is charged today.',
    ],
  },
  {
    heading: 'A student project',
    paragraphs: [
      'Two students at ArtCenter College of Design build Makemova. Things may change, break or pause.',
      'If we ever shut it down, we’ll email you first so you can save your work.',
    ],
  },
  {
    heading: 'Ending your account',
    paragraphs: [
      `You can stop any time. Email ${CONTACT_EMAIL} and we’ll delete your account.`,
      'We may close accounts that misuse the service.',
    ],
  },
  {
    heading: 'Changes',
    paragraphs: ['If these terms change, we update the date on this page and email you when it matters.'],
  },
];
