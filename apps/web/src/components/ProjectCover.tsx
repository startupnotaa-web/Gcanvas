import { useEffect, useRef, useState } from 'react';
import { AuthBackground } from './AuthBackground';

export function ProjectCover() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const cover = ref.current;
    if (!cover) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(cover);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="project-cover" aria-hidden="true">
      {visible && <AuthBackground className="project-cover__fluid" />}
    </div>
  );
}
