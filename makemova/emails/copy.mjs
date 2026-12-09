// Copy for the four product emails, from Figma Week 11 "Team 6 · Product emails" (11777:60), Dec 8 letter format.
// Sentence case, no exclamation points, and every subject has to sound right read aloud.
//
// Placeholders
//   welcome, invite and reset are sent by Supabase Auth, which fills Go template tags:
//     {{ .ConfirmationURL }} one-time link · {{ .Email }} · {{ .Data.display_name }} name from sign-up ·
//     {{ .Data.invited_by }} inviter's name, when the invite passes it as data.
//   nudge is sent by the `nudge` Edge Function, which fills {{name}}, {{project}}, {{step}}, {{lead}},
//   {{preheader}}, {{next}}, {{url}} and {{unsubscribe}} (HTML-escaped there).
//
// Not in code, unlike Figma: the "Email settings" and "Help" footer links (no page exists yet), and the nudge's
// "Your last decision" panel (the function doesn't read decisions yet), so its panel shows only "Next".

// Supabase Auth's verify endpoint. Invite links go through it straight to /update-password,
// where the invited person chooses a password.
const AUTH_VERIFY = 'https://gwaivxkjhpueewvgtdmt.supabase.co/auth/v1/verify';

const inviter = (yes, no) => `{{ if .Data.invited_by }}${yes}{{ else }}${no}{{ end }}`;
// "Hi Maya," from the sign-up name; "Hi there," without one.
const hiAuth = '{{ if .Data.display_name }}Hi {{ .Data.display_name }},{{ else }}Hi there,{{ end }}';

export const emails = {
  welcome: {
    crew: true,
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
  },

  invite: {
    crew: true,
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
  },

  nudge: {
    crew: true,
    subject: 'Pick up {{project}} where you left off',
    preheader: '{{preheader}}',
    title: 'Next for {{project}}:',
    highlight: '{{step}}', // Opus yellow marker on the title's key words
    hi: 'Hi {{name}},',
    line: '{{lead}}',
    panel: [{ label: 'Next', value: '{{next}}' }],
    button: { label: 'Open project', url: '{{url}}' },
    note: 'This is the only reminder for this project. After this, we stay quiet.',
    why: 'You’re getting this because you have an unfinished project on Makemova.',
    links: [{ label: 'Turn off reminders', url: '{{unsubscribe}}' }],
  },

  reset: {
    crew: false, // account emails have no characters
    subject: 'Reset your Makemova password',
    preheader: 'The link works for one hour.',
    title: 'Choose a new password',
    hi: hiAuth,
    line: 'Your current password stays the same until you save a new one.',
    button: { label: 'Choose new password', url: '{{ .ConfirmationURL }}' },
    note: 'The link works for one hour. Didn’t ask for this? Ignore it and nothing changes.',
    why: 'You’re getting this because someone asked to reset the password on your Makemova account.',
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
