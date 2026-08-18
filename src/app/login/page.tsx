import AuthLayout from "@/components/auth/AuthLayout";
import GuestOnly from "@/components/auth/GuestOnly";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <GuestOnly>
      <AuthLayout title="Welcome back" subtitle="Sign in to view your attendance, leave requests, and reports.">
        <LoginForm />
      </AuthLayout>
    </GuestOnly>
  );
}
