import { createClient } from "@/lib/supabase/client";

const RESERVAS_KEY = "barbergo_reservas_demo";

export type ReservaDemo = {
  id: string;
  cliente: string;
  estado: "pendiente" | "aceptada" | "completada";
  servicio: string;
  hora: string;
};

export async function crearReserva(args: {
  barberoId: string;
  servicioId: string;
  hora: string;
}) {
  const supabase = createClient();

  if (!supabase) {
    const actuales = obtenerReservasDemo();
    const nueva: ReservaDemo = {
      id: crypto.randomUUID(),
      cliente: "Cliente demo",
      estado: "pendiente",
      servicio: "Corte clásico",
      hora: args.hora,
    };
    localStorage.setItem(RESERVAS_KEY, JSON.stringify([nueva, ...actuales]));
    return { ok: true };
  }

  const { data: auth } = await supabase.auth.getUser();
  const uid = auth.user?.id;
  if (!uid) return { ok: false, error: "Debes iniciar sesión." };

  const { error } = await supabase.from("reservas").insert({
    cliente_id: uid,
    barbero_id: args.barberoId,
    servicio_id: args.servicioId,
    fecha: new Date().toISOString().slice(0, 10),
    hora: args.hora,
    direccion: "Dirección por definir",
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export function obtenerReservasDemo() {
  if (typeof window === "undefined") return [] as ReservaDemo[];
  const raw = localStorage.getItem(RESERVAS_KEY);
  if (!raw) return [] as ReservaDemo[];
  try {
    return JSON.parse(raw) as ReservaDemo[];
  } catch {
    return [] as ReservaDemo[];
  }
}
