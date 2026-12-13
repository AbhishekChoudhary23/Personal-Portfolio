const fonts = {
  display: '"Schibsted Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif',
  body: '"Schibsted Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: '"JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, monospace',
};

const radius = { sm: "8px", md: "14px", lg: "22px", pill: "999px" };

/*
 * "Runbook": cool paper and ink with one signal blue.
 * accent = primary action and links, ember = incidents (used sparingly).
 * primaryGlow / secondary are read by ThemeMode for selection and focus.
 */
export const lightTheme = {
  mode: "light",
  bg: "#f2f4f7",
  surface: "#ffffff",
  surface2: "#e8ecf2",
  line: "rgba(14, 20, 32, 0.1)",
  lineStrong: "rgba(14, 20, 32, 0.22)",
  text: "#0e1420",
  muted: "#5a6474",
  dim: "#8a93a2",
  accent: "#2e5bff",
  accentSoft: "rgba(46, 91, 255, 0.1)",
  ember: "#e8572a",
  ok: "#14a06a",
  onAccent: "#ffffff",
  primaryGlow: "rgba(46, 91, 255, 0.22)",
  secondary: "#2e5bff",
  shadow: "0 30px 80px -40px rgba(14, 20, 32, 0.35)",
  fonts,
  radius,
};

export const darkTheme = {
  mode: "dark",
  bg: "#0c1220",
  surface: "#131b2c",
  surface2: "#1a2338",
  line: "rgba(233, 237, 244, 0.1)",
  lineStrong: "rgba(233, 237, 244, 0.22)",
  text: "#e9edf4",
  muted: "#9aa5b8",
  dim: "#667089",
  accent: "#7d9bff",
  accentSoft: "rgba(125, 155, 255, 0.14)",
  ember: "#ff8a5c",
  ok: "#3ecf8e",
  onAccent: "#0c1220",
  primaryGlow: "rgba(125, 155, 255, 0.3)",
  secondary: "#7d9bff",
  shadow: "0 30px 80px -40px rgba(0, 0, 0, 0.7)",
  fonts,
  radius,
};
