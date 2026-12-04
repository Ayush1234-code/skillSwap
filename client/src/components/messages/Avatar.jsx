import { getInitials } from './time.js';

export default function Avatar({ name = '', src = '', size = 'md' }) {
  const sizes = {
    sm: 'size-8 text-xs',
    md: 'size-10 text-sm',
    lg: 'size-12 text-base',
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizes[size]} shrink-0 rounded-full object-cover ring-1 ring-white/10`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent-indigo to-accent-violet font-semibold text-white ring-1 ring-white/10`}
    >
      {getInitials(name)}
    </div>
  );
}