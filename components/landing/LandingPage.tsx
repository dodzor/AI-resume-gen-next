'use client'

import { useEffect, useLayoutEffect } from 'react'
import { SignInButton } from '@clerk/nextjs'

import { features } from '@/config/features'
import { openCookieSettings } from '@/components/CookieConsent'
import { OFFER } from '@/lib/plan-limits'

/**
 * Deal: software. Hero collage. Palette: charcoal-room-sage, blue-black-cornflower and
 * lunar-grey-bronze are near-black and clash with the white plate of the blue logo, so the
 * page uses the logo's own paper (#f4f7fb) and blue (#1152c5). Type funnel. Nav nav-centre.
 * Footer footer-dark. Close close-type. Rhythm space. The limits section is the one
 * ground change, edge to edge. Buttons tonal. Mark: the logo file. Ground sky. Effect
 * grain-gradient in the hero art. Moment: word-highlight. Grounds: bg-band on steps, bg-mist
 * on the statement.
 * Voice: technical-dry. You for the buyer, RoleMirror for the work. No pun on the name.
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

const DIAGRAM = {
  layout: 'lanes',
  alt: 'A job description goes into RoleMirror, which reads seniority, keywords and the themes the role cares about.',
  input: { label: 'Job description', icon: 'ui:file-text', sub: 'One role' },
  core: { label: 'RoleMirror', icon: 'ui:scan-text' },
  lanes: [
    { label: 'Seniority', icon: 'ui:user', done: true, sub: 'Tone and level' },
    { label: 'Keywords', icon: 'ui:tags', done: true, sub: 'By importance' },
    { label: 'Themes', icon: 'ui:list', done: true, sub: 'What the role values' },
  ],
  motion: { cycle: 3.2 },
}

function AnalyzeButton({ className }: { className: string }) {
  return (
    <SignInButton mode="modal">
      <button type="button" className={className}>
        Analyze a job description
      </button>
    </SignInButton>
  )
}

function LogoMark({ large = false }: { large?: boolean }) {
  return (
    <span className={large ? 'logo-crop logo-crop--lg' : 'logo-crop'}>
      <img src="/logo-mark.png" alt="" width={large ? 52 : 36} height={large ? 60 : 42} loading={large ? 'lazy' : undefined} />
    </span>
  )
}

function PlanIcon({ src }: { src: string }) {
  return <img className="plan-icon" src={src} alt="" width={28} height={28} loading="lazy" />
}

export function LandingPage() {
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
      ['/assets/diagrams/mount.js', true],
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

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      <title>RoleMirror: Mirror the role. Get the interview.</title>
      <meta
        name="description"
        content="Paste a job description and see exactly what your resume needs to say — and why. RoleMirror extracts the skills, keywords and themes that matter, and helps you tailor your resume to the role."
      />
      <meta name="page-type" content="software" />
      <meta name="site-kind" content="software" />
      <meta property="og:title" content="RoleMirror: Mirror the role. Get the interview." />
      <meta
        property="og:description"
        content="Paste a job description and see exactly what your resume needs to say — and why."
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
      <link rel="stylesheet" href="/assets/diagrams/diagram.css" />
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
              <a className="nav__link" href="#analysis">
                Analysis
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#steps">
                How it works
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#prices">
                Prices
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#questions">
                Coach
              </a>
            </div>
          </nav>
          <div className="nav__actions">
            <SignInButton mode="modal">
              <button type="button" className="nav__link">
                Sign in
              </button>
            </SignInButton>
            <AnalyzeButton className="btn btn--primary" />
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
                <p className="hero__kicker">Job description intelligence</p>
                <h1 id="hero-h">Mirror the role. Get the interview.</h1>
                <p className="hero__lead">
                  Paste a job description and see exactly what your resume needs to say — and why.
                </p>
                <p>
                  RoleMirror analyzes any job description, extracts the skills, keywords and themes that truly matter, and helps you tailor your resume to the role.
                </p>
                <p className="hero__proof">
                  Most resume tools help you format your resume.{' '}
                  <strong>RoleMirror helps you align it to the role.</strong>
                </p>
                <div className="btn-row">
                  <AnalyzeButton className="btn btn--primary" />
                  <a className="btn btn--secondary" href="/free-resume-scanner">
                    Try free scanner
                  </a>
                </div>
              </div>
              <div
                className="hero__art span-6 start-7"
                data-fx="grain-gradient"
                data-fx-seed="7"
                role="img"
                aria-label="Job description analysis for a senior frontend engineer: seniority, top keywords, and what the role really cares about"
              >
                <div className="ly-piece ly-piece--main d-win" aria-hidden="true">
                  <div className="d-win__bar">
                    <span className="d-win__dots">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span>Job description analysis</span>
                  </div>
                  <div className="d-win__body">
                    <div className="d-side">
                      <span>
                        <i />
                        Reading
                      </span>
                      <span className="is-on">
                        <i />
                        Keywords
                      </span>
                      <span>
                        <i />
                        Themes
                      </span>
                      <span className="d-side__label">Tone</span>
                      <span>
                        <i />
                        Senior
                      </span>
                      <span className="d-side__label">Next</span>
                      <span>
                        <i />
                        Rewrite
                      </span>
                    </div>
                    <div className="d-main">
                      <div className="d-main__head">
                        <div className="d-title">Top keywords</div>
                        <span className="d-chip">Senior</span>
                      </div>
                      <div className="d-rows">
                        <KeywordRow name="System design" count="5" weight="High" />
                        <KeywordRow name="React" count="6" weight="High" />
                        <KeywordRow name="TypeScript" count="4" weight="High" />
                        <KeywordRow name="Ownership" count="3" weight="High" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="ly-piece ly-piece--note d-card" aria-hidden="true" data-ly-steps="700">
                  <div className="d-card__row">
                    <div className="d-title">What this role really cares about</div>
                    <span className="d-chip" data-step data-step-at="4">
                      Ready
                    </span>
                  </div>
                  <div className="d-note__line" data-step>
                    <i>1</i>
                    <span>
                      <b>Ownership</b>, system design and mentoring
                    </span>
                  </div>
                  <div className="d-note__line" data-step>
                    <i>2</i>
                    <span>
                      Decisions you <b>owned</b> end-to-end
                    </span>
                  </div>
                  <div className="d-note__line" data-step>
                    <i>3</i>
                    <span>
                      <b>Mentoring</b> and leveling up others
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="analysis" style={{ ['--h' as string]: 1 }} aria-labelledby="analysis-h">
          <div className="wrap">
            <div className="grid grid--top">
              <h2 className="span-5" id="analysis-h">
                Job description analysis
              </h2>
              <p className="span-6 start-7">
                We pulled out the tone, critical keywords, and themes this role cares about. We rewrite your bullets, summary and skills to weave them in — without sounding like a robot.{' '}
                <a className="link" href="#steps">
                  See how it works
                </a>
              </p>
            </div>
            <div className="ui app" role="img" aria-label="One senior frontend posting: detected seniority, keywords by how often they appear, the themes, and the lines the resume still has to carry" data-ui-pause-host>
              <div className="app__pane app__pane--list">
                <div className="a-read">
                  <div className="a-read__bar">
                    <span className="ui-dots" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="a-read__role">Senior frontend engineer</span>
                    <span className="d-chip">Senior</span>
                  </div>
                  <p className="a-read__sum">This role cares about ownership, system design, and mentoring.</p>
                  <div className="a-read__label">
                    Keywords <span>Times in the posting</span>
                  </div>
                  <div className="a-kws">
                    <AnalysisKeyword name="React" count="6" weight="High" />
                    <AnalysisKeyword name="System design" count="5" weight="High" />
                    <AnalysisKeyword name="TypeScript" count="4" weight="High" />
                    <AnalysisKeyword name="Ownership" count="3" weight="High" />
                    <AnalysisKeyword name="Mentoring" count="2" weight="Medium" mid />
                  </div>
                </div>
              </div>
              <div className="app__pane app__pane--open">
                <div className="a-themes-block">
                  <div className="a-read__label">Themes</div>
                  <div className="a-themes">
                    <span>Ownership</span>
                    <span>System design</span>
                    <span>Mentoring</span>
                  </div>
                </div>
                <div className="ui ui-panel ui-checks" data-ui="checklist" data-ui-loop>
                  <div className="ui-checks__head">
                    <div className="ui-title">Recommendations</div>
                    <span className="ui-spacer" />
                    <div className="ui-meta" data-checks-count>
                      2 of 5
                    </div>
                  </div>
                  <div className="ui-checks__bar">
                    <i data-checks-bar style={{ ['--k' as string]: 0.4 }} />
                  </div>
                  <ul className="ui-checks__list">
                    <Check done label="Show impact designing complex systems" />
                    <Check done label="Highlight decisions you owned end-to-end" />
                    <Check label="Include mentoring and leveling up others" />
                    <Check label="Weave in the critical keywords" />
                    <Check label="Cover the themes this role cares about" />
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section statement bg-mist" id="read" data-moment="word-highlight" style={{ ['--h' as string]: 1 }} aria-label="The reading">
          <div className="wrap">
            <p className="t-label">Resume alignment</p>
            <p className="mo-wh__text">
              Resume tools help you write resumes. RoleMirror helps you understand what the job actually <strong>wants</strong>.
            </p>
          </div>
        </section>

        <section className="section bg-band" id="steps" style={{ ['--h' as string]: 1 }} aria-labelledby="steps-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="steps-h">How it works</h2>
            </div>
            <div className="grid steps">
              <article className="card card--row span-4">
                <h3>Paste a job description</h3>
                <p>Drop in the exact posting you want to target.</p>
                <div className="panel panel--inset" role="img" aria-label="A checklist of lines the resume has to carry, two of five done">
                  <div className="stage stage--fade-b">
                    <div className="at-rise fit">
                      <div className="ui ui-panel ui-checks" data-ui="checklist" data-ui-loop>
                        <div className="ui-checks__head">
                          <div className="ui-title">What the role cares about</div>
                          <span className="ui-spacer" />
                          <div className="ui-meta" data-checks-count>
                            2 of 5
                          </div>
                        </div>
                        <div className="ui-checks__bar">
                          <i data-checks-bar style={{ ['--k' as string]: 0.4 }} />
                        </div>
                        <ul className="ui-checks__list">
                          <Check done label="Show impact designing complex systems" />
                          <Check done label="Highlight decisions you owned" />
                          <Check label="Include mentoring others" />
                          <Check label="Weave in the critical keywords" />
                          <Check label="Cover the themes this role cares about" />
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article className="card card--row span-4">
                <h3>See what the job emphasizes</h3>
                <p>See what the job truly emphasizes, not just raw keyword counts.</p>
                <div className="panel panel--inset" role="img" aria-label="Three notes from the reading: seniority, ranked keywords, and the lines to carry">
                  <div className="stage stage--fade-b">
                    <div className="at-rise fit">
                      <div className="ui ui-notify" data-ui="notify" data-ui-loop>
                        <ul className="ui-notify__list" data-notify-list>
                          <li className="ui-note">
                            <span className="ui-note__ico" aria-hidden="true">
                              <svg className="ui-icon" viewBox="0 0 16 16">
                                <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
                              </svg>
                            </span>
                            <span className="ui-note__text">
                              <span className="ui-note__title">
                                Seniority and tone<time>now</time>
                              </span>
                              <span className="ui-note__body">Senior, ownership, systems thinking</span>
                            </span>
                          </li>
                          <li className="ui-note">
                            <span className="ui-note__ico" aria-hidden="true">
                              <svg className="ui-icon" viewBox="0 0 16 16">
                                <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
                              </svg>
                            </span>
                            <span className="ui-note__text">
                              <span className="ui-note__title">
                                Top keywords<time>now</time>
                              </span>
                              <span className="ui-note__body">React, TypeScript, system design</span>
                            </span>
                          </li>
                          <li className="ui-note">
                            <span className="ui-note__ico" aria-hidden="true">
                              <svg className="ui-icon" viewBox="0 0 16 16">
                                <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
                              </svg>
                            </span>
                            <span className="ui-note__text">
                              <span className="ui-note__title">
                                Themes<time>now</time>
                              </span>
                              <span className="ui-note__body">Mentorship and design systems</span>
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article className="card card--row span-4">
                <h3>Rewrite your resume to match the role</h3>
                <p>Generate aligned bullets, summaries and skills that mirror what the hiring team is looking for.</p>
                <div className="panel panel--inset" role="img" aria-label="Tone set to senior. Junior and mid stay off.">
                  <div className="stage stage--fade-b">
                    <div className="at-rise fit">
                      <div className="ui ui-panel ui-toggles" data-ui="toggles" data-ui-loop>
                        <div className="ui-head">
                          <div className="ui-title">CV tone</div>
                          <span className="ui-spacer" />
                          {/* <div className="ui-meta">Senior</div> */}
                        </div>
                        <ul className="ui-toggles__list">
                          <Tone label="Junior level" sub="Entry titles and early work" on={false} />
                          <Tone label="Mid level" sub="Hands-on work you can point to" on={false} />
                          <Tone label="Senior level" sub="Scope you already owned" on />
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="flow" style={{ ['--h' as string]: 1 }} aria-labelledby="flow-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="flow-h">Instant job analysis</h2>
              <p>Paste a job description and instantly get tone, seniority, keywords and themes — all ranked by importance.</p>
            </div>
            <div className="panel panel--flush" role="img" aria-label={DIAGRAM.alt} data-ui-loop>
              <div className="dg" data-ui-loop data-diagram={JSON.stringify(DIAGRAM)} />
            </div>
          </div>
        </section>

        <section
          className="section ground-inverse"
          id="limits"
          style={{ ['--h' as string]: 1 }}
          aria-labelledby="limits-h"
        >
          <div className="wrap">
            <div className="section-head">
              <h2 id="limits-h">Expert-level guidance, instantly</h2>
              <p>RoleMirror goes beyond keyword matching. It understands what the role truly values — ownership, scope, systems, mentorship — and helps you demonstrate that through concrete, well-written bullets.</p>
            </div>
            <ul className="rows">
              <li>
                <span className="rows__name">
                  Job descriptions
                  <small>Seniority, keywords, themes and recommendations</small>
                </span>
                <span className="rows__value">In seconds</span>
              </li>
              <li>
                <span className="rows__name">
                  Bullets and summaries
                  <small>Built-in buzzword filtering, so it sounds sharp</small>
                </span>
                <span className="rows__value">Not generic</span>
              </li>
              <li>
                <span className="rows__name">
                  Keyword and theme coverage
                  <small>What your resume already covers, and what is missing</small>
                </span>
                <span className="rows__value">Fill the gaps</span>
              </li>
            </ul>
          </div>
        </section>

        <section className="section" id="prices" style={{ ['--h' as string]: 1 }} aria-labelledby="prices-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="prices-h">One resume free</h2>
              <p>
                The scanner needs no account. A free account includes one tailored resume with PDF. This search is {OFFER.searchPrice} for eight applications over {OFFER.searchDays} days.
              </p>
            </div>
            <div className="grid">
              <article className="card card--plan span-4">
                <PlanIcon src="/assets/icons/ui-file-text.svg" />
                <h3>Free</h3>
                <p>One tailored resume, with its PDF.</p>
                <p className="price">
                  <span className="t-stat">$0</span>
                </p>
                <SignInButton mode="modal">
                  <button type="button" className="btn btn--secondary">
                    Create the free resume
                  </button>
                </SignInButton>
                <ul className="checks">
                  <li>Scanner, no account</li>
                  <li>One tailored resume</li>
                  <li>PDF included</li>
                </ul>
              </article>
              <article className="card card--plan span-4 is-featured">
                <PlanIcon src="/assets/icons/ui-scan-text.svg" />
                <h3>This search</h3>
                <p>For this round of applications. 30 days.</p>
                <p className="price">
                  <span className="t-stat">{OFFER.searchPrice}</span>
                  <span>once</span>
                </p>
                <a className="btn btn--primary" href="/pricing">
                  See pricing
                </a>
                <ul className="checks">
                  <li>{OFFER.searchDays} days</li>
                  <li>Up to {OFFER.paidApplications} tailored applications</li>
                  <li>PDF included</li>
                  <li>Does not renew</li>
                </ul>
              </article>
              <article className="card card--plan span-4">
                <PlanIcon src="/assets/icons/ui-list.svg" />
                <h3>Still looking plan</h3>
                <p>For a search that continues.</p>
                <p className="price">
                  <span className="t-stat">{OFFER.monthlyPrice}</span>
                  <span>/ month</span>
                </p>
                <a className="btn btn--primary" href="/pricing">
                  See pricing
                </a>
                <ul className="checks">
                  <li>Same eight applications</li>
                  <li>Billed each month</li>
                  <li>PDF included</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="questions" style={{ ['--h' as string]: 1 }} aria-labelledby="questions-h">
          <div className="wrap grid grid--top">
            <div className="span-5">
              <h2 id="questions-h">Your personal resume alignment coach</h2>
              <p>Instead of guessing what to say, RoleMirror shows you how well your resume matches the job and where to improve — with concrete, AI‑powered suggestions.</p>
              <img className="plan-icon" src="/assets/icons/ui-scan-text.svg" alt="" width={28} height={28} loading="lazy" />
            </div>
            <div className="faq span-6 start-7">
              <div className="faq__item">
                <h3>Instant job analysis</h3>
                <p>Paste a job description and instantly get tone, seniority, keywords and themes — all ranked by importance.</p>
              </div>
              <div className="faq__item">
                <h3>Targeted resume rewrites</h3>
                <p>Rewrite bullets and summaries with one click to align with the job’s language, without buzzwords or fluff.</p>
              </div>
              <div className="faq__item">
                <h3>Keyword and theme coverage</h3>
                <p>See exactly which skills and themes your resume already covers — and what’s missing — across bullets and skills.</p>
              </div>
              <div className="faq__item">
                <h3>ATS optimization</h3>
                <p>Detect missing keywords that ATS systems scan for so your resume mirrors what screening tools expect.</p>
              </div>
              <div className="faq__item">
                <h3>One resume free</h3>
                <p>The scanner needs no account. A free account includes one tailored resume with PDF.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--type">
            <div className="section-head">
              <h2 id="close-h">Start seeing exactly how well your resume matches each job</h2>
              <p>
                Paste a job description, get the real signal — seniority, keywords, themes and recommendations — and transform your resume with profession-aware AI rewrites.
              </p>
            </div>
            <AnalyzeButton className="btn btn--primary btn--xl" />
          </div>
          <div className="closing__links">
            <div className="grid">
              <div className="span-4 stack-4">
                <a className="footer__mark" href="#top">
                  <LogoMark large />
                  RoleMirror
                </a>
                <p className="footer__lede">Works best for knowledge workers: engineers, designers, PMs, marketers and more.</p>
              </div>
              <div className="span-2 footer__col">
                <h3>Analysis</h3>
                <ul>
                  <li>
                    <a href="#analysis">Job description analysis</a>
                  </li>
                  <li>
                    <a href="#read">Resume alignment</a>
                  </li>
                </ul>
              </div>
              <div className="span-2 footer__col">
                <h3>How it works</h3>
                <ul>
                  <li>
                    <a href="#steps">The three steps</a>
                  </li>
                  <li>
                    <a href="#flow">Instant job analysis</a>
                  </li>
                </ul>
              </div>
              <div className="span-2 footer__col">
                <h3>Prices</h3>
                <ul>
                  <li>
                    <a href="#prices">One resume free</a>
                  </li>
                  <li>
                    <a href="/pricing">See pricing</a>
                  </li>
                </ul>
              </div>
              <div className="span-2 footer__col">
                <h3>Coach</h3>
                <ul>
                  <li>
                    <a href="#questions">Alignment coach</a>
                  </li>
                  <li>
                    <a href="/free-resume-scanner">Try free scanner</a>
                  </li>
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
        <AnalyzeButton className="btn btn--primary" />
      </nav>
    </>
  )
}

function AnalysisKeyword({ name, count, weight, mid = false }: { name: string; count: string; weight: string; mid?: boolean }) {
  return (
    <div className="a-kw">
      <b>{name}</b>
      <span className="num">{count}</span>
      <span className={mid ? 'd-chip d-chip--mid' : 'd-chip'}>{weight}</span>
    </div>
  )
}

function KeywordRow({ name, count, weight, low = false }: { name: string; count: string; weight: string; low?: boolean }) {
  return (
    <div className="d-row">
      <div>
        <b>{name}</b>
        <small>In the posting</small>
      </div>
      <span className="num">{count}</span>
      <span className={low ? 'd-chip d-chip--low' : 'd-chip'}>{weight}</span>
    </div>
  )
}

function Check({ done, label }: { done?: boolean; label: string }) {
  return (
    <li className={done ? 'ui-check is-done' : 'ui-check'}>
      <span className="ui-check__box">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m4.5 8.2 2.3 2.3 4.7-5" />
        </svg>
      </span>
      <span className="ui-check__label">{label}</span>
    </li>
  )
}

function Tone({ label, sub, on }: { label: string; sub: string; on: boolean }) {
  return (
    <li className="ui-tg">
      <span className="ui-tg__text">
        <span className="ui-tg__label">{label}</span>
        <span className="ui-tg__sub">{sub}</span>
      </span>
      <button className={on ? 'ui-switch is-on' : 'ui-switch'} type="button" role="switch" aria-checked={on} aria-label={label}>
        <i />
      </button>
    </li>
  )
}

const PAGE_CSS = `
.hero__kicker { color: var(--accent); font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; font-size: var(--t-label); }
.hero .hero__lead { color: var(--accent); font-weight: 500; max-width: 28em; }
.hero__text > p { max-width: 42ch; }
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
html[data-landing] footer.site-legal, html[data-landing] nextjs-portal { display: none; }
button.nav__link { background: none; font: inherit; color: inherit; cursor: pointer; }
.logo-crop { display: block; width: 36px; height: 42px; flex: none; }
.logo-crop img { width: 36px; height: 42px; object-fit: contain; margin: 0; display: block; }
.logo-crop--lg { width: 52px; height: 60px; }
.logo-crop--lg img { width: 52px; height: 60px; }
.footer__mark { gap: 12px; }
.plan-icon { display: block; width: 28px; height: 28px; margin-bottom: 12px; }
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
.d-row { display: grid; grid-template-columns: minmax(0, 1fr) 36px 72px; align-items: center; gap: 12px; padding: 9px 2px; border-bottom: 1px solid rgb(26 35 48 / .08); font-size: 13px; }
.d-row b { display: block; font-weight: 500; color: #1a2330; }
.d-row small { color: #3d4b60; font-size: 13px; }
.d-row .num { text-align: right; font-variant-numeric: tabular-nums; }
.d-chip { justify-self: end; display: inline-flex; align-items: center; gap: 5px; height: 22px; padding: 0 8px; border-radius: 99px; font-size: 13px; font-weight: 500; background: #e5eefb; color: #11408f; white-space: nowrap; }
.d-chip::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.d-chip--low { background: #f4efe4; color: #6d4e12; }
.d-card { background: #fff; color: #1a2330; border-radius: 12px; padding: 14px 16px; font: 400 14px/1.4 var(--font-text); text-align: left; box-shadow: 0 16px 36px -20px rgb(16 24 40 / .4); }
.hero__art > .ly-piece--note { left: var(--s-6); bottom: var(--s-6); width: 300px; z-index: 2; }
.d-note__line { display: flex; align-items: center; gap: 10px; padding: 7px 0; font-size: 13px; color: #3d4b60; border-top: 1px solid rgb(26 35 48 / .08); }
.d-note__line:first-of-type { border-top: 0; }
.d-note__line i { width: 18px; height: 18px; border-radius: 50%; flex: none; display: grid; place-items: center; background: #e5eefb; color: #11408f; font-style: normal; font-size: 13px; font-weight: 500; }
.d-note__line b { font-weight: 500; color: #1a2330; }
.hero__proof { font-size: var(--t-small); color: var(--muted); }
.app.ui { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--gutter); margin-top: var(--s-7); background: var(--u-bg, #fff); border: 1px solid var(--u-border, rgb(26 35 48 / .12)); border-radius: var(--u-r, 12px); box-shadow: var(--u-shadow, 0 18px 40px -28px rgb(16 24 40 / .35)); }
.app > .app__pane--list { grid-column: 1 / span 5; }
.app > .app__pane--open { grid-column: 7 / span 6; }
.app > .app__pane { position: relative; min-width: 0; min-height: 0; overflow: hidden; }
.app > .app__pane + .app__pane { border-left: 1px solid var(--u-line, rgb(26 35 48 / .12)); }
.app > .app__pane > .ui-panel { width: 100%; border: 0; border-radius: 0; box-shadow: none; }
.app > .app__pane::after { content: ""; position: absolute; inset: auto 0 0 0; height: 64px; background: linear-gradient(transparent, var(--u-bg, #fff)); pointer-events: none; }
#analysis .app > .app__pane::after { display: none; }
.a-read { display: grid; align-content: start; gap: 14px; padding: 18px 20px 22px; color: #1a2330; font: 400 14px/1.4 var(--font-text); }
.a-read__bar { display: flex; align-items: center; gap: 10px; min-width: 0; }
.a-read__role { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.a-read__bar .d-chip { margin-left: auto; }
.a-read__sum { margin: 0; color: #3d4b60; font-size: 14px; line-height: 1.5; }
.a-read__label { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; font-size: 13px; font-weight: 500; color: #1a2330; }
.a-read__label span { font-weight: 400; color: #3d4b60; }
.a-kws { display: grid; border-top: 1px solid rgb(26 35 48 / .08); }
.a-kw { display: grid; grid-template-columns: minmax(0, 1fr) 28px auto; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid rgb(26 35 48 / .08); font-size: 13px; }
.a-kw b { font-weight: 500; }
.a-kw .num { text-align: right; font-variant-numeric: tabular-nums; color: #3d4b60; }
.a-themes-block { display: grid; gap: 10px; padding: 18px 20px 0; }
.a-themes { display: flex; flex-wrap: wrap; gap: 8px; }
#analysis .app__pane--open { padding-bottom: 52px; }
#analysis .ui-checks { width: 100%; }
.a-themes span { display: inline-flex; align-items: center; height: 28px; padding: 0 10px; border-radius: 99px; background: #e6edf6; color: #1a2330; font-size: 13px; }
#analysis .d-chip--mid { background: #e6edf6; color: #3d4b60; }
#flow .dg-node.is-ink, #flow .dg-node--core, #flow .dg-node--core-pill { background: transparent; border-color: transparent; box-shadow: none; color: var(--ink); }
#flow .dg-node.is-ink .dg-ic, #flow .dg-node.is-ink .dg-label { color: var(--ink); }
#flow .dg-node--core::before, #flow .dg-node--core::after, #flow .dg-node--core-pill::before, #flow .dg-node--core-pill::after { content: none; display: none; }
html[data-buttons="tonal"] .btn.btn--secondary { background: transparent; color: var(--ink); border: 1.5px solid var(--ink); }
html[data-landing] .ground-inverse .btn.btn--primary { background: var(--p-action); color: var(--p-action-ink); }
html[data-landing] .ground-inverse .btn.btn--primary:hover { background: color-mix(in oklab, var(--p-action) 86%, var(--p-ink)); }
@media (hover: hover) and (pointer: fine) {
  html[data-landing]:not([data-motion="off"]) .card.card--plan { transition: transform 180ms ease; }
  html[data-landing]:not([data-motion="off"]) .card.card--plan:hover { transform: translateY(-2px); }
}
footer.closing .btn, footer.closing .btn * { transition: none; }
footer#contact { height: auto; min-height: calc(var(--h, 1) * 100svh); }
footer#contact > .wrap { height: auto; grid-template-rows: auto auto; row-gap: 80px; align-content: start; }
footer#contact .closing__cta.close--type > .btn.btn--xl {
  align-self: start;
  width: auto;
  max-width: min(100%, 640px);
  height: auto;
  min-height: 64px;
  padding: 20px 44px;
}
#limits { color: var(--p-inv-ink); }
#limits :is(h2, p, .rows__name, .rows__value) { color: var(--p-inv-ink); }
#limits .rows__name { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; }
#limits small { color: #d5dde6; font-weight: 400; }
#steps .panel { --p-h: 360px; }
#steps .at-rise { --ax: 20px; --ay: 28px; --fit-max: 300px; }
#flow .panel { --p-h: 420px; }
#flow .dg { width: 100%; height: 100%; }
#questions .span-5 { display: grid; align-content: start; gap: 28px; }
#questions .span-5 h2 { line-height: 1.24; letter-spacing: -0.02em; text-wrap: balance; }
#questions .span-5 p { line-height: 1.65; margin: 0; hyphens: none; }
#read { align-content: start; min-height: 100svh; }
#read .mo-wh__text { font-size: clamp(36px, 4.4vw, 64px); max-width: 16em; }
@media (max-width: 1279px) {
  #analysis, #read, #steps, #flow, #limits, #prices, #questions, footer#contact {
    height: auto;
    min-height: calc(var(--h, 1) * 100lvh);
  }
  #steps, #prices { --h: 2; }
}
@media (min-width: 1024px) and (max-width: 1279px) {
  #steps .grid > .card.span-4 { grid-column: auto / span 4; }
  #steps .panel { --p-h: 200px; }
  #steps .at-rise { --fit-max: 220px; }
  #prices { --h: 1; }
}
@media (min-width: 640px) and (max-width: 1023px) {
  #steps, #prices { min-height: calc(2 * 100lvh); }
}
@media (max-width: 1023px) {
  .hero__art > .ly-piece--note { left: var(--s-4); bottom: var(--s-4); width: 270px; }
  .app.ui { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
  .app > .app__pane--list, .app > .app__pane--open { grid-column: 1 / -1; }
  .app > .app__pane--list { max-height: 252px; }
  #analysis .app > .app__pane--list { max-height: none; }
  .app > .app__pane--list::after { display: none; }
  .app .ui-win__side { display: none; }
  .app .ui-win__body { grid-template-columns: minmax(0, 1fr); }
  .app > .app__pane + .app__pane { border-left: 0; border-top: 1px solid var(--u-line, rgb(26 35 48 / .12)); }
}
@media (max-width: 639px) {
  .app.ui { grid-template-rows: minmax(0, 1fr); }
  #analysis .app.ui { grid-template-rows: auto auto; }
  .app > .app__pane--list { display: none; }
  #analysis .app > .app__pane--list { display: block; }
  .app > .app__pane + .app__pane { border-top: 0; }
  .d-win__body { grid-template-columns: minmax(0, 1fr); }
  .d-side { display: none; }
  footer#contact .closing__cta.close--type > .btn.btn--xl { align-self: stretch; width: 100%; max-width: none; min-height: 52px; padding: 16px 28px; font: 500 var(--t-body)/1 var(--font-text); letter-spacing: 0; }
  footer#contact > .wrap { row-gap: 48px; }
  footer.closing .footer__legal { justify-content: flex-start; }
  #flow .dg-node--tile { width: 84px; height: auto; min-height: 40px; flex-direction: column; padding: 8px 4px 6px; }
  #flow .dg-node--tile > .dg-cap { position: static; translate: none; width: 76px; max-width: 76px; white-space: normal; font-size: 11px; line-height: 13px; }
  footer#contact { padding-bottom: 128px; }
  #steps .panel { --p-h: 240px; }
  #flow .panel { --p-h: 280px; }
  #analysis, #read, #flow, #limits, #questions { --hm: 1; min-height: 100lvh; }
  #questions { padding-top: 48px; padding-bottom: 20px; }
  #steps, #prices, footer#contact { --hm: 2; min-height: calc(2 * 100lvh); }
}
@media (max-width: 1023px) {
  footer#contact .closing__cta.close--type > .btn.btn--xl { min-height: 52px; padding: 16px 32px; font: 500 var(--t-body)/1 var(--font-text); letter-spacing: 0; }
}
`
