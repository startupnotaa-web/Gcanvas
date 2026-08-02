import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  isFocused?: boolean;
}

export function Card({ children, className = '', isFocused, style, ...props }: CardProps) {
  const focusedClass = isFocused ? 'focused border-brand' : '';
  return (
    <div className={`card ${focusedClass} ${className}`.trim()} style={style} {...props}>
      {children}
    </div>
  );
}
