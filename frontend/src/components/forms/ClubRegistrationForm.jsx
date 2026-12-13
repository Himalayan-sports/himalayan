'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import ClubInput from '@/components/common/ClubInput';
import ClubButton from '@/components/common/ClubButton';
import { ROUTES } from '@/utils/constants';

export default function ClubRegistrationForm() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await register(form.email, form.password);
      router.push(ROUTES.home);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <ClubInput
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        value={form.email}
        onChange={handleChange}
        required
      />
      <ClubInput
        label="Password"
        type="password"
        name="password"
        autoComplete="new-password"
        value={form.password}
        onChange={handleChange}
        minLength={8}
        required
      />
      <ClubInput
        label="Confirm Password"
        type="password"
        name="confirmPassword"
        autoComplete="new-password"
        value={form.confirmPassword}
        onChange={handleChange}
        minLength={8}
        required
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <ClubButton type="submit" loading={loading} className="w-full">
        Sign Up
      </ClubButton>
    </form>
  );
}
