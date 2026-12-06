import React, { createContext, useContext, useEffect, useState } from "react";
import { ThemeProvider, createGlobalStyle } from "styled-components";
import { darkTheme, lightTheme } from "./theme";

const STORAGE_KEY = "theme-mode";

const GlobalColors = createGlobalStyle`
  html { color-scheme: ${({ theme }) => theme.mode}; }
  body {
    background-color: ${({ theme }) => theme.bg};
    color: ${({ theme }) => theme.text};
  }
  ::selection { background: ${({ theme }) => theme.primaryGlow}; }
  :focus-visible { outline-color: ${({ theme }) => theme.secondary}; }
`;

const ThemeModeContext = createContext({ mode: "light", toggle: () => {} });

const initialMode = () => {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

/** Light/dark theme with the visitor's choice remembered across visits. */
export const ThemeModeProvider = ({ children }) => {
  const [mode, setMode] = useState(initialMode);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, mode);
  }, [mode]);

  const toggle = () => setMode((m) => (m === "dark" ? "light" : "dark"));

  return (
    <ThemeModeContext.Provider value={{ mode, toggle }}>
      <ThemeProvider theme={mode === "dark" ? darkTheme : lightTheme}>
        <GlobalColors />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
};

export const useThemeMode = () => useContext(ThemeModeContext);
