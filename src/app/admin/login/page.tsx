import { Suspense } from "react";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "./login-form";
import { LoginPanel } from "./login-panel";

export const metadata: Metadata = {
  title: "Sign in — Wardiere Admin",
};

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-dark via-brand to-brand-light p-10 text-white lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.15),transparent_45%)]" />
        <div className="relative flex items-center gap-2">
          <img src="/logo.svg" alt="" className="size-9 rounded-lg" />
          <span className="text-lg font-semibold">Wardiere Admin</span>
        </div>
        <div className="relative flex flex-col gap-4">
          <ShieldCheck className="size-9" />
          <h1 className="max-w-xs text-2xl font-semibold leading-snug">
            Manage your peptide catalog with confidence.
          </h1>
          <p className="max-w-sm text-sm text-white/80">
            Products, categories, orders, customers, and reviews — all in one
            secure, professional dashboard.
          </p>
        </div>
        <p className="relative text-xs text-white/60">
          © {new Date().getFullYear()} Wardiere. All rights reserved.
        </p>
      </div>

      <div className="flex items-center justify-center bg-muted/30 px-4 py-10">
        <LoginPanel>
          <Suspense>
            <LoginForm />
          </Suspense>
        </LoginPanel>
      </div>
    </div>
  );
}
