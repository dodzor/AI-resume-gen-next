'use client'

import { useEffect, useLayoutEffect, type ReactNode } from 'react'
import { SignedIn, SignedOut, SignInButton } from '@clerk/nextjs'

/**
 * Same brand as the home page: logo paper (#f4f7fb) and blue (#1152c5), Funnel,
 * nav-centre, buttons tonal. The legal footer and the cookie banner stay, so the
 * page is marked data-discover, not data-landing.
 */

const BOOT = `document.documentElement.dataset.discover="";
document.documentElement.dataset.type="software";
document.documentElement.dataset.radius="round";
document.documentElement.dataset.buttons="tonal";
document.documentElement.dataset.motion="";
document.documentElement.classList.add("mo-js");`

export function DiscoverShell({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const html = document.documentElement
    html.dataset.discover = ''
    html.dataset.type = 'software'
    html.dataset.radius = 'round'
    html.dataset.buttons = 'tonal'
    html.dataset.motion = ''
    html.classList.add('mo-js')
    return () => {
      html.removeAttribute('data-discover')
      html.removeAttribute('data-type')
      html.removeAttribute('data-radius')
      html.removeAttribute('data-buttons')
      html.removeAttribute('data-motion')
      html.classList.remove('mo-js')
    }
  }, [])

  useEffect(() => {
    const srcs = ['/assets/system.js', '/assets/motion/motion.js']
    const nodes: HTMLScriptElement[] = []
    let cancelled = false
    const load = (index: number) => {
      if (cancelled || index >= srcs.length) return
      const script = document.createElement('script')
      script.src = srcs[index]
      script.type = 'module'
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

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      <meta name="page-type" content="software" />
      <meta name="site-kind" content="software" />
      <meta name="theme-color" content="#f4f7fb" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400..700&family=Funnel+Sans:wght@400..600&family=DM+Mono:wght@400;500&display=swap"
        rel="stylesheet"
      />
      <link rel="stylesheet" href="/assets/system.css" />
      <link rel="stylesheet" href="/assets/motion/motion.css" />
      <style>{PAGE_CSS}</style>

      <header className="nav nav--centre">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">
            Skip to content
          </a>
          <a className="nav__logo" href="/" aria-label="RoleMirror">
            <span className="logo-crop">
              <img src="/logo-mark.png" alt="" width={36} height={42} />
            </span>
          </a>
          <nav className="nav__links" aria-label="Main">
            <div className="nav__item">
              <a className="nav__link" href="/discover" aria-current="page">
                Discover jobs
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="/free-resume-scanner">
                Free scanner
              </a>
            </div>
          </nav>
          <div className="nav__actions">
            <SignedOut>
              <SignInButton mode="modal">
                <button type="button" className="nav__link">
                  Log in
                </button>
              </SignInButton>
              <SignInButton mode="modal">
                <button type="button" className="btn btn--primary">
                  Get started for free
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <a className="btn btn--primary" href="/">
                Open app
              </a>
            </SignedIn>
          </div>
          <button className="nav__toggle" type="button" aria-expanded={false} aria-label="Menu">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </header>

      {children}
    </>
  )
}

const PAGE_CSS = `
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
}
button.nav__link { background: none; font: inherit; color: inherit; cursor: pointer; }
.logo-crop { display: block; width: 36px; height: 42px; flex: none; }
.logo-crop img { width: 36px; height: 42px; object-fit: contain; margin: 0; display: block; }
html[data-buttons="tonal"] .btn.btn--secondary { background: transparent; color: var(--ink); border: 1.5px solid var(--ink); }
@media (min-width: 1024px) and (max-width: 1180px) {
  .nav--centre .nav__link { padding-inline: 6px; }
  .nav--centre .nav__actions { gap: 8px; }
}

.dj { padding-block: calc(var(--nav-h, 72px) + var(--s-8)) var(--s-9); min-height: 100svh; }
.dj__head { display: grid; gap: var(--s-4); max-width: 44rem; }
.dj__kicker { color: var(--accent); font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; font-size: var(--t-label); }
.dj__head h1 { font-size: var(--t-h2); }
.dj__lead { color: var(--muted); max-width: 40em; }
.dj__search { display: flex; gap: var(--s-3); align-items: end; margin-top: var(--s-7); }
.dj__search .field { flex: 1; min-width: 0; }
.dj__search .btn-row { flex-wrap: nowrap; }
.dj__filters { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-6); margin-top: var(--s-4); }
.dj-check { display: inline-flex; align-items: center; gap: var(--s-3); min-height: 44px; max-width: 100%; font-size: var(--t-small); font-weight: 500; color: var(--ink); cursor: pointer; }
.dj-check input { width: 20px; height: 20px; flex: none; accent-color: var(--accent); }
.dj-check span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dj-country { display: inline-flex; align-items: center; gap: var(--s-3); grid-auto-flow: column; }
.dj-country select { width: auto; max-width: 20rem; }
.dj-link { display: inline-flex; align-items: center; min-height: 44px; background: none; border: 0; padding: 0; font: 500 var(--t-small)/1.4 var(--font-text); color: var(--accent); cursor: pointer; text-decoration: underline; text-decoration-color: transparent; text-underline-offset: 3px; transition: text-decoration-color var(--dur) var(--ease); }
.dj-link:hover { text-decoration-color: currentColor; }
.dj-muted { margin: var(--s-3) 0 0; font-size: var(--t-small); color: var(--muted); }
.dj-error { margin-top: var(--s-7); padding: var(--s-4) var(--s-5); border-radius: var(--r-sm); background: #fdeceb; color: #8a1f17; font-size: var(--t-small); }
.dj__count { margin-top: var(--s-7); font-size: var(--t-small); color: var(--muted); }
.dj__empty { margin-top: var(--s-7); font-size: var(--t-small); color: var(--muted); }
.dj-pages { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--s-1); margin-top: var(--s-5); }
.dj-pages .btn { min-width: 36px; padding-inline: var(--s-3); font-variant-numeric: tabular-nums; }
.dj-pages .btn[aria-current="page"] { background: var(--p-action); color: var(--p-action-ink); border-color: var(--p-action); }
.dj-pages .btn[aria-disabled="true"] { opacity: 0.4; pointer-events: none; }
.dj-pages__gap { padding-inline: var(--s-1); color: var(--muted); }
.dj-list { list-style: none; margin: var(--s-5) 0 0; padding: 0; background: #fff; border: 1px solid rgb(26 35 48 / .12); border-radius: 12px; box-shadow: 0 18px 40px -28px rgb(16 24 40 / .35); }
.dj-job { display: grid; grid-template-columns: 56px minmax(0, 1fr); gap: var(--s-3); padding: var(--s-5) var(--s-6); }
.dj-job + .dj-job { border-top: 1px solid rgb(26 35 48 / .08); }
.dj-job__n { padding-top: 2px; text-align: right; font: 500 var(--t-small)/1.4 var(--font-text); font-variant-numeric: tabular-nums; color: #8a94a3; }
.dj-job__title { font: 500 var(--t-body)/1.35 var(--font-text); color: var(--ink); text-decoration: underline; text-decoration-color: transparent; text-underline-offset: 3px; transition: color var(--dur) var(--ease), text-decoration-color var(--dur) var(--ease); }
.dj-job__title:hover { color: var(--accent); text-decoration-color: currentColor; }
.dj-job__meta { margin: var(--s-1) 0 0; font-size: var(--t-small); color: var(--muted); }
.dj-job__match { margin: var(--s-1) 0 0; display: inline-flex; align-items: center; gap: 5px; height: 22px; padding: 0 8px; border-radius: 99px; font-size: 13px; font-weight: 500; background: #e5eefb; color: #11408f; }
.dj-job__match::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.dj-job__body { display: grid; justify-items: start; }
.dj-job__body .link { padding-block: 12px; margin-block: calc(var(--s-2) - 12px) -12px; background-origin: content-box; font-size: var(--t-small); color: var(--accent); }
html[data-discover] .cookie-banner h2 { font: 600 14px/1.4 var(--font-text); letter-spacing: 0; }

html[data-discover] footer.site-legal { border-top: 1px solid rgb(26 35 48 / .08); background: var(--p-bg); color: var(--p-muted); font: 400 var(--t-small)/1.4 var(--font-text); }
html[data-discover] footer.site-legal :is(a, button) { color: inherit; }
html[data-discover] footer.site-legal :is(a, button):hover { color: var(--p-ink); }

@media (max-width: 639px) {
  .dj { padding-block: calc(var(--nav-h, 56px) + var(--s-6)) var(--s-8); }
  .dj__search { flex-direction: column; align-items: stretch; }
  .dj__filters { flex-direction: column; align-items: stretch; gap: var(--s-1); }
  .dj-country select { flex: 1; max-width: none; }
  .dj-job { grid-template-columns: 32px minmax(0, 1fr); padding: var(--s-4); }
  .dj-pages .btn { height: 44px; }
}
`
