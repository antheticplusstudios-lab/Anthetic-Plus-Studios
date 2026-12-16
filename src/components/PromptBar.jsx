import { useEffect, useRef, useState } from "react";
import { ArrowUp, LoaderCircle } from "lucide-react";
import "./PromptBar.css";

export default function PromptBar({
  placeholder = "Ask anything", busy = false, onSend,
  background = "#27272a", color = "#f5f5f5", menuBackground = "#323236",
  sparkColor = "#b39dff", width = 400, radius = 16, maxRows = 5,
  morphDuration = 240, squash = 0.12, tilt = 8, pressScale = 0.96, className = "",
}) {
  const [value, setValue] = useState("");
  const [pressed, setPressed] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const field = inputRef.current;
    if (!field) return;
    field.style.height = "auto";
    const lineHeight = Number.parseFloat(getComputedStyle(field).lineHeight) || 24;
    const maxHeight = lineHeight * maxRows;
    field.style.height = `${Math.min(field.scrollHeight, maxHeight)}px`;
    field.style.overflowY = field.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [value, maxRows]);

  const submit = async () => {
    const text = value.trim();
    if (!text || busy) return;
    setValue("");
    try { await onSend?.(text, { attachments: [], model: null, effort: null }); }
    catch { /* Parent owns error presentation. */ }
  };

  return (
    <div className={`prompt-bar ${className}`} style={{
      "--pb-bg": background, "--pb-ink": color, "--pb-menu": menuBackground,
      "--pb-spark": sparkColor, "--pb-radius": `${radius}px`,
      "--pb-morph": `${morphDuration}ms`, "--pb-squash": squash,
      "--pb-tilt": `${tilt}deg`, "--pb-press": pressScale, width: `${width}px`,
    }}>
      <div className="prompt-bar__surface">
        <textarea ref={inputRef} value={value} rows={1} maxLength={600} disabled={busy}
          placeholder={placeholder} aria-label="Message the operations assistant"
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault(); void submit();
            }
          }} />
        <div className="prompt-bar__footer">
          <span className="prompt-bar__hint">Enter to send · Shift + Enter for a new line</span>
          <button type="button" className={`prompt-bar__send ${pressed ? "is-pressed" : ""}`}
            disabled={!value.trim() || busy} aria-label={busy ? "Assistant is responding" : "Send message"}
            onPointerDown={() => setPressed(true)} onPointerUp={() => setPressed(false)}
            onPointerLeave={() => setPressed(false)} onClick={() => void submit()}>
            {busy ? <LoaderCircle className="prompt-bar__spinner" size={18} /> : <ArrowUp size={19} />}
          </button>
        </div>
      </div>
    </div>
  );
}
