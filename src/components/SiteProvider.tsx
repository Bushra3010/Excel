"use client";

import { createContext, useContext } from "react";
import { defaultSettings, type Settings } from "@/lib/site";

const SiteContext = createContext<Settings>(defaultSettings);

export function SiteProvider({ settings, children }: { settings: Settings; children: React.ReactNode }) {
  return <SiteContext.Provider value={settings}>{children}</SiteContext.Provider>;
}

export const useSettings = () => useContext(SiteContext);
