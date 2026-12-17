import ClubRegistrationForm from '@/components/forms/ClubRegistrationForm';
import Link from 'next/link';

export default function ClubSignup() {
  return (
    <div className="bg-white p-8 rounded shadow-md w-full max-w-sm">
      <h1 className="text-2xl font-bold mb-6 text-center">Sign Up</h1>
      <ClubRegistrationForm />
      <p className="mt-4 text-center text-sm text-gray-500">
        Already a member?{' '}
        <Link href="/login" className="text-primary font-medium hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
