import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "sensidex:theme";
/** La couleur de la barre du navigateur sur téléphone, pour chaque thème (= --bg dans theme.css). */
const BAR_COLOR: Record<Theme, string> = { light: "#eceef3", dark: "#0d0f14" };

/** Applique un thème à la page : l'attribut data-theme (que lit theme.css) et la couleur de la barre. */
function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR_COLOR[theme]);
}

/** Le choix rangé avec le bouton, ou null si on n'a jamais cliqué. */
function savedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

/**
 * Le thème clair/sombre. Le script d'index.html l'a déjà choisi au démarrage : on part de là.
 * Renvoie [le thème actuel, la fonction pour basculer].
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );

  // Tant qu'on n'a jamais cliqué sur le bouton, on suit le réglage du téléphone, même s'il change
  // pendant qu'on est sur le site (mode sombre automatique le soir, par exemple).
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (savedTheme()) return; // un choix a été fait : on le respecte
      const next: Theme = media.matches ? "dark" : "light";
      applyTheme(next);
      setTheme(next);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    setTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // pas de rangement possible : le choix sera oublié au prochain chargement
    }
  }

  return [theme, toggle] as const;
}
