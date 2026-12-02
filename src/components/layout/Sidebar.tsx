import { Link } from '@tanstack/react-router';
import {
  Clapperboard,
  Code2,
  Download,
  Frame,
  ImageDown,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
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
    case 'code-card':
      return <Code2 className={className} />;
    case 'svg-studio':
      return <PenTool className={className} />;
    case 'video-loop':
      return <Clapperboard className={className} />;
  }
}

function BrandMark({ compact }: { compact: boolean }) {
  if (compact) {
    return (
      <span className="font-mono text-xs font-semibold tracking-tight text-[#F8FAFC] select-none">
        u<span className="text-[#FF2E7E]">.</span>
      </span>
    );
  }
  return (
    <div className="flex items-baseline gap-1.5 select-none">
      <span className="font-mono text-sm font-semibold tracking-tight text-[#F8FAFC]">
        uwu<span className="text-[#FF2E7E]">.</span>
      </span>
      <span className="text-[11px] font-mono text-[#64748B]">local</span>
    </div>
  );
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
            'h-11 flex items-center border-b border-[#1E2433] shrink-0',
            isCompact ? 'justify-center px-2' : 'justify-between px-3.5',
          ].join(' ')}
        >
          {!isCompact ? (
            <BrandMark compact={false} />
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              className="w-7 h-7 rounded-md hover:bg-[#1B2130] flex items-center justify-center cursor-pointer transition-colors"
            >
              <BrandMark compact />
            </button>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="p-1 rounded-md text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1B2130] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : !isCompact ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="p-1 rounded-md text-[#64748B] hover:text-[#F8FAFC] hover:bg-[#1B2130] cursor-pointer transition-colors"
            >
              <PanelLeftClose className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>

        {/* Tools */}
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto" aria-label="Utilities">
          {!isCompact ? (
            <div className="px-2 pt-1 pb-1.5 text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
              Tools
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
                  'relative w-full flex items-center rounded-md text-[13px] transition-colors cursor-pointer no-underline',
                  isCompact ? 'justify-center p-2' : 'gap-2.5 px-2.5 py-1.5 text-left',
                  active
                    ? 'bg-[#1B2130] text-[#F8FAFC] font-medium'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#181D29]',
                ].join(' ')}
              >
                {active && !isCompact ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-[#FF2E7E]"
                  />
                ) : null}
                <ToolIcon
                  toolId={tool.id}
                  className={[
                    'w-3.5 h-3.5 shrink-0',
                    active ? 'text-[#FF2E7E]' : 'text-[#64748B]',
                  ].join(' ')}
                />
                {!isCompact ? <span className="truncate">{tool.shortName}</span> : null}
              </Link>
            );
          })}
        </nav>

        {/* Footer: Backup & Collapse */}
        <div className="p-2 border-t border-[#1E2433] space-y-0.5 shrink-0">
          {!isCompact ? (
            <div className="px-2 pt-0.5 pb-1 text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
              Backup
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
              'w-full flex items-center rounded-md text-xs text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#181D29] transition-colors cursor-pointer',
              isCompact ? 'justify-center p-2' : 'gap-2 px-2.5 py-1.5',
            ].join(' ')}
          >
            <Download className="w-3.5 h-3.5 shrink-0 text-[#64748B]" />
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
              'w-full flex items-center rounded-md text-xs text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#181D29] transition-colors cursor-pointer',
              isCompact ? 'justify-center p-2' : 'gap-2 px-2.5 py-1.5',
            ].join(' ')}
          >
            <Upload className="w-3.5 h-3.5 shrink-0 text-[#64748B]" />
            {!isCompact ? <span>Import .uwu.json</span> : null}
          </button>

          {!isMobileDrawer && isCompact ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="w-full flex items-center justify-center p-2 rounded-md text-[#64748B] hover:text-[#F8FAFC] hover:bg-[#181D29] transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-3.5 h-3.5" />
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
          'hidden md:block shrink-0 transition-[width] duration-150',
          collapsed ? 'w-12' : 'w-48',
        ].join(' ')}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 md:hidden flex bg-black/65 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              onCloseMobile();
            }
          }}
        >
          <div className="w-56 max-w-[80vw] h-full">{renderSidebarContent(true)}</div>
        </div>
      ) : null}
    </>
  );
}
