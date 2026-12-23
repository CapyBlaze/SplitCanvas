import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import "./styles.css";
import Admin from "./components/admin/Admin";

const rootElement = document.getElementById("root");

if (!rootElement) throw new Error("Root element not found");

createRoot(rootElement).render(
    <StrictMode>{window.location.pathname === "/admin" ? <Admin /> : <App />}</StrictMode>,
);
