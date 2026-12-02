import { Link } from '@tanstack/react-router';
import {
  Download,
  Frame,
  ImageDown,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { ToolId, ToolMeta } from '../../types/app';

interface SidebarProps {
  tools: readonly ToolMeta[];
  activeToolId: ToolId;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onExportBackup: () => void;
  onImportBackup: () => void;
}

export function ToolIcon({ toolId, className }: { toolId: ToolId; className?: string }) {
  switch (toolId) {
    case 'slides':
      return <Layers className={className} />;
    case 'screenshot':
      return <Frame className={className} />;
    case 'optimizer':
      return <ImageDown className={className} />;
  }
}

export function Sidebar({
  tools,
  activeToolId,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onExportBackup,
  onImportBackup,
}: SidebarProps) {
  const renderSidebarContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div className="flex flex-col h-full bg-[#131720] border-r border-[#1E2433]">
        {/* Header */}
        <div
          className={[
            'h-12 flex items-center border-b border-[#1E2433] shrink-0',
            isCompact ? 'justify-center px-2' : 'justify-between px-3.5',
          ].join(' ')}
        >
          {!isCompact ? (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-md bg-[#FF2E7E]/15 border border-[#FF2E7E]/40 flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-[#FF2E7E]" />
              </div>
              <div className="leading-none truncate">
                <span className="font-bold tracking-tight text-sm text-[#F8FAFC]">UWU</span>
                <span className="ml-1.5 font-mono text-[10px] text-[#94A3B8]">unmanaged</span>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              className="w-7 h-7 rounded-md bg-[#FF2E7E]/15 border border-[#FF2E7E]/40 flex items-center justify-center cursor-pointer hover:bg-[#FF2E7E]/25 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF2E7E]" />
            </button>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="p-1.5 rounded-md text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E2433] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : !isCompact ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="p-1.5 rounded-md text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E2433] cursor-pointer"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          ) : null}
        </div>

        {/* Tools */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto" aria-label="Utilities">
          {!isCompact ? (
            <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
              Utilities
            </div>
          ) : null}
          {tools.map((tool) => {
            const active = tool.id === activeToolId;
            return (
              <Link
                key={tool.id}
                to={tool.path}
                title={isCompact ? tool.name : undefined}
                onClick={() => {
                  if (isMobileDrawer) onCloseMobile();
                }}
                className={[
                  'w-full flex items-center rounded-lg text-sm transition-colors cursor-pointer no-underline',
                  isCompact ? 'justify-center p-2' : 'gap-2.5 px-2.5 py-2 text-left',
                  active
                    ? 'bg-[#FF2E7E]/12 text-[#F8FAFC] border border-[#FF2E7E]/35'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E2433]/60 border border-transparent',
                ].join(' ')}
              >
                <ToolIcon
                  toolId={tool.id}
                  className={[
                    'w-4 h-4 shrink-0',
                    active ? 'text-[#FF2E7E]' : 'text-[#94A3B8]',
                  ].join(' ')}
                />
                {!isCompact ? (
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">{tool.name}</div>
                    <div className="text-[10px] text-[#94A3B8] truncate">{tool.description}</div>
                  </div>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Footer: Backup & Collapse */}
        <div className="p-2 border-t border-[#1E2433] space-y-1 shrink-0">
          {!isCompact ? (
            <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
              Local Backup
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => {
              onExportBackup();
              if (isMobileDrawer) onCloseMobile();
            }}
            title="Export .uwu.json backup"
            className={[
              'w-full flex items-center rounded-lg text-xs text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E2433]/70 transition-colors cursor-pointer',
              isCompact ? 'justify-center p-2' : 'gap-2 px-2.5 py-1.5',
            ].join(' ')}
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            {!isCompact ? <span>Export .uwu.json</span> : null}
          </button>
          <button
            type="button"
            onClick={() => {
              onImportBackup();
              if (isMobileDrawer) onCloseMobile();
            }}
            title="Import .uwu.json backup"
            className={[
              'w-full flex items-center rounded-lg text-xs text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E2433]/70 transition-colors cursor-pointer',
              isCompact ? 'justify-center p-2' : 'gap-2 px-2.5 py-1.5',
            ].join(' ')}
          >
            <Upload className="w-3.5 h-3.5 shrink-0" />
            {!isCompact ? <span>Import .uwu.json</span> : null}
          </button>

          {!isMobileDrawer && isCompact ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="w-full flex items-center justify-center p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E2433]/70 transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          ) : null}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={[
          'hidden md:block shrink-0 transition-[width] duration-200',
          collapsed ? 'w-14' : 'w-56',
        ].join(' ')}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 md:hidden flex bg-black/70 backdrop-blur-xs"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              onCloseMobile();
            }
          }}
        >
          <div className="w-64 max-w-[80vw] h-full">{renderSidebarContent(true)}</div>
        </div>
      ) : null}
    </>
  );
}
