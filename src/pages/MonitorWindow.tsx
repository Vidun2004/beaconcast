/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from "react";
import { usePreviewFrameStore } from "../stores/previewFrameStore";

export default function MonitorWindow({
  type,
}: {
  type: "preview" | "program";
}) {
  const { previewFrame, programFrame, init } = usePreviewFrameStore();

  useEffect(() => {
    init();
  }, []);

  const frame = type === "preview" ? previewFrame : programFrame;

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-black">
      {frame ? (
        <img src={frame} alt={type} className="h-full w-full object-contain" />
      ) : (
        <span className="text-sm text-neutral-600">No signal</span>
      )}
    </div>
  );
}
