import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Input from './Input.jsx';

export default function PasswordField({ label, ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      {...props}
      label={label}
      type={visible ? 'text' : 'password'}
      rightSlot={
        <button
          type="button"
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((v) => !v)}
          className="grid size-9 place-items-center rounded-lg text-app-muted transition-colors duration-200 hover:text-app-text"
        >
          {visible ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
        </button>
      }
    />
  );
}