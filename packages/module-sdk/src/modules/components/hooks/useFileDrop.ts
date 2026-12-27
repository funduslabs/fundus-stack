import { type DragEvent, useEffect, useState } from "react";
import type { IFileDrop } from "../interfaces/IFileDrop.ts";
import { isFileDrag } from "../services/isFileDrag.ts";
import { keepPageOnFileDrop } from "../services/keepPageOnFileDrop.ts";

/**
 * Lets an element take a dropped file. While it is on the page, a file
 * dropped beside it does nothing; the browser would open it and leave the page.
 *
 * @param isDisabled Whether no file is taken now.
 * @param onFile Receives the first file dropped.
 * @returns Whether a file is over the element, and its handlers.
 */
export function useFileDrop(isDisabled: boolean, onFile: (file: File) => void): IFileDrop {
  const [isOver, setIsOver] = useState(false);
  useEffect(() => {
    globalThis.addEventListener("dragover", keepPageOnFileDrop);
    globalThis.addEventListener("drop", keepPageOnFileDrop);
    return () => {
      globalThis.removeEventListener("dragover", keepPageOnFileDrop);
      globalThis.removeEventListener("drop", keepPageOnFileDrop);
    };
  }, []);
  return {
    isOver: isOver && !isDisabled,
    handlers: {
      onDragEnter: (event: DragEvent) => setIsOver(isFileDrag(event)),
      onDragOver: (event: DragEvent) => setIsOver(isFileDrag(event)),
      onDragLeave: (event: DragEvent) => {
        const { currentTarget, relatedTarget } = event;
        if (!(relatedTarget instanceof Node && currentTarget.contains(relatedTarget))) setIsOver(false);
      },
      onDrop: (event: DragEvent) => {
        setIsOver(false);
        const [file] = event.dataTransfer.files;
        if (file !== undefined && !isDisabled) onFile(file);
      },
    },
  };
}
