
interface HexAvatarProps {
  name: string;
  src?: string;
  size?: number;
}

export function HexAvatar({ name, src, size = 40 }: HexAvatarProps) {
  const initial = name ? name.charAt(0).toUpperCase() : 'U';
  
  return (
    <div
      style={{
        width: size,
        height: size,
        clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
        backgroundColor: 'var(--text-1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div
        style={{
          width: size - 2, // 1px border effectively
          height: size - 2,
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
          backgroundColor: 'var(--su)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-1)',
          fontFamily: 'var(--font-display)',
          fontWeight: 'bold',
          fontSize: size * 0.4,
          overflow: 'hidden'
        }}
      >
        {src ? (
          <img src={src} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          initial
        )}
      </div>
    </div>
  );
}
