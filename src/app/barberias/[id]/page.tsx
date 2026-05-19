"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import Swal from "sweetalert2";
import { ArrowLeft, Clock3, Home, Scissors } from "lucide-react";
import { AuthModal } from "@/components/auth/auth-modal";
import { obtenerSesionDemo } from "@/lib/demo-auth";
import { getBarberias } from "@/lib/store/barberias";

function generarHorarios() {
  const horas: string[] = [];
  for (let h = 7; h <= 21; h += 1) {
    horas.push(`${String(h).padStart(2, "0")}:00`);
    horas.push(`${String(h).padStart(2, "0")}:30`);
  }
  return horas;
}

function generarDias() {
  const hoy = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const fecha = new Date(hoy);
    fecha.setDate(hoy.getDate() + i);
    return fecha.toLocaleDateString("es-CO", { weekday: "long", day: "2-digit", month: "2-digit" });
  });
}

export default function BarberiaDetallePage() {
  const params = useParams<{ id: string }>();
  const [mostrarModal, setMostrarModal] = useState(false);
  const [dia, setDia] = useState("");
  const [hora, setHora] = useState("");
  const sesion = obtenerSesionDemo();
  const barberia = getBarberias().find((item) => item.id === params.id);
  const dias = useMemo(() => generarDias(), []);
  const horas = useMemo(() => generarHorarios(), []);

  if (!barberia) {
    return (
      <main className="grid min-h-screen place-items-center bg-white text-black">
        <div className="text-center">
          <p className="text-xl font-semibold">Barbería no encontrada.</p>
          <Link className="mt-3 inline-block text-blue-700 underline" href="/">
            Volver al inicio
          </Link>
        </div>
      </main>
    );
  }

  async function reservar() {
    if (!dia || !hora) {
      await Swal.fire({
        icon: "warning",
        title: "Selecciona día y hora",
        text: "Para continuar debes escoger un horario disponible.",
        confirmButtonColor: "#1d4ed8",
      });
      return;
    }

    await Swal.fire({
      icon: "success",
      title: "Tu reserva a sido asignada con exito",
      text: "Por favor llega 10 minutos antes.",
      confirmButtonColor: "#dc2626",
    });
    window.location.href = "/";
  }

  return (
    <main className="min-h-screen bg-white px-6 py-8 text-black md:px-12">
      <div className="mx-auto max-w-6xl">
        <Link className="mb-4 inline-flex items-center gap-2 text-blue-700" href="/">
          <ArrowLeft size={16} /> Volver al inicio
        </Link>
        <Image
          alt={barberia.nombre}
          className="h-56 w-full rounded-2xl object-cover md:h-80"
          height={420}
          src={barberia.portada}
          width={1200}
        />
        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          <article className="lg:col-span-2">
            <h1 className="text-3xl font-black">{barberia.nombre}</h1>
            <p className="mt-2 text-zinc-700">{barberia.descripcion}</p>
            <p className="mt-3 flex items-center gap-2 text-sm">
              <Home size={14} />
              Servicio a domicilio: {barberia.domicilio ? "Sí disponible" : "No disponible"}
            </p>
            <p className="mt-2 text-sm text-zinc-700">Dirección: {barberia.direccion}</p>
            <p className="mt-1 text-sm text-zinc-700">Contacto: {barberia.telefono}</p>
            <p className="mt-1 text-sm text-zinc-700">Horario: {barberia.horario}</p>

            <h2 className="mt-6 text-xl font-bold">Servicios</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {barberia.servicios.map((servicio) => (
                <div className="rounded-xl border border-zinc-200 p-3" key={servicio.id}>
                  <p className="font-semibold">{servicio.nombre}</p>
                  <p className="text-sm text-zinc-600">
                    ${servicio.precio.toLocaleString("es-CO")} · {servicio.duracion}
                  </p>
                </div>
              ))}
            </div>

            <h2 className="mt-6 text-xl font-bold">Mejores cortes</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {barberia.mejoresCortes.map((corte) => (
                <Image
                  alt="Corte destacado"
                  className="h-40 w-full rounded-xl object-cover"
                  height={200}
                  key={corte}
                  src={corte}
                  width={300}
                />
              ))}
            </div>
          </article>

          <aside className="h-fit rounded-2xl border border-zinc-200 p-4">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <Scissors size={16} /> Reserva
            </h3>
            {!sesion ? (
              <>
                <p className="mt-2 text-sm text-zinc-700">
                  Para ver disponibilidad y reservar, primero inicia sesión.
                </p>
                <button
                  className="mt-4 w-full rounded-xl bg-red-600 px-4 py-3 font-semibold text-white"
                  onClick={() => setMostrarModal(true)}
                  type="button"
                >
                  Quiero reservar ya
                </button>
              </>
            ) : (
              <>
                <label className="mt-3 block text-sm font-medium">Día disponible</label>
                <select
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2"
                  onChange={(e) => setDia(e.target.value)}
                  value={dia}
                >
                  <option value="">Seleccionar día</option>
                  {dias.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <label className="mt-3 block text-sm font-medium">Hora disponible</label>
                <select
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2"
                  onChange={(e) => setHora(e.target.value)}
                  value={hora}
                >
                  <option value="">Seleccionar hora</option>
                  {horas.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <p className="mt-2 flex items-center gap-1 text-xs text-zinc-600">
                  <Clock3 size={12} /> Intervalos de 30 minutos
                </p>
                <button
                  className="mt-4 w-full rounded-xl bg-red-600 px-4 py-3 font-semibold text-white"
                  onClick={() => void reservar()}
                  type="button"
                >
                  Confirmar reserva
                </button>
              </>
            )}
          </aside>
        </section>
      </div>
      <AuthModal
        onClose={() => setMostrarModal(false)}
        open={mostrarModal}
        redirectTo={`/barberias/${barberia.id}`}
      />
    </main>
  );
}
