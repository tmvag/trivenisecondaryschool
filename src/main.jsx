import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./global.css";

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error('The application root element "#root" was not found.');

createRoot(rootElement).render(<React.StrictMode><App /></React.StrictMode>);
