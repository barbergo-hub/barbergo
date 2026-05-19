"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, CalendarClock, CircleDollarSign, Star, Upload } from "lucide-react";
import Image from "next/image";
import { barberosMock } from "@/data/mock";
import { RoleGate } from "@/components/role-gate";
import { obtenerReservasDemo, ReservaDemo } from "@/lib/supabase/reservas";
import { limpiarSesionDemo } from "@/lib/demo-auth";

const reservasBase = [
  { id: "r1", cliente: "Juan Esteban", estado: "pendiente", servicio: "Corte clásico", hora: "10:00 a. m." },
  { id: "r2", cliente: "Felipe Díaz", estado: "aceptada", servicio: "Corte + barba", hora: "2:30 p. m." },
  { id: "r3", cliente: "David Ocampo", estado: "completada", servicio: "Tintura", hora: "5:00 p. m." },
];

export default function PanelBarberoPage() {
  const barbero = barberosMock[0];
  const [reservas, setReservas] = useState<ReservaDemo[]>(() => obtenerReservasDemo());
  const [servicios, setServicios] = useState([
    { id: "sv1", nombre: "Corte clásico", precio: 35000 },
    { id: "sv2", nombre: "Perfilado de barba", precio: 25000 },
    { id: "sv3", nombre: "Tintura completa", precio: 65000 },
  ]);
  const [trabajadores, setTrabajadores] = useState([
    { id: "t1", nombre: "Barbero Junior", especialidad: "Cortes clásicos" },
    { id: "t2", nombre: "Barbero Senior", especialidad: "Fade y barba" },
  ]);
  const [nuevoServicio, setNuevoServicio] = useState("");
  const [nuevoPrecio, setNuevoPrecio] = useState("30000");
  const [descripcion, setDescripcion] = useState(
    "Barbería especializada en cortes modernos, degradados y perfilado de barba.",
  );
  const [horaInicio, setHoraInicio] = useState("07:00");
  const [horaFin, setHoraFin] = useState("22:00");
  const [dias, setDias] = useState(["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"]);
  const [galeria, setGaleria] = useState<string[]>([
    "https://picsum.photos/seed/owner1/300/300",
    "https://picsum.photos/seed/owner2/300/300",
  ]);
  const [semillaImagen, setSemillaImagen] = useState("");
  function actualizarEstadoReserva(id: string, estado: ReservaDemo["estado"]) {
    setReservas((prev) => prev.map((r) => (r.id === id ? { ...r, estado } : r)));
  }

  const promedio = useMemo(
    () => (barbero.calificacionPromedio * barbero.totalResenas).toFixed(0),
    [barbero.calificacionPromedio, barbero.totalResenas],
  );

  const lista = reservas.length ? reservas : reservasBase;

  const todosLosDias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

  function toggleDia(dia: string) {
    setDias((prev) =>
      prev.includes(dia) ? prev.filter((item) => item !== dia) : [...prev, dia],
    );
  }

  function agregarImagen(seed: string) {
    if (!seed.trim()) return;
    const url = `https://picsum.photos/seed/${encodeURIComponent(seed)}/300/300`;
    setGaleria((prev) => [url, ...prev].slice(0, 8));
    setSemillaImagen("");
  }

  function agregarServicio() {
    if (!nuevoServicio.trim()) return;
    setServicios((prev) => [
      ...prev,
      { id: crypto.randomUUID(), nombre: nuevoServicio.trim(), precio: Number(nuevoPrecio) || 0 },
    ]);
    setNuevoServicio("");
    setNuevoPrecio("30000");
  }

  function editarServicio(id: string) {
    const actual = servicios.find((item) => item.id === id);
    if (!actual) return;
    const nombre = prompt("Editar nombre del servicio", actual.nombre);
    if (!nombre) return;
    const precio = prompt("Editar precio", String(actual.precio));
    if (!precio) return;
    setServicios((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, nombre: nombre.trim(), precio: Number(precio) || item.precio } : item,
      ),
    );
  }

  function eliminarServicio(id: string) {
    setServicios((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <RoleGate permitido="barbero">
      <main className="min-h-screen bg-white px-5 py-8 text-black md:px-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-zinc-500">Panel profesional</p>
          <h1 className="text-3xl font-bold">Hola, {barbero.nombre}</h1>
        </div>
        <button
          className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white"
          onClick={() => {
            limpiarSesionDemo();
            window.location.href = "/";
          }}
          type="button"
        >
          Cerrar sesión
        </button>
      </header>

      <section className="mb-6 grid gap-3 md:grid-cols-3">
        <article className="rounded-2xl border border-zinc-200 bg-white p-4">
          <p className="mb-2 flex items-center gap-2 text-zinc-700"><Star size={16} /> Valoración promedio</p>
          <h2 className="text-2xl font-bold">{barbero.calificacionPromedio} / 5</h2>
          <p className="text-sm text-zinc-500">{barbero.totalResenas} reseñas verificadas</p>
        </article>
        <article className="rounded-2xl border border-zinc-200 bg-white p-4">
          <p className="mb-2 flex items-center gap-2 text-zinc-700"><CircleDollarSign size={16} /> Ganancias del día</p>
          <h2 className="text-2xl font-bold">$245.000</h2>
          <p className="text-sm text-zinc-500">Meta semanal: $1.200.000</p>
        </article>
        <article className="rounded-2xl border border-zinc-200 bg-white p-4">
          <p className="mb-2 flex items-center gap-2 text-zinc-700"><BadgeCheck size={16} /> Reputación</p>
          <h2 className="text-2xl font-bold">{promedio} puntos totales</h2>
          <p className="text-sm text-zinc-500">Perfil recomendado por clientes frecuentes</p>
        </article>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-zinc-200 bg-white p-4">
          <h3 className="mb-3 text-xl font-semibold">Servicios y perfil del negocio</h3>
          <ul className="space-y-2 text-sm text-zinc-700">
            {servicios.map((servicio) => (
              <li
                className="flex items-center justify-between rounded-lg border border-zinc-200 px-2 py-1"
                key={servicio.id}
              >
                <span>{servicio.nombre} - ${servicio.precio.toLocaleString("es-CO")}</span>
                <div className="flex gap-2">
                  <button className="text-xs text-blue-700" onClick={() => editarServicio(servicio.id)} type="button">
                    Editar
                  </button>
                  <button className="text-xs text-red-600" onClick={() => eliminarServicio(servicio.id)} type="button">
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid grid-cols-[1fr_120px_90px] gap-2">
            <input
              className="rounded-lg border border-zinc-300 px-2 py-1 text-sm"
              onChange={(e) => setNuevoServicio(e.target.value)}
              placeholder="Nuevo servicio"
              value={nuevoServicio}
            />
            <input
              className="rounded-lg border border-zinc-300 px-2 py-1 text-sm"
              onChange={(e) => setNuevoPrecio(e.target.value)}
              placeholder="Precio"
              value={nuevoPrecio}
            />
            <button className="rounded-lg bg-black px-2 py-1 text-sm text-white" onClick={agregarServicio} type="button">
              Agregar
            </button>
          </div>

          <h4 className="mt-6 text-lg font-semibold">Trabajadores (CRUD invisible)</h4>
          <div className="mt-2 space-y-2">
            {trabajadores.map((t) => (
              <div className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 text-sm" key={t.id}>
                <span>
                  <b>{t.nombre}</b> · {t.especialidad}
                </span>
                <div className="flex gap-2">
                  <button
                    className="text-xs text-blue-700"
                    onClick={() => {
                      const nombre = prompt("Nombre", t.nombre);
                      if (!nombre) return;
                      const esp = prompt("Especialidad", t.especialidad);
                      if (!esp) return;
                      setTrabajadores((prev) => prev.map((x) => (x.id === t.id ? { ...x, nombre, especialidad: esp } : x)));
                    }}
                    type="button"
                  >
                    Editar
                  </button>
                  <button
                    className="text-xs text-red-600"
                    onClick={() => setTrabajadores((prev) => prev.filter((x) => x.id !== t.id))}
                    type="button"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
            <button
              className="rounded-lg bg-black px-3 py-2 text-sm text-white"
              onClick={() => {
                const nombre = prompt("Nombre del trabajador");
                if (!nombre) return;
                const esp = prompt("Especialidad");
                if (!esp) return;
                setTrabajadores((prev) => [...prev, { id: crypto.randomUUID(), nombre, especialidad: esp }]);
              }}
              type="button"
            >
              Agregar trabajador
            </button>
          </div>
          <label className="mt-4 block text-sm font-medium">Descripción del negocio</label>
          <textarea
            className="mt-1 min-h-24 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            onChange={(e) => setDescripcion(e.target.value)}
            value={descripcion}
          />

          <label className="mt-4 block text-sm font-medium">Subir imágenes de cortes (URL)</label>
          <div className="mt-1 flex gap-2">
            <input
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              onChange={(e) => setSemillaImagen(e.target.value)}
              placeholder="Nombre de imagen (ej: fade-nuevo)"
              type="text"
              value={semillaImagen}
            />
            <button
              className="rounded-lg bg-blue-700 px-3 py-2 text-white"
              onClick={() => agregarImagen(semillaImagen)}
              type="button"
            >
              <Upload size={16} />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {galeria.map((img) => (
              <Image
                alt="Corte subido"
                className="h-20 w-full rounded object-cover"
                height={80}
                key={img}
                src={img}
                width={120}
              />
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-zinc-200 bg-white p-4">
          <h3 className="mb-3 flex items-center gap-2 text-xl font-semibold">
            <CalendarClock size={18} /> Reservas
          </h3>
          <div className="mb-4 rounded-lg border border-zinc-200 p-3">
            <p className="mb-2 text-sm font-semibold">Horario de trabajo</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                className="rounded border border-zinc-300 px-2 py-1"
                onChange={(e) => setHoraInicio(e.target.value)}
                type="time"
                value={horaInicio}
              />
              <input
                className="rounded border border-zinc-300 px-2 py-1"
                onChange={(e) => setHoraFin(e.target.value)}
                type="time"
                value={horaFin}
              />
            </div>
            <p className="mt-2 text-xs text-zinc-600">
              Intervalo actual: {horaInicio} a {horaFin}
            </p>
            <p className="mt-2 text-sm font-semibold">Días laborales</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {todosLosDias.map((dia) => (
                <button
                  className={`rounded-full px-3 py-1 text-xs ${
                    dias.includes(dia) ? "bg-red-600 text-white" : "bg-zinc-100 text-zinc-700"
                  }`}
                  key={dia}
                  onClick={() => toggleDia(dia)}
                  type="button"
                >
                  {dia}
                </button>
              ))}
            </div>
          </div>
          <ul className="space-y-2 text-sm">
            {lista.map((reserva) => (
              <li className="rounded-lg border border-zinc-200 bg-white px-3 py-2" key={reserva.id}>
                <p className="font-medium">{reserva.cliente} · {reserva.servicio}</p>
                <p className="text-zinc-500">{reserva.hora}</p>
                {"estado" in reserva ? (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-sm text-zinc-700">Estado:</span>
                    <select
                      className="rounded border border-zinc-300 px-2 py-1 text-sm"
                      onChange={(e) =>
                        actualizarEstadoReserva(reserva.id, e.target.value as ReservaDemo["estado"])
                      }
                      value={reserva.estado}
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="aceptada">Aceptada</option>
                      <option value="completada">Completada</option>
                    </select>
                  </div>
                ) : (
                  <p className="text-blue-700">Estado: {reserva.estado}</p>
                )}
              </li>
            ))}
          </ul>
        </article>
      </section>
      </main>
    </RoleGate>
  );
}
