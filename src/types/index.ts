/**
 * Domain model for a single horse competing in the race.
 */
export interface Horse {
  /** Stable identifier (1-based, matches generation order). */
  readonly id: number
  /** Display name. */
  readonly name: string
  /** Unique CSS color used for this horse's lane marker. */
  readonly color: string
  /** Stamina / fitness, 1 to 100. Higher means faster. */
  readonly condition: number
}

export type RoundStatus = 'pending' | 'running' | 'completed'

/**
 * A single scheduled round in the race program.
 */
export interface RaceRound {
  /** Zero-based index into the program. */
  readonly index: number
  /** Human-friendly lap number (1-based). */
  readonly lap: number
  /** Distance in meters. */
  readonly distance: number
  /** IDs of horses participating in this round, in lane order. */
  readonly horseIds: readonly number[]
  /** Lifecycle of the round. */
  status: RoundStatus
}

/**
 * Per-horse finish entry inside a round result.
 */
export interface RoundFinish {
  /** Final placement, 1 = winner. */
  readonly position: number
  /** Horse that finished here. */
  readonly horseId: number
  /** Simulated finish time in seconds. */
  readonly time: number
}

/**
 * Result of a completed round, populated when the round finishes.
 */
export interface RoundResult {
  readonly roundIndex: number
  readonly lap: number
  readonly distance: number
  readonly finishes: readonly RoundFinish[]
}

export type RaceStatus = 'idle' | 'running' | 'paused' | 'completed'
