'use client'

import { useEffect, useLayoutEffect } from 'react'
import { SignedIn, SignedOut, SignInButton } from '@clerk/nextjs'
import { CheckoutButton, usePlans } from '@clerk/nextjs/experimental'

import { features } from '@/config/features'
import { openCookieSettings } from '@/components/CookieConsent'
import { OFFER } from '@/lib/plan-limits'
import { planTierFromLabel } from '@/lib/plan-tier'

/**
 * Same brand as the home page: logo paper (#f4f7fb) and blue (#1152c5), Funnel,
 * nav-centre, footer-dark, close-type, buttons tonal, ground sky.
 * Voice: technical-dry. You for the buyer, RoleMirror for the work.
 *
 * software
 * #plans 1 screen. The h1 and three plan cards with checkout.
 * #questions 1 screen. Billing questions.
 * footer close-type. Get this search.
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

type ClerkPlan = {
  id: string
  name: string
  slug: string
  isDefault: boolean
  isRecurring: boolean
  hasBaseFee: boolean
  fee: {
    amount: number
    amountFormatted: string
    currencySymbol: string
  }
}

function matchPlan(plans: ClerkPlan[], tier: 'search' | 'pro') {
  const labeled = plans.find(
    (plan) => planTierFromLabel(plan.slug) === tier || planTierFromLabel(plan.name) === tier
  )
  if (labeled) return labeled
  const isEnterprise = (plan: ClerkPlan) =>
    planTierFromLabel(plan.slug) === 'enterprise' || planTierFromLabel(plan.name) === 'enterprise'
  if (tier === 'search') {
    return plans.find((plan) => !plan.isDefault && !plan.isRecurring && plan.hasBaseFee && !isEnterprise(plan))
  }
  return plans.find(
    (plan) =>
      !plan.isDefault &&
      plan.isRecurring &&
      !isEnterprise(plan) &&
      planTierFromLabel(plan.slug) !== 'search' &&
      planTierFromLabel(plan.name) !== 'search'
  )
}

function priceFromPlan(plan: ClerkPlan | undefined, fallback: string) {
  if (!plan?.fee || plan.fee.amount <= 0) return fallback
  const symbol = plan.fee.currencySymbol || '$'
  const formatted = plan.fee.amountFormatted
  const withSymbol = formatted.startsWith(symbol) ? formatted : `${symbol}${formatted}`
  return withSymbol.replace(/\.00$/, '')
}

function PayButton({
  plan,
  children,
  className,
}: {
  plan: ClerkPlan | undefined
  children: string
  className: string
}) {
  const button = (
    <button type="button" className={className}>
      {children}
    </button>
  )

  return (
    <>
      <SignedIn>
        {plan ? (
          <CheckoutButton
            planId={plan.id}
            planPeriod="month"
            newSubscriptionRedirectUrl="/"
            checkoutProps={{
              appearance: {
                elements: {
                  drawerBackdrop: { zIndex: 10000 },
                  drawerRoot: { zIndex: 10001 },
                },
              },
            }}
          >
            {button}
          </CheckoutButton>
        ) : (
          <button type="button" className={className} disabled>
            {children}
          </button>
        )}
      </SignedIn>
      <SignedOut>
        <SignInButton mode="modal" fallbackRedirectUrl="/pricing">
          {button}
        </SignInButton>
      </SignedOut>
    </>
  )
}

export function PricingPage() {
  const { data, isLoading } = usePlans({ for: 'user' })
  const plans = (data ?? []) as ClerkPlan[]
  const searchPlan = matchPlan(plans, 'search')
  const monthlyPlan = matchPlan(plans, 'pro')
  const searchPrice = priceFromPlan(searchPlan, OFFER.searchPrice)
  const monthlyPrice = priceFromPlan(monthlyPlan, OFFER.monthlyPrice)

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
          <a className="nav__logo" href="/" aria-label="RoleMirror home">
            <LogoMark />
          </a>
          <nav className="nav__links" aria-label="Main">
            <div className="nav__item">
              <a className="nav__link" href="#plans">
                Plans
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#questions">
                Questions
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="/free-resume-scanner">
                Scanner
              </a>
            </div>
          </nav>
          <div className="nav__actions">
            <SignedOut>
              <SignInButton mode="modal" fallbackRedirectUrl="/pricing">
                <button type="button" className="nav__link">
                  Sign in
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <a className="nav__link" href="/">
                Open the app
              </a>
            </SignedIn>
            <PayButton plan={searchPlan} className="btn btn--primary">
              Get this search
            </PayButton>
          </div>
          <button className="nav__toggle" type="button" aria-expanded={false} aria-label="Menu">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </header>

      <main id="top">
        <section className="section" id="plans" data-enter style={{ ['--h' as string]: 1 }} aria-labelledby="plans-h">
          <div className="wrap">
            <div className="section-head">
              <h1 id="plans-h">Plans and prices</h1>
              <p>Every plan includes the PDF. Pay once for this round of applications, or monthly while the search keeps going.</p>
            </div>
            <div className="grid">
              <article className="card card--plan span-4">
                <PlanIcon src="/assets/icons/ui-file-text.svg" />
                <h3>Free</h3>
                <p>One tailored resume, with its PDF.</p>
                <p className="price">
                  <span className="t-stat">$0</span>
                </p>
                <SignedOut>
                  <SignInButton mode="modal" fallbackRedirectUrl="/">
                    <button type="button" className="btn btn--secondary">
                      Create the free resume
                    </button>
                  </SignInButton>
                </SignedOut>
                <SignedIn>
                  <a className="btn btn--secondary" href="/">
                    Open the app
                  </a>
                </SignedIn>
                <ul className="checks">
                  <li>Scanner, no account</li>
                  <li>One tailored resume</li>
                  <li>PDF included</li>
                </ul>
              </article>
              <article className="card card--plan span-4 is-featured">
                <PlanIcon src="/assets/icons/ui-scan-text.svg" />
                <h3>This search</h3>
                <p>For this round of applications.</p>
                <p className="price">
                  <span className="t-stat">{searchPrice}</span>
                  <span>once</span>
                </p>
                <PayButton plan={searchPlan} className="btn btn--primary">
                  {`Buy for ${searchPrice}`}
                </PayButton>
                <ul className="checks">
                  <li>{OFFER.searchDays} days</li>
                  <li>Up to {OFFER.paidApplications} tailored applications</li>
                  <li>PDF included</li>
                  <li>Does not renew</li>
                </ul>
                {!isLoading && !searchPlan ? <p className="plan-note">Checkout for this pass is not open yet.</p> : null}
              </article>
              <article className="card card--plan span-4">
                <PlanIcon src="/assets/icons/ui-list.svg" />
                <h3>Still looking</h3>
                <p>For a search that keeps going.</p>
                <p className="price">
                  <span className="t-stat">{monthlyPrice}</span>
                  <span>/ month</span>
                </p>
                <PayButton plan={monthlyPlan} className="btn btn--secondary">
                  {`Subscribe for ${monthlyPrice}`}
                </PayButton>
                <ul className="checks">
                  <li>{OFFER.paidApplications} applications each month</li>
                  <li>PDF included</li>
                  <li>Cancel any time</li>
                </ul>
                {!isLoading && !monthlyPlan ? <p className="plan-note">Monthly checkout is not open yet.</p> : null}
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="questions" style={{ ['--h' as string]: 1 }} aria-labelledby="questions-h">
          <div className="wrap grid grid--top">
            <div className="span-5">
              <h2 id="questions-h">Questions about billing</h2>
              <p>A plan belongs to the account you sign in with. Checkout opens after sign-in.</p>
              <img className="plan-icon" src="/assets/icons/ui-user.svg" alt="" width={28} height={28} loading="lazy" />
            </div>
            <div className="faq span-6 start-7">
              <div className="faq__item">
                <h3>When the {OFFER.searchDays} days end</h3>
                <p>
                  This search stops and is not charged again. To keep going, move to Still looking at {monthlyPrice} a month, or buy This search again.
                </p>
              </div>
              <div className="faq__item">
                <h3>One resume per application</h3>
                <p>
                  Each tailored resume you create for a job description counts as one application. Analyzing a job description or exporting a PDF does not count.
                </p>
              </div>
              <div className="faq__item">
                <h3>{OFFER.paidApplications} applications a month on Still looking</h3>
                <p>{monthlyPrice} each month. The count resets with the billing month. Cancel any time.</p>
              </div>
              <div className="faq__item">
                <h3>A PDF with every resume</h3>
                <p>The free resume comes with its PDF too. Export a resume as often as you edit it.</p>
              </div>
              <div className="faq__item">
                <h3>The free resume scanner</h3>
                <p>The scanner is $0 and needs no account. It names the keywords a resume leaves out.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--type">
            <div className="section-head">
              <h2 id="close-h">One search, paid once</h2>
              <p>
                {searchPrice} for {OFFER.searchDays} days and {OFFER.paidApplications} tailored applications. One tailored resume stays free.
              </p>
            </div>
            <PayButton plan={searchPlan} className="btn btn--primary">
              Get this search
            </PayButton>
          </div>
          <div className="closing__links">
            <div className="grid">
              <div className="span-6 stack-4">
                <a className="footer__mark" href="/">
                  <LogoMark large />
                  RoleMirror
                </a>
                <p className="footer__lede">Works best for knowledge workers: engineers, designers, PMs, marketers and more.</p>
              </div>
              <div className="span-2 footer__col">
                <h3>Prices</h3>
                <ul>
                  <li>
                    <a href="#plans">Plans and prices</a>
                  </li>
                  <li>
                    <a href="#questions">Billing questions</a>
                  </li>
                </ul>
              </div>
              <div className="span-2 footer__col">
                <h3>Product</h3>
                <ul>
                  <li>
                    <a href="/">Home</a>
                  </li>
                  <li>
                    <a href="/free-resume-scanner">Try free scanner</a>
                  </li>
                  {features.discoverJobs ? (
                    <li>
                      <a href="/discover">Jobs</a>
                    </li>
                  ) : null}
                </ul>
              </div>
              <div className="span-2 footer__col">
                <h3>Legal</h3>
                <ul>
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
        <PayButton plan={searchPlan} className="btn btn--primary">
          Get this search
        </PayButton>
      </nav>
    </>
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

const PAGE_CSS = `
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
.plan-icon { display: block; width: 28px; height: 28px; margin-bottom: 12px; }
.plan-note { margin: 0; font-size: var(--t-small); color: var(--muted); }
footer.closing .footer__legal { align-items: baseline; }
.legal-btn { appearance: none; background: none; border: 0; margin: 0; padding: 0; color: inherit; font: inherit; line-height: inherit; cursor: pointer; min-height: 0; }
html[data-buttons="tonal"] .btn.btn--secondary { background: transparent; color: var(--ink); border: 1.5px solid var(--ink); }
html[data-landing] .ground-inverse .btn.btn--primary { background: var(--p-action); color: var(--p-action-ink); }
html[data-landing] .ground-inverse .btn.btn--primary:hover { background: color-mix(in oklab, var(--p-action) 86%, var(--p-ink)); }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }
/* Clerk's checkout drawer is position:fixed with no z-index. .wrap is z-index:1, so the plan card paints over the Pay sheet. */
.cl-drawerBackdrop { z-index: 10000; }
.cl-drawerRoot { z-index: 10001; }
@media (hover: hover) and (pointer: fine) {
  html[data-landing]:not([data-motion="off"]) .card.card--plan { transition: transform 180ms ease; }
  html[data-landing]:not([data-motion="off"]) .card.card--plan:hover { transform: translateY(-2px); }
}
#plans h1 { font-size: var(--t-h2); }
#questions .span-5 { display: grid; align-content: start; gap: 28px; }
#questions .span-5 h2 { line-height: 1.24; letter-spacing: -0.02em; text-wrap: balance; }
#questions .span-5 p { line-height: 1.65; margin: 0; hyphens: none; }
footer.closing .btn, footer.closing .btn * { transition: none; }
footer#contact { height: auto; min-height: calc(var(--h, 1) * 100svh); }
footer#contact > .wrap { height: auto; grid-template-rows: auto auto; row-gap: 80px; align-content: start; }
footer#contact .closing__cta.close--type > .btn { align-self: start; }
@media (max-width: 1279px) {
  #plans, #questions, footer#contact { height: auto; min-height: calc(var(--h, 1) * 100lvh); }
  #plans { --h: 2; }
}
@media (min-width: 1024px) and (max-width: 1279px) {
  #plans { --h: 1; }
}
@media (min-width: 640px) and (max-width: 1023px) {
  #plans { min-height: calc(2 * 100lvh); }
}
@media (max-width: 639px) {
  footer#contact .closing__cta.close--type > .btn { align-self: stretch; width: 100%; }
  footer#contact > .wrap { row-gap: 48px; }
  footer.closing .footer__legal { justify-content: flex-start; }
  footer#contact { padding-bottom: 128px; }
  #questions { --hm: 1; min-height: 100lvh; }
  #plans { --hm: 2; min-height: calc(2 * 100lvh); }
  footer#contact { min-height: 100lvh; }
}
`
