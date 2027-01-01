import { useEffect, useMemo, useState } from 'react'
import jobs from './data/jobs'
import './App.css'

const ALL_CATEGORIES = 'All categories'
const ALL_LOCATIONS = 'All locations'
const ALL_TYPES = 'All contract types'
const STORAGE_KEY = 'careerbridge-saved-jobs'

function readSavedJobs() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(stored) ? stored : []
  } catch {
    return []
  }
}

function formatDate(date) {
  if (!date) return 'Not specified'

  const parsed = new Date(`${date}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) return 'Not specified'

  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getDaysRemaining(deadline) {
  if (!deadline) return null

  const end = new Date(`${deadline}T23:59:59+01:00`)
  return Math.ceil((end.getTime() - Date.now()) / 86400000)
}

function isExpired(job) {
  const days = getDaysRemaining(job.deadline)
  return days !== null && days < 0
}

function App() {
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState(ALL_LOCATIONS)
  const [category, setCategory] = useState(ALL_CATEGORIES)
  const [contractType, setContractType] = useState(ALL_TYPES)
  const [sortBy, setSortBy] = useState('newest')
  const [savedJobs, setSavedJobs] = useState(readSavedJobs)
  const [showSavedOnly, setShowSavedOnly] = useState(false)
  const [selectedJob, setSelectedJob] = useState(null)

  const categories = useMemo(
    () => [...new Set(jobs.map((job) => job.category))].sort(),
    [],
  )

  const locations = useMemo(
    () => [...new Set(jobs.map((job) => job.location))].sort(),
    [],
  )

  const contractTypes = useMemo(
    () => [...new Set(jobs.map((job) => job.type))].sort(),
    [],
  )

  const activeJobs = useMemo(
    () => jobs.filter((job) => !isExpired(job)),
    [],
  )

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedJobs))
    } catch {
      // The app remains usable if browser storage is unavailable.
    }
  }, [savedJobs])

  useEffect(() => {
    if (!selectedJob) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') setSelectedJob(null)
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [selectedJob])

  const filteredJobs = useMemo(() => {
    const searchText = search.toLowerCase().trim()

    const results = activeJobs.filter((job) => {
      const searchableContent = [
        job.title,
        job.employer,
        job.location,
        job.category,
        job.type,
        job.salary,
        job.experience,
        job.description,
        job.requirements,
        job.reference,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return (
        searchableContent.includes(searchText) &&
        (location === ALL_LOCATIONS || job.location === location) &&
        (category === ALL_CATEGORIES || job.category === category) &&
        (contractType === ALL_TYPES || job.type === contractType) &&
        (!showSavedOnly || savedJobs.includes(job.id))
      )
    })

    if (sortBy === 'newest') {
      results.sort(
        (a, b) => new Date(b.publishedDate) - new Date(a.publishedDate),
      )
    } else if (sortBy === 'deadline') {
      results.sort((a, b) => {
        if (!a.deadline) return 1
        if (!b.deadline) return -1
        return new Date(a.deadline) - new Date(b.deadline)
      })
    } else if (sortBy === 'alphabetical') {
      results.sort((a, b) => a.title.localeCompare(b.title))
    }

    return results
  }, [
    activeJobs,
    search,
    location,
    category,
    contractType,
    showSavedOnly,
    savedJobs,
    sortBy,
  ])

  function toggleSaved(id) {
    setSavedJobs((previous) =>
      previous.includes(id)
        ? previous.filter((jobId) => jobId !== id)
        : [...previous, id],
    )
  }

  function resetFilters() {
    setSearch('')
    setLocation(ALL_LOCATIONS)
    setCategory(ALL_CATEGORIES)
    setContractType(ALL_TYPES)
    setSortBy('newest')
    setShowSavedOnly(false)
  }

  function goToJobs() {
    document.getElementById('jobs')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  function handleSearch(event) {
    event.preventDefault()
    setShowSavedOnly(false)
    goToJobs()
  }

  function showSavedJobs() {
    setShowSavedOnly(true)
    setCategory(ALL_CATEGORIES)
    setContractType(ALL_TYPES)
    setLocation(ALL_LOCATIONS)
    goToJobs()
  }

  function selectCategory(value) {
    setCategory(value)
    setShowSavedOnly(false)
    goToJobs()
  }

  const savedCount = savedJobs.length

  return (
    <div className="app" id="home">
      <header className="navbar">
        <div className="navbar-main">
          <a href="#home" className="brand" aria-label="CareerBridge home">
            <span className="brand-mark">C</span>
            <span className="brand-name">
              Career<span>Bridge</span>
            </span>
          </a>

          <form className="nav-search" onSubmit={handleSearch}>
            <label htmlFor="nav-search-input" className="sr-only">
              Search opportunities
            </label>
            <input
              id="nav-search-input"
              type="search"
              placeholder="Search jobs, skills or locations"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button type="submit">Search</button>
          </form>

          <div className="nav-actions">
            <button
              className="saved-nav-button"
              type="button"
              onClick={showSavedJobs}
            >
              Saved <span>{savedCount}</span>
            </button>
            <a href="#jobs" className="nav-cta">
              Find jobs
            </a>
          </div>
        </div>

        <nav className="nav-links" aria-label="Main navigation">
          <a href="#home">Home</a>
          <a href="#jobs">Find opportunities</a>
          <a href="#categories">Explore categories</a>
          <a href="#employers">For employers</a>
          <a href="#sources">Our sources</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-copy">
              <span className="eyebrow">
                CAREER OPPORTUNITIES IN CAMEROON
              </span>

              <h1>
                Find work that
                <br />
                <span>moves you forward.</span>
              </h1>

              <p className="hero-description">
                Explore employment opportunities from recruitment
                organisations and employers across Cameroon. Discover a role,
                review its requirements and apply through the original
                publisher.
              </p>

              <form className="hero-search" onSubmit={handleSearch}>
                <div className="hero-search-field">
                  <label htmlFor="hero-search-input">
                    JOB TITLE, SKILL OR KEYWORD
                  </label>
                  <input
                    id="hero-search-input"
                    type="search"
                    placeholder="Example: Developer, Sales, Accountant..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>

                <div className="hero-search-field location-field">
                  <label htmlFor="hero-location">LOCATION</label>
                  <select
                    id="hero-location"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                  >
                    <option value={ALL_LOCATIONS}>{ALL_LOCATIONS}</option>
                    {locations.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <button type="submit" className="primary-button">
                  Search opportunities
                </button>
              </form>

              <div className="hero-search-hint">
                Search by job title, employer, skill, location or reference.
              </div>

              <div className="hero-actions">
                <a href="#jobs" className="text-link">
                  Browse available opportunities
                </a>
                <span>Listings collected from published source pages</span>
              </div>
            </div>

            <div className="hero-panel">
              <div className="panel-top">
                <span>CAREERBRIDGE</span>
                <span className="panel-status">CAMEROON</span>
              </div>

              <div className="panel-main">
                <span className="panel-kicker">YOUR NEXT STEP</span>
                <h2>Make your search more focused.</h2>
                <p>
                  Compare opportunities, understand the requirements and
                  follow the original application source.
                </p>
              </div>

              <div className="panel-bottom">
                <div>
                  <strong>{activeJobs.length}</strong>
                  <span>Current listings</span>
                </div>
                <div>
                  <strong>{categories.length}</strong>
                  <span>Job categories</span>
                </div>
                <div>
                  <strong>{locations.length}</strong>
                  <span>Locations</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="trust-strip">
          <div>
            <strong>Original vacancy links</strong>
            <span>Go to the publisher's listing</span>
          </div>
          <div>
            <strong>Clear requirements</strong>
            <span>Review experience and conditions</span>
          </div>
          <div>
            <strong>Saved opportunities</strong>
            <span>Keep track in this browser</span>
          </div>
        </section>

        <section className="jobs-section" id="jobs">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">EXPLORE OPPORTUNITIES</span>
              <h2>
                {showSavedOnly
                  ? 'Your saved opportunities'
                  : 'Find your next role'}
              </h2>
              <p>
                Browse published opportunities and check the original vacancy
                page before applying.
              </p>
            </div>

            <div className="listing-status">
              <span className="status-dot" />
              {activeJobs.length} current listings in this dataset
            </div>
          </div>

          <div className="jobs-layout">
            <aside className="filter-sidebar" id="categories">
              <div className="sidebar-heading">
                <h3>Refine your search</h3>
                <button type="button" onClick={resetFilters}>
                  Reset
                </button>
              </div>

              <div className="filter-group">
                <label htmlFor="category-filter">Category</label>
                <select
                  id="category-filter"
                  value={category}
                  onChange={(event) => {
                    setCategory(event.target.value)
                    setShowSavedOnly(false)
                  }}
                >
                  <option value={ALL_CATEGORIES}>{ALL_CATEGORIES}</option>
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="location-filter">Location</label>
                <select
                  id="location-filter"
                  value={location}
                  onChange={(event) => {
                    setLocation(event.target.value)
                    setShowSavedOnly(false)
                  }}
                >
                  <option value={ALL_LOCATIONS}>{ALL_LOCATIONS}</option>
                  {locations.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="type-filter">Contract type</label>
                <select
                  id="type-filter"
                  value={contractType}
                  onChange={(event) => {
                    setContractType(event.target.value)
                    setShowSavedOnly(false)
                  }}
                >
                  <option value={ALL_TYPES}>{ALL_TYPES}</option>
                  {contractTypes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sidebar-divider" />

              <button
                type="button"
                className={`saved-filter ${showSavedOnly ? 'selected' : ''}`}
                onClick={() => setShowSavedOnly((value) => !value)}
              >
                <span>{showSavedOnly ? 'Show all jobs' : 'Show saved jobs'}</span>
                <span className="saved-count">{savedCount}</span>
              </button>

              <div className="sidebar-note">
                <strong>Application reminder</strong>
                <p>
                  CareerBridge directs you to the original publisher. Always
                  confirm that a vacancy is still open.
                </p>
              </div>
            </aside>

            <div className="jobs-content">
              <div className="jobs-toolbar">
                <div className="results-count">
                  <strong>{filteredJobs.length}</strong> opportunities found
                </div>

                <div className="sort-control">
                  <label htmlFor="sort-filter">Sort by</label>
                  <select
                    id="sort-filter"
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                  >
                    <option value="newest">Most recent</option>
                    <option value="deadline">Deadline soonest</option>
                    <option value="alphabetical">Job title</option>
                  </select>
                </div>
              </div>

              {filteredJobs.length > 0 ? (
                <div className="jobs-grid">
                  {filteredJobs.map((job) => {
                    const daysRemaining = getDaysRemaining(job.deadline)
                    const isSaved = savedJobs.includes(job.id)

                    return (
                      <article className="job-card" key={job.id}>
                        <div className="job-card-header">
                          <div className="publisher-mark">FNE</div>
                          <span className="official-label">
                            Publisher listing
                          </span>
                          <button
                            type="button"
                            className={`save-button ${isSaved ? 'saved' : ''}`}
                            onClick={() => toggleSaved(job.id)}
                            aria-label={
                              isSaved
                                ? `Remove ${job.title} from saved jobs`
                                : `Save ${job.title}`
                            }
                          >
                            {isSaved ? 'Saved' : 'Save'}
                          </button>
                        </div>

                        <div className="job-card-content">
                          <span className="job-category">{job.category}</span>
                          <h3>{job.title}</h3>
                          <p className="job-employer">{job.employer}</p>

                          <div className="job-facts">
                            <span>{job.location}</span>
                            <span>{job.type}</span>
                            <span>{job.experience}</span>
                          </div>

                          <p className="job-description">{job.description}</p>
                        </div>

                        <div className="job-card-footer">
                          <div className="job-footer-info">
                            <strong>{job.salary}</strong>
                            <span>Deadline: {formatDate(job.deadline)}</span>
                            <span>
                              {daysRemaining !== null
                                ? daysRemaining === 0
                                  ? 'Deadline is today'
                                  : `${daysRemaining} day(s) remaining`
                                : 'Deadline not specified'}
                            </span>
                          </div>

                          <button
                            type="button"
                            className="details-button"
                            onClick={() => setSelectedJob(job)}
                          >
                            View details
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              ) : (
                <div className="empty-state">
                  <span className="empty-label">NO RESULTS</span>
                  <h3>
                    {showSavedOnly
                      ? 'You have no saved opportunities here.'
                      : 'No opportunities match your search.'}
                  </h3>
                  <p>
                    Try another keyword or remove one or more filters.
                  </p>
                  <button
                    type="button"
                    className="primary-button"
                    onClick={resetFilters}
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="employer-section" id="employers">
          <div className="employer-copy">
            <span className="section-eyebrow">FOR EMPLOYERS</span>
            <h2>Reach candidates through trusted recruitment channels.</h2>
            <p>
              CareerBridge is currently a discovery platform. Employers should
              publish vacancies through their official recruitment channels.
              Direct employer submissions to CareerBridge are not available
              yet.
            </p>
          </div>

          <a
            href="https://fnecm.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="employer-button"
          >
            Visit FNE website
          </a>
        </section>

        <section className="sources-section" id="sources">
          <div>
            <span className="section-eyebrow">SOURCE TRANSPARENCY</span>
            <h2>Check opportunities at their source.</h2>
            <p>
              Vacancy information can change. Use the publisher's website to
              confirm availability, requirements and application steps.
            </p>
          </div>

          <div className="source-card">
            <div>
              <strong>Fonds National de l’Emploi (FNE)</strong>
              <span>Official vacancy listings and recruitment information</span>
              <small>Dataset date: 31 December 2026</small>
            </div>
            <a
              href="https://fnecm.org/offres"
              target="_blank"
              rel="noopener noreferrer"
            >
              Browse FNE vacancies
            </a>
          </div>

          <div className="source-card">
            <div>
              <strong>FNECONNECT</strong>
              <span>
                FNE's employment platform for candidates and employers
              </span>
              <small>Check the platform for current services and listings.</small>
            </div>
            <a
              href="https://fneconnect.cm"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit FNECONNECT
            </a>
          </div>

          <p className="source-disclaimer">
            CareerBridge is an independent discovery interface and is not
            affiliated with or endorsed by the FNE. Listing information is
            provided for discovery purposes. A listing shown here is not a
            guarantee that the vacancy remains available or that all details
            are unchanged.
          </p>
        </section>
      </main>

      <footer className="footer">
        <a href="#home" className="brand">
          <span className="brand-mark">C</span>
          <span className="brand-name">
            Career<span>Bridge</span>
          </span>
        </a>

        <p>Connecting Cameroon to opportunity.</p>
        <span>© {new Date().getFullYear()} CareerBridge. All rights reserved.</span>
      </footer>

      {selectedJob && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedJob(null)
            }
          }}
        >
          <section
            className="job-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-modal-title"
          >
            <div className="modal-header">
              <div>
                <span className="section-eyebrow">VACANCY DETAILS</span>
                <h2 id="job-modal-title">{selectedJob.title}</h2>
                <p>{selectedJob.employer}</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedJob(null)}
                aria-label="Close vacancy details"
              >
                Close
              </button>
            </div>

            <div className="modal-tags">
              <span>{selectedJob.category}</span>
              <span>{selectedJob.location}</span>
              <span>{selectedJob.type}</span>
            </div>

            <div className="modal-description">
              <h3>About this opportunity</h3>
              <p>{selectedJob.description}</p>
            </div>

            <div className="modal-details-grid">
              <div>
                <span>Salary</span>
                <strong>{selectedJob.salary}</strong>
              </div>
              <div>
                <span>Experience</span>
                <strong>{selectedJob.experience}</strong>
              </div>
              <div>
                <span>Positions available</span>
                <strong>{selectedJob.positions}</strong>
              </div>
              <div>
                <span>Contract type</span>
                <strong>{selectedJob.type}</strong>
              </div>
              <div>
                <span>Published</span>
                <strong>{formatDate(selectedJob.publishedDate)}</strong>
              </div>
              <div>
                <span>Application deadline</span>
                <strong>{formatDate(selectedJob.deadline)}</strong>
              </div>
              <div>
                <span>Reference</span>
                <strong>{selectedJob.reference}</strong>
              </div>
              <div>
                <span>Dataset date</span>
                <strong>{formatDate(selectedJob.verifiedAt)}</strong>
              </div>
            </div>

            <div className="requirements-box">
              <h3>Requirements and conditions</h3>
              <p>{selectedJob.requirements}</p>
            </div>

            <div className="source-warning">
              <strong>Before applying</strong>
              <p>
                Confirm that the vacancy is still open and review the complete
                requirements on the publisher's page.
              </p>
            </div>

            <div className="modal-actions">
              <a
                href={selectedJob.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="primary-button"
              >
                Open original vacancy
              </a>

              <button
                type="button"
                className="secondary-button"
                onClick={() => toggleSaved(selectedJob.id)}
              >
                {savedJobs.includes(selectedJob.id)
                  ? 'Remove from saved'
                  : 'Save this opportunity'}
              </button>
            </div>

            <p className="modal-source">
              Source: {selectedJob.sourceName} · {selectedJob.reference}
            </p>
          </section>
        </div>
      )}
    </div>
  )
}

export default App