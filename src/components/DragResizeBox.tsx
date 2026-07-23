/* eslint-disable react-hooks/refs */
import { useRef } from "react";

export interface BoxTransform {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
}

export default function DragResizeBox({
  box,
  onChange,
  onCommit,
  label,
}: {
  box: BoxTransform;
  onChange: (box: BoxTransform) => void;
  onCommit: (box: BoxTransform) => void;
  label?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{
    mode: "move" | "resize";
    startX: number;
    startY: number;
    startBox: BoxTransform;
  } | null>(null);

  const handlePointerDown =
    (mode: "move" | "resize") => (e: React.PointerEvent) => {
      e.stopPropagation();
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      dragState.current = {
        mode,
        startX: e.clientX,
        startY: e.clientY,
        startBox: box,
      };
    };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState.current) return;
    const rect = containerRef.current?.parentElement?.getBoundingClientRect();
    if (!rect) return;
    const dxPct = (e.clientX - dragState.current.startX) / rect.width;
    const dyPct = (e.clientY - dragState.current.startY) / rect.height;
    const { startBox, mode } = dragState.current;

    const next: BoxTransform =
      mode === "move"
        ? {
            ...startBox,
            xPct: Math.min(
              Math.max(startBox.xPct + dxPct, 0),
              1 - startBox.wPct,
            ),
            yPct: Math.min(
              Math.max(startBox.yPct + dyPct, 0),
              1 - startBox.hPct,
            ),
          }
        : {
            ...startBox,
            wPct: Math.min(
              Math.max(startBox.wPct + dxPct, 0.02),
              1 - startBox.xPct,
            ),
            hPct: Math.min(
              Math.max(startBox.hPct + dyPct, 0.02),
              1 - startBox.yPct,
            ),
          };
    onChange(next);
  };

  const handlePointerUp = () => {
    if (dragState.current) onCommit(box);
    dragState.current = null;
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerDown={handlePointerDown("move")}
      className="absolute cursor-move border-2 border-cyan-400 bg-cyan-400/10"
      style={{
        left: `${box.xPct * 100}%`,
        top: `${box.yPct * 100}%`,
        width: `${box.wPct * 100}%`,
        height: `${box.hPct * 100}%`,
      }}
    >
      {label && (
        <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-cyan-400 px-1 text-[10px] font-medium text-neutral-900">
          {label}
        </span>
      )}
      <div
        onPointerDown={handlePointerDown("resize")}
        className="absolute -bottom-1.5 -right-1.5 h-3 w-3 cursor-nwse-resize rounded-sm border border-neutral-900 bg-cyan-400"
      />
    </div>
  );
}
