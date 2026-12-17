"use client";

import { TelemetryProvider } from "@/context/TelemetryContext";
import { UiProvider } from "@/context/UiContext";
import RecruiterTour from "@/components/RecruiterTour";
import Analytics from "@/components/Analytics";
import AiAssistantDrawer from "@/components/AiAssistantDrawer";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <TelemetryProvider>
      <UiProvider>
        <Analytics />
        {children}
        <RecruiterTour />
        <AiAssistantDrawer />
      </UiProvider>
    </TelemetryProvider>
  );
}
