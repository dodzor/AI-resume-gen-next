import type { Metadata } from 'next'

import { PricingPage } from '@/components/pricing/PricingPage'
import { OFFER } from '@/lib/plan-limits'

export const metadata: Metadata = {
  title: 'Resume tailoring prices for job seekers',
  description: `One tailored resume is free. This search is ${OFFER.searchPrice} once for ${OFFER.paidApplications} tailored applications over ${OFFER.searchDays} days. Still looking is ${OFFER.monthlyPrice} a month.`,
  openGraph: {
    title: 'Resume tailoring prices for job seekers',
    description: `One tailored resume is free. This search is ${OFFER.searchPrice} once for ${OFFER.paidApplications} tailored applications.`,
    images: ['/share.jpg'],
  },
  twitter: { card: 'summary_large_image' },
}

export default function PricingRoute() {
  return <PricingPage />
}
