import { classNames } from '@/utils/helpers';

/**
 * @param {{ label?: string, size?: 'sm'|'md'|'lg' }} props
 */
export default function ClubLoader({ label = 'Loading…', size = 'md' }) {
  const dimension = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' }[size];

  return (
    <div className="flex flex-col items-center justify-center gap-2 py-8" role="status">
      <div
        className={classNames(
          dimension,
          'animate-spin rounded-full border-2 border-gray-200 border-t-primary'
        )}
      />
      {label && <span className="text-sm text-gray-500">{label}</span>}
    </div>
  );
}
