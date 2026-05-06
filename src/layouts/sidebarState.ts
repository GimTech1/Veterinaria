import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { createElement } from 'react';

const STORAGE_KEY = 'petluxe.sidebar.collapsed';

interface Ctx {
  collapsed: boolean;
  toggle: () => void;
  setCollapsed: (v: boolean) => void;
}

const SidebarStateContext = createContext<Ctx | null>(null);

export function SidebarStateProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsedState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  });

  const setCollapsed = (v: boolean) => {
    setCollapsedState(v);
    try {
      window.localStorage.setItem(STORAGE_KEY, v ? '1' : '0');
    } catch {
      // ignore
    }
  };

  const toggle = () => setCollapsed(!collapsed);

  // Atalho Cmd/Ctrl + B
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collapsed]);

  return createElement(
    SidebarStateContext.Provider,
    { value: { collapsed, toggle, setCollapsed } },
    children,
  );
}

export function useSidebarState(): Ctx {
  const ctx = useContext(SidebarStateContext);
  if (!ctx) throw new Error('useSidebarState fora do SidebarStateProvider');
  return ctx;
}
