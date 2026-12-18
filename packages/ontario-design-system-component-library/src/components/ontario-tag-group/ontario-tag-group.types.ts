export const tagGroupHeadingLevelDefinitions = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;
export type TagGroupHeadingLevel = (typeof tagGroupHeadingLevelDefinitions)[number];

// How long a dismissed tag is remembered while waiting for the consumer to remove it.
export const DISMISS_EXPIRY_MS = 1000;

// How long a removal announcement stays in the live region before it is cleared, so a repeat is still announced.
export const STATUS_EXPIRY_MS = 7000;
