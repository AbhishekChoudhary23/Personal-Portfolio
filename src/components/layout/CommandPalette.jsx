import React, { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import { SearchRounded } from "@mui/icons-material";
import { Bio, navLinks } from "../../data";
import { useThemeMode } from "../../styles/ThemeMode";

export const OPEN_EVENT = "open-command-palette";
export const openCommandPalette = () =>
  window.dispatchEvent(new Event(OPEN_EVENT));

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 12vh 16px 16px;
  background: ${({ theme }) => theme.overlay};
  backdrop-filter: blur(2px);
`;

const Dialog = styled.div`
  width: 100%;
  max-width: 560px;
  background: ${({ theme }) => theme.bgElevated};
  border: 1px solid ${({ theme }) => theme.borderStrong};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: 0 24px 60px -20px rgba(0, 0, 0, 0.45);
  overflow: hidden;
`;

const InputRow = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.textDim};

  input {
    flex: 1;
    height: 52px;
    border: none;
    outline: none;
    background: transparent;
    font-size: 16px;
    color: ${({ theme }) => theme.text};
  }
`;

const List = styled.ul`
  list-style: none;
  max-height: 340px;
  overflow-y: auto;
  padding: 6px;
`;

const Item = styled.li`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radius.md};
  cursor: pointer;
  font-size: 15px;
  color: ${({ theme }) => theme.text};
  background: ${({ theme, $active }) => ($active ? theme.primarySoft : "none")};

  span:last-child {
    font-size: 13px;
    color: ${({ theme }) => theme.textDim};
  }
`;

const Empty = styled.p`
  padding: 18px;
  font-size: 14px;
  color: ${({ theme }) => theme.textMuted};
`;

const Hint = styled.div`
  padding: 9px 16px;
  border-top: 1px solid ${({ theme }) => theme.border};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 12px;
  color: ${({ theme }) => theme.textDim};
`;

const isTyping = (el) =>
  el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);

/** Ctrl/⌘ + K (or "/") opens a palette to jump to sections and run actions. */
const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [note, setNote] = useState("");
  const { mode, toggle } = useThemeMode();
  const inputRef = useRef(null);
  const returnFocus = useRef(null);

  const commands = useMemo(() => {
    const openUrl = (url) => window.open(url, "_blank", "noopener,noreferrer");
    return [
      ...navLinks.map((link) => ({
        label: `Go to ${link.label}`,
        group: "Section",
        run: () => {
          document.querySelector(link.href)?.scrollIntoView({ behavior: "smooth" });
        },
      })),
      { label: "View resume", group: "Link", run: () => openUrl(Bio.resume) },
      { label: "Open GitHub", group: "Link", run: () => openUrl(Bio.github) },
      { label: "Open LinkedIn", group: "Link", run: () => openUrl(Bio.linkedin) },
      {
        label: "Copy email address",
        group: "Action",
        keepOpen: true,
        run: async () => {
          try {
            await navigator.clipboard.writeText(Bio.email);
            setNote(`Copied ${Bio.email}`);
          } catch {
            setNote(`Clipboard blocked. Email: ${Bio.email}`);
          }
        },
      },
      {
        label: `Switch to ${mode === "dark" ? "light" : "dark"} theme`,
        group: "Action",
        run: toggle,
      },
    ];
  }, [mode, toggle]);

  const results = commands.filter((c) =>
    c.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  const close = () => {
    setOpen(false);
    returnFocus.current?.focus?.();
  };

  const run = (command) => {
    if (!command) return;
    command.run();
    if (!command.keepOpen) close();
  };

  useEffect(() => {
    const show = () => {
      returnFocus.current = document.activeElement;
      setQuery("");
      setIndex(0);
      setNote("");
      setOpen(true);
    };
    const onKeyDown = (e) => {
      const combo = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k";
      const slash = e.key === "/" && !isTyping(document.activeElement);
      if (combo || slash) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_EVENT, show);
    };
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  if (!open) return null;

  const onKeyDown = (e) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[index]);
    }
  };

  return (
    <Overlay onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <Dialog role="dialog" aria-modal="true" aria-label="Command palette">
        <InputRow>
          <SearchRounded aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            placeholder="Type a command or section"
            aria-label="Search commands"
            aria-controls="command-list"
            aria-activedescendant={results[index] ? `cmd-${index}` : undefined}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={onKeyDown}
          />
        </InputRow>
        {results.length ? (
          <List id="command-list" role="listbox">
            {results.map((command, i) => (
              <Item
                key={command.label}
                id={`cmd-${i}`}
                role="option"
                aria-selected={i === index}
                $active={i === index}
                onMouseEnter={() => setIndex(i)}
                onClick={() => run(command)}
              >
                <span>{command.label}</span>
                <span>{command.group}</span>
              </Item>
            ))}
          </List>
        ) : (
          <Empty>No command matches "{query}". Try "projects" or "email".</Empty>
        )}
        <Hint role="status">
          {note || "↑ ↓ to move · Enter to run · Esc to close"}
        </Hint>
      </Dialog>
    </Overlay>
  );
};

export default CommandPalette;
