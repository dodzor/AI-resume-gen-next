"use client"

import { useRouter } from "next/navigation"
import { useBeginDiscoverRequest } from "@/components/DiscoverRequestSpinner"

export function RemoteCheckbox({ checked, href }: { checked: boolean; href: string }) {
  const router = useRouter()
  const beginDiscoverRequest = useBeginDiscoverRequest()

  return (
    <label className="dj-check">
      <input
        type="checkbox"
        checked={checked}
        onChange={() => {
          beginDiscoverRequest(href)
          router.push(href)
        }}
      />
      Remote
    </label>
  )
}
