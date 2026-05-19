"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Funnel, MapPin, Star } from "lucide-react";
import Image from "next/image";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { barberosMock, departamentosColombia, serviciosBase } from "@/data/mock";
import { RoleGate } from "@/components/role-gate";
import { crearReserva } from "@/lib/supabase/reservas";

export default function ClientePage() {
  const [departamento, setDepartamento] = useState("Huila");
  const [filtroServicio, setFiltroServicio] = useState("");
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const resultados = useMemo(() => {
    return barberosMock.filter((barbero) => {
      const coincideDepartamento = barbero.departamento === departamento;
      const coincideServicio = filtroServicio
        ? barbero.especialidades.some((s) =>
            s.toLowerCase().includes(filtroServicio.toLowerCase()),
          )
        : true;
      return coincideDepartamento && coincideServicio;
    });
  }, [departamento, filtroServicio]);

  async function reservar(barberoId: string, hora: string) {
    const servicio = serviciosBase[0];
    const res = await crearReserva({
      barberoId,
      hora,
      servicioId: servicio.id,
    });

    if (!res.ok) {
      toast.error(res.error ?? "No se pudo completar la reserva.");
      return;
    }

    setMostrarConfirmacion(true);
    toast.success("Reserva confirmada con éxito.");
    void confetti({ particleCount: 120, spread: 80, origin: { y: 0.75 } });
  }

  return (
    <RoleGate permitido="cliente">
      <main className="min-h-screen bg-zinc-950 px-5 py-8 text-zinc-100 md:px-10">
      <header className="mb-8">
        <p className="text-sm text-zinc-400">Hola, parcero 👋</p>
        <h1 className="text-3xl font-bold">Barberos cerca de ti (Neiva por defecto)</h1>
      </header>

      <section className="mb-6 grid gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 md:grid-cols-3">
        <label className="text-sm">
          Departamento
          <select
            className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            onChange={(e) => setDepartamento(e.target.value)}
            value={departamento}
          >
            {departamentosColombia.map((dep) => (
              <option key={dep}>{dep}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Servicio
          <select
            className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            onChange={(e) => setFiltroServicio(e.target.value)}
            value={filtroServicio}
          >
            <option value="">Todos</option>
            {serviciosBase.map((servicio) => (
              <option key={servicio.id} value={servicio.nombre}>
                {servicio.nombre}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 font-medium hover:bg-emerald-500">
            <Funnel size={16} /> Aplicar filtros
          </button>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {resultados.map((barbero) => (
          <article className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4" key={barbero.id}>
            <div className="flex items-center gap-4">
              <Image
                alt={barbero.nombre}
                className="h-20 w-20 rounded-xl object-cover"
                height={80}
                src={barbero.foto}
                width={80}
              />
              <div>
                <h2 className="text-xl font-semibold">{barbero.nombre}</h2>
                <p className="text-sm text-zinc-400">{barbero.especialidades.join(" · ")}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-zinc-300">
              <p className="flex items-center gap-2">
                <Star className="text-amber-300" size={14} /> {barbero.calificacionPromedio} ({barbero.totalResenas})
              </p>
              <p className="flex items-center gap-2">
                <MapPin size={14} /> {barbero.distanciaKm} km
              </p>
              <p>Desde ${barbero.precioDesde.toLocaleString("es-CO")}</p>
              <p>{barbero.ciudad}, {barbero.departamento}</p>
            </div>

            <div className="mt-4 rounded-xl border border-zinc-800 p-3">
              <p className="mb-2 text-sm font-semibold">Reserva tu cita</p>
              <div className="grid grid-cols-3 gap-2">
                {barbero.disponibilidadHoy.map((hora) => (
                  <button
                    className="rounded-md border border-zinc-700 px-2 py-1 text-sm hover:border-emerald-400"
                    key={hora}
                    onClick={() => void reservar(barbero.id, hora)}
                    type="button"
                  >
                    {hora}
                  </button>
                ))}
              </div>
            </div>
          </article>
        ))}
      </section>

      {mostrarConfirmacion ? (
        <div className="fixed bottom-6 right-6 rounded-xl border border-emerald-400/40 bg-emerald-500/20 p-4 text-sm">
          <p className="flex items-center gap-2 font-medium">
            <CalendarDays size={15} /> Reserva confirmada, ¡qué nivel!
          </p>
          <p className="text-zinc-200">Tu barbero llegará al punto de encuentro seleccionado.</p>
        </div>
      ) : null}
      </main>
    </RoleGate>
  );
}
