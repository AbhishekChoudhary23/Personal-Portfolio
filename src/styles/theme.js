const fonts = {
  display: '"Bricolage Grotesque", "Geist", system-ui, sans-serif',
  body: '"Geist", system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: '"Geist Mono", ui-monospace, "SFMono-Regular", Menlo, monospace',
};

const radius = { sm: "8px", md: "12px", lg: "20px", pill: "999px" };

/*
 * "Harbor glass": frosted panels floating over a deep harbour.
 * primary = healthy (teal), secondary = Kubernetes blue,
 * warn = shipping-container orange, danger = failed.
 */
export const darkTheme = {
  mode: "dark",
  bg: "#06182a",
  bgElevated: "#0c2338",
  surface: "rgba(255, 255, 255, 0.055)",
  surfaceHover: "rgba(255, 255, 255, 0.09)",
  surfaceSolid: "#0e2740",
  border: "rgba(255, 255, 255, 0.12)",
  borderStrong: "rgba(255, 255, 255, 0.22)",
  highlight: "rgba(255, 255, 255, 0.14)",
  blur: "18px",
  pools: ["rgba(42, 212, 181, 0.22)", "rgba(111, 155, 255, 0.26)", "rgba(255, 157, 77, 0.16)"],
  primary: "#2ad4b5",
  primarySoft: "rgba(42, 212, 181, 0.14)",
  primaryGlow: "rgba(42, 212, 181, 0.38)",
  secondary: "#6f9bff",
  warn: "#ff9d4d",
  gradient: "linear-gradient(135deg, #2ad4b5, #6f9bff)",
  text: "#eaf2fb",
  textMuted: "#a7b8cb",
  textDim: "#6f849b",
  onPrimary: "#04201b",
  danger: "#ff6b7a",
  white: "#ffffff",
  overlay: "rgba(2, 10, 20, 0.55)",
  fonts,
  radius,
};

export const lightTheme = {
  mode: "light",
  bg: "#dde7f1",
  bgElevated: "#f5f9fd",
  surface: "rgba(255, 255, 255, 0.55)",
  surfaceHover: "rgba(255, 255, 255, 0.75)",
  surfaceSolid: "#f5f9fd",
  border: "rgba(13, 27, 42, 0.1)",
  borderStrong: "rgba(13, 27, 42, 0.2)",
  highlight: "rgba(255, 255, 255, 0.9)",
  blur: "18px",
  pools: ["rgba(42, 212, 181, 0.35)", "rgba(111, 155, 255, 0.4)", "rgba(255, 157, 77, 0.28)"],
  primary: "#0c8a74",
  primarySoft: "rgba(12, 138, 116, 0.12)",
  primaryGlow: "rgba(12, 138, 116, 0.32)",
  secondary: "#2f5fd6",
  warn: "#c9580f",
  gradient: "linear-gradient(135deg, #0c8a74, #2f5fd6)",
  text: "#0d1b2a",
  textMuted: "#3d5166",
  textDim: "#6a7d91",
  onPrimary: "#ffffff",
  danger: "#d23a4c",
  white: "#ffffff",
  overlay: "rgba(13, 27, 42, 0.3)",
  fonts,
  radius,
};
