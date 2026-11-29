import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach } from 'vitest'

// Vitest runs without globals, so Testing Library can't register its own auto-cleanup.
afterEach(() => cleanup())

// Lazy pages compile MDX and content on first load, which can take over the default
// 1 s findBy*/waitFor timeout on CI runners.
configure({ asyncUtilTimeout: 10_000 })

if (typeof window !== 'undefined') window.scrollTo = () => {}
