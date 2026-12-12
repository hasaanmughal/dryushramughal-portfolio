import Link from "next/link";
import type { ReactNode } from "react";
import { Pulse } from "./icon";
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth-shell">
      <aside className="auth-art">
        <Link className="wordmark" href="/">
          + Doctor portfolio
        </Link>
        <div>
          <span className="small-label" style={{ color: "var(--ice)" }}>
            Your professional workspace
          </span>
          <h2>
            A thoughtful space.
            <br />
            Behind the scenes.
          </h2>
          <p>
            Manage the information you share, with secure access for invited
            staff.
          </p>
        </div>
        <Pulse />
      </aside>
      <div className="auth-panel">{children}</div>
    </div>
  );
}
