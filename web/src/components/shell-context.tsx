"use client";

import { createContext, useContext } from "react";

export type NavEntry = { href: string; label: string; group: string };

/** Entrées de menu auxquelles l'utilisateur a droit : sert au fil d'Ariane et à la recherche. */
export const ShellContext = createContext<{ entries: NavEntry[] }>({ entries: [] });
export const useShell = () => useContext(ShellContext);
