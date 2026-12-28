import { privateJson } from "@/lib/private-response"

// Retire implicit referral tracking and the legacy privileged write path.
// No historical conversions or records are deleted.
export async function POST() {
  return privateJson({ error: "Automatic referral tracking is no longer available." }, { status: 410 })
}
