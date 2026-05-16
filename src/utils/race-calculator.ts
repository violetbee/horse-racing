import {
  ANIMATION_TIME_SCALE,
  BASE_SECONDS_PER_METER,
  CONDITION_IMPACT,
  RACE_VARIANCE,
} from '@/constants/race'

/**
 * Compute a simulated finish time, in seconds, for a horse running a race.
 *
 * The formula is intentionally simple and deterministic given the same RNG:
 *
 *   time = distance * BASE_SECONDS_PER_METER * conditionFactor * variance
 *
 * - conditionFactor maps a 1-100 condition to a multiplier centered around 1,
 *   where condition 100 finishes faster than condition 1.
 * - variance applies a small per-race random factor so identical conditions
 *   don't tie every time.
 *
 * @param condition Horse condition score, 1-100.
 * @param distance Race distance in meters.
 * @param rng Optional RNG override, mostly useful for testing.
 */
export function calculateFinishTime(
  condition: number,
  distance: number,
  rng: () => number = Math.random,
): number {
  const normalizedCondition = clamp(condition, 1, 100) / 100
  // condition 0 -> 1 + CONDITION_IMPACT/2, condition 100 -> 1 - CONDITION_IMPACT/2
  const conditionFactor = 1 + CONDITION_IMPACT / 2 - normalizedCondition * CONDITION_IMPACT
  const variance = 1 - RACE_VARIANCE + rng() * (RACE_VARIANCE * 2)
  return distance * BASE_SECONDS_PER_METER * conditionFactor * variance
}

/**
 * Convert a simulated race time to an animation duration in milliseconds.
 * Decoupled from {@link calculateFinishTime} so the visual pace can be tuned
 * without affecting the race ordering logic.
 */
export function toAnimationMs(simulatedSeconds: number): number {
  return simulatedSeconds * ANIMATION_TIME_SCALE * 1000
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}
