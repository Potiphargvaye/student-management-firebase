"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, ChevronDown } from "lucide-react";
import { registerSchema, type RegisterFormValues } from "../../schemas/authSchemas";
import { useAuth } from "../../context/AuthContext";
import GoogleIcon from "./icons/GoogleIcon";
import AppleIcon from "./icons/AppleIcon";

export default function RegisterForm() {
  const { register: registerUser, loginWithGoogle, loginWithApple } = useAuth();
  const router = useRouter();

  const [formError, setFormError] = useState<string | null>(null);
  const [socialLoading, setSocialLoading] = useState<"google" | "apple" | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterFormValues) {
    setFormError(null);
    try {
      await registerUser(values.name, values.email, values.password, values.role);
      router.replace("/dashboard");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to create your account.");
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

  const inputClass = (hasError: boolean) =>
    `w-full rounded-xl bg-white/10 border px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none focus:border-[var(--color-sky-400)] focus:bg-white/15 transition-colors ${
      hasError ? "border-red-400" : "border-white/20"
    }`;

  return (
    <>
      {formError && (
        <div className="mt-5 rounded-xl border border-red-300/40 bg-red-500/15 text-red-100 text-sm px-4 py-3">
          {formError}
        </div>
      )}

      <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="space-y-1.5">
          <label htmlFor="reg-name" className="text-sm font-medium text-white/85">Full Name</label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            placeholder="Jane Uwase"
            className={inputClass(Boolean(errors.name))}
            {...register("name")}
          />
          {errors.name && <p className="text-xs text-red-300">{errors.name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-email" className="text-sm font-medium text-white/85">Email</label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={inputClass(Boolean(errors.email))}
            {...register("email")}
          />
          {errors.email && <p className="text-xs text-red-300">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-password" className="text-sm font-medium text-white/85">Password</label>
          <input
            id="reg-password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            className={inputClass(Boolean(errors.password))}
            {...register("password")}
          />
          {errors.password && <p className="text-xs text-red-300">{errors.password.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-confirm" className="text-sm font-medium text-white/85">Confirm Password</label>
          <input
            id="reg-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            className={inputClass(Boolean(errors.confirmPassword))}
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && <p className="text-xs text-red-300">{errors.confirmPassword.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-role" className="text-sm font-medium text-white/85">Role</label>
          <div className="relative">
            <select
              id="reg-role"
              defaultValue=""
              className={`${inputClass(Boolean(errors.role))} appearance-none pr-10`}
              {...register("role")}
            >
              <option value="" disabled className="text-slate-500">
                Select your role
              </option>
              <option value="student" className="text-slate-900">Student</option>
              <option value="teacher" className="text-slate-900">Teacher</option>
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/50" />
          </div>
          {errors.role && <p className="text-xs text-red-300">{errors.role.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 rounded-full bg-white text-[var(--color-purple-700)] font-bold text-sm py-3 mt-2 disabled:opacity-60 hover:-translate-y-0.5 transition-transform"
        >
          {isSubmitting && <Loader2 size={16} className="animate-spin" />}
          {isSubmitting ? "Creating Account…" : "Create Account"}
        </button>
      </form>

      <div className="flex items-center gap-3 my-5 text-xs text-white/50">
        <span className="flex-1 h-px bg-white/15" />
        or sign up with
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
        Already have an account?{" "}
        <Link href="/login" className="text-[var(--color-sky-300)] font-semibold">
          Login
        </Link>
      </p>

      <p className="mt-3 text-center text-[11px] leading-relaxed text-white/40">
        Note: Google/Apple sign-up defaults to a Student role. Ask a teacher to
        update your role in Firestore if needed.
      </p>
    </>
  );
}
