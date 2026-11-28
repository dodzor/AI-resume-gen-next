'use client'

import { useLayoutEffect } from 'react'
import { Authenticated, Unauthenticated } from 'convex/react'

import Content from '../components/content'
import { LandingPage } from '@/components/landing/LandingPage'

/** The landing marks the document before paint. The wizard takes that mark off. */
function SignedInHome() {
  useLayoutEffect(() => {
    document.documentElement.removeAttribute('data-landing')
  }, [])
  return <Content />
}

/** Signed-out visitors get the landing page. Signed-in visitors get the resume wizard. */
export default function Home() {
  return (
    <>
      <Authenticated>
        <SignedInHome />
      </Authenticated>
      <Unauthenticated>
        <LandingPage />
      </Unauthenticated>
    </>
  )
}
