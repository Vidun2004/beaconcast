/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { useAuthStore } from "./stores/authStore";
import { useOBSStore } from "./stores/obsStore";
import { usePreviewFrameStore } from "./stores/previewFrameStore";
import Login from "./pages/Login";
import PreviewProgram from "./pages/PreviewProgram";
import FirstRunSetup from "./pages/FirstRunSetup";
import Settings from "./pages/Settings";

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  const connect = useOBSStore((s) => s.connect);
  const initStatusListener = useOBSStore((s) => s.initStatusListener);
  const initPreviewFrames = usePreviewFrameStore((s) => s.init);

  useEffect(() => {
    window.beaconcast.auth.hasUsers().then((has) => setNeedsSetup(!has));
  }, []);

  // Runs exactly once when the user becomes authenticated — persists across all page switches
  useEffect(() => {
    if (isAuthenticated) {
      initStatusListener();
      initPreviewFrames();
      connect();
    }
  }, [isAuthenticated]);

  if (needsSetup === null) return null;
  if (needsSetup) return <FirstRunSetup onDone={() => setNeedsSetup(false)} />;
  if (!isAuthenticated) return <Login />;
  if (showSettings) return <Settings onClose={() => setShowSettings(false)} />;

  return <PreviewProgram onOpenSettings={() => setShowSettings(true)} />;
}
