import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/plus-jakarta-sans";
import "./styles/theme.css";
import "./styles/base.css";
import "./styles/search.css";
import "./styles/pokemon.css";
import "./styles/cards.css";
import "./styles/wide.css"; // en dernier : ses règles pour PC passent devant celles des autres fichiers
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
