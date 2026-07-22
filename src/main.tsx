import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import MonitorWindow from "./pages/MonitorWindow";

const params = new URLSearchParams(window.location.search);
const monitorType = params.get("monitor");

const root = createRoot(document.getElementById("root")!);

if (monitorType === "preview" || monitorType === "program") {
  root.render(<MonitorWindow type={monitorType} />);
} else {
  root.render(<App />);
}
