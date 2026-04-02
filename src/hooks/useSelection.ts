"use client";

import { useEffect } from "react";
import { useDesignStore } from "@/store/design-store";

/** Keyboard shortcuts for selection (delete, copy, paste, undo, redo, escape). */
export function useSelection() {
  const selectedId = useDesignStore((s) => s.selectedId);
  const removeArtwork = useDesignStore((s) => s.removeArtwork);
  const copySelection = useDesignStore((s) => s.copySelection);
  const pasteClipboard = useDesignStore((s) => s.pasteClipboard);
  const undo = useDesignStore((s) => s.undo);
  const redo = useDesignStore((s) => s.redo);
  const select = useDesignStore((s) => s.select);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }
      if (mod && (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))) {
        e.preventDefault();
        redo();
        return;
      }
      if (mod && e.key.toLowerCase() === "c") {
        e.preventDefault();
        copySelection();
        return;
      }
      if (mod && e.key.toLowerCase() === "v") {
        e.preventDefault();
        pasteClipboard();
        return;
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedId) {
          e.preventDefault();
          removeArtwork(selectedId);
        }
      }
      if (e.key === "Escape") {
        select(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [copySelection, pasteClipboard, redo, removeArtwork, selectedId, select, undo]);
}
