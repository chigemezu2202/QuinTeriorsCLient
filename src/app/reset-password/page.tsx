import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/refine-ui/form/reset-password-form";

export const metadata: Metadata = {
  title: "Reset password | QuinTeriors",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ResetPassword() {
  return <ResetPasswordForm />;
}
