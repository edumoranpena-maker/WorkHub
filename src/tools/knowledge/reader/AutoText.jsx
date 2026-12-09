/**
 * AutoText.jsx — borderless textarea that grows with its content.
 * Extracted from BlockView.jsx so block renderers (including the Estructura
 * block) can share it without a circular import.
 */
import { useRef, useLayoutEffect, useEffect } from "react";

export default function AutoText({ value, onChange, placeholder, style, ariaLabel, onFocus }) {
  const ref = useRef(null);
  const fit = () => { const el = ref.current; if (el) { el.style.height = "auto"; el.style.height = `${el.scrollHeight}px`; } };
  useLayoutEffect(fit, [value]);
  useEffect(() => { window.addEventListener("resize", fit); return () => window.removeEventListener("resize", fit); }, []);
  return (
    <textarea ref={ref} rows={1} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={ariaLabel} onFocus={onFocus}
      style={{ display: "block", width: "100%", boxSizing: "border-box", border: "none", outline: "none", background: "transparent", padding: 0, margin: 0, overflow: "hidden", resize: "none", fontFamily: "inherit", ...style }} />
  );
}
