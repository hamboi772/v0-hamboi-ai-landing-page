"use client"

import { useEffect } from "react"

// Old referral links continue to open the homepage but no longer trigger
// a request or create a browser ID. Preserve unrelated query parameters.
export function ReferralTracker() {
  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.has("ref")) {
      url.searchParams.delete("ref")
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
    }
    try {
      localStorage.removeItem("hamboi_user_id")
      localStorage.removeItem("hamboi_tracked_referrals")
    } catch {
      // Browser storage can be unavailable; no tracking is performed either way.
    }
  }, [])
  return null
}
