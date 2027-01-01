"use client";

import { useRef } from "react";
import { tokenize } from "@/lib/highlight";

/** A small Python editor: a see-through textarea on top of highlighted text, with line numbers. */
export default function CodeEditor({ value, onChange, label, minLines = 14 }: { value: string; onChange: (v: string) => void; label: string; minLines?: number }) {
  const gutter = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLPreElement>(null);
  const lineCount = value.split("\n").length;
  return (
    <label className="flex flex-col">
      <span className="sr-only">{label}</span>
      <div className="flex font-mono text-[13px] leading-6" style={{ minHeight: `${minLines * 1.5 + 1.5}rem` }}>
        <div ref={gutter} aria-hidden className="w-11 shrink-0 select-none overflow-hidden border-r border-line bg-[#1e1e1e] py-3 pr-2 text-right text-[#858585]">
          {Array.from({ length: Math.max(lineCount, minLines) }, (_, k) => (
            <div key={k}>{k + 1}</div>
          ))}
        </div>
        <div className="relative min-w-0 flex-1 bg-[#1e1e1e]">
          <pre ref={overlay} aria-hidden className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre py-3 pl-3 pr-3 text-[#d4d4d4] [font:inherit]">
            {tokenize(value).map((t, k) => (
              <span key={k} style={t.color ? { color: t.color } : undefined}>{t.text}</span>
            ))}
            {"\n "}
          </pre>
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onScroll={(e) => {
              if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
              if (overlay.current) {
                overlay.current.scrollTop = e.currentTarget.scrollTop;
                overlay.current.scrollLeft = e.currentTarget.scrollLeft;
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Tab" && !e.shiftKey) {
                e.preventDefault();
                const t = e.currentTarget;
                const { selectionStart: a, selectionEnd: b } = t;
                onChange(t.value.slice(0, a) + "    " + t.value.slice(b));
                requestAnimationFrame(() => t.setSelectionRange(a + 4, a + 4));
              }
            }}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            rows={Math.max(lineCount, minLines)}
            className="relative block w-full min-w-0 resize-none overflow-auto whitespace-pre bg-transparent py-3 pl-3 pr-3 text-transparent caret-white outline-none selection:bg-[#264f78]"
          />
        </div>
      </div>
    </label>
  );
}
