// Copy for the product emails, from Figma Week 11 "Team 6 · Product emails" (11777:60), Dec 10 single-card format.
// Sentence case, no exclamation points, and every subject has to sound right read aloud.
//
// Who sends what
//   Supabase Auth (Go template tags, pushed by emails/push-auth-templates.mjs):
//     welcome  = Confirm signup · invite = Invite user · reset = Reset password · changed = Password changed
//     {{ .ConfirmationURL }} one-time link · {{ .Email }} · {{ .SiteURL }} · {{ .Data.display_name }} name from
//     sign-up · {{ .Data.invited_by }} inviter's name, when the invite passes it as data.
//   The `nudge` Edge Function fills {{name}}, {{project}}, {{step}}, {{lead}}, {{preheader}}, {{next}}, {{url}}
//   and {{unsubscribe}} (HTML-escaped there).
//   weekly, credits and pass are Planned in Figma: built here as templates, nothing sends them yet. Their
//   {{placeholders}} are for whatever function sends them later.
//
// Not in code, unlike Figma: the nudge's "Your last decision" lines (the function doesn't read decisions yet),
// and the card's soft coloured glow (most email clients drop box-shadow, so the card keeps only its Ash edge).

// Supabase Auth's verify endpoint. Invite links go through it straight to /update-password,
// where the invited person chooses a password.
const AUTH_VERIFY = 'https://gwaivxkjhpueewvgtdmt.supabase.co/auth/v1/verify';
const HELLO = 'hello@makemova.design';

const inviter = (yes, no) => `{{ if .Data.invited_by }}${yes}{{ else }}${no}{{ end }}`;
// "Hi Maya," from the sign-up name; "Hi there," without one.
const hiAuth = '{{ if .Data.display_name }}Hi {{ .Data.display_name }},{{ else }}Hi there,{{ end }}';

// Footer links. There is no email settings page yet, so "Email settings" and "Help" both write to the team.
const help = { label: 'Help', url: `mailto:${HELLO}?subject=Help` };
const settings = { label: 'Email settings', url: `mailto:${HELLO}?subject=Email%20settings` };

export const emails = {
  welcome: {
    crew: 'mate',
    subject: 'Welcome to Makemova, confirm your email',
    preheader: 'Here’s how a project goes.',
    title: 'Confirm your email to start your first project',
    hi: hiAuth,
    line: 'Here’s how a project goes.',
    steps: [
      'Bring one screen and say what you want people to do.',
      'Ask one question about it and get feedback.',
      'Change it in your design tool and upload the new version.',
      'Save why you changed it, so you can look back later.',
    ],
    button: { label: 'Confirm email', url: '{{ .ConfirmationURL }}' },
    note: 'The link works for one hour. If you didn’t sign up, ignore this email.',
    why: 'You’re getting this because someone signed up for Makemova with this address.',
    links: [settings, help],
  },

  reset: {
    crew: 'plain', // account emails have no characters
    subject: 'Reset your Makemova password',
    preheader: 'The link works for one hour.',
    title: 'Choose a new password',
    hi: hiAuth,
    line: 'Your current password stays the same until you save a new one.',
    button: { label: 'Choose new password', url: '{{ .ConfirmationURL }}' },
    note: 'The link works for one hour. Didn’t ask for this? Ignore it and nothing changes.',
    why: 'You’re getting this because someone asked to reset the password on your Makemova account.',
    links: [settings, help],
  },

  changed: {
    crew: 'plain',
    subject: 'Your Makemova password was changed',
    preheader: 'If that was you, you’re all set.',
    title: 'Your password was changed',
    hi: hiAuth,
    line: 'If that was you, you’re all set. If not, [[reset it now|{{ .SiteURL }}/reset-password]] so no one else can get in.',
    why: `The password for {{ .Email }} changed. Questions? Write to ${HELLO}.`,
    links: [settings, help],
  },

  invite: {
    crew: 'versa',
    subject: inviter('{{ .Data.invited_by }} invited you to Makemova', 'You’re invited to Makemova'),
    preheader: inviter('{{ .Data.invited_by }} uses Makemova to get feedback on design decisions.', 'Makemova helps you get feedback on design decisions.'),
    title: inviter('{{ .Data.invited_by }} invited you to Makemova', 'You’re invited to Makemova'),
    hi: hiAuth,
    line: `${inviter('{{ .Data.invited_by }} uses Makemova', 'Makemova helps you')} to get feedback on design decisions. Accept to start your own projects. They stay private to you.`,
    button: {
      label: 'Accept invite',
      url: `${AUTH_VERIFY}?token={{ .TokenHash }}&type=invite&redirect_to={{ .SiteURL }}/update-password`,
    },
    note: `If the link expires, ask ${inviter('{{ .Data.invited_by }}', 'whoever invited you')} to send a new one.`,
    why: `You’re getting this because ${inviter('{{ .Data.invited_by }}', 'someone')} invited {{ .Email }} to Makemova.`,
    links: [settings, help],
  },

  nudge: {
    crew: 'plain',
    subject: 'Pick up {{project}} where you left off',
    preheader: '{{preheader}}',
    title: 'Next for {{project}}:',
    highlight: '{{step}}', // Opus yellow marker on the title's key words
    hi: 'Hi {{name}},',
    line: '{{lead}}',
    panel: { kind: 'note', next: { label: 'Next', value: '{{next}}' } },
    button: { label: 'Open project', url: '{{url}}' },
    note: 'This is the only reminder for this project. After this, we stay quiet.',
    why: 'You’re getting this because you have an unfinished project on Makemova.',
    links: [{ label: 'Turn off reminders', url: '{{unsubscribe}}' }, help],
  },

  weekly: {
    crew: 'arti',
    subject: 'Your weekly design practice: {{principle}}',
    preheader: 'One principle and one small change to try this week.',
    title: 'One principle to try this week',
    hi: 'Hi {{name}},',
    line: '{{lead}}',
    panel: {
      kind: 'note',
      label: 'This week’s principle · {{principle_name}}',
      strong: '{{principle_line}}',
      next: { label: 'Try it on your screen', value: '{{try_it}}' },
    },
    button: { label: 'Try the café project', url: '{{url}}' },
    note: 'A short weekly note, with one principle and one thing to try.',
    why: 'You’re receiving this weekly learning note because you opted in to Makemova updates.',
    links: [{ label: 'Unsubscribe', url: '{{unsubscribe}}' }, help],
  },

  credits: {
    crew: 'opus',
    subject: 'You have {{credits}} credits left',
    preheader: 'You can keep working either way.',
    title: '{{credits}} credits left, enough for one critique',
    hi: 'Hi {{name}},',
    line: 'You can keep working either way. Comparing, revising and saving your reasons are free.',
    panel: { kind: 'credits', number: '{{credits}}', label: 'credits left', note: 'One AI critique uses 5.' },
    after: 'If you need more, a Project Pass is $19 once and includes 4 critiques for one project. Studio is $12 a month with 400 credits.',
    button: { label: 'See plans', url: '{{url}}' },
    why: 'You’re getting this because your Makemova credits are running low.',
    links: [settings, help],
  },

  pass: {
    crew: 'opus',
    subject: 'Your Project Pass is ready',
    preheader: 'Your 4 critiques are ready to use.',
    title: 'Your Project Pass is ready',
    hi: 'Hi {{name}},',
    line: 'Thanks for backing Makemova. Your 4 critiques are ready to use.',
    panel: {
      kind: 'receipt',
      item: 'Project Pass',
      price: '{{price}}',
      rows: [
        { label: 'Paid', value: '{{paid}}' },
        { label: 'Account', value: '{{email}}' },
      ],
    },
    after: 'It covers every stage, including revisions and reflection. If you need more, we’ll show the price before you start.',
    button: { label: 'Open My projects', url: '{{url}}' },
    note: `Questions about a charge? Write to ${HELLO}.`,
    why: 'You’re getting this because you bought a Project Pass on Makemova.',
    links: [settings, help],
  },
};

export const signOff = ['Thanks,', 'The Makemova team'];

/** Nudge copy by the stage the project stopped at. The function fills {{step}}, {{lead}}, {{preheader}} and {{next}} from here. */
export const nudgeStages = {
  Brief: {
    step: 'add your screen',
    preheader: 'You stopped at Brief.',
    lead: 'You stopped at Brief, so here’s where you left it.',
    next: 'Write who the screen is for, then add your screen.',
  },
  Make: {
    step: 'ask for critique',
    preheader: 'Brief is done. You stopped at Make.',
    lead: 'Brief is done. You stopped at Make, so here’s where you left it.',
    next: 'Pick one decision and ask for critique on it.',
  },
  Revise: {
    step: 'upload a new version',
    preheader: 'Brief and Make are done. You stopped at Revise.',
    lead: 'Brief and Make are done. You stopped at Revise, so here’s where you left it.',
    next: 'Change one thing, then save it as a new version.',
  },
};
