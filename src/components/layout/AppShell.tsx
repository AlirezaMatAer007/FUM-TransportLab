import type { ReactNode } from 'react';

interface AppShellProps {
  skipLabel: string;
  sidebar: ReactNode;
  header: ReactNode;
  children: ReactNode;
}

export default function AppShell({ skipLabel, sidebar, header, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        {skipLabel}
      </a>
      {sidebar}
      <div className="app-shell__body">
        {header}
        <main id="main-content" className="app-shell__main" tabIndex={-1}>
          <div className="app-shell__content">{children}</div>
        </main>
      </div>
    </div>
  );
}