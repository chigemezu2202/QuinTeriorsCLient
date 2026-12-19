"use client";

import Link from "next/link";
import { useCurrentAdmin } from "@/app/admins/_components/admin-data";
import { VerifyAccount } from "../_components/verify-account";

export default function VerifyPage() {
  const { result } = useCurrentAdmin();
  if (!result) return null;
  return result.email_verified_at
    ? <Link className="text-primary" href="/profile">Email verified. Back to profile</Link>
    : <VerifyAccount email={result.email} />;
}
