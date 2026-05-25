import type { ComponentType } from 'react';
import type { LucideProps } from 'lucide-react';

type IconButtonProps = {
  label: string;
  icon: ComponentType<LucideProps>;
  variant?: 'primary' | 'ghost';
  onClick?: () => void;
};

export function IconButton({ label, icon: Icon, variant = 'ghost', onClick }: IconButtonProps) {
  return (
    <button
      className={`icon-button icon-button--${variant}`}
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon size={18} strokeWidth={2.1} />
    </button>
  );
}
