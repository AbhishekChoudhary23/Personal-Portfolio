import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Scripts may only come from this site. Fonts come from Google Fonts and form mail goes to the EmailJS API:
// add a host here before loading fonts, styles or data from anywhere else, or the browser will block it.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", // styled-components injects <style> tags at runtime
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: https:", // project, badge and logo images live on many hosts; images cannot run code
  "connect-src 'self' https://api.emailjs.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join("; ");

// Build only: the dev server injects inline scripts for hot reload, which this policy would block.
const contentSecurityPolicy = {
  name: "content-security-policy",
  apply: "build",
  transformIndexHtml: () => [
    { tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: CSP }, injectTo: "head-prepend" },
  ],
};

export default defineConfig({
  plugins: [react(), contentSecurityPolicy],
  envPrefix: ["VITE_", "REACT_APP_"], // keeps the REACT_APP_EMAILJS_* names used in .env and on Render
  server: { port: 3000 },
  build: { outDir: "build" }, // Render publishes build/
});
