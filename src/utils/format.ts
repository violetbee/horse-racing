/**
 * Returns the English ordinal form of a positive integer:
 * 1 → "1st", 2 → "2nd", 3 → "3rd", 4 → "4th", 11 → "11th", 21 → "21st".
 *
 * Used in the race UI to render lap headers consistently.
 */
export function ordinal(n: number): string {
  const suffix = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (suffix[(v - 20) % 10] ?? suffix[v] ?? 'th')
}
