"use client";
import {Localized} from "@/components/ui/localized";
import {signInDestination} from "@/lib/return-path";

import {AuthTransition} from "@/components/auth/auth-transition";
import { AuthBrand } from "@/components/auth/auth-brand";
import { AuthPasswordInput } from "@/components/auth/auth-password-input";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  useState,
  useSyncExternalStore,
} from "react";

import { authService } from "@/services/auth";
import { useAuthStore } from "@/store/auth-store";

type ApiErrorResponse = {
  message?: string;
};
const subscribeReady = () => () => {};

export default function LoginPage() {
  const ready = useSyncExternalStore(subscribeReady, () => true, () => false);
  const router = useRouter();

  const setAccessToken = useAuthStore(
    (state) => state.setAccessToken
  );

  const [loading, setLoading] =
    useState(false);

  const [entering, setEntering] = useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) {
      return;
    }

    const formData = new FormData(
      event.currentTarget
    );

    const email = String(
      formData.get("email") ?? ""
    ).trim();

    const password = String(
      formData.get("password") ?? ""
    );

    if (!email || !password) {
      setErrorMessage(
        "Email and password are required."
      );

      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response =
        await authService.login({
          email,
          password,
          code: String(formData.get("code") ?? "").trim(),
        });

      const accessToken =
        response.data.access_token;

      const refreshToken =
        response.data.refresh_token;

      if (
        !accessToken ||
        !refreshToken
      ) {
        throw new Error(
          "Authentication tokens were not returned."
        );
      }

      useAuthStore.getState().setUser(null);
      setAccessToken(accessToken);

      window.localStorage.setItem(
        "access_token",
        accessToken
      );

      window.localStorage.setItem(
        "refresh_token",
        refreshToken
      );

      try { window.sessionStorage.setItem("en-verification-pending","1"); } catch { /* Login works without session storage. */ }
      setEntering(true);
      router.replace(signInDestination(new URLSearchParams(window.location.search).get("next")));
    } catch (error: unknown) {
      setEntering(false);
      if (
        axios.isAxiosError<ApiErrorResponse>(
          error
        )
      ) {
        setErrorMessage(
          error.response?.data?.message ??
            "Unable to connect to the server."
        );

        return;
      }

      if (error instanceof Error) {
        setErrorMessage(error.message);

        return;
      }

      setErrorMessage(
        "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main aria-busy={loading || entering} className="en-auth-page flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div data-login-loading hidden aria-hidden="true"><AuthTransition message="Signing you in"/></div>
      {(loading || entering) && <AuthTransition message={entering ? "Opening your workspace" : "Signing you in"} />}
      <div className="en-auth-grid">
      <AuthBrand />
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8 en-auth-form">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Sign in
          </h1>

        </div>

        <form
          data-edunexus-login
          data-hydrated={ready ? "true" : "false"}
          method="post"
          onSubmit={handleSubmit}
          className="mt-8 space-y-4"
        >
          <noscript><p role="alert">Enable JavaScript to sign in.</p></noscript>
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-foreground"
            ><Localized>Email</Localized></label>

            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              inputMode="email"
              placeholder="Enter your email"
              className="w-full rounded-xl border border-border px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-foreground"
            ><Localized>Password</Localized></label>

            <AuthPasswordInput
              id="password"
              name="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              className="w-full rounded-xl border border-border px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />

            <div className="mt-2 text-right">
              <Link
                href="/forgot-password"
                className="text-sm font-medium text-muted-foreground transition hover:text-foreground hover:underline"
              ><Localized>Forgot password?</Localized></Link>
            </div>
          </div>

          <details className="text-sm"><summary className="cursor-pointer py-2"><Localized>Two-step verification</Localized></summary><label className="mt-2 grid gap-1"><Localized>Authenticator or recovery code</Localized><input name="code" autoComplete="one-time-code" maxLength={24} disabled={loading} className="min-h-11 rounded-xl border border-border bg-background px-4 py-3"/></label></details>
          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || entering}
            className="w-full touch-manipulation rounded-xl bg-primary px-4 py-3 font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Signing in..."
              : "Sign in"}
          </button>

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-foreground hover:underline"
            ><Localized>Create account</Localized></Link>
          </p>
        </form>
      </div>
      </div>
    </main>
  );
}
