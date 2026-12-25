import AuthScreen from "@/components/auth/AuthScreen";

export const metadata = { title: 'Daftar' };

export default function RegisterPage() {
  return <AuthScreen defaultIsLogin={false} />;
}
