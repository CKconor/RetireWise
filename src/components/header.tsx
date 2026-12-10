'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onDownloadPdf?: () => void;
  isGeneratingPdf?: boolean;
}

const navLinks = [
  { href: '/', label: 'Dashboard' },
  { href: '/drawdown', label: 'Drawdown' },
  { href: '/safety', label: 'Safety' },
];

/** One thin row: the mark, small grey links, the current page in ink */
export function Header({ onDownloadPdf, isGeneratingPdf }: HeaderProps) {
  const pathname = usePathname();

  return (
    <header className="hairline-b">
      <div className="mx-auto flex h-12 max-w-[1100px] items-center justify-between gap-4 px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            aria-label="RetireWise"
            className="flex items-center gap-2.5 rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <span className="flex size-6 items-center justify-center rounded-md bg-[var(--accent-9)]">
              <svg className="size-3.5 text-[var(--accent-fg)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </span>
            <span className="hidden text-sm font-semibold tracking-[-0.01em] text-ink-12 md:inline">RetireWise</span>
          </Link>
          <nav aria-label="Main" className="flex items-center gap-6">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative flex h-12 items-center text-xs outline-none transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:-outline-offset-8',
                    isActive
                      ? 'text-ink-12 after:absolute after:inset-x-0 after:bottom-[-1px] after:h-0.5 after:rounded-full after:bg-[var(--accent-9)]'
                      : 'text-ink-10 hover:text-ink-12'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-1">
          {onDownloadPdf && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onDownloadPdf}
              disabled={isGeneratingPdf}
              aria-label="Download report"
              className="text-xs"
            >
              {isGeneratingPdf ? <Loader2 className="animate-spin" /> : <Download className="stroke-[1.5]" />}
              <span className="hidden md:inline">{isGeneratingPdf ? 'Generating…' : 'Download report'}</span>
            </Button>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
