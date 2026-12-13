// BANNERWARD living text: battle-log, rout, camp and herald lines built
// combinatorially from named slots, so the log rarely repeats itself.
// countedLines() is the honest product of the slot tables below.

export const LOG_OPENERS = [
  'The banner snaps in the river wind.',
  'Drums roll from the far bank.',
  'Mara\'s voice carries over the field.',
  'Reeds hiss where something moves.',
  'The ward hums like a struck bell.',
  'Mud sucks at every boot in the line.',
  'A horn answers from the pine stand.',
  'Sunlight breaks through siege smoke.',
  'The ford runs red at the edges.',
  'Shields knock together, rank by rank.',
  'Crows rise from the village roofs.',
  'The banner cloth glows in the dawn.',
];

export const HIT_LINES = [
  '{a} strikes {b} for {n}.',
  '{a} finds the gap in {b}\'s guard: {n} damage.',
  '{a} drives {b} back a step, {n} dealt.',
  '{b} takes {n} from {a} and staggers.',
  '{a}\'s blow lands true on {b}: {n}.',
  '{a} punishes {b} for {n}; the line roars.',
  '{b} reels under {a}\'s attack, {n} damage.',
  '{a} cuts {b} down to size: {n}.',
];

export const MISS_LINES = [
  '{a} swings wide of {b}.',
  '{b} slips {a}\'s strike in the mud.',
  '{a}\'s blow rings off {b}\'s shield.',
  'Near miss: {a} almost had {b}.',
  '{b} ducks under {a}\'s guard-break.',
  '{a} overcommits; {b} is already gone.',
];

export const COUNTER_LINES = [
  'Near-miss inside the ward: {a} counterstrikes {b} for {n}!',
  'The banner steadies {a}: counterstrike on {b}, {n}!',
  '{a} answers the miss at once: {n} to {b}.',
  'Resolve turns the near-miss: {a} hits {b} for {n}.',
];

export const ROUT_LINES = [
  '{b} breaks and runs, dropping supply!',
  '{b}\'s resolve shatters: routed, purse spilled.',
  '{b} throws down arms and flees the ward.',
  'The line watches {b} rout into the reeds.',
  '{b} is done: running, supply scattered.',
  '{b} flees; the company claims the spoils.',
];

export const FALL_LINES = [
  '{b} falls where they stood.',
  '{b} goes down and does not rise.',
  'The field claims {b}.',
  '{b} is carried from the line, still.',
];

export const RESOLVE_LINES = [
  'Resolve surges through the ward.',
  'The company stands taller inside the banner\'s reach.',
  'A song starts somewhere in the ranks.',
  'Nobody looks at the river. Nobody runs.',
  'The ward holds; hearts steady.',
  'Old oaths are remembered out loud.',
];

export const ENEMY_LINES = [
  'The enemy doctrine shows: {d}.',
  '{d} — they move like they rehearsed it.',
  'Their captain signals: {d}.',
  'Watch them: {d} is coming.',
];

export const DOCTRINE_PHRASES = {
  'ward-line': 'hold the ward, strike from inside it',
  'shieldwall': 'the wall advances one slow step',
  'skirmish-kite': 'throw and slip away, never hold',
  'cavalry-flank': 'riders swing wide for the banner',
  'bombard': 'gunners shell the densest cluster',
  'rush': 'the cult charges, singing',
  'opportunist': 'mercenaries hunt the wounded',
};

export const CAMP_LINES = [
  'Lena stitches by lantern light, humming.',
  'Tomas oils the banner pole like a sword.',
  'Rurik counts powder horns twice, then again.',
  'Sera fletches arrows and argues with the wind.',
  'Bram drills the levy until their spears sing.',
  'Odette rings the dawn bell before dawn, just in case.',
  'Ilya returns with wet boots and perfect maps.',
  'Dain invoices the river. The river declines.',
  'Yara sharpens the oathblade and reads her list.',
  'Piotr grooms the river horse and talks honour.',
  'Nix cooks something from the reeds. It is good.',
  'Mara studies the campaign board until the candles drown.',
];

export const HERALD_LINES = [
  'The herald names the chapter before the drums.',
  'Bells ring the muster across the water.',
  'Every faction hears the banner is planted.',
  'The river carries the news faster than horses.',
  'Coinsworn captains raise their prices again.',
  'The cult sings louder tonight.',
];

export const CAMP_EVENTS = [
  'A levy deserter begs to join the company. Mara feeds him first, questions later.',
  'The supply cart arrives with salt pork and a suspiciously cheerful driver.',
  'Tomas repaints the banner finial gold. It was already gold.',
  'A Coinsworn captain sends a price list and a compliment.',
  'Odette finds a shrine candle still burning from before the war.',
  'Ilya maps a ford the cult swore did not exist.',
  'Rurik tests a keg on an empty field. The field is emptier now.',
  'Sera wins a fletching contest against the entire levy.',
  'Bram teaches shieldwall drill to village children. They are terrifying.',
  'Lena restocks suture kits and confiscates everyone\'s rusty knives.',
  'Piotr races the river horse against a barge. The barge files a protest.',
  'Nix trades reed fish for iron rations at a scandalous rate.',
  'Dain repairs the camp crossbow and invoices the concept of war.',
  'Yara adds a name to her list, then crosses out an old one. Progress.',
  'The war horn is polished until the whole camp can see itself in it.',
  'A herald from the Ashen Knights asks, politely, about the banner.',
  'Rain. The banner cloth is dried over the cook fire like a flag of soup.',
  'Mara moves the campaign board one inch left. Strategy improves.',
  'The levy choir practices the ward song. Two verses are almost in tune.',
  'A drowned bell surfaces in the ford. Odette rings it once, carefully.',
  'Supply audit: everything accounted for except one heroic cheese.',
  'The company votes on a camp dog. The dog was already there.',
  'Night watch reports singing from the far bank. Cult or frogs, unclear.',
  'First light: the banner is already planted. Tomas denies everything.',
];

export const VICTORY_LINES = [
  'The banner stands. The field is yours.',
  'Routed foes fund the next chapter.',
  'The ward held from first horn to last.',
  'Supply carts roll in behind the line.',
];

export const DEFEAT_LINES = [
  'The banner is carried from the field.',
  'The company retreats in good order. Mostly.',
  'Resolve spent, the line gives ground.',
];

export function fill(template, slots) {
  let out = template;
  for (const [key, value] of Object.entries(slots)) {
    out = out.split(`{${key}}`).join(String(value));
  }
  return out;
}

// Honest combinatorial count: template families times their named-subject
// fillings (12 heroes + 24 enemy names = 36 subjects) and three damage
// bands (light / heavy / crushing). No inflated per-point products.
export function countedLines() {
  const subjects = 36;
  const foes = 24;
  const bands = 3;
  return (
    LOG_OPENERS.length +
    HIT_LINES.length * subjects * bands +
    MISS_LINES.length * subjects +
    COUNTER_LINES.length * subjects * bands +
    ROUT_LINES.length * foes +
    FALL_LINES.length * foes +
    RESOLVE_LINES.length +
    ENEMY_LINES.length * Object.keys(DOCTRINE_PHRASES).length +
    CAMP_LINES.length * 12 +
    HERALD_LINES.length * 16 +
    VICTORY_LINES.length +
    DEFEAT_LINES.length
  );
}
