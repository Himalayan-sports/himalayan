import ClubLoginForm from '@/components/forms/ClubLoginForm';
import Link from 'next/link';

export default function ClubLogin() {
  return (
    <div className="bg-white p-8 rounded shadow-md w-full max-w-sm">
      <h1 className="text-2xl font-bold mb-6 text-center">Login</h1>
      <ClubLoginForm />
      <p className="mt-4 text-center text-sm text-gray-500">
        No account yet?{' '}
        <Link href="/signup" className="text-primary font-medium hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}
