import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Entrar · devpucallpa", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/devpucallpa");
  return <LoginForm />;
}
