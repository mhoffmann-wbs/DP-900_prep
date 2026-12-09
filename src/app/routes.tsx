import { lazy } from 'react'
import type { RouteObject } from 'react-router'
import { Layout, NotFound } from './Layout'
import { RouteError } from './RouteError'

// Every page is code-split, so the shell loads fast and each page loads on first
// use. Keep content imports out of this file and Layout.
const HomePage = lazy(() => import('../pages/HomePage'))
const LearnPage = lazy(() => import('../pages/LearnPage'))
const PracticePage = lazy(() => import('../pages/PracticePage'))
const QuestionsPage = lazy(() => import('../pages/QuestionsPage'))
const MockExamPage = lazy(() => import('../pages/MockExamPage'))
const ProgressPage = lazy(() => import('../pages/ProgressPage'))
const SqlPlaygroundPage = lazy(() => import('../pages/SqlPlaygroundPage'))
const ExercisesPage = lazy(() => import('../pages/ExercisesPage'))
const SimPage = lazy(() => import('../pages/SimPage'))
const ExplorePage = lazy(() => import('../pages/ExplorePage'))
const DrillsPage = lazy(() => import('../pages/DrillsPage'))
const FlashcardsPage = lazy(() => import('../pages/FlashcardsPage'))
const FlashcardReviewPage = lazy(() => import('../pages/FlashcardReviewPage'))
const FlashcardDeckPage = lazy(() => import('../pages/FlashcardDeckPage'))
const GuidePage = lazy(() => import('../pages/GuidePage'))
const WalkthroughPage = lazy(() => import('../pages/WalkthroughPage'))
const GlossaryPage = lazy(() => import('../pages/GlossaryPage'))

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'learn', element: <LearnPage /> },
      { path: 'learn/:groupId', element: <LearnPage /> },
      { path: 'practice', element: <PracticePage /> },
      { path: 'questions', element: <QuestionsPage /> },
      { path: 'questions/:itemId', element: <QuestionsPage /> },
      { path: 'mock', element: <MockExamPage /> },
      { path: 'flashcards', element: <FlashcardsPage /> },
      { path: 'flashcards/review', element: <FlashcardReviewPage /> },
      { path: 'flashcards/deck/:deckId', element: <FlashcardDeckPage /> },
      { path: 'explore', element: <ExplorePage /> },
      { path: 'explore/sql', element: <SqlPlaygroundPage /> },
      { path: 'explore/drills', element: <DrillsPage /> },
      { path: 'explore/sims', element: <SimPage /> },
      { path: 'explore/sims/:simId', element: <SimPage /> },
      { path: 'exercises', element: <ExercisesPage /> },
      { path: 'exercises/:exerciseId', element: <ExercisesPage /> },
      { path: 'explore/drills/:deckId', element: <DrillsPage /> },
      { path: 'explore/walkthroughs', element: <WalkthroughPage /> },
      { path: 'explore/walkthroughs/:walkthroughId', element: <WalkthroughPage /> },
      { path: 'guides/:slug', element: <GuidePage /> },
      { path: 'glossary', element: <GlossaryPage /> },
      { path: 'progress', element: <ProgressPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]
