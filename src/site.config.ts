const SITE_URL = process.env.SITE_URL || 'https://atsocy.com';

export const SITE = {
  title: 'ATSocy',
  description: 'ATSocy — collective action that transcends time and space.',
  tagline: 'Collective action that transcends time and space',
  url: SITE_URL,
  author: 'ATSocy',
  language: 'en',
} as const;

export const SOCIAL_PROFILES = {
  x: 'https://x.com/ATSocy',
  github: 'https://github.com/ATSocy',
  nostr: 'https://nostr.com/nprofile1qqstefhn3k2jdey9s3awpvuthd3vymu4660xvprzrs0s9rwsrcad79cn9kyvn',
} as const;
