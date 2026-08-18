"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { loginSchema, type LoginFormValues } from "../../schemas/authSchemas";
import { useAuth } from "../../context/AuthContext";
import GoogleIcon from "./icons/GoogleIcon";
import AppleIcon from "./icons/AppleIcon";

export default function LoginForm() {
  const { login, loginWithGoogle, loginWithApple } = useAuth();
  const router = useRouter();

  const [formError, setFormError] = useState<string | null>(null);
  const [socialLoading, setSocialLoading] = useState<"google" | "apple" | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginFormValues) {
    setFormError(null);
    try {
      await login(values.email, values.password);
      router.replace("/dashboard");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to sign in.");
    }
  }

  async function handleGoogle() {
    setFormError(null);
    setSocialLoading("google");
    try {
      await loginWithGoogle();
      router.replace("/dashboard");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Google sign-in failed.");
    } finally {
      setSocialLoading(null);
    }
  }

  async function handleApple() {
    setFormError(null);
    setSocialLoading("apple");
    try {
      await loginWithApple();
      router.replace("/dashboard");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Apple sign-in failed.");
    } finally {
      setSocialLoading(null);
    }
  }

  return (
    <>
      {formError && (
        <div className="mt-5 rounded-xl border border-red-300/40 bg-red-500/15 text-red-100 text-sm px-4 py-3">
          {formError}
        </div>
      )}

      <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="text-sm font-medium text-white/85">Email</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={`w-full rounded-xl bg-white/10 border px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none focus:border-[var(--color-sky-400)] focus:bg-white/15 transition-colors ${
              errors.email ? "border-red-400" : "border-white/20"
            }`}
            {...register("email")}
          />
          {errors.email && <p className="text-xs text-red-300">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="login-password" className="text-sm font-medium text-white/85">Password</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            className={`w-full rounded-xl bg-white/10 border px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none focus:border-[var(--color-sky-400)] focus:bg-white/15 transition-colors ${
              errors.password ? "border-red-400" : "border-white/20"
            }`}
            {...register("password")}
          />
          {errors.password && <p className="text-xs text-red-300">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 rounded-full bg-white text-[var(--color-purple-700)] font-bold text-sm py-3 mt-2 disabled:opacity-60 hover:-translate-y-0.5 transition-transform"
        >
          {isSubmitting && <Loader2 size={16} className="animate-spin" />}
          {isSubmitting ? "Signing in…" : "Login"}
        </button>
      </form>

      <div className="flex items-center gap-3 my-5 text-xs text-white/50">
        <span className="flex-1 h-px bg-white/15" />
        or continue with
        <span className="flex-1 h-px bg-white/15" />
      </div>

      <div className="space-y-2.5">
        <button
          onClick={handleGoogle}
          disabled={socialLoading !== null}
          className="w-full flex items-center justify-center gap-2.5 rounded-full bg-white/10 border border-white/20 text-white text-sm font-semibold py-3 disabled:opacity-60 hover:bg-white/15 transition-colors"
        >
          {socialLoading === "google" ? <Loader2 size={16} className="animate-spin" /> : <GoogleIcon size={16} />}
          {socialLoading === "google" ? "Signing in with Google…" : "Continue with Google"}
        </button>
        <button
          onClick={handleApple}
          disabled={socialLoading !== null}
          className="w-full flex items-center justify-center gap-2.5 rounded-full bg-white/10 border border-white/20 text-white text-sm font-semibold py-3 disabled:opacity-60 hover:bg-white/15 transition-colors"
        >
          {socialLoading === "apple" ? <Loader2 size={16} className="animate-spin" /> : <AppleIcon size={16} />}
          {socialLoading === "apple" ? "Signing in with Apple…" : "Continue with Apple"}
        </button>
      </div>

      <p className="mt-6 text-center text-sm text-white/70">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-[var(--color-sky-300)] font-semibold">
          Create account
        </Link>
      </p>
    </>
  );
}
