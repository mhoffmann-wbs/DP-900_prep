// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { masteryOf } from './readiness'
import {
  exportProgress,
  getProgress,
  importProgress,
  recordAnswer,
  recordDrillRound,
  recordExerciseCheck,
  recordMockResult,
  reloadProgress,
  resetProgress,
  resetWalkthrough,
  setDeNoticeDismissed,
  setExerciseCode,
  setExtended,
  setLang,
  setLessonRead,
  setWalkthroughStep,
} from './store'

beforeEach(() => {
  localStorage.clear()
  resetProgress()
})

describe('progress store', () => {
  it('records attempts with a streak that a wrong answer resets', () => {
    recordAnswer('2.1-001', true, 1)
    recordAnswer('2.1-001', true, 2)
    expect(getProgress().items['2.1-001']).toMatchObject({ attempts: 2, correct: 2, streak: 2 })
    recordAnswer('2.1-001', false, 3)
    expect(getProgress().items['2.1-001']).toMatchObject({ attempts: 3, correct: 2, streak: 0, lastCorrect: false })
  })

  it('persists to localStorage and survives a reload', () => {
    recordAnswer('1.1-001', true)
    setExtended('extendedInMock', false)
    reloadProgress()
    expect(getProgress().items['1.1-001']?.attempts).toBe(1)
    expect(getProgress().extendedInMock).toBe(false)
  })

  it('starts with the extended kinds on', () => {
    expect(getProgress()).toMatchObject({ extendedInPractice: true, extendedInMock: true })
  })

  it('discards unreadable or other-version data', () => {
    localStorage.setItem('dp900:progress', '{not json')
    reloadProgress()
    expect(getProgress().items).toEqual({})
    localStorage.setItem('dp900:progress', JSON.stringify({ version: 99, items: { a: 1 } }))
    reloadProgress()
    expect(getProgress().items).toEqual({})
  })

  it('upgrades older data in storage and in imports', () => {
    const v1 = { version: 1, extendedInPractice: false, extendedInMock: true, items: {}, mockResults: [], lessonsRead: ['1.1'] }
    localStorage.setItem('dp900:progress', JSON.stringify(v1))
    reloadProgress()
    expect(getProgress()).toMatchObject({ version: 5, extendedInPractice: false, lessonsRead: ['1.1'], drills: {}, drillMisses: [], cards: {}, myCards: [], exercises: {}, walkthroughs: {}, lang: 'en', deNoticeDismissed: false })
    resetProgress()
    importProgress(JSON.stringify({ app: 'dp-900-prep', progress: v1 }))
    expect(getProgress()).toMatchObject({ version: 5, lessonsRead: ['1.1'], drillMisses: [], decks: [], exercises: {}, walkthroughs: {}, lang: 'en' })
  })

  it('stores the language and the German note across reloads', () => {
    setLang('de')
    setDeNoticeDismissed(true)
    reloadProgress()
    expect(getProgress()).toMatchObject({ lang: 'de', deNoticeDismissed: true })
  })

  it('keeps the best drill round and the cards still missed', () => {
    recordDrillRound('d', { correct: 3, total: 4, streak: 2, missed: ['d-01'], hit: ['d-02', 'd-03', 'd-04'] }, 1)
    recordDrillRound('d', { correct: 1, total: 2, streak: 1, missed: ['d-02'], hit: ['d-01'] }, 2)
    expect(getProgress().drills.d).toEqual({ rounds: 2, best: 75, bestStreak: 2, lastAt: 2 })
    expect(getProgress().drillMisses).toEqual(['d-02'])
  })

  it('keeps the first solve of an exercise and the learner SQL', () => {
    recordExerciseCheck('2.1-e1', false, 1)
    recordExerciseCheck('2.1-e1', true, 2)
    recordExerciseCheck('2.1-e1', false, 3)
    setExerciseCode('2.1-e1', 'SELECT 1')
    expect(getProgress().exercises['2.1-e1']).toEqual({ attempts: 3, solvedAt: 2, code: 'SELECT 1' })
    setExerciseCode('2.1-e1', null)
    expect(getProgress().exercises['2.1-e1']?.code).toBeNull()
  })

  it('ticks walkthrough steps off and resets them', () => {
    setWalkthroughStep('w', 2, true)
    setWalkthroughStep('w', 0, true)
    setWalkthroughStep('w', 2, true)
    expect(getProgress().walkthroughs.w).toEqual([0, 2])
    setWalkthroughStep('w', 0, false)
    expect(getProgress().walkthroughs.w).toEqual([2])
    resetWalkthrough('w')
    expect(getProgress().walkthroughs.w).toBeUndefined()
  })

  it('marks lessons read and unread', () => {
    setLessonRead('2.1', true)
    setLessonRead('3.1', true)
    setLessonRead('2.1', false)
    expect(getProgress().lessonsRead).toEqual(['3.1'])
  })

  it('round-trips an export and rejects files that are not exports', () => {
    recordAnswer('3.1-001', true)
    recordMockResult({ at: 1, extended: true, earned: 45, possible: 60, percent: 75, scaled: 750, passed: true, domains: [{ id: '1', earned: 15, possible: 18 }] })
    const file = exportProgress()
    resetProgress()
    importProgress(file)
    expect(getProgress().items['3.1-001']?.attempts).toBe(1)
    expect(getProgress().mockResults).toHaveLength(1)
    expect(() => importProgress('nope')).toThrow(/valid JSON/)
    expect(() => importProgress('{"app":"other","progress":{}}')).toThrow(/DP-900 Prep/)
    expect(() => importProgress('{"app":"dp-900-prep","progress":{"version":6}}')).toThrow(/newer version/)
    expect(() => importProgress('{"app":"dp-900-prep","progress":{"version":1,"items":{"x":{"attempts":-1}}}}')).toThrow(/damaged/)
  })

  it('derives mastery from the latest answer and past misses', () => {
    expect(masteryOf(undefined)).toBe('untested')
    recordAnswer('a', false)
    expect(masteryOf(getProgress().items.a)).toBe('recentError')
    recordAnswer('a', true)
    expect(masteryOf(getProgress().items.a)).toBe('reviewed')
    recordAnswer('b', true)
    expect(masteryOf(getProgress().items.b)).toBe('alwaysCorrect')
  })
})
