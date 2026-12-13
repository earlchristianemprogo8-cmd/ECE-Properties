import { Link } from "react-router";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 text-center">
      <div>
        <p className="font-display text-8xl font-bold text-[var(--primary)] opacity-30 mb-0">404</p>
        <h1 className="font-display text-2xl font-bold mb-2 -mt-4">Page Not Found</h1>
        <p className="text-[var(--muted-foreground)] text-sm mb-6">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link to="/" className="px-6 py-2.5 bg-[var(--primary)] text-white font-semibold rounded-lg hover:opacity-90 text-sm">Back to Home</Link>
      </div>
    </div>
  );
}
