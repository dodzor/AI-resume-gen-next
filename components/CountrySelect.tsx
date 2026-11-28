"use client"

import { useRouter } from "next/navigation"
import { useBeginDiscoverRequest } from "@/components/DiscoverRequestSpinner"

export function CountrySelect({
  value,
  options,
}: {
  value: string
  options: Array<{ value: string; label: string; href: string }>
}) {
  const router = useRouter()
  const beginDiscoverRequest = useBeginDiscoverRequest()

  return (
    <label className="field dj-country">
      <span>Country</span>
      <select
        value={value}
        onChange={(event) => {
          const next = options.find((option) => option.value === event.target.value)
          if (!next) return
          beginDiscoverRequest(next.href)
          router.push(next.href)
        }}
      >
        {options.map((option) => (
          <option key={option.value || "any"} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
