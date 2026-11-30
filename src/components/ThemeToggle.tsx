import { useTheme } from "../hooks/useTheme";

/** Le bouton soleil/lune. Il montre le thème vers lequel on va basculer. */
export function ThemeToggle() {
  const [theme, toggle] = useTheme();
  const toDark = theme === "light";

  return (
    <button
      className="theme-toggle"
      onClick={toggle}
      aria-label={toDark ? "Passer en mode sombre" : "Passer en mode clair"}
      title={toDark ? "Mode sombre" : "Mode clair"}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {toDark ? (
          // une lune
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        ) : (
          // un soleil : un rond et 8 rayons
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        )}
      </svg>
    </button>
  );
}
