const fonts = {
  display: '"Bricolage Grotesque", "Geist", system-ui, sans-serif',
  body: '"Geist", system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: '"Geist Mono", ui-monospace, "SFMono-Regular", Menlo, monospace',
};

const radius = { sm: "10px", md: "14px", lg: "24px", pill: "999px" };

/*
 * "Prism": glass panes catching violet, cyan and coral light.
 * primary = brand (violet), secondary = cyan, warn = coral,
 * ok = healthy / running, danger = failed.
 */
export const darkTheme = {
  mode: "dark",
  bg: "#0e0c1b",
  bgElevated: "#17142a",
  surface: "rgba(255, 255, 255, 0.06)",
  surfaceHover: "rgba(255, 255, 255, 0.1)",
  surfaceSolid: "#17142a",
  border: "rgba(255, 255, 255, 0.1)",
  borderStrong: "rgba(255, 255, 255, 0.2)",
  highlight: "rgba(255, 255, 255, 0.16)",
  blur: "22px",
  pools: ["rgba(124, 92, 255, 0.34)", "rgba(34, 200, 238, 0.2)", "rgba(255, 107, 74, 0.2)"],
  primary: "#9a88ff",
  primarySoft: "rgba(154, 136, 255, 0.15)",
  primaryGlow: "rgba(154, 136, 255, 0.42)",
  secondary: "#3fd0f0",
  warn: "#ff8a5c",
  ok: "#4fd8f5",
  gradient: "linear-gradient(120deg, #9a88ff 0%, #3fd0f0 100%)",
  text: "#f2f0ff",
  textMuted: "#b4afd0",
  textDim: "#7b7699",
  onPrimary: "#0e0c1b",
  danger: "#ff5c7a",
  white: "#ffffff",
  overlay: "rgba(6, 4, 16, 0.6)",
  fonts,
  radius,
};

export const lightTheme = {
  mode: "light",
  bg: "#f1f0fa",
  bgElevated: "#ffffff",
  surface: "rgba(255, 255, 255, 0.58)",
  surfaceHover: "rgba(255, 255, 255, 0.8)",
  surfaceSolid: "#ffffff",
  border: "rgba(40, 28, 110, 0.1)",
  borderStrong: "rgba(40, 28, 110, 0.2)",
  highlight: "rgba(255, 255, 255, 0.95)",
  blur: "22px",
  pools: ["rgba(124, 92, 255, 0.3)", "rgba(34, 200, 238, 0.26)", "rgba(255, 120, 80, 0.24)"],
  primary: "#5b3df5",
  primarySoft: "rgba(91, 61, 245, 0.1)",
  primaryGlow: "rgba(91, 61, 245, 0.3)",
  secondary: "#0891b2",
  warn: "#e2562b",
  ok: "#0a87a8",
  gradient: "linear-gradient(120deg, #5b3df5 0%, #0891b2 100%)",
  text: "#15122b",
  textMuted: "#4a4566",
  textDim: "#7c7799",
  onPrimary: "#ffffff",
  danger: "#d6264f",
  white: "#ffffff",
  overlay: "rgba(21, 18, 43, 0.3)",
  fonts,
  radius,
};
