import { useRef } from 'react';
import { Camera, User, X } from 'lucide-react';

export default function AvatarUpload({ value, onChange }) {
  const inputRef = useRef(null);

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex items-center gap-5">
      <div className="relative shrink-0">
        {value ? (
          <img
            src={value}
            alt="Profile preview"
            className="size-24 rounded-full object-cover ring-2 ring-accent-indigo/40"
          />
        ) : (
          <div className="grid size-24 place-items-center rounded-full border bg-gradient-to-br from-accent-indigo/15 to-accent-cyan/15 text-accent-indigo">
            <User className="size-10" />
          </div>
        )}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-label="Upload profile picture"
          className="absolute -bottom-1 -right-1 grid size-8 place-items-center rounded-full bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm transition-transform duration-200 hover:scale-110"
        >
          <Camera className="size-4" />
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Remove profile picture"
            className="absolute -top-1 -left-1 grid size-7 place-items-center rounded-full border bg-[var(--surface)] text-app-muted transition-colors hover:text-accent-rose"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <div>
        <p className="text-sm font-medium">Profile picture</p>
        <p className="mt-0.5 text-xs leading-relaxed text-app-muted">
          JPG or PNG, under 2MB. Optional — avatars build trust before a swap.
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-2 text-xs font-semibold text-accent-indigo transition-colors hover:text-accent-indigo/70"
        >
          Upload a photo
        </button>
      </div>

      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
    </div>
  );
}