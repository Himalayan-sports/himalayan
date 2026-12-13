import { classNames } from '@/utils/helpers';

/**
 * Generic content card used outside the sport-specific cards
 * (e.g. dashboard tiles, registration request summaries).
 * @param {{ title?: string, subtitle?: string, className?: string, children?: React.ReactNode }} props
 */
export default function ClubCard({ title, subtitle, className, children }) {
  return (
    <div className={classNames('bg-white rounded-lg shadow-sm p-6', className)}>
      {title && <h3 className="text-lg font-semibold text-gray-800">{title}</h3>}
      {subtitle && <p className="text-sm text-gray-500 mb-2">{subtitle}</p>}
      {children}
    </div>
  );
}
