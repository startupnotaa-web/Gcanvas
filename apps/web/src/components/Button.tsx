import React from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'default';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** primário: uma ação principal por tela · secundário (padrão) · fantasma · perigo */
  variant?: Variant;
  size?: 'md' | 'sm';
  block?: boolean;
}

/**
 * Botão do painel. O texto começa com verbo e diz o resultado ("Criar projeto").
 * O chanfro e o contorno são desenhados em CSS (::before/::after), então o foco não é cortado.
 */
/** Classes de botão para links (<a>/<Link>) que navegam: link navega, botão age. */
export function buttonClass(variant: Variant = 'default', size: 'md' | 'sm' = 'md', block = false) {
  const v = variant === 'default' ? 'secondary' : variant;
  return ['btn', `btn--${v}`, size === 'sm' ? 'btn--sm' : '', block ? 'btn--block' : ''].filter(Boolean).join(' ');
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'default', size = 'md', block, className = '', ...props },
  ref,
) {
  const v = variant === 'default' ? 'secondary' : variant;
  const cls = ['btn', `btn--${v}`, size === 'sm' ? 'btn--sm' : '', block ? 'btn--block' : '', className]
    .filter(Boolean)
    .join(' ');
  return <button ref={ref} className={cls} {...props} />;
});
