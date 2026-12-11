export const tagGroupHeadingLevelDefinitions = ['h2', 'h3', 'h4'] as const;
export type TagGroupHeadingLevel = (typeof tagGroupHeadingLevelDefinitions)[number];

// How long a dismissed tag is remembered while waiting for the consumer to remove it.
export const DISMISS_EXPIRY_MS = 1000;
