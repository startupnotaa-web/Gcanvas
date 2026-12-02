import { useState, type ComponentPropsWithoutRef } from 'react';
import { AuthBackground } from './AuthBackground';

export function AuthInput({ onFocus, onBlur, ...props }: ComponentPropsWithoutRef<'input'>) {
  const [focused, setFocused] = useState(false);
  const invalid = props['aria-invalid'] === true || props['aria-invalid'] === 'true';

  return (
    <div className="auth__input">
      <input
        {...props}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
      />
      {focused && !invalid && (
        <span className="auth__input-fluid" aria-hidden="true">
          <AuthBackground detail />
        </span>
      )}
    </div>
  );
}
