import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import { AuthForms } from "@/components/features/auth-forms";

export const metadata: Metadata = {
  title: "Sign in — Acceleron Autos",
  description:
    "Sign in or create your Acceleron account to track favourites, book test drives and pick up where you left off.",
};

export default function SignInPage() {
  return (
    <section className="relative min-h-[calc(100svh-4rem)] overflow-hidden bg-[#0b0c10]">
      {/* Blueprint grid + brand glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(128,128,128,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(128,128,128,0.07) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
      <div
        aria-hidden="true"
        className="glow-drift absolute -left-24 bottom-0 h-80 w-96 rounded-full bg-primary/15 blur-[130px]"
      />

      {/* Right-side supercar visual, fading into the dark canvas */}
      <div aria-hidden="true" className="absolute inset-y-0 right-0 hidden w-[52%] lg:block">
        <Image
          src="/images/hero-supercar.jpg"
          alt=""
          fill
          sizes="55vw"
          className="object-cover [mask-image:linear-gradient(to_right,transparent,black_45%)]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0c10]/70 via-transparent to-transparent" />
      </div>

      <div className="relative mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8">
        <Suspense fallback={<div className="max-w-md text-sm text-white/60">Loading…</div>}>
          <AuthForms />
        </Suspense>

        {/* Visual column spacer — the masked image above is the visual */}
        <div aria-hidden="true" className="hidden lg:block" />
      </div>
    </section>
  );
}
