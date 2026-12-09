import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/App";
import "./styles/global.css";
import "./ui/cafe/cafe-scene.css";
import "./styles/approved-cafe.css";
import "./styles/off-duty-cast.css";
import "./styles/cafe-operation.css";
import "./ui/cafe/compact-service.css";
import "./ui/cafe/cafe-sprite-motion.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
