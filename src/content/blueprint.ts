// The DP-900 exam blueprint, verbatim from the study guide ("Skills measured as
// of July 21, 2026"). Single source of truth for domains, weights, objective
// groups and bullets: mock-exam allocation, question targets and the content
// tests all derive from this file. When the study guide changes, update this
// file first. Microsoft doesn't number the outline, so the ids are the app's own,
// in study-guide order (PLAN.md §3).

export const SOURCES = {
  skillsDate: '2026-07-21',
  studyGuideUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-900',
  certificationUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-data-fundamentals/',
  courseUrl: 'https://learn.microsoft.com/en-us/training/courses/dp-900t00',
  examDurationUrl: 'https://learn.microsoft.com/en-us/credentials/support/exam-duration-exam-experience',
  scoringUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/exam-scoring-reports',
  onlineExamsUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/online-exams',
  practiceAssessmentUrl: 'https://aka.ms/DP900-PA',
  sandboxUrl: 'https://aka.ms/examdemo',
}

/**
 * Format of the real exam. Microsoft gives a range for Fundamentals exams
 * ("typically between 40-60 questions") and doesn't publish DP-900's count.
 */
export const EXAM_FORMAT = {
  minItems: 40,
  maxItems: 60,
  minutes: 45,
  seatMinutes: 65,
  scaleMin: 1,
  scaleMax: 1000,
  passScore: 700,
}

/** The app's mock exam: the middle of the range, every item scored. */
export const MOCK = { items: 50, minutes: EXAM_FORMAT.minutes }

/** Bank-wide question target (PLAN.md §4). */
export const BANK_TARGET = 650

/** Every bullet needs at least this many items. */
export const MIN_ITEMS_PER_OBJECTIVE = 8

export interface Domain {
  id: string
  /** The heading in the skills-measured outline. */
  title: string
  /** The wording under "Skills at a glance", where it differs. */
  glanceTitle?: string
  /** Percent of the exam, as the range Microsoft publishes. */
  weight: { min: number; max: number }
}

export interface Objective {
  /** `${groupId}.${n}` in study-guide order, e.g. "2.1.2". */
  id: string
  text: string
}

export interface Group {
  /** `${domainId}.${n}`, e.g. "2.1". */
  id: string
  domainId: string
  title: string
  /** DP-900T00 modules that teach the group (LEARN_MODULES ids). */
  modules: number[]
  objectives: Objective[]
}

export const DOMAINS: Domain[] = [
  { id: '1', title: 'Describe core data concepts', weight: { min: 25, max: 30 } },
  { id: '2', title: 'Identify considerations for relational data on Azure', weight: { min: 20, max: 25 } },
  { id: '3', title: 'Describe considerations for working with non-relational data on Azure', weight: { min: 15, max: 20 } },
  {
    id: '4',
    title: 'Describe an analytics workload',
    glanceTitle: 'Describe an analytics workload on Azure',
    weight: { min: 25, max: 30 },
  },
]

/** Midpoint of a domain's weight range, used for every allocation. */
export const weightMid = (d: Domain) => (d.weight.min + d.weight.max) / 2

const group = (id: string, title: string, modules: number[], objectives: string[]): Group => ({
  id,
  domainId: id.split('.')[0]!,
  title,
  modules,
  objectives: objectives.map((text, i) => ({ id: `${id}.${i + 1}`, text })),
})

export const GROUPS: Group[] = [
  group('1.1', 'Describe ways to represent data', [1], [
    'Describe the features of structured data',
    'Describe the features of semi-structured data',
    'Describe the features of unstructured data',
  ]),
  group('1.2', 'Identify options for data storage', [1, 2], [
    'Describe common formats for data files',
    'Describe features of common data stores including databases',
    'Identify Azure datastores for common use cases',
  ]),
  group('1.3', 'Describe common data workloads', [1], [
    'Describe features of transactional workloads',
    'Describe features of analytical workloads',
  ]),
  group('1.4', 'Identify roles and responsibilities for data workloads', [2], [
    'Describe responsibilities for database administrators',
    'Describe responsibilities for data engineers',
    'Describe responsibilities for data analysts',
  ]),
  group('2.1', 'Describe relational concepts', [3], [
    'Identify features of relational data',
    'Describe normalization and why it is used',
    'Identify common structured query language (SQL) statements',
    'Identify common database objects',
  ]),
  group('2.2', 'Describe relational Azure data services', [4], [
    'Describe the Azure SQL family of products, including Azure SQL Database, Azure SQL Managed Instance, and SQL Server on Azure Virtual Machines',
    'Identify Azure database services for open-source database systems',
  ]),
  group('3.1', 'Describe the capabilities of Azure storage', [5], [
    'Describe features of Azure Blob storage',
    'Describe features of Azure Files',
    'Describe features of Azure Table storage',
  ]),
  group('3.2', 'Describe the capabilities and features of Azure Cosmos DB', [6], [
    'Identify use cases for Azure Cosmos DB',
    'Describe Azure Cosmos DB APIs',
  ]),
  group('4.1', 'Describe common elements of large-scale analytics', [7], [
    'Describe considerations for data ingestion and processing',
    'Describe options for analytical data stores',
    'Describe Microsoft cloud services for large-scale analytics, including Azure Databricks and Microsoft Fabric',
  ]),
  group('4.2', 'Describe considerations for real-time data analytics', [8], [
    'Describe the difference between batch and streaming data',
    'Identify Microsoft cloud services for real-time analytics',
  ]),
  group('4.3', 'Describe data visualization in Microsoft Power BI', [9], [
    'Identify the capabilities of Power BI',
    'Describe features of data models in Power BI',
    'Identify appropriate visualizations for data',
  ]),
]

/** The audience profile, verbatim from the study guide. */
export const AUDIENCE = {
  intro:
    "This exam is an opportunity to demonstrate your knowledge of core data concepts and related Microsoft Azure data services. As a candidate for this exam, you should have familiarity with Exam DP-900's self-paced or instructor-led learning material.",
  familiarWith: [
    'The concepts of relational and non-relational data.',
    'Different types of data workloads such as transactional or analytical.',
  ],
}

export interface LearnModule {
  id: number
  title: string
  url: string
  /** What the module's exercise needs, if it has one (checked 2026-11-27). */
  exercise?: string
}

/** The nine modules of course DP-900T00, in course order. */
export const LEARN_MODULES: LearnModule[] = [
  { id: 1, title: 'Explore core data concepts', url: 'https://learn.microsoft.com/en-us/training/modules/explore-core-data-concepts/' },
  {
    id: 2,
    title: 'Explore data roles and services',
    url: 'https://learn.microsoft.com/en-us/training/modules/explore-roles-responsibilities-world-of-data/',
  },
  {
    id: 3,
    title: 'Explore fundamental relational data concepts',
    url: 'https://learn.microsoft.com/en-us/training/modules/explore-relational-data-offerings/',
  },
  {
    id: 4,
    title: 'Explore relational database services in Azure',
    url: 'https://learn.microsoft.com/en-us/training/modules/explore-provision-deploy-relational-database-offerings-azure/',
    exercise: 'An Azure subscription with administrative access',
  },
  {
    id: 5,
    title: 'Explore Azure Storage for nonrelational data',
    url: 'https://learn.microsoft.com/en-us/training/modules/explore-provision-deploy-non-relational-data-services-azure/',
    exercise: 'An Azure subscription with administrative access',
  },
  {
    id: 6,
    title: 'Explore fundamentals of Azure Cosmos DB',
    url: 'https://learn.microsoft.com/en-us/training/modules/explore-non-relational-data-stores-azure/',
    exercise: 'An Azure subscription with administrative access',
  },
  {
    id: 7,
    title: 'Explore fundamentals of large-scale analytics',
    url: 'https://learn.microsoft.com/en-us/training/modules/examine-components-of-modern-data-warehouse/',
    exercise: 'A Microsoft Fabric account or free trial',
  },
  {
    id: 8,
    title: 'Explore fundamentals of real-time analytics',
    url: 'https://learn.microsoft.com/en-us/training/modules/explore-fundamentals-stream-processing/',
    exercise: 'A Microsoft Fabric account or free trial',
  },
  {
    id: 9,
    title: 'Explore fundamentals of data visualization',
    url: 'https://learn.microsoft.com/en-us/training/modules/explore-fundamentals-data-visualization/',
    exercise: 'A computer running Microsoft Windows',
  },
]

export const DOMAIN_BY_ID = new Map(DOMAINS.map((d) => [d.id, d]))
export const GROUP_BY_ID = new Map(GROUPS.map((g) => [g.id, g]))
export const OBJECTIVE_BY_ID = new Map(GROUPS.flatMap((g) => g.objectives.map((o) => [o.id, o] as const)))
export const MODULE_BY_ID = new Map(LEARN_MODULES.map((m) => [m.id, m]))

export const groupsOf = (domainId: string) => GROUPS.filter((g) => g.domainId === domainId)

/**
 * Largest-remainder split of `total` by `weights`. Ties go to the earlier entry,
 * so the result is deterministic.
 */
export function largestRemainder(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0)
  const exact = weights.map((w) => (total * w) / sum)
  const counts = exact.map(Math.floor)
  let left = total - counts.reduce((a, b) => a + b, 0)
  const order = exact.map((x, i) => [x - Math.floor(x), i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1])
  for (const [, i] of order) {
    if (left-- <= 0) break
    counts[i]!++
  }
  return counts
}

/** Mock-exam items per domain, split by weight midpoints (15 · 12 · 9 · 14). */
export function allocateItems(total = MOCK.items): Map<string, number> {
  const counts = largestRemainder(total, DOMAINS.map(weightMid))
  return new Map(DOMAINS.map((d, i) => [d.id, counts[i]!]))
}

/**
 * Question target per group: the bank split by domain weight midpoint, then
 * within each domain by the groups' bullet counts (PLAN.md §3).
 */
export const QUESTION_TARGETS: Map<string, number> = new Map(
  [...allocateItems(BANK_TARGET)].flatMap(([domainId, n]) => {
    const groups = groupsOf(domainId)
    const counts = largestRemainder(n, groups.map((g) => g.objectives.length))
    return groups.map((g, i) => [g.id, counts[i]!] as const)
  }),
)

export const questionTarget = (groupId: string) => QUESTION_TARGETS.get(groupId) ?? 0

/**
 * Linear estimate of the scaled score from the fraction of points earned.
 * Microsoft says 700 "may not equal 70% of the points", so always label it an estimate.
 */
export const estimateScaledScore = (fraction: number) =>
  Math.round(EXAM_FORMAT.scaleMin + fraction * (EXAM_FORMAT.scaleMax - EXAM_FORMAT.scaleMin))
