import Link from "next/link"
import { redirect } from "next/navigation"
import { CountrySelect } from "@/components/CountrySelect"
import { DiscoverRequestSpinner } from "@/components/DiscoverRequestSpinner"
import { DiscoverPagination } from "@/components/DiscoverPagination"
import { RemoteCheckbox } from "@/components/RemoteCheckbox"
import { ResumeMatchToggle } from "@/components/ResumeMatchToggle"
import { discoverHref } from "@/lib/discoverHref"
import { countryOptionSlug, loadDiscoverJobs } from "@/lib/loadDiscoverJobs"
import { countryFromParam, countrySlug } from "@/lib/jobCountries"
import type { SkillTerm } from "@/lib/jobSearch"
import { loadMatchResume } from "@/lib/loadMatchResume"
import { resumeMatchLabel, resumeSearchTerms } from "@/lib/resumeMatch"
import { DiscoverShell } from "@/components/discover/DiscoverShell"
import { features } from "@/config/features"

const PAGE_SIZE = 20

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Discover jobs",
  description: "Open software roles from public Greenhouse job boards.",
}

function parsePage(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value
  const parsed = Number(raw)
  if (!Number.isInteger(parsed) || parsed < 1) return 1
  return parsed
}

function parseQuery(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value
  return (raw ?? "").trim().slice(0, 80)
}

function parseResume(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value
  const trimmed = (raw ?? "").trim()
  if (!trimmed || trimmed.length > 128) return undefined
  return trimmed
}

function resumeTerms(titleRoles: string[][], skillTerms: SkillTerm[]) {
  const terms: string[] = []
  const seen = new Set<string>()
  const add = (term: string) => {
    if (!term || term.length > 32 || seen.has(term)) return
    seen.add(term)
    terms.push(term)
  }
  for (const skill of skillTerms) {
    if (skill.fromRole) add(skill.term)
  }
  for (const role of titleRoles) {
    for (const term of role) add(term)
  }
  for (const skill of skillTerms) add(skill.term)
  return terms.slice(0, 8)
}

function listingLead(
  remote: boolean,
  query: string,
  companyCount: number,
  countryLabel?: string,
  resumeLabel?: string,
) {
  const companies = companyCount > 0 ? ` across ${companyCount.toLocaleString()} companies` : ""
  const where = countryLabel ? ` in ${countryLabel}` : ""
  const matchedTo = resumeLabel ? ` matched to ${resumeLabel}` : ""
  const scope = `${remote ? "Remote " : ""}Software roles`
  if (query) {
    return `${scope} matching "${query}"${matchedTo}${where}${companies}.`
  }
  if (resumeLabel) {
    return `${scope} matched to ${resumeLabel}${where}${companies}.`
  }
  return `${scope}${where} from public Greenhouse job boards${companies}.`
}

function emptyListing(
  remote: boolean,
  query: string,
  countryLabel?: string,
  resumeLabel?: string,
  resumeHasNoTerms?: boolean,
) {
  const where = countryLabel ? ` in ${countryLabel}` : ""
  const remoteWord = remote ? "remote " : ""
  if (resumeHasNoTerms) {
    return resumeLabel
      ? `${resumeLabel} has no roles or skills to match.`
      : "This resume has no roles or skills to match."
  }
  if (query) {
    return `No ${remoteWord}Software roles match "${query}"${where}.`
  }
  if (resumeLabel) {
    return `No ${remoteWord}Software roles match ${resumeLabel}${where}.`
  }
  if (countryLabel) {
    return remote
      ? `No remote Software roles in ${countryLabel}.`
      : `No open Software roles in ${countryLabel}.`
  }
  return remote ? "No remote roles in Software." : "No open roles in Software."
}

function formatUpdatedAt(value: string) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string | string[]
    q?: string | string[]
    remote?: string | string[]
    country?: string | string[]
    resume?: string | string[]
  }>
}) {
  if (!features.discoverJobs) redirect("/")

  const {
    page: pageParam,
    q: queryParam,
    remote: remoteParam,
    country: countryParam,
    resume: resumeParam,
  } = await searchParams
  const query = parseQuery(queryParam)
  const remoteValue = Array.isArray(remoteParam) ? remoteParam[0] : remoteParam
  const remote = remoteValue === "1"
  const requestedCountry = Array.isArray(countryParam) ? countryParam[0] : countryParam
  const country = countryFromParam(requestedCountry)
  const countryParamSlug = country ? countrySlug(country) : undefined
  const requestedResume = parseResume(resumeParam)
  const requestedPage = parsePage(pageParam)
  const resumePromise = requestedResume ? loadMatchResume(requestedResume) : Promise.resolve(null)
  const matchResume = await resumePromise
  const resumeMissing = matchResume?.status === "missing"
  const loadedResume = matchResume?.status === "ok" ? matchResume.resume : null
  const { titleRoles, skillTerms } = loadedResume
    ? resumeSearchTerms(loadedResume)
    : { titleRoles: [] as string[][], skillTerms: [] as SkillTerm[] }
  const resumeHasNoTerms = Boolean(loadedResume) && titleRoles.length === 0 && skillTerms.length === 0
  const resumeLabel = loadedResume && !resumeHasNoTerms ? resumeMatchLabel(loadedResume) : undefined
  const terms = resumeLabel ? resumeTerms(titleRoles, skillTerms) : []
  const searching = query.length > 0 || terms.length > 0
  let loadError = false
  let loaded = {
    jobs: [] as Awaited<ReturnType<typeof loadDiscoverJobs>>["jobs"],
    total: 0 as number | null,
    page: 1,
    isDone: true,
    capped: false,
    companyCount: 0,
    softwareCount: 0,
    countryOptions: [] as Array<{ name: string; count: number }>,
  }

  try {
    loaded = await loadDiscoverJobs({
      mode: resumeHasNoTerms ? "empty" : searching ? "search" : "browse",
      page: requestedPage,
      remote,
      country,
      query,
      terms,
    })
  } catch {
    loadError = true
  }

  const jobs = loaded.jobs
  const total = loaded.total
  const pageCount = total == null ? 1 : Math.max(1, Math.ceil(total / PAGE_SIZE))
  const page = Math.min(loaded.page, pageCount)
  if (!loadError && page !== requestedPage) {
    redirect(discoverHref(page, undefined, query, remote, countryParamSlug, requestedResume))
  }
  const start = jobs.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const rangeEnd = start === 0 ? 0 : start + jobs.length - 1
  const hrefFor = (target: number) => discoverHref(target, undefined, query, remote, countryParamSlug, requestedResume)
  const resultsNoun = total === 1 ? "result" : "results"
  const resultsLabel =
    total == null
      ? null
      : jobs.length === 0
        ? `${total.toLocaleString()} ${resultsNoun}`
        : `Showing ${start.toLocaleString()}–${rangeEnd.toLocaleString()} of ${total.toLocaleString()} ${resultsNoun}`

  return (
    <DiscoverRequestSpinner>
    <DiscoverShell>
      <main id="top" className="dj">
       <div className="wrap">
        <div className="dj__head">
          <p className="dj__kicker">Greenhouse</p>
          <h1>Open roles</h1>
          <p className="dj__lead">
            {listingLead(remote, query, loaded.companyCount, country, resumeLabel)}
          </p>
        </div>

        <form method="get" action="/discover" className="dj__search">
          {remote ? <input type="hidden" name="remote" value="1" /> : null}
          {countryParamSlug ? <input type="hidden" name="country" value={countryParamSlug} /> : null}
          {requestedResume ? <input type="hidden" name="resume" value={requestedResume} /> : null}
          <label className="field" htmlFor="role-search">
            <span className="sr-only">Search titles and descriptions</span>
            <input
              id="role-search"
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search titles and descriptions"
              maxLength={80}
            />
          </label>
          <div className="btn-row">
          <button type="submit" className="btn btn--primary">
            Search
          </button>
          {query ? (
            <Link
              href={discoverHref(1, undefined, undefined, remote, countryParamSlug, requestedResume)}
              className="btn btn--secondary"
            >
              Clear
            </Link>
          ) : null}
          </div>
        </form>

        <div className="dj__filters">
          <RemoteCheckbox checked={remote} href={discoverHref(1, undefined, query, !remote, countryParamSlug, requestedResume)} />
          <ResumeMatchToggle
            activeResumeId={requestedResume}
            query={query}
            remote={remote}
            country={countryParamSlug}
          />
          <CountrySelect
            value={countryParamSlug ?? ""}
            options={[
              { value: "", label: "Any country", href: discoverHref(1, undefined, query, remote, undefined, requestedResume) },
              ...loaded.countryOptions.map((option) => ({
                value: countryOptionSlug(option.name),
                label: `${option.name} (${option.count.toLocaleString()})`,
                href: discoverHref(1, undefined, query, remote, countryOptionSlug(option.name), requestedResume),
              })),
            ]}
          />
        </div>

        {loaded.capped ? (
          <p className="dj-muted">
            Showing the closest matches. A broad search does not list every role.
          </p>
        ) : null}
        {resumeMissing ? (
          <p className="dj-muted">That resume could not be loaded.</p>
        ) : null}

        {loadError ? (
          <p className="dj-error" role="alert">
            Software roles could not be loaded. Try again in a moment.
          </p>
        ) : (
          <>
            {resultsLabel && !resumeHasNoTerms ? (
              <p className="dj__count">{resultsLabel}</p>
            ) : null}
            {jobs.length === 0 ? (
              <p className="dj__empty">
                {emptyListing(remote, query, country, resumeLabel, resumeHasNoTerms)}
              </p>
            ) : (
              <>
                <DiscoverPagination page={page} pageCount={pageCount} hrefFor={hrefFor} />
                <ol className="dj-list">
                  {jobs.map((job, index) => {
                    const updated = formatUpdatedAt(job.updatedAt)
                    return (
                      <li key={`${job.boardToken}-${job.id}`} className="dj-job">
                        <span className="dj-job__n">{(start + index).toLocaleString()}</span>
                        <div className="dj-job__body">
                          <a href={job.url} target="_blank" rel="noreferrer" className="dj-job__title">
                            {job.title}
                          </a>
                          <p className="dj-job__meta">
                            {job.companyName} · {job.location}
                            {updated ? ` · Updated ${updated}` : ""}
                          </p>
                          {job.matchedInDescription ? (
                            <p className="dj-job__match">Matched in description</p>
                          ) : null}
                          <Link href={`/?tailorUrl=${encodeURIComponent(job.url)}`} className="link">
                            Use for an application
                          </Link>
                        </div>
                      </li>
                    )
                  })}
                </ol>
                <DiscoverPagination page={page} pageCount={pageCount} hrefFor={hrefFor} />
              </>
            )}
          </>
        )}
       </div>
      </main>
    </DiscoverShell>
    </DiscoverRequestSpinner>
  )
}
