import { Plus, RotateCcw } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '../../../components/ui/Button';
import { getSlideIndexFromCursor } from '../utils/parseDeck';

interface MarkdownDeckEditorProps {
  markdown: string;
  slideCount: number;
  onChange: (value: string) => void;
  onCursorSlideChange: (slideIndex: number) => void;
  onReset: () => void;
}

export function MarkdownDeckEditor({
  markdown,
  slideCount,
  onChange,
  onCursorSlideChange,
  onReset,
}: MarkdownDeckEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const syncCursorSlide = () => {
    const el = textareaRef.current;
    if (!el) return;
    const idx = getSlideIndexFromCursor(el.value, el.selectionStart ?? 0);
    onCursorSlideChange(idx);
  };

  const handleAddSlide = () => {
    const trimmedEnd = markdown.trimEnd();
    const next = `${trimmedEnd}\n---\nNew *highlighted* slide\nAdd an optional caption below`;
    onChange(next);
    onCursorSlideChange(slideCount);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.scrollTop = el.scrollHeight;
      el.setSelectionRange(next.length, next.length);
    });
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#131720]">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-[#1E2433] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-[#F8FAFC]">Deck Markdown</span>
          <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] border border-[#1E2433] font-mono text-[10px] text-[#94A3B8]">
            {slideCount} {slideCount === 1 ? 'slide' : 'slides'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="sm" onClick={handleAddSlide} title="Append a new slide">
            <Plus className="w-3.5 h-3.5 text-[#FF2E7E]" />
            <span>Slide</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={onReset} title="Reset deck to default">
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      <textarea
        ref={textareaRef}
        value={markdown}
        spellCheck={false}
        onChange={(event) => {
          onChange(event.target.value);
          const idx = getSlideIndexFromCursor(event.target.value, event.target.selectionStart ?? 0);
          onCursorSlideChange(idx);
        }}
        onClick={syncCursorSlide}
        onKeyUp={syncCursorSlide}
        placeholder={
          'Headline with *pink* accent\nOptional subtitle line\n---\nNext slide headline'
        }
        className="flex-1 w-full min-h-[220px] resize-none bg-[#0B0E14]/60 p-3.5 font-mono text-[13px] leading-relaxed text-[#F8FAFC] placeholder:text-[#94A3B8]/50 focus:outline-none"
      />

      <div className="px-3.5 py-2 border-t border-[#1E2433] bg-[#131720] font-mono text-[11px] text-[#94A3B8] flex flex-wrap items-center gap-x-3 gap-y-1 shrink-0">
        <span>
          <code className="text-[#F8FAFC]">---</code> split slide
        </span>
        <span>
          <code className="text-[#FF2E7E]">*text*</code> pink accent
        </span>
        <span>line 2+ subtitle</span>
      </div>
    </div>
  );
}
