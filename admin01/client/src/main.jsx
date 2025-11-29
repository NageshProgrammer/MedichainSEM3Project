import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Removed: import "./index.css";  // no global CSS

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
