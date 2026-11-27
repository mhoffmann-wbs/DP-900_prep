// Loads PGlite lazily and seeds the Brightspoke database once. Every lesson cell,
// exercise and check gets its own clone, so nothing a learner runs can affect
// another run. Import this module only from lazy pages and tests: PGlite is
// several megabytes.
import type { PGliteInterface } from '@electric-sql/pglite'
import { SEED_SQL } from './seed'

let seeded: Promise<PGliteInterface> | null = null

/** The seeded database every copy starts from. Never run learner SQL on it. */
function seedDatabase(): Promise<PGliteInterface> {
  seeded ??= (async () => {
    const { PGlite } = await import('@electric-sql/pglite')
    const db = await PGlite.create()
    await db.exec(SEED_SQL)
    return db
  })()
  seeded.catch(() => (seeded = null)) // let a later call retry after a failed load
  return seeded
}

/** A fresh copy of the seeded database. Close it when done. */
export async function freshDatabase(): Promise<PGliteInterface> {
  return (await seedDatabase()).clone()
}
