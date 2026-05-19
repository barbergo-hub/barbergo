"use client";

import { Barberia } from "@/types";
import { barberiasMonteria } from "@/data/mock";

const KEY = "barbergo_barberias";

export function getBarberias(): Barberia[] {
  if (typeof window === "undefined") return barberiasMonteria;
  const raw = localStorage.getItem(KEY);
  if (!raw) return barberiasMonteria;
  try {
    const parsed = JSON.parse(raw) as Barberia[];
    return Array.isArray(parsed) && parsed.length ? parsed : barberiasMonteria;
  } catch {
    return barberiasMonteria;
  }
}

export function setBarberias(barberias: Barberia[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(barberias));
}

export function upsertBarberia(barberia: Barberia) {
  const actuales = getBarberias();
  const existe = actuales.some((b) => b.id === barberia.id);
  const next = existe
    ? actuales.map((b) => (b.id === barberia.id ? barberia : b))
    : [barberia, ...actuales];
  setBarberias(next);
  return next;
}

export function deleteBarberia(id: string) {
  const next = getBarberias().filter((b) => b.id !== id);
  setBarberias(next);
  return next;
}
