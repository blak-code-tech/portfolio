// Illustrative timing for equal-length jobs, independent of production metrics.
export const batchSize = 12

export function batchAt(seconds, workers) {
  const duration = Math.ceil(batchSize / workers)
  const finished = Math.min(seconds * workers, batchSize)
  const active = Math.min(workers, batchSize - finished)
  return { workers, duration, finished, active, waiting: batchSize - finished - active }
}
