import { useEffect, useState } from "react";
import { useAuthStore } from "./stores/authStore";
import Login from "./pages/Login";
import PreviewProgram from "./pages/PreviewProgram";
import FirstRunSetup from "./pages/FirstRunSetup";
import Settings from "./pages/Settings";
import Graphics from "./pages/Graphics";

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showGraphics, setShowGraphics] = useState(false);

  useEffect(() => {
    window.beaconcast.auth.hasUsers().then((has) => setNeedsSetup(!has));
  }, []);

  if (needsSetup === null) return null;
  if (needsSetup) return <FirstRunSetup onDone={() => setNeedsSetup(false)} />;
  if (!isAuthenticated) return <Login />;
  if (showSettings) return <Settings onClose={() => setShowSettings(false)} />;
  if (showGraphics) return <Graphics onClose={() => setShowGraphics(false)} />;

  return (
    <PreviewProgram
      onOpenSettings={() => setShowSettings(true)}
      onOpenGraphics={() => setShowGraphics(true)}
    />
  );
}
