import type { Metadata } from 'next'

import { ScannerPage } from '@/components/scanner/ScannerPage'

export const metadata: Metadata = {
  title: 'Free resume keyword scanner',
  description:
    'Upload a text PDF and paste one posting. RoleMirror scores the keywords the role repeats and names the ones your resume leaves out. $0, no account, and the PDF is not stored.',
  openGraph: {
    title: 'Free resume keyword scanner',
    description:
      'Upload a text PDF and paste one posting. RoleMirror names the keywords your resume leaves out.',
    images: ['/share.jpg'],
  },
}

export default function FreeResumeScannerRoute() {
  return <ScannerPage />
}
