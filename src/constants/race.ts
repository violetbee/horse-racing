/** Total horses available in the racing pool. */
export const TOTAL_HORSES = 20

/** Number of horses competing in each round. */
export const HORSES_PER_ROUND = 10

/** Distances, in meters, for each of the six scheduled rounds. */
export const ROUND_DISTANCES = [1200, 1400, 1600, 1800, 2000, 2200] as const

/** Number of rounds in a race program — derived for consistency. */
export const TOTAL_ROUNDS = ROUND_DISTANCES.length

/**
 * Twenty visually distinct colors, one per horse. These are intentionally
 * curated (not random hex) to guarantee uniqueness and good contrast on a
 * light track background.
 */
export const HORSE_COLORS: readonly string[] = [
  '#E6194B', // red
  '#3CB44B', // green
  '#FFE119', // yellow
  '#4363D8', // blue
  '#F58231', // orange
  '#911EB4', // purple
  '#42D4F4', // cyan
  '#F032E6', // magenta
  '#BFEF45', // lime
  '#FABED4', // pink
  '#469990', // teal
  '#DCBEFF', // lavender
  '#9A6324', // brown
  '#FFFAC8', // beige
  '#800000', // maroon
  '#AAFFC3', // mint
  '#808000', // olive
  '#FFD8B1', // apricot
  '#000075', // navy
  '#A9A9A9', // grey
]

/**
 * Pool of historical figures from computing — used as horse names. Provides
 * recognizable, deterministic names without polluting state with a name
 * generator.
 */
export const HORSE_NAMES: readonly string[] = [
  'Ada Lovelace',
  'Grace Hopper',
  'Margaret Hamilton',
  'Joan Clarke',
  'Katherine Johnson',
  'Hedy Lamarr',
  'Annie Easley',
  'Dorothy Vaughan',
  'Mary Jackson',
  'Frances Allen',
  'Barbara Liskov',
  'Radia Perlman',
  'Sophie Wilson',
  'Jean Bartik',
  'Lynn Conway',
  'Karen Spärck Jones',
  'Shafi Goldwasser',
  'Carol Shaw',
  'Roberta Williams',
  'Limor Fried',
]

/** Animation tuning — multiplier applied to the simulated finish time. */
export const ANIMATION_TIME_SCALE = 0.4

/** Animation tuning — base seconds-per-meter for a worst-condition horse. */
export const BASE_SECONDS_PER_METER = 0.01

/**
 * Fraction of finish-time variation contributed by condition. Higher means
 * condition matters more relative to randomness.
 */
export const CONDITION_IMPACT = 0.4

/** Maximum per-race random variance applied to each horse, +/- this value. */
export const RACE_VARIANCE = 0.1
