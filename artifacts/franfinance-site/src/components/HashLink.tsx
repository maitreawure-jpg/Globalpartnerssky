import type { ReactNode } from 'react';
import { useLocation } from 'wouter';

export function HashLink({ id, className, children, onClick }: { id: string; className?: string; children: ReactNode; onClick?: () => void }) {
  const [loc, navigate] = useLocation();
  const base = import.meta.env.BASE_URL;
  return (
    <a href={`${base}#${id}`} className={className} onClick={(e) => {
      e.preventDefault();
      onClick?.();
      const go = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      if (loc === '/') go();
      else { navigate('/'); window.setTimeout(go, 80); }
    }}>{children}</a>
  );
}
