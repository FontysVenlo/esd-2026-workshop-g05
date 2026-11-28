import { useRef } from "react";
import { colorLine } from "./colors";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  badLines?: number[];
};

// the textarea is see-through and sits on top of a colored copy of the text
export default function QueryEditor({ value, onChange, onRun, badLines = [] }: Props) {
  const colors = useRef<HTMLPreElement>(null);

  function onScroll(e: React.UIEvent<HTMLTextAreaElement>) {
    if (!colors.current) return;
    colors.current.scrollTop = e.currentTarget.scrollTop;
    colors.current.scrollLeft = e.currentTarget.scrollLeft;
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onRun();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      document.execCommand("insertText", false, "  ");
      return;
    }
    if (e.key === "Enter") {
      // new line starts with the same indent as the current one
      const text = e.currentTarget.value.slice(0, e.currentTarget.selectionStart);
      const indent = text.slice(text.lastIndexOf("\n") + 1).match(/^ */)![0];
      e.preventDefault();
      document.execCommand("insertText", false, "\n" + indent);
    }
  }

  return (
    <div className="query-editor">
      <pre ref={colors} className="query-colors" aria-hidden="true">
        {value.split("\n").map((line, n) => (
          <div key={n} className={badLines.includes(n + 1) ? "bad" : undefined}>
            {colorLine(line).map((piece, i) => (
              <span key={i} className={"c-" + piece.kind}>
                {piece.text}
              </span>
            ))}
            {"\n"}
          </div>
        ))}
      </pre>
      <textarea
        className="query-input"
        aria-label="Query"
        value={value}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        wrap="off"
        onChange={(e) => onChange(e.target.value)}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
