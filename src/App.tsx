import { useEffect, useState } from "react"
import { Analytics } from "@vercel/analytics/react"
import ApplicationList from "./components/list/ApplicationList"
import ApplicationStatistic from "./components/statistics/ApplicationStatistic"
import SearchBar from "./components/SearchBar"
import type { Application } from "./types"
import { deleteApplication, duplicateApplication, getApplications } from "./api/application"
import ApplicationChart from "./components/statistics/ApplicationChart"
import AddModal from "./components/add/AddModal"
import NotFound from "./components/NotFound"
import logo from "/logo-circle.png" 

function App() {
  const [applications, setApplications] = useState<Application[]>([])
  const [editing, setEditing] = useState<Application | null>(null)
  const [search, setSearch] = useState("")

  // This is derived from 'applications' on render instead of state to ensure it is not stale.
  // The list is already loaded, its derived from here to avoid an extra API call.
  const filteredApplications = applications.filter(a => [a.companyName, a.position, a.location, a.workType, a.employmentType, a.expectedSalary, a.status, a.link]
    .join(" ")
    .toLowerCase()
    .includes(search.toLowerCase()))

  useEffect(() => {
      getApplications().then(setApplications).catch(console.error)
  }, [])

  // Each mutation updates the local state from the API response rather than refetching the whole list.
  // This keeps the UI responsive and avoid a second request.
  function handleAdd(created: Application) {
    setApplications(prev => [...prev, created])
  }

  // Each mutation updates the local state from the API response rather than refetching the whole list.
  // This keeps the UI responsive and avoid a second request.
  function handleUpdate(updated: Application) {
    setApplications(prev => prev.map(a => a._id === updated._id ? updated : a))
  }

  // Each mutation updates the local state from the API response rather than refetching the whole list.
  // This keeps the UI responsive and avoid a second request.
  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application permanently?"
    )

    if (!confirmed) return

    try {
      await deleteApplication(id)

      // Only delete after the server confirms the operation was successful
        setApplications(prev => prev.filter(a => a._id !== id))
    } catch (e) {
        console.error(e)
    }
  }

  // Each mutation updates the local state from the API response rather than refetching the whole list.
  // This keeps the UI responsive and avoid a second request.
  async function handleDuplicate(id: string) {
      try {
          const copy = await duplicateApplication(id)

          // Server creates the copy with a new '_id' and appends its response instead of cloning locally.
          setApplications(prev => [...prev, copy])
      } catch (e) {
          console.error(e)
      }
  }

  return (
    <div className="min-h-dvh">
      <Analytics />
      <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
        <header className="flex w-full flex-col sm:flex-row justify-between mb-8 gap-2 sm:items-center">
          <div className="flex flex-col gap-2">
            <div className="flex flex-row gap-2">
              <a href="https://github.com/VictoSN" target="_blank" rel="noopener noreferrer">
                <img src={logo} alt="Logo" className="w-[30px] h-[30px]"/>
              </a>
              <h1 className="font-serif-display text-2xl">JotIt</h1>
            </div>
            <p className="font-serif-display text-sm">Keep all your job applications in one place and see where each one stands.</p>
          </div>

          <SearchBar search={search} setSearch={setSearch} />
        </header>

        {/* Hide Statistics & List components when there are no applications to reduce clutter */}
        {applications.length > 0 ? (
          <main className="flex flex-col gap-4">
            <div className="flex flex-col mb-4">
              <h1 className="title">Statistics</h1>
              <div className="flex flex-col bg-[#1e1e1e] w-full px-4 py-8 rounded-xl sm:flex-row items-center gap-8 md:px-32">
                {/* Statistics used 'filteredApplications' to matched the searched applications */}
                <div className="w-44 shrink-0">
                  <ApplicationChart applications={filteredApplications} />
                </div>
                <div className="flex-1 w-full">
                  <ApplicationStatistic applications={filteredApplications} />
                </div>
              </div>
            </div>

            <div>
              <h1 className="title">Applications</h1>
              {search && filteredApplications.length === 0 ? (
                <div className="flex flex-col gap-2">
                  <p>No results for "{search}"</p>
                  <NotFound />
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {search && <p>{filteredApplications.length} results for "{search}"</p>}
                  <ApplicationList applications={filteredApplications} onEdit={setEditing} onDelete={handleDelete} onDuplicate={handleDuplicate} />
                </div>
              )}
            </div>
          </main>
          ) : (
            <div className="flex flex-col gap-2">
              <p>Applications not found.</p>
              <NotFound />
            </div>
        )}

        <AddModal onAdd={handleAdd} editing={editing} onUpdate={handleUpdate} onClose={() => setEditing(null)} />
      </div>
    </div>
  )
}

export default App
