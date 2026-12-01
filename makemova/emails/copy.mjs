// Copy for the four product emails, from Figma Week 11 "Team 6 · Product emails" (11777:60).
// Sentence case, no exclamation points, and every subject has to sound right read aloud.
//
// Placeholders
//   welcome, invite and reset are sent by Supabase Auth, which fills Go template tags:
//     {{ .ConfirmationURL }} one-time link · {{ .Email }} · {{ .Data.display_name }} name from sign-up ·
//     {{ .Data.invited_by }} inviter's name, when the invite passes it as data.
//   nudge is sent by the `nudge` Edge Function, which fills {{name}}, {{project}}, {{stage}},
//   {{lead}}, {{next}}, {{url}} and {{unsubscribe}} (HTML-escaped there).
//
// Not in code, unlike Figma: the "Email settings" and "Help" footer links (no page exists yet),
// and the reset panel's "Asked for" time (Supabase Auth templates have no timestamp).

// Supabase Auth's verify endpoint. Invite links go through it straight to /update-password,
// where the invited person chooses a password.
const AUTH_VERIFY = 'https://gwaivxkjhpueewvgtdmt.supabase.co/auth/v1/verify';

const inviter = (yes, no) => `{{ if .Data.invited_by }}${yes}{{ else }}${no}{{ end }}`;

export const emails = {
  welcome: {
    sender: 'Supabase Auth · Confirm signup',
    accent: 'mateOrange',
    mate: true,
    subject: 'Welcome to Makemova, confirm your email',
    preheader: 'Bring one screen and one question. We start there.',
    eyebrow: 'Welcome',
    headline: 'Bring one screen. Ask about one decision.',
    body: [
      '{{ if .Data.display_name }}Hi {{ .Data.display_name }}, thanks{{ else }}Thanks{{ end }} for joining Makemova.',
      'Confirm your email and you can start your first project. Bring a screen, pick one decision, and get critique on just that.',
    ],
    steps: {
      title: 'How a project goes',
      items: [
        ['Brief', 'Pick one screen and one question.'],
        ['Make', 'Get critique, or compare two versions.'],
        ['Revise', 'Change one thing and save it as a new version.'],
        ['Reflect', 'Save why you chose it.'],
      ],
    },
    button: { label: 'Confirm email', url: '{{ .ConfirmationURL }}' },
    notes: [
      'Your screens and notes stay private to your account.',
      'This link works for one hour. If you didn’t sign up, ignore this email.',
    ],
    why: 'You’re getting this because someone signed up for Makemova with this address.',
  },

  invite: {
    sender: 'Supabase Auth · Invite user',
    accent: 'mateOrange',
    subject: inviter('{{ .Data.invited_by }} invited you to Makemova', 'You’re invited to Makemova'),
    preheader: 'Critique on one design decision at a time.',
    eyebrow: 'Invite',
    headline: inviter('{{ .Data.invited_by }} invited you to Makemova', 'You’re invited to Makemova'),
    body: [
      'Makemova gives you critique on one design decision at a time, then saves why you chose it.',
      'The link already knows your email. You only choose a password.',
    ],
    panel: [
      { label: 'Invited by', value: '{{ .Data.invited_by }}', when: '.Data.invited_by' },
      { label: 'Your email', value: '{{ .Email }}' },
      { label: 'Your projects', value: `Private to you.${inviter(' {{ .Data.invited_by }} can’t see them.', ' Nobody else can see them.')}` },
    ],
    button: {
      label: 'Accept invite',
      url: `${AUTH_VERIFY}?token={{ .TokenHash }}&type=invite&redirect_to={{ .SiteURL }}/update-password`,
    },
    notes: [`If the link expires, ask ${inviter('{{ .Data.invited_by }}', 'whoever invited you')} to send a new one.`],
    why: `You’re getting this because ${inviter('{{ .Data.invited_by }}', 'someone')} invited {{ .Email }} to Makemova.`,
  },

  nudge: {
    sender: 'nudge Edge Function · one reminder',
    accent: 'opusYellow',
    subject: 'Pick up {{project}} where you left off',
    preheader: 'You’re at {{stage}}. One small step left.',
    eyebrow: '{{project}}',
    headline: 'Pick up where you left off',
    body: ['Hi {{name}}, {{lead}}'],
    project: true, // panel: Project, stage row, Next step
    button: { label: 'Open project', url: '{{url}}' },
    notes: ['This is the only reminder for this project. After this, we stay quiet.'],
    why: 'You’re getting this because you have an unfinished project on Makemova.',
    links: [{ label: 'Turn off reminders', url: '{{unsubscribe}}' }],
  },

  reset: {
    sender: 'Supabase Auth · Reset password',
    accent: 'border',
    subject: 'Reset your Makemova password',
    preheader: 'The link works for one hour.',
    eyebrow: 'Password',
    headline: 'Choose a new password',
    body: ['Someone asked to reset the password for {{ .Email }}. If that was you, choose a new one below.'],
    panel: [
      { label: 'Account', value: '{{ .Email }}' },
      { label: 'Link works for', value: 'One hour' },
    ],
    button: { label: 'Choose new password', url: '{{ .ConfirmationURL }}' },
    notes: ['Didn’t ask for this? Ignore it and your password stays the same.'],
    why: 'You’re getting this because someone asked to reset the password on your Makemova account.',
  },
};

export const tagline = 'Makemova · Know why your design works';

/** Nudge copy by the stage the project stopped at. The function fills {{lead}} and {{next}} from here. */
export const nudgeStages = {
  Brief: {
    lead: 'your brief is started. One small step is left before you bring your screen.',
    next: 'Write who the screen is for, then add your screen.',
  },
  Make: {
    lead: 'your screen is in. One small step is left before you get critique.',
    next: 'Pick one decision and ask for critique on it.',
  },
  Revise: {
    lead: 'your critique is saved. One small step is left before you reflect.',
    next: 'Change one thing, then save it as a new version.',
  },
};

export const stageNames = ['Brief', 'Make', 'Revise', 'Reflect'];
