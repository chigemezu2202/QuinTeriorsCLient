import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/refine-ui/form/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot password | QuinTeriors",
  robots: { index: false, follow: false },
};

export default function ForgotPassword() {
  return <ForgotPasswordForm />;
}
