"use client"

import { useSearchParams } from "next/navigation"

// Settings signs out to /sign-in?deleted=1 after an account deletion is
// accepted (src/app/(app)/settings/page.tsx).
export const ACCOUNT_DELETED_PARAM = "deleted"

export const AccountDeletedNotice = () => {
  const searchParams = useSearchParams()
  if (searchParams.get(ACCOUNT_DELETED_PARAM) !== "1") return null
  return (
    <p
      role="status"
      className="w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-center text-[13px] text-on-surface-2"
    >
      Your account and data have been deleted.
    </p>
  )
}
