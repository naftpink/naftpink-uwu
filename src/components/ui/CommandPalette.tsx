import { Command, CornerDownLeft, Search, X } from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

export interface CommandItem {
  id: string;
  label: string;
  group: 'Tools' | 'Actions' | 'Backup';
  shortcut?: string;
  keywords?: string[];
  icon?: ReactNode;
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: CommandItem[];
}

export function CommandPalette({ open, onClose, items }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const haystack = [item.label, item.group, ...(item.keywords ?? [])].join(' ').toLowerCase();
      return haystack.includes(q);
    });
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [open]);

  useEffect(() => {
    if (selectedIndex >= filteredItems.length) {
      setSelectedIndex(0);
    }
  }, [filteredItems.length, selectedIndex]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSelectedIndex((prev) => (filteredItems.length ? (prev + 1) % filteredItems.length : 0));
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSelectedIndex((prev) =>
          filteredItems.length ? (prev - 1 + filteredItems.length) % filteredItems.length : 0,
        );
        return;
      }
      if (event.key === 'Enter') {
        const chosen = filteredItems[selectedIndex];
        if (chosen) {
          event.preventDefault();
          onClose();
          chosen.onSelect();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, filteredItems, selectedIndex, onClose]);

  if (!open) return null;

  const groups: Array<'Tools' | 'Actions' | 'Backup'> = ['Tools', 'Actions', 'Backup'];

  return (
    <dialog
      open
      aria-modal="true"
      aria-label="Command Palette"
      className="fixed inset-0 z-50 m-0 h-full w-full max-h-none max-w-none flex items-start justify-center pt-[12vh] px-4 bg-black/70 backdrop-blur-xs border-0"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-xl bg-[#131720] border border-[#1E2433] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2.5 px-3.5 h-12 border-b border-[#1E2433]">
          <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Switch tools or run an action..."
            className="flex-1 bg-transparent text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1 rounded text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E2433] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-2">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#94A3B8]">
              No matching tools or actions for &ldquo;{query}&rdquo;
            </div>
          ) : (
            groups.map((group) => {
              const groupItems = filteredItems.filter((item) => item.group === group);
              if (groupItems.length === 0) return null;

              return (
                <div key={group}>
                  <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                    {group}
                  </div>
                  <div className="space-y-0.5">
                    {groupItems.map((item) => {
                      const flatIdx = filteredItems.findIndex((f) => f.id === item.id);
                      const active = flatIdx === selectedIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(flatIdx)}
                          onClick={() => {
                            onClose();
                            item.onSelect();
                          }}
                          className={[
                            'w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-sm transition-colors cursor-pointer text-left',
                            active
                              ? 'bg-[#FF2E7E]/15 text-[#F8FAFC] border border-[#FF2E7E]/40'
                              : 'text-[#F8FAFC]/90 hover:bg-[#1E2433]/60 border border-transparent',
                          ].join(' ')}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className={active ? 'text-[#FF2E7E]' : 'text-[#94A3B8]'}>
                              {item.icon}
                            </span>
                            <span className="truncate">{item.label}</span>
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0">
                            {item.shortcut ? (
                              <kbd className="px-1.5 py-0.5 rounded bg-[#0B0E14] border border-[#1E2433] font-mono text-[10px] text-[#94A3B8]">
                                {item.shortcut}
                              </kbd>
                            ) : null}
                            {active ? (
                              <CornerDownLeft className="w-3.5 h-3.5 text-[#FF2E7E]" />
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between px-3.5 py-2 border-t border-[#1E2433] bg-[#0B0E14]/60 text-[11px] font-mono text-[#94A3B8]">
          <span className="inline-flex items-center gap-1.5">
            <Command className="w-3 h-3 text-[#FF2E7E]" />
            <span>UWU Command Palette</span>
          </span>
          <span>↑↓ navigate · ↵ select · esc close</span>
        </div>
      </div>
    </dialog>
  );
}
