import { redirect } from "next/navigation";

export default function Register() {
  // Workspace accounts are created in Administrators.
  redirect("/login");
}
