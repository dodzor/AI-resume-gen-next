'use client'

import { useEffect, useLayoutEffect, useState } from 'react'
import { SignInButton, SignedIn, SignedOut } from '@clerk/nextjs'

import { features } from '@/config/features'
import { openCookieSettings } from '@/components/CookieConsent'

/**
 * Same brand as the home page: logo paper (#f4f7fb) and blue (#1152c5), Funnel,
 * nav-centre, footer-dark, close-type, buttons tonal, ground sky. Effect
 * grain-gradient in the hero art. Moment word-highlight on #gap. Rhythm space,
 * with mist on the statement and the dark close.
 * Voice: technical-dry. You for the buyer, RoleMirror for the work.
 *
 * software
 * #hero 1 screen, collage. Category and the $0 fact. Window of a keyword scan. Effect.
 * #scan 1 screen. The live scanner, then the score in the same window.
 * #gap 1 screen. Word-highlight. The posting's words against the resume.
 * footer close-type. Scan a resume.
 */

const BOOT = `document.documentElement.dataset.landing="";
document.documentElement.dataset.type="software";
document.documentElement.dataset.radius="round";
document.documentElement.dataset.buttons="tonal";
document.documentElement.dataset.motion="";
document.documentElement.dataset.ground="sky";
document.documentElement.classList.add("m-enter");
setTimeout(function(){document.documentElement.classList.add("m-enter-done")},700);
document.documentElement.classList.add("mo-js");
setTimeout(function(){document.documentElement.classList.add("mo-safe")},2500);`

interface KeywordHit {
  keyword: string
  count: number
  score: number
  tier?: 'mustHave' | 'important' | 'secondary'
}

interface ScanResponse {
  matchScore: number
  missingKeywords: KeywordHit[]
  matchedKeywords: KeywordHit[]
  missingMustHaveKeywords: KeywordHit[]
  insights: string[]
  keywordCount: number
  humanScan?: {
    claim: string
    stopReading: string
    dutyLines: string[]
    generatedPhrases: string[]
  }
}

export function ScannerPage() {
  const [jobDescription, setJobDescription] = useState('')
  const [resumeText, setResumeText] = useState('')
  const [uploadedFileName, setUploadedFileName] = useState('')
  const [isParsingPdf, setIsParsingPdf] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState('')
  const [scanResult, setScanResult] = useState<ScanResponse | null>(null)

  useLayoutEffect(() => {
    const html = document.documentElement
    html.dataset.landing = ''
    html.dataset.type = 'software'
    html.dataset.radius = 'round'
    html.dataset.buttons = 'tonal'
    html.dataset.motion = ''
    html.dataset.ground = 'sky'
    html.classList.add('m-enter', 'mo-js')
    const done = window.setTimeout(() => html.classList.add('m-enter-done'), 700)
    const safe = window.setTimeout(() => html.classList.add('mo-safe'), 2500)
    return () => {
      window.clearTimeout(done)
      window.clearTimeout(safe)
      html.removeAttribute('data-landing')
      html.removeAttribute('data-type')
      html.removeAttribute('data-radius')
      html.removeAttribute('data-buttons')
      html.removeAttribute('data-motion')
      html.removeAttribute('data-ground')
      html.classList.remove('m-enter', 'm-enter-done', 'mo-js', 'mo-safe')
    }
  }, [])

  useEffect(() => {
    const srcs: Array<[string, boolean]> = [
      ['/assets/backgrounds/backgrounds.js', false],
      ['/assets/system.js', true],
      ['/assets/motion/motion.js', true],
      ['/assets/layout/layout.js', true],
    ]
    const nodes: HTMLScriptElement[] = []
    let cancelled = false
    const load = (index: number) => {
      if (cancelled || index >= srcs.length) return
      const [src, module] = srcs[index]
      const script = document.createElement('script')
      script.src = src
      if (module) script.type = 'module'
      script.onload = () => load(index + 1)
      script.onerror = () => load(index + 1)
      document.body.appendChild(script)
      nodes.push(script)
    }
    load(0)
    return () => {
      cancelled = true
      nodes.forEach((node) => node.remove())
    }
  }, [])

  useEffect(() => {
    const links = [...document.querySelectorAll<HTMLAnchorElement>('header.nav a.nav__link[href^="#"]')]
    const items = links.flatMap((link) => {
      const id = link.getAttribute('href')?.slice(1)
      const section = id ? document.getElementById(id) : null
      return section ? [{ link, section }] : []
    })
    if (!items.length) return
    const mark = () => {
      const line = window.innerHeight * 0.4
      let current = items[0]
      for (const item of items) {
        if (item.section.getBoundingClientRect().top <= line) current = item
      }
      for (const item of items) {
        if (item === current) item.link.setAttribute('aria-current', 'page')
        else item.link.removeAttribute('aria-current')
      }
    }
    mark()
    window.addEventListener('scroll', mark, { passive: true })
    return () => window.removeEventListener('scroll', mark)
  }, [])

  useEffect(() => {
    if (!scanResult) return
    document.getElementById('scan-result')?.scrollIntoView({ block: 'nearest' })
  }, [scanResult])

  async function handleFileUpload(file: File) {
    setError('')
    setScanResult(null)
    setIsParsingPdf(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/scan/parse-resume-pdf', {
        method: 'POST',
        body: formData,
      })
      const payload = await response.json()

      if (!response.ok) {
        setUploadedFileName('')
        setResumeText('')
        setError(payload.error || 'The PDF could not be read. Use a text PDF under 5 MB.')
        return
      }

      setUploadedFileName(payload.fileName || file.name)
      setResumeText(payload.text || '')
    } catch {
      setUploadedFileName('')
      setResumeText('')
      setError('The PDF could not be read. Use a text PDF under 5 MB.')
    } finally {
      setIsParsingPdf(false)
    }
  }

  async function handleScan() {
    setError('')
    setIsScanning(true)
    setScanResult(null)

    try {
      const response = await fetch('/api/scan/keyword-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText, jobDescription }),
      })
      const payload = await response.json()

      if (!response.ok) {
        setError(payload.error || 'The scan did not finish. Try the same PDF and posting again.')
        return
      }

      setScanResult(payload as ScanResponse)
    } catch {
      setError('The scan did not finish. Try the same PDF and posting again.')
    } finally {
      setIsScanning(false)
    }
  }

  const canScan = Boolean(resumeText.trim() && jobDescription.trim() && !isScanning && !isParsingPdf)

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      <title>Free resume keyword scanner</title>
      <meta
        name="description"
        content="Upload a text PDF and paste one posting. RoleMirror scores the keywords the role repeats and names the ones your resume leaves out."
      />
      <meta name="page-type" content="software" />
      <meta name="site-kind" content="software" />
      <meta property="og:title" content="Free resume keyword scanner" />
      <meta
        property="og:description"
        content="Upload a text PDF and paste one posting. RoleMirror names the keywords your resume leaves out."
      />
      <meta property="og:type" content="website" />
      <meta property="og:image" content="/share.jpg" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="theme-color" content="#f4f7fb" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400..700&family=Funnel+Sans:wght@400..600&family=DM+Mono:wght@400;500&display=swap"
        rel="stylesheet"
      />
      <link rel="stylesheet" href="/assets/system.css" />
      <link rel="stylesheet" href="/assets/ui/cards.css" />
      <link rel="stylesheet" href="/assets/motion/motion.css" />
      <link rel="stylesheet" href="/assets/backgrounds/backgrounds.css" />
      <link rel="stylesheet" href="/assets/layout/layout.css" />
      <link rel="stylesheet" href="/assets/icons/icon.css" />
      <style>{PAGE_CSS}</style>

      <header className="nav nav--centre">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">
            Skip to content
          </a>
          <a className="nav__logo" href="/" aria-label="RoleMirror">
            <LogoMark />
          </a>
          <nav className="nav__links" aria-label="Main">
            <div className="nav__item">
              <a className="nav__link" href="#scan">
                Scan
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#gap">
                Gaps
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="/pricing">
                Prices
              </a>
            </div>
          </nav>
          <div className="nav__actions">
            <SignInButton mode="modal">
              <button type="button" className="nav__link">
                Sign in
              </button>
            </SignInButton>
            <a className="btn btn--primary" href="#scan">
              Scan a resume
            </a>
          </div>
          <button className="nav__toggle" type="button" aria-expanded={false} aria-label="Menu">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero hero--collage" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text grid hero__grid">
              <div className="hero__text span-5">
                <p className="hero__kicker">Free keyword scan</p>
                <h1 id="hero-h">Resume keyword scanner for applicants</h1>
                <p className="hero__lead">
                  Upload a text PDF and paste one posting. RoleMirror scores the keywords the role repeats and names the ones your resume leaves out.
                </p>
                <p className="hero__proof">$0. No account. The PDF is not stored.</p>
                <div className="btn-row">
                  <a className="btn btn--primary" href="#scan">
                    Scan a resume
                  </a>
                  <a className="btn btn--secondary" href="/pricing">
                    See pricing
                  </a>
                </div>
              </div>
              <div
                className="hero__art span-6 start-7"
                data-fx="grain-gradient"
                data-fx-seed="11"
                role="img"
                aria-label="A keyword scan of a senior frontend posting: system design and mentoring missing, React and TypeScript already in the resume"
              >
                <div className="ly-piece ly-piece--main d-win" aria-hidden="true">
                  <div className="d-win__bar">
                    <span className="d-win__dots">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span>Keyword scan</span>
                  </div>
                  <div className="d-win__body">
                    <div className="d-side">
                      <span className="is-on">
                        <i />
                        Missing
                      </span>
                      <span>
                        <i />
                        Present
                      </span>
                      <span className="d-side__label">File</span>
                      <span>
                        <i />
                        Text PDF
                      </span>
                    </div>
                    <div className="d-main">
                      <div className="d-main__head">
                        <div className="d-title">From the posting</div>
                        <span className="d-chip">Senior</span>
                      </div>
                      <div className="d-rows">
                        <KeywordRow name="System design" note="Missing" weight="Missing" />
                        <KeywordRow name="Mentoring" note="Missing" weight="Missing" low />
                        <KeywordRow name="React" note="In the resume" weight="Present" />
                        <KeywordRow name="TypeScript" note="In the resume" weight="Present" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="ly-piece ly-piece--note d-card" aria-hidden="true">
                  <div className="d-card__row">
                    <div className="d-title">File rules</div>
                  </div>
                  <div className="d-note__line">
                    <i>1</i>
                    <span>
                      Text PDF, <b>5 MB</b>
                    </span>
                  </div>
                  <div className="d-note__line">
                    <i>2</i>
                    <span>
                      Scanned pages <b>refused</b>
                    </span>
                  </div>
                  <div className="d-note__line">
                    <i>3</i>
                    <span>
                      The PDF is <b>not stored</b>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={scanResult ? 'section is-open' : 'section'} id="scan" style={{ ['--h' as string]: 1 }} aria-labelledby="scan-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="scan-h">The keyword scan</h2>
              <p>Add the resume and the posting. The scan names missing keywords. It does not write bullets.</p>
            </div>

            {scanResult ? (
              <ScanResult result={scanResult} onAgain={() => setScanResult(null)} />
            ) : (
              <form
                className="scan-app"
                onSubmit={(event) => {
                  event.preventDefault()
                  if (canScan) void handleScan()
                }}
              >
                <div className="scan-pane scan-pane--file">
                  <label className="field">
                    Resume PDF
                    <span className="scan-hint">Text PDF, 5 MB. Scanned pages are refused. The PDF is not stored.</span>
                    <span className="btn btn--secondary scan-file">
                      Add a PDF
                      <input
                        type="file"
                        accept="application/pdf"
                        disabled={isParsingPdf}
                        aria-label="Resume PDF"
                        onChange={(event) => {
                          const selected = event.target.files?.[0]
                          event.target.value = ''
                          if (selected) void handleFileUpload(selected)
                        }}
                      />
                    </span>
                  </label>
                  <p className="scan-status" role="status">
                    {isParsingPdf ? 'Reading the PDF.' : uploadedFileName ? `${uploadedFileName} is in.` : ''}
                  </p>
                  <div className="scan-actions">
                    <button className="btn btn--primary" type="submit" disabled={!canScan} aria-busy={isScanning}>
                      Scan a resume
                    </button>
                    {isScanning ? <p className="scan-status">Scanning the resume.</p> : null}
                    {error ? (
                      <p className="field__error" role="alert">
                        {error}
                      </p>
                    ) : null}
                  </div>
                </div>
                <div className="scan-pane scan-pane--job">
                  <label className="field" htmlFor="job-description">
                    Job description
                    <textarea
                      id="job-description"
                      name="jobDescription"
                      value={jobDescription}
                      onChange={(event) => setJobDescription(event.target.value)}
                    />
                  </label>
                </div>
              </form>
            )}
          </div>
        </section>

        <section
          className="section statement bg-mist"
          id="gap"
          data-moment="word-highlight"
          style={{ ['--h' as string]: 1 }}
          aria-label="Keyword gaps"
        >
          <div className="wrap">
            <p className="t-label">Keyword gaps</p>
            <p className="mo-wh__text">
              The posting names the words. The scan names the ones your resume <strong>leaves out</strong>.
            </p>
          </div>
        </section>
      </main>

      <footer className="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--type">
            <div className="section-head">
              <h2 id="close-h">A scan for one posting</h2>
              <p>The match score follows the keywords extracted from the posting.</p>
            </div>
            <a className="btn btn--primary btn--xl" href="#scan">
              Scan a resume
            </a>
          </div>
          <div className="closing__links">
            <div className="grid">
              <div className="span-6 stack-4">
                <a className="footer__mark" href="#top">
                  <LogoMark large />
                  RoleMirror
                </a>
                <p className="footer__lede">$0 for one resume and one posting.</p>
              </div>
              <div className="span-2 footer__col">
                <h3>Scan</h3>
                <ul>
                  <li>
                    <a href="#scan">The keyword scan</a>
                  </li>
                  <li>
                    <a href="#gap">Keyword gaps</a>
                  </li>
                </ul>
              </div>
              <div className="span-2 footer__col">
                <h3>Prices</h3>
                <ul>
                  <li>
                    <a href="/pricing">See pricing</a>
                  </li>
                  <li>
                    <a href="/">Home</a>
                  </li>
                </ul>
              </div>
              <div className="span-2 footer__col">
                <h3>Account</h3>
                <ul>
                  {features.discoverJobs ? (
                    <li>
                      <a href="/discover">Jobs</a>
                    </li>
                  ) : null}
                  <li>
                    <a href="/privacy">Privacy</a>
                  </li>
                  <li>
                    <a href="/terms">Terms</a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="footer__legal">
              <span>© 2026 RoleMirror</span>
              <a href="/privacy">Privacy</a>
              <a href="/terms">Terms</a>
              <button type="button" className="legal-btn" onClick={openCookieSettings}>
                Cookie settings
              </button>
              <div className="socials" />
            </div>
          </div>
        </div>
      </footer>

      <nav className="actionbar" aria-label="Quick actions">
        <a className="btn btn--primary" href="#scan">
          Scan a resume
        </a>
      </nav>
    </>
  )
}

function ScanResult({ result, onAgain }: { result: ScanResponse; onAgain: () => void }) {
  const [showAll, setShowAll] = useState(false)
  const gaps = [...result.missingKeywords].sort((a, b) => b.score - a.score)
  const visible = showAll ? gaps : gaps.slice(0, 4)
  const matchedCount = result.matchedKeywords.length

  return (
    <div className="scan-result" id="scan-result">
      <div className="scan-score">
        <p className="t-label">Match score</p>
        <p className="t-stat">{result.matchScore}%</p>
        <p>
          {matchedCount} of {result.keywordCount} keywords from the posting appear in the resume.
        </p>
      </div>
      <div className="scan-gaps">
        <p className="t-label">Missing keywords</p>
        {gaps.length === 0 ? (
          <p>No missing keywords in this scan.</p>
        ) : (
          <>
            <div className="d-rows">
              {visible.map((item) => (
                <div className="d-row" key={item.keyword}>
                  <div>
                    <b>{item.keyword}</b>
                    <small>{tierLabel(item.tier)}</small>
                  </div>
                  <span className="num">{item.count}</span>
                  <span className={item.tier === 'mustHave' ? 'd-chip' : 'd-chip d-chip--low'}>Missing</span>
                </div>
              ))}
            </div>
            {gaps.length > 4 ? (
              <button
                type="button"
                className="btn btn--secondary scan-more"
                aria-expanded={showAll}
                onClick={() => setShowAll((open) => !open)}
              >
                {showAll ? 'Hide' : 'Show more'}
              </button>
            ) : null}
          </>
        )}
      </div>
      <ul className="scan-insights">
        {result.insights.map((insight) => (
          <li key={insight}>{insight}</li>
        ))}
      </ul>
      {features.elevenSecondScan && result.humanScan ? <HumanScan human={result.humanScan} /> : null}
      <div className="scan-next">
        <p>A free account includes one tailored resume, with its PDF.</p>
        <div className="btn-row">
          <SignedOut>
            <SignInButton mode="modal">
              <button type="button" className="btn btn--primary">
                Sign up for the rewrite
              </button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <a className="btn btn--primary" href="/">
              Start a rewrite
            </a>
          </SignedIn>
          <button type="button" className="btn btn--secondary" onClick={onAgain}>
            Start another scan
          </button>
        </div>
      </div>
    </div>
  )
}

function HumanScan({
  human,
}: {
  human: NonNullable<ScanResponse['humanScan']>
}) {
  return (
    <div className="scan-human">
      <p className="t-label">11-second read</p>
      <p>{human.claim}</p>
      <p>{human.stopReading}</p>
      {human.dutyLines.length > 0 ? (
        <>
          <p className="t-label">Duty lines</p>
          <ul>
            {human.dutyLines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </>
      ) : null}
      {human.generatedPhrases.length > 0 ? <p>Sounds generated: {human.generatedPhrases.join(', ')}</p> : null}
    </div>
  )
}

function tierLabel(tier: KeywordHit['tier']) {
  if (tier === 'mustHave') return 'Must-have in the posting'
  if (tier === 'important') return 'Important in the posting'
  if (tier === 'secondary') return 'Secondary in the posting'
  return 'In the posting'
}

function LogoMark({ large = false }: { large?: boolean }) {
  return (
    <span className={large ? 'logo-crop logo-crop--lg' : 'logo-crop'}>
      <img src="/logo-mark.png" alt="" width={large ? 52 : 36} height={large ? 60 : 42} loading={large ? 'lazy' : undefined} />
    </span>
  )
}

function KeywordRow({ name, note, weight, low = false }: { name: string; note: string; weight: string; low?: boolean }) {
  return (
    <div className="d-row">
      <div>
        <b>{name}</b>
        <small>{note}</small>
      </div>
      <span className={low ? 'd-chip d-chip--low' : 'd-chip'}>{weight}</span>
    </div>
  )
}

const PAGE_CSS = `
.hero__kicker { color: var(--accent); font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; font-size: var(--t-label); }
.hero .hero__lead { color: var(--accent); font-weight: 500; max-width: 28em; }
.hero__text > p { max-width: 42ch; }
.hero__proof { font-size: var(--t-small); color: var(--muted); }
@media (min-width: 1024px) and (max-width: 1180px) {
  .nav--centre .nav__link { padding-inline: 6px; }
  .nav--centre .nav__actions { gap: 8px; }
}
:root {
  --p-bg: #f4f7fb; --p-surface: #e6edf6; --p-ink: #1a2330; --p-muted: #3d4b60;
  --p-accent: #1152c5; --p-accent-ink: #f4f7fb; --p-action: #1152c5; --p-action-ink: #f4f7fb;
  --p-inv-bg: #1a2330; --p-inv-surface: #272f3c; --p-inv-ink: #f4f7fb; --p-inv-muted: #999fa8;
  --p-inv-accent: #f4f7fb; --p-inv-accent-ink: #1a2330; --p-inv-action: #f4f7fb; --p-inv-action-ink: #1a2330;
  --font-display: "Funnel Display", system-ui, sans-serif;
  --font-text: "Funnel Sans", system-ui, sans-serif;
  --font-mono: "DM Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 400;
  --display-tracking: -0.03em;
  --display-tracking-xl: -0.04em;
  --ly-scale: 0.98;
}
html[data-landing] footer.site-legal { display: none; }
button.nav__link { background: none; font: inherit; color: inherit; cursor: pointer; }
.logo-crop { display: block; width: 36px; height: 42px; flex: none; }
.logo-crop img { width: 36px; height: 42px; object-fit: contain; margin: 0; display: block; }
.logo-crop--lg { width: 52px; height: 60px; }
.logo-crop--lg img { width: 52px; height: 60px; }
.footer__mark { gap: 12px; }
footer.closing .footer__legal { align-items: baseline; }
.legal-btn { appearance: none; background: none; border: 0; margin: 0; padding: 0; color: inherit; font: inherit; line-height: inherit; cursor: pointer; min-height: 0; }
.hero--collage .hero__art { left: auto; right: auto; position: relative; }
.hero__art > canvas, .hero__art > .fx-canvas { position: absolute; inset: 0; z-index: 0; }
.hero__art > .ly-piece { z-index: 1; }
.d-win { background: #fff; color: #1a2330; border-radius: 12px; overflow: hidden; font: 400 14px/1.4 var(--font-text); box-shadow: 0 18px 40px -24px rgb(16 24 40 / .45); }
.d-win__bar { display: flex; align-items: center; gap: 10px; height: 40px; padding: 0 14px; border-bottom: 1px solid rgb(26 35 48 / .08); font-size: 13px; color: #3d4b60; }
.d-win__dots { display: flex; gap: 6px; }
.d-win__dots i { width: 10px; height: 10px; border-radius: 50%; background: #d5dbe3; }
.d-win__body { display: grid; grid-template-columns: 148px 1fr; }
.d-side { padding: 14px 10px; border-right: 1px solid rgb(26 35 48 / .08); display: grid; align-content: start; gap: 2px; font-size: 13px; color: #3d4b60; }
.d-side > span { display: flex; align-items: center; gap: 8px; height: 30px; padding: 0 8px; border-radius: 7px; }
.d-side > span.is-on { background: rgb(17 82 197 / .08); color: #1a2330; font-weight: 500; }
.d-side > span i { width: 14px; height: 14px; border-radius: 4px; background: currentColor; opacity: .35; flex: none; }
.d-side .d-side__label { font-size: 13px; color: #3d4b60; height: 26px; margin-top: 8px; }
.d-main { padding: 16px var(--ly-cut-room, 48px) 20px 16px; display: grid; align-content: start; gap: 12px; min-width: 0; }
.d-main__head, .d-card__row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.d-title { font: 500 16px/1.2 var(--font-text); letter-spacing: -0.01em; }
.d-rows { display: grid; border-top: 1px solid rgb(26 35 48 / .08); }
.d-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 12px; padding: 9px 2px; border-bottom: 1px solid rgb(26 35 48 / .08); font-size: 13px; }
.scan-gaps .d-row { grid-template-columns: minmax(0, 1fr) 36px auto; }
.d-row b { display: block; font-weight: 500; color: #1a2330; }
.d-row small { color: #3d4b60; font-size: 13px; }
.d-row .num { text-align: right; font-variant-numeric: tabular-nums; }
.d-chip { justify-self: end; display: inline-flex; align-items: center; gap: 5px; height: 22px; padding: 0 8px; border-radius: 99px; font-size: 13px; font-weight: 500; background: #e5eefb; color: #11408f; white-space: nowrap; }
.d-chip::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.d-chip--low { background: #f4efe4; color: #6d4e12; }
.d-card { background: #fff; color: #1a2330; border-radius: 12px; padding: 14px 16px; font: 400 14px/1.4 var(--font-text); text-align: left; box-shadow: 0 16px 36px -20px rgb(16 24 40 / .4); }
.hero__art > .ly-piece--note { left: var(--s-6); bottom: var(--s-6); width: 280px; z-index: 2; }
.d-note__line { display: flex; align-items: center; gap: 10px; padding: 7px 0; font-size: 13px; color: #3d4b60; border-top: 1px solid rgb(26 35 48 / .08); }
.d-note__line:first-of-type { border-top: 0; }
.d-note__line i { width: 18px; height: 18px; border-radius: 50%; flex: none; display: grid; place-items: center; background: #e5eefb; color: #11408f; font-style: normal; font-size: 13px; font-weight: 500; }
.d-note__line b { font-weight: 500; color: #1a2330; }
html[data-buttons="tonal"] .btn.btn--secondary { background: transparent; color: var(--ink); border: 1.5px solid var(--ink); }
html[data-landing] .ground-inverse .btn.btn--primary { background: var(--p-action); color: var(--p-action-ink); }
html[data-landing] .ground-inverse .btn.btn--primary:hover { background: color-mix(in oklab, var(--p-action) 86%, var(--p-ink)); }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }
#scan .section-head { max-width: 40rem; }
.scan-app, .scan-result {
  background: #fff; color: #1a2330; border: 1px solid rgb(26 35 48 / .12); border-radius: 12px;
  box-shadow: 0 18px 40px -28px rgb(16 24 40 / .35); min-height: 0;
}
.scan-app { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--gutter); }
.scan-pane { min-width: 0; min-height: 0; padding: 20px 24px 24px; }
.scan-pane--file { grid-column: 1 / span 5; display: flex; flex-direction: column; gap: 16px; border-right: 1px solid rgb(26 35 48 / .12); }
.scan-pane--job { grid-column: 7 / span 6; display: flex; flex-direction: column; }
.scan-pane--job .field { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; }
.scan-pane .field { font-size: var(--t-body); }
.scan-hint { display: block; color: var(--muted); font-weight: 400; font-size: var(--t-small); line-height: 1.45; }
.scan-file { position: relative; justify-self: start; overflow: hidden; }
.scan-file input { position: absolute; inset: 0; opacity: 0; cursor: pointer; font-size: 16px; }
.scan-status { margin: 0; min-height: 1.4em; color: var(--muted); font-size: var(--t-small); }
.scan-status:empty { min-height: 0; }
.scan-actions { display: grid; gap: 12px; justify-items: start; margin-top: 8px; }
.scan-pane textarea { width: 100%; height: 240px; min-height: 240px; resize: vertical; }
#scan.is-open { height: auto; min-height: calc(var(--h, 1) * 100svh); }
#scan.is-open > .wrap { height: auto; }
.scan-result { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); gap: 8px 28px; padding: 22px 24px 24px; align-content: start; overflow: visible; flex: none; min-height: auto; }
.scan-score .t-stat { font-size: clamp(48px, 5vw, 72px); line-height: 1; letter-spacing: -0.04em; }
.scan-score p, .scan-next p, .scan-insights, .scan-human p { margin: 0; }
.scan-gaps { min-width: 0; }
.scan-more { margin-top: 16px; justify-self: start; }
.scan-insights { grid-column: 1 / -1; display: grid; gap: 8px; padding: 0; margin: 4px 0 0; list-style: none; }
.scan-insights li { padding-top: 8px; border-top: 1px solid rgb(26 35 48 / .08); }
.scan-human { grid-column: 1 / -1; display: grid; gap: 8px; }
.scan-human ul { margin: 0; padding-left: 1.1em; }
.scan-next { grid-column: 1 / -1; display: grid; gap: 14px; justify-items: start; padding-top: 8px; }
#gap { align-content: start; min-height: 100svh; }
#gap .mo-wh__text { font-size: clamp(36px, 4.4vw, 64px); max-width: 16em; }
footer.closing .btn, footer.closing .btn * { transition: none; }
footer#contact { height: auto; min-height: calc(var(--h, 1) * 100svh); }
footer#contact > .wrap { height: auto; grid-template-rows: auto auto; row-gap: 80px; align-content: start; }
footer#contact .closing__cta.close--type > .btn.btn--xl {
  align-self: start; width: auto; max-width: min(100%, 640px); height: auto; min-height: 64px; padding: 20px 44px;
}
@media (max-width: 1279px) {
  #scan, #gap, footer#contact { height: auto; min-height: calc(var(--h, 1) * 100lvh); }
}
@media (max-width: 1023px) {
  .hero__art > .ly-piece--note { display: none; }
  .scan-app { grid-template-columns: minmax(0, 1fr); }
  .scan-pane--file, .scan-pane--job { grid-column: 1 / -1; }
  .scan-pane--file { border-right: 0; border-bottom: 1px solid rgb(26 35 48 / .12); }
  .scan-pane textarea { min-height: 160px; height: 160px; flex: none; }
}
@media (max-width: 639px) {
  .d-win__body { grid-template-columns: minmax(0, 1fr); }
  .d-side { display: none; }
  .hero__art .d-win__bar { height: 32px; }
  .hero__art .d-row { padding-block: 6px; }
  .hero__art .d-rows .d-row:nth-child(n+2) { display: none; }
  .scan-result { grid-template-columns: minmax(0, 1fr); }
  .scan-actions .btn, .scan-file { width: 100%; }
  footer#contact .closing__cta.close--type > .btn.btn--xl { align-self: stretch; width: 100%; max-width: none; min-height: 52px; padding: 16px 28px; font: 500 var(--t-body)/1 var(--font-text); letter-spacing: 0; }
  footer#contact > .wrap { row-gap: 48px; }
  footer.closing .footer__legal { justify-content: flex-start; }
  footer#contact { padding-bottom: 96px; }
  #gap { --hm: 1; min-height: 100lvh; }
}
@media (max-width: 1023px) {
  footer#contact .closing__cta.close--type > .btn.btn--xl { min-height: 52px; padding: 16px 32px; font: 500 var(--t-body)/1 var(--font-text); letter-spacing: 0; }
}
`
