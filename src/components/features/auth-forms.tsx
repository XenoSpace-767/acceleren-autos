"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Shield,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/components/providers/auth-provider";
import {
  FAVORITES_STORAGE_KEY,
  useFavorites,
} from "@/components/providers/favorites-provider";
import type { SessionUser } from "@/lib/auth";

/** Inline brand marks — lucide dropped brand icons. */
function BrandIcon({ brand }: { brand: "google" | "github" | "facebook" }) {
  const paths: Record<typeof brand, string> = {
    google:
      "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.04 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z",
    github:
      "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
    facebook:
      "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  };
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
      <path d={paths[brand]} />
    </svg>
  );
}
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup";

const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password needs at least 8 characters"),
});

const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Tell us your name"),
    email: z.string().trim().email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirm: z.string(),
  })
  .refine((values) => values.confirm === values.password, {
    path: ["confirm"],
    message: "Passwords don't match",
  });

type SignInValues = z.infer<typeof signInSchema>;
type SignUpValues = z.infer<typeof signUpSchema>;

function PasswordField({
  id,
  label,
  error,
  register,
  autoComplete,
}: {
  id: string;
  label: string;
  error?: string;
  register: Record<string, unknown>;
  autoComplete?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-medium text-white/80">
        {label}
      </Label>
      <div className="relative">
        <Lock
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/45"
        />
        <Input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder="••••••••"
          className="border-white/15 bg-white/5 pl-10 pr-10 text-white placeholder:text-white/40 focus-visible:border-primary"
          aria-invalid={error ? true : undefined}
          {...register}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-white/50 transition-colors hover:text-white"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function AuthForms() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next");
  const { user, setUser, signOut } = useAuth();
  const { setIds: setFavoriteIds } = useFavorites();

  const [mode, setMode] = useState<Mode>("signin");
  const [hint, setHint] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const signIn = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });
  const signUp = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "", confirm: "" },
  });

  const toggleMode = () => {
    setMode((m) => (m === "signin" ? "signup" : "signin"));
    setHint(null);
    setSubmitError(null);
  };

  const socialNote = () =>
    setHint("OAuth social login is optional — email & password sign-in is live.");

  const readGuestFavorites = (): string[] => {
    try {
      const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((x): x is string => typeof x === "string")
        : [];
    } catch {
      return [];
    }
  };

  const handleAuthSuccess = (signedInUser: SessionUser, favoriteIds?: string[]) => {
    setUser(signedInUser);
    if (Array.isArray(favoriteIds)) {
      setFavoriteIds(favoriteIds);
      try {
        window.localStorage.removeItem(FAVORITES_STORAGE_KEY);
      } catch {
        /* ignore */
      }
    }
    const safeNext =
      nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//")
        ? nextUrl
        : signedInUser.role === "admin" || signedInUser.role === "staff"
          ? "/admin"
          : "/account";
    router.push(safeNext);
    router.refresh();
  };

  const fillDemo = (email: string, password: string) => {
    setMode("signin");
    setSubmitError(null);
    setHint(null);
    signIn.setValue("email", email, { shouldValidate: true });
    signIn.setValue("password", password, { shouldValidate: true });
  };

  if (user) {
    return (
      <div role="status" className="max-w-md space-y-5">
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Signed in
        </h1>
        <p className="text-sm text-white/75">
          Welcome back, <span className="font-semibold text-white">{user.name}</span>{" "}
          ({user.email}).
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/account">
              My Account
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          {(user.role === "admin" || user.role === "staff") && (
            <Button asChild variant="outline">
              <Link href="/admin">
                <Shield className="size-4" aria-hidden="true" />
                Admin Hub
              </Link>
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            className="text-white/75 hover:text-white"
            onClick={async () => {
              await signOut();
              router.refresh();
            }}
          >
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md">
      <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
        {mode === "signin" ? "Sign In" : "Create Account"}
      </h1>
      <p className="mt-3 text-sm text-white/60">
        {mode === "signin"
          ? "Welcome back — sync your saved cars and track bookings."
          : "Join Acceleron in under a minute to sync your shortlist."}
      </p>

      {mode === "signin" ? (
        <form
          onSubmit={signIn.handleSubmit(async (values) => {
            setSubmitError(null);
            try {
              const res = await fetch("/api/auth/signin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...values,
                  favoriteIds: readGuestFavorites(),
                }),
              });
              const data = (await res.json()) as {
                ok?: boolean;
                error?: string;
                user?: SessionUser;
                favoriteIds?: string[];
              };
              if (!res.ok || !data.user) {
                setSubmitError(data.error || "Invalid email or password.");
                return;
              }
              handleAuthSuccess(data.user, data.favoriteIds);
            } catch {
              setSubmitError("Network error while signing in. Please try again.");
            }
          })}
          noValidate
          className="mt-8 space-y-5"
        >
          <div className="space-y-1.5">
            <Label htmlFor="signin-email" className="text-sm font-medium text-white/80">
              Email
            </Label>
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/45"
              />
              <Input
                id="signin-email"
                type="email"
                autoComplete="email"
                placeholder="username@gmail.com"
                className="border-white/15 bg-white/5 pl-10 text-white placeholder:text-white/40 focus-visible:border-primary"
                aria-invalid={signIn.formState.errors.email ? true : undefined}
                {...signIn.register("email")}
              />
            </div>
            {signIn.formState.errors.email && (
              <p role="alert" className="text-xs text-danger">
                {signIn.formState.errors.email.message}
              </p>
            )}
          </div>

          <PasswordField
            id="signin-password"
            label="Password"
            autoComplete="current-password"
            register={signIn.register("password")}
            error={signIn.formState.errors.password?.message}
          />

          <div className="flex justify-end">
            <button
              type="button"
              className="text-xs text-white/55 underline-offset-2 hover:text-white hover:underline"
              onClick={() => setHint("Password reset is coming soon.")}
            >
              Forgot Password?
            </button>
          </div>

          <Button type="submit" className="w-full" disabled={signIn.formState.isSubmitting}>
            {signIn.formState.isSubmitting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            Sign in
          </Button>
        </form>
      ) : (
        <form
          onSubmit={signUp.handleSubmit(async (values) => {
            setSubmitError(null);
            try {
              const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  name: values.name,
                  email: values.email,
                  password: values.password,
                  favoriteIds: readGuestFavorites(),
                }),
              });
              const data = (await res.json()) as {
                ok?: boolean;
                error?: string;
                user?: SessionUser;
                favoriteIds?: string[];
              };
              if (!res.ok || !data.user) {
                setSubmitError(data.error || "Could not create your account.");
                return;
              }
              handleAuthSuccess(data.user, data.favoriteIds);
            } catch {
              setSubmitError("Network error while creating account. Please try again.");
            }
          })}
          noValidate
          className="mt-8 space-y-5"
        >
          <div className="space-y-1.5">
            <Label htmlFor="signup-name" className="text-sm font-medium text-white/80">
              Full Name
            </Label>
            <div className="relative">
              <User
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/45"
              />
              <Input
                id="signup-name"
                autoComplete="name"
                placeholder="Enter your name"
                className="border-white/15 bg-white/5 pl-10 text-white placeholder:text-white/40 focus-visible:border-primary"
                aria-invalid={signUp.formState.errors.name ? true : undefined}
                {...signUp.register("name")}
              />
            </div>
            {signUp.formState.errors.name && (
              <p role="alert" className="text-xs text-danger">
                {signUp.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-email" className="text-sm font-medium text-white/80">
              Email
            </Label>
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/45"
              />
              <Input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder="username@gmail.com"
                className="border-white/15 bg-white/5 pl-10 text-white placeholder:text-white/40 focus-visible:border-primary"
                aria-invalid={signUp.formState.errors.email ? true : undefined}
                {...signUp.register("email")}
              />
            </div>
            {signUp.formState.errors.email && (
              <p role="alert" className="text-xs text-danger">
                {signUp.formState.errors.email.message}
              </p>
            )}
          </div>

          <PasswordField
            id="signup-password"
            label="Password"
            autoComplete="new-password"
            register={signUp.register("password")}
            error={signUp.formState.errors.password?.message}
          />

          <PasswordField
            id="signup-confirm"
            label="Confirm Password"
            autoComplete="new-password"
            register={signUp.register("confirm")}
            error={signUp.formState.errors.confirm?.message}
          />

          <Button type="submit" className="w-full" disabled={signUp.formState.isSubmitting}>
            {signUp.formState.isSubmitting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            Register
          </Button>
        </form>
      )}

      {/* Social sign-in row */}
      <div className="mt-7">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px flex-1 bg-white/15" />
          <span className="text-xs text-white/55">
            {mode === "signin" ? "or continue with" : "or register with"}
          </span>
          <span aria-hidden="true" className="h-px flex-1 bg-white/15" />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { brand: "google" as const, label: "Google" },
            { brand: "github" as const, label: "GitHub" },
            { brand: "facebook" as const, label: "Facebook" },
          ].map(({ brand, label }) => (
            <button
              key={label}
              type="button"
              onClick={socialNote}
              aria-label={`Continue with ${label}`}
              className="flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-medium text-white/75 transition-colors hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <BrandIcon brand={brand} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-white/60">
        {mode === "signin" ? "Don't have an account yet? " : "Already have an account? "}
        <button
          type="button"
          onClick={toggleMode}
          className="font-semibold text-flame hover:underline"
        >
          {mode === "signin" ? "Register for free" : "Sign in"}
        </button>
      </p>

      {hint && (
        <p role="status" className="mt-4 text-xs text-white/55">
          {hint}
        </p>
      )}
      {submitError && (
        <p role="alert" className="mt-4 text-xs text-danger">
          {submitError}
        </p>
      )}

      <div className="mt-7 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs text-white/65">
        <p className="font-semibold text-white/85">Quick Demo Accounts</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fillDemo("sarah.j@example.com", "Acceleron123!")}
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/80 transition-colors hover:border-primary/60 hover:text-white"
          >
            Fill Customer Demo
          </button>
          <button
            type="button"
            onClick={() => fillDemo("admin@acceleronautos.com", "AdminPass123!")}
            className="rounded-full border border-primary/40 bg-primary/15 px-3 py-1 text-[11px] font-medium text-flame transition-colors hover:bg-primary/25"
          >
            Fill Admin Demo
          </button>
        </div>
      </div>
    </div>
  );
}
