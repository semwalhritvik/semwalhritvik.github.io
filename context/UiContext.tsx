"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

type Ctx = {
  tourOpen: boolean;
  assistantOpen: boolean;
  openTour: () => void;
  closeTour: () => void;
  openAssistant: () => void;
  closeAssistant: () => void;
};

const UiContext = createContext<Ctx | null>(null);

export function UiProvider({ children }: { children: React.ReactNode }) {
  const [tourOpen, setTour] = useState(false);
  const [assistantOpen, setAssistant] = useState(false);

  const openTour = useCallback(() => {
    setAssistant(false);
    setTour(true);
  }, []);
  const openAssistant = useCallback(() => {
    setTour(false);
    setAssistant(true);
  }, []);
  const closeTour = useCallback(() => setTour(false), []);
  const closeAssistant = useCallback(() => setAssistant(false), []);

  const value = useMemo(
    () => ({ tourOpen, assistantOpen, openTour, closeTour, openAssistant, closeAssistant }),
    [tourOpen, assistantOpen, openTour, closeTour, openAssistant, closeAssistant],
  );
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi() {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi must be used inside <UiProvider>");
  return ctx;
}
