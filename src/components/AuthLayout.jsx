import { Link } from "react-router-dom";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          {Icon && (
            <div className="mx-auto w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Icon className="w-6 h-6 text-primary-foreground" />
            </div>
          )}
          <h1 className="font-display text-2xl tracking-wider">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">{children}</div>
        {footer && <div className="text-center text-sm text-muted-foreground">{footer}</div>}
        <p className="text-center text-sm text-muted-foreground">
          <Link to="/" className="text-primary hover:underline">
            Back to leaderboard
          </Link>
        </p>
      </div>
    </div>
  );
}
