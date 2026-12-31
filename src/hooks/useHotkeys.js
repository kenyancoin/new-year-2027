import { useEffect, useRef } from "react";

function isEditableTarget(target) {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return true;
  if (target.isContentEditable) return true;
  return false;
}

export default function useHotkeys(keymap = {}, enabled = true) {
  const keymapRef = useRef(keymap);

  useEffect(() => {
    keymapRef.current = keymap;
  }, [keymap]);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLowerCase();

      if (key !== "escape" && isEditableTarget(event.target)) {
        return;
      }

      const handlers = keymapRef.current;
      const handler = handlers[key] || handlers[event.key];
      if (typeof handler === "function") {
        if (key === " ") event.preventDefault();
        handler(event);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled]);
}