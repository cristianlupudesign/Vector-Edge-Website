/**
 * THE RANK — site configuration.
 *
 * Everything you need to fill in after launch lives in this one file.
 * Search for "TODO" to find each placeholder.
 *
 * Secrets (API keys) do NOT go here. They go in GitHub → Settings →
 * Secrets and variables → Actions. See README.md → "Where each key goes".
 *
 * The weekly automation never edits this file.
 */

export const SITE = {
  name: 'The Rank',
  url: 'https://therank.uk',
  tagline: 'The London PCO driver’s weekly edge',
  description:
    'Straight-talking guides, a real earnings calculator and a free weekly briefing for London PCO drivers on Uber, Bolt and FREENOW.',
  locale: 'en_GB',
  lang: 'en-GB',
  themeColor: '#121417',
  /** TODO: set your public contact address once the mailbox exists. */
  contactEmail: 'hello@therank.uk',
  /** Used in the copyright line and Organization JSON-LD. */
  publisher: 'The Rank',
} as const;

export const NEWSLETTER = {
  /**
   * TODO: Beehiiv embed/subscribe form action URL.
   * Beehiiv → Grow → Subscribe forms → create a form → copy the form action URL
   * (looks like https://embeds.beehiiv.com/... or https://<pub>.beehiiv.com/subscribe).
   * While this is empty, forms show a "sign-up opens soon" note instead of posting.
   */
  formAction: '',
  /** Name of the email field the form posts. Beehiiv uses "email". */
  emailField: 'email',
  /** TODO: public Beehiiv publication URL (for "read past issues in your browser"). */
  publicUrl: '',
  /** TODO: Beehiiv survey link or form for reader tips and stories. Empty = falls back to email. */
  submissionUrl: '',
  sendDay: 'Thursday',
} as const;

export const SOCIAL = {
  /** TODO: handles without the @. Leave empty to hide the link. */
  instagram: '',
  tiktok: '',
  youtube: '',
  facebook: '',
  x: '',
} as const;

export const AFFILIATE = {
  /** Awin publisher ID once approved — TODO. Used only for building tracking links. */
  awinPublisherId: '',
} as const;

export const AMAZON = {
  /**
   * Master switch for Amazon buy buttons on Driver Kit pages.
   * Keep OFF until you've joined Amazon Associates UK and have traffic:
   * Associates accounts close if they don't make 3 qualifying sales in the first 180 days.
   */
  AMAZON_ENABLED: false,
  /** TODO: your Associates tracking tag, e.g. "therank-21". */
  tag: 'TODO-21',
} as const;

export const VIDEO = {
  /**
   * Text-to-speech provider for the weekly video voiceover.
   * 'elevenlabs' | 'openai' | 'google' | 'none'
   * The API key goes in the TTS_API_KEY repo secret, never here.
   * With 'none' (or no key) the video renders captions-only.
   */
  TTS_PROVIDER: 'elevenlabs' as 'elevenlabs' | 'openai' | 'google' | 'none',
  /** Voice ID / name for the provider. TODO: pick a natural UK voice. */
  TTS_VOICE: '',
} as const;

export const FEATURES = {
  /** Break spots map — route exists at /breaks/ but is hidden from navigation until true. */
  breaksMap: false,
  /** Show the "Install the app" prompt on the home page. */
  installPrompt: true,
} as const;

export const ANALYTICS = {
  /**
   * TODO (optional): cookie-free analytics domain, e.g. Plausible or GoatCounter.
   * Leave empty for no analytics. If you add a cookie-based tool you must update
   * /privacy/ and add a consent banner first.
   */
  plausibleDomain: '',
} as const;
