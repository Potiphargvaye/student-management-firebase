"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { addStudentSchema, type AddStudentFormValues } from "@/schemas/formSchemas";
import { addStudentRecord } from "@/lib/firestore";

export default function AddStudentPage() {
  return (
    <RoleGuard allowedRoles={["teacher"]}>
      <AddStudentContent />
    </RoleGuard>
  );
}

function AddStudentContent() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddStudentFormValues>({ resolver: zodResolver(addStudentSchema) });

  async function onSubmit(values: AddStudentFormValues) {
    setFormError(null);
    setFormSuccess(null);
    try {
      await addStudentRecord(values.name, values.email);
      setFormSuccess("Student added. They can now register with this email to activate their account.");
      reset();
    } catch {
      setFormError("Unable to add this student. Please try again.");
    }
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add Student</h1>
        <p className="text-sm text-slate-500 mt-1">
          Create a student directory record. This does not create a login —
          the student activates their own account by registering with this
          email address.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-100 p-6 shadow-[var(--shadow-soft)]">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Full Name</label>
            <input
              type="text"
              placeholder="Jane Uwase"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[var(--color-purple-500)]"
              {...register("name")}
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              placeholder="student@example.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[var(--color-purple-500)]"
              {...register("email")}
            />
            {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-full text-white text-sm font-semibold px-6 py-2.5 disabled:opacity-60"
            style={{ background: "var(--gradient-brand)" }}
          >
            {isSubmitting ? <Loader2 size={15} className="animate-spin" /> : <UserPlus size={15} />}
            {isSubmitting ? "Adding…" : "Add Student"}
          </button>

          {formError && <p className="text-xs text-red-500">{formError}</p>}
          {formSuccess && <p className="text-xs text-emerald-600">{formSuccess}</p>}
        </form>
      </div>

      <button onClick={() => router.push("/students")} className="text-sm text-[var(--color-purple-600)] font-medium">
        ← Back to Students
      </button>
    </div>
  );
}
