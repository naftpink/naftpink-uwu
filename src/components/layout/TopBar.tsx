import { Menu, Search } from 'lucide-react';
import type { ToolMeta } from '../../types/app';
import { ToolIcon } from './Sidebar';

interface TopBarProps {
  activeTool: ToolMeta;
  metaBadge?: string;
  onOpenCommandPalette: () => void;
  onOpenMobileSidebar: () => void;
}

export function TopBar({
  activeTool,
  metaBadge,
  onOpenCommandPalette,
  onOpenMobileSidebar,
}: TopBarProps) {
  return (
    <header className="h-11 shrink-0 flex items-center justify-between gap-3 px-3 sm:px-4 bg-[#131720] border-b border-[#1E2433]">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="md:hidden p-1 rounded-md text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1B2130] cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <ToolIcon toolId={activeTool.id} className="w-3.5 h-3.5 text-[#FF2E7E] shrink-0" />
          <h1 className="text-[13px] font-medium text-[#F8FAFC] truncate">{activeTool.name}</h1>
        </div>

        {metaBadge ? (
          <span className="hidden sm:inline-flex items-center font-mono tabular-nums text-[11px] text-[#64748B] shrink-0">
            <span className="mr-2 text-[#1E2433]">/</span>
            {metaBadge}
          </span>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onOpenCommandPalette}
        className="inline-flex items-center gap-2 h-7 px-2 rounded-md bg-[#0B0E14] border border-[#1E2433] hover:border-[#2e374d] text-xs text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer shrink-0"
      >
        <Search className="w-3 h-3 text-[#64748B]" />
        <span className="hidden sm:inline text-[11px] text-[#64748B]">Jump to…</span>
        <kbd className="px-1 py-0.5 rounded bg-[#131720] border border-[#1E2433] font-mono text-[10px] leading-none text-[#94A3B8]">
          ⌘K
        </kbd>
      </button>
    </header>
  );
}
