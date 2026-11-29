import { Link } from 'react-router'

// One entry per Explore tool, added as each gets built (PLAN.md §6).
const TOOLS = [
  {
    to: '/explore/sql',
    title: 'SQL playground',
    text: "A real PostgreSQL database in your browser with Brightspoke's rides, riders, stations and payments. Query it, change it, reset it.",
  },
  {
    to: '/exercises',
    title: 'SQL exercises',
    text: 'Tasks on the same database, checked automatically: query it, change it, create tables and views, and summarize the star schema.',
  },
  {
    to: '/explore/sims',
    title: 'Concept simulators',
    text: 'Sort data shapes, normalize a spreadsheet, pick the right Azure SQL option or Cosmos DB API, build a pipeline and watch streaming windows fill up.',
  },
  {
    to: '/explore/drills',
    title: 'Service drills',
    text: 'Quick rounds that match Brightspoke requirements to Azure services, and sorters for data shapes, workloads, roles, SQL statements and more.',
  },
  {
    to: '/explore/walkthroughs',
    title: 'Azure and Fabric walkthroughs',
    text: 'Optional checklists for trying the real services in your own Azure subscription or Fabric account, each with its cost and a teardown.',
  },
]

export default function ExplorePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Explore</h1>
      <p className="text-slate-600">
        The exam has no labs, so instead you get tools that make the concepts stick: a real database to try SQL on, simulators to play with and fast drills for
        choosing the right service. Only the optional walkthroughs need an Azure or Fabric account.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {TOOLS.map((t) => (
          <li key={t.to} className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">
              <Link to={t.to} className="text-brand-dark underline-offset-2 hover:underline">
                {t.title}
              </Link>
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t.text}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
