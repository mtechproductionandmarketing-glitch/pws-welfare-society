import type { Metadata } from 'next';
import { LoginForm } from './login-form';

export const metadata: Metadata = {
  title: 'Admin Login',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-pws-offwhite px-4">
      <div className="w-full max-w-sm rounded-sm bg-white p-8 shadow-sm">
        <p className="text-center font-display text-lg font-semibold text-pws-primary">
          PWS Admin Portal
        </p>
        <p className="mt-1 text-center text-sm text-pws-charcoal/60">
          Sign in with your administrator account.
        </p>
        <div className="mt-8">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
