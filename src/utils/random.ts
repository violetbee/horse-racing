/**
 * Random utilities isolated here so they can be mocked in unit tests.
 */

/** Inclusive random integer in [min, max]. */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/** Returns a new array containing `count` distinct elements from `source`. */
export function sampleUnique<T>(source: readonly T[], count: number): T[] {
  if (count > source.length) {
    throw new Error(
      `sampleUnique: requested ${count} items from a pool of ${source.length}.`,
    )
  }
  const pool = [...source]
  const result: T[] = []
  for (let i = 0; i < count; i += 1) {
    const idx = randomInt(0, pool.length - 1)
    const [picked] = pool.splice(idx, 1)
    if (picked !== undefined) result.push(picked)
  }
  return result
}
