import { Printer } from 'lucide-react';

interface TopBarProps {
  activeSection: string;
  onPrintOpen: () => void;
}

const NAV_ITEMS = [
  { id: 'case-brief', label: 'Case Brief' },
  { id: 'explorer', label: 'Explorer' },
  { id: 'decision', label: 'Decision' },
  { id: 'compare', label: 'Compare' },
  { id: 'reflection', label: 'Reflection' },
];

export function TopBar({ activeSection, onPrintOpen }: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-40 h-16 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="whitespace-nowrap shrink-0 font-serif text-lg font-semibold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
        >
          Nanoscale Lab Brief
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Lesson sections"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 ${
                  isActive
                    ? 'border-blue-700 text-slate-900'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onPrintOpen}
          className="inline-flex whitespace-nowrap shrink-0 items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>Print Summary</span>
        </button>
      </div>
    </header>
  );
}
