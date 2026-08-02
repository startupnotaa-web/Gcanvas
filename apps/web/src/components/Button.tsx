import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger' | 'default';
  className?: string;
}

export function Button({ variant = 'default', className = '', ...props }: ButtonProps) {
  const baseClass = variant !== 'default' ? `btn-${variant}` : '';
  return (
    <button className={`${baseClass} ${className}`.trim()} {...props} />
  );
}
