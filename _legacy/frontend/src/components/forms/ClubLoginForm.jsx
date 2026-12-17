'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import ClubInput from '@/components/common/ClubInput';
import ClubButton from '@/components/common/ClubButton';
import { ROUTES } from '@/utils/constants';

export default function ClubLoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      router.push(ROUTES.home);
    } catch (err) {
      setError(err.message || 'Login failed');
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
        autoComplete="current-password"
        value={form.password}
        onChange={handleChange}
        required
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <ClubButton type="submit" loading={loading} className="w-full">
        Log In
      </ClubButton>
    </form>
  );
}
