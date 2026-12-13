import { Link } from "react-router";

interface Crumb { label: string; to?: string; }

export default function Breadcrumb({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav className="flex items-center gap-1 text-sm" aria-label="Breadcrumb">
      {crumbs.map((crumb, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <span className="text-[var(--muted-foreground)]">/</span>}
          {crumb.to ? (
            <Link to={crumb.to} className="text-[var(--primary)] hover:underline transition-colors">
              {crumb.label}
            </Link>
          ) : (
            <span className="text-[var(--muted-foreground)]">{crumb.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
