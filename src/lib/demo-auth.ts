import { RolUsuario } from "@/types";

const SESSION_KEY = "barbergo_demo_session";

export type DemoSession = {
  usuario: string;
  rol: RolUsuario;
};

export function guardarSesionDemo(sesion: DemoSession) {
  if (typeof window === "undefined") return;
  localStorage.setItem(SESSION_KEY, JSON.stringify(sesion));
}

export function obtenerSesionDemo() {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DemoSession;
  } catch {
    return null;
  }
}

export function limpiarSesionDemo() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
}
