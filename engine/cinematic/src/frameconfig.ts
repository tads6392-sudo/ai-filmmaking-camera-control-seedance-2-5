// Frame configuration for this build. The browser bundle cannot read shell env vars, so the
// vertical (9:16) DNA-test frame lives here and every module reads it.
// Shipped default is the repo's landscape: { aspect: 2.39, w: 1920, h: 1080 }.
export const FRAME = { aspect: 0.5625, w: 1080, h: 1920 };
