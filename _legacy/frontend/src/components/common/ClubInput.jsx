'use client';

import { classNames } from '@/utils/helpers';

/**
 * @param {{ label?: string, error?: string } & React.InputHTMLAttributes<HTMLInputElement>} props
 */
export default function ClubInput({ label, error, id, className, ...rest }) {
  const inputId = id || rest.name;

  return (
    <div className="text-left">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={classNames(
          'w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50',
          error ? 'border-red-500' : 'border-gray-300',
          className
        )}
        {...rest}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
