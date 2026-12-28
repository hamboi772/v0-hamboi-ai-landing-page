import { NextResponse } from "next/server"

// The reading library now links to verified sources. The legacy endpoint accepted
// caller-supplied user IDs and used privileged database access. Retire it without
// reading, writing, or deleting any historic records.
function retired() {
  return NextResponse.json({ error: "Reading progress is no longer stored by this library." }, { status: 410, headers: { "Cache-Control": "no-store" } })
}
export const GET = retired
export const POST = retired
