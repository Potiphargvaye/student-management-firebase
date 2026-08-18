import AuthLayout from "@/components/auth/AuthLayout";
import GuestOnly from "@/components/auth/GuestOnly";
import RegisterForm from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <GuestOnly>
      <AuthLayout title="Create your account" subtitle="Join EduTrack as a student or teacher to get started.">
        <RegisterForm />
      </AuthLayout>
    </GuestOnly>
  );
}
