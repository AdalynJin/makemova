/** Crew peek animations from AI Studio (WebP), by the names in tokens.peekArt. */
export const peekSource = {
  mateCreateAccount: require('@/assets/animations/mate-create-account.webp'),
  mateForgotPassword: require('@/assets/animations/mate-forgot-password.webp'),
  mateNewPassword: require('@/assets/animations/mate-new-password.webp'),
  matePasswordUpdated: require('@/assets/animations/mate-password-updated.webp'),
  mateResetEmailSent: require('@/assets/animations/mate-reset-email-sent.webp'),
  mateSignupEmailSent: require('@/assets/animations/mate-signup-email-sent.webp'),
  mateWelcomeBack: require('@/assets/animations/mate-welcome-back.webp'),
  mateDialogAdd: require('@/assets/animations/mate-dialog-add.webp'),
  mateDialogCareful: require('@/assets/animations/mate-dialog-careful.webp'),
  mateDialogFind: require('@/assets/animations/mate-dialog-find.webp'),
  mateDialogGuide: require('@/assets/animations/mate-dialog-guide.webp'),
  mateDialogNotes: require('@/assets/animations/mate-dialog-notes.webp'),
  mateDialogSaved: require('@/assets/animations/mate-dialog-saved.webp'),
  mateDialogTips: require('@/assets/animations/mate-dialog-tips.webp'),
  mateDialogVersions: require('@/assets/animations/mate-dialog-versions.webp'),
  mateContent: require('@/assets/animations/mate-content.webp'),
  matePeekDown: require('@/assets/animations/mate-peek-down.webp'),
  mateThinking: require('@/assets/animations/mate-thinking.webp'),
  mateWink: require('@/assets/animations/mate-wink.webp'),
  artiCompare: require('@/assets/animations/arti-compare.webp'),
  opusTips: require('@/assets/animations/opus-tips.webp'),
  opusTutorial: require('@/assets/animations/opus-tutorial.webp'),
  versaCritiqueSaved: require('@/assets/animations/versa-critique-saved.webp'),
  versaCritiqueFailed: require('@/assets/animations/versa-critique-failed.webp'),
  mateCreditsLowOops: require('@/assets/animations/mate-credits-low-oops.webp'),
  mateCreditsPlanIt: require('@/assets/animations/mate-credits-plan-it.webp'),
  matePlansLeadTheWay: require('@/assets/animations/mate-plans-lead-the-way.webp'),
} as const;

/** Exact Figma layers: keep the prop fixed while the lifted face breathes above it. */
export const peekLayerSource = {
  artiCompare: { body: require('@/assets/animations/arti-body-lifted.svg'), prop: require('@/assets/animations/arti-prop-lifted.svg') },
  versaCritiqueSaved: { body: require('@/assets/animations/versa-saved-body-lifted.svg'), prop: require('@/assets/animations/versa-saved-prop-lifted.svg') },
  versaCritiqueFailed: { body: require('@/assets/animations/versa-failed-body-lifted.svg'), prop: require('@/assets/animations/versa-failed-prop-lifted.svg') },
} as const;
