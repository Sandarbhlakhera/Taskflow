import { Link } from 'react-router';
import { PRIORITY_LABEL } from '../constants';
export const inputCls ='w-full rounded-xl border border-[#D9E5E2] bg-white px-4 py-3 text-sm text-[#183B37] placeholder:text-[#81938F] outline-none transition focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/10 disabled:cursor-not-allowed disabled:bg-[#F1F4F3]';

export const Button = ({
  variant = 'primary',
  type = 'button',
  className = '',
  ...p
}) => (
  <button
    {...p}
    type={type}
    className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 disabled:cursor-not-allowed disabled:opacity-50 ${
      variant === 'primary'
        ? 'bg-[#0F766E] text-white shadow-sm hover:bg-[#005C55] active:scale-[0.98]'
        : variant === 'danger'
        ? 'border border-red-200 bg-white text-red-600 hover:bg-red-50'
        : 'border border-[#D9E5E2] bg-white text-[#60736F] hover:bg-[#E0F2EF] hover:text-[#183B37]'
    } ${className}`}
  />
);

const PRIORITY = { LOW: 'bg-slate-100 text-slate-700', MEDIUM: 'bg-sky-100 text-sky-800', HIGH: 'bg-amber-100 text-amber-800', CRITICAL: 'bg-red-100 text-red-800' };
export const PriorityBadge = ({ value }) => (
  <span className={`rounded px-2 py-0.5 text-xs font-semibold ${PRIORITY[value]}`}>{PRIORITY_LABEL[value]}</span>
);

export const Spinner = () => <div role="status" className="p-8 text-center text-muted">Loading…</div>;

export const ErrorMsg = ({ message, onRetry }) => (
  <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
    {message} {onRetry && <button onClick={onRetry} className="font-bold underline">Try again</button>}
  </div>
);

export const Empty = ({ title, hint }) => (
  <div className="rounded-lg border border-dashed border-line p-8 text-center">
    <p className="font-bold">{title}</p><p className="text-sm text-muted">{hint}</p>
  </div>
);

export const LinkButton = ({ variant = 'primary', className = '', ...p }) => (
  <Link {...p} className={`inline-flex items-center rounded-md px-3.5 py-2 text-sm font-semibold transition-colors ${
    variant === 'primary' ? 'bg-brand text-white hover:bg-brand-dark' : 'border border-line bg-white hover:bg-brand-soft'} ${className}`} />
);