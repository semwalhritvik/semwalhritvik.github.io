"use client";

import { trackAiAssistantOpened, trackQuickTourStarted } from "@/lib/analytics";
import { createContext, useCallback, useContext, useMemo, useState } from "react";

type Ctx = {
  tourOpen: boolean;
  assistantOpen: boolean;
  openTour: (source?: string) => void;
  closeTour: () => void;
  openAssistant: (source?: string) => void;
  closeAssistant: () => void;
};

const UiContext = createContext<Ctx | null>(null);

export function UiProvider({ children }: { children: React.ReactNode }) {
  const [tourOpen, setTour] = useState(false);
  const [assistantOpen, setAssistant] = useState(false);

  const openTour = useCallback((source?: string) => {
    trackQuickTourStarted(typeof source === "string" ? source : "unknown");
    setAssistant(false);
    setTour(true);
  }, []);
  const openAssistant = useCallback((source?: string) => {
    trackAiAssistantOpened(typeof source === "string" ? source : "navbar");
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
