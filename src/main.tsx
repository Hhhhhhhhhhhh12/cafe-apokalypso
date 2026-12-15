import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/App";
import { PrivacyPage } from "./ui/components/PrivacyNotice";
import "./styles/global.css";
import "./ui/cafe/cafe-scene.css";
import "./styles/approved-cafe.css";
import "./styles/off-duty-cast.css";
import "./styles/cafe-operation.css";
import "./ui/cafe/compact-service.css";
import "./ui/cafe/cafe-sprite-motion.css";
import "./styles/privacy.css";
import "./styles/shift-dashboard.css";

const showPrivacy = new URLSearchParams(window.location.search).has("privacy");
if (showPrivacy) {
  document.title = "Datenschutz – Café Apokalypso";
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    {showPrivacy ? <PrivacyPage /> : <App />}
  </React.StrictMode>
);
