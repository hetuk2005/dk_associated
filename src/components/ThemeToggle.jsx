import React from "react";

export default function ThemeToggle({ theme, onThemeChange }) {
  const isDark = theme === "dark";

  function toggleTheme() {
    const next = isDark ? "light" : "dark";

    document.documentElement.dataset.theme = next;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", next === "dark" ? "#191918" : "#f5f0e7");

    onThemeChange(next);
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
    >
      <span aria-hidden="true">{isDark ? "☀" : "🌙"}</span>
    </button>
  );
}
