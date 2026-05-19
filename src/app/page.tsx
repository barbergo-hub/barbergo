"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Scissors, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AuthModal } from "@/components/auth/auth-modal";
import { resenasDestacadas } from "@/data/mock";
import { limpiarSesionDemo, obtenerSesionDemo } from "@/lib/demo-auth";
import { getBarberias } from "@/lib/store/barberias";

export default function Home() {
  const [indiceResena, setIndiceResena] = useState(0);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [usuario] = useState<string | null>(() => obtenerSesionDemo()?.usuario ?? null);
  const [barberias] = useState(() => getBarberias());

  useEffect(() => {
    const intervalo = setInterval(() => {
      setIndiceResena((prev) => (prev + 1) % resenasDestacadas.length);
    }, 3500);
    return () => clearInterval(intervalo);
  }, []);

  const actual = resenasDestacadas[indiceResena];

  return (
    <div className="min-h-screen bg-white text-black">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 md:px-12">
          <div className="flex items-center gap-2">
            <Scissors className="text-blue-700" size={20} />
            <p className="text-xl font-extrabold text-black">BarberGo</p>
          </div>
          <div className="flex items-center gap-3">
            {usuario ? <p className="text-sm text-zinc-600">Hola, {usuario}</p> : null}
            {usuario ? (
              <button
                className="rounded-xl border border-black px-4 py-2 text-sm font-semibold"
                onClick={() => {
                  limpiarSesionDemo();
                  window.location.reload();
                }}
                type="button"
              >
                Cerrar sesión
              </button>
            ) : null}
            <button
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
              onClick={() => setMostrarModal(true)}
              type="button"
            >
              Iniciar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 md:px-12">
        <section className="mb-10">
          <h1 className="text-4xl font-black text-black md:text-5xl">
            Barberías en Montería, Córdoba
          </h1>
          <p className="mt-2 text-zinc-600">
            Explora barberías del sistema, revisa servicios, fotos y reserva en segundos.
          </p>
        </section>

        <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {barberias.map((barberia) => (
            <motion.article
              className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm"
              key={barberia.id}
              whileHover={{ y: -4 }}
            >
              <Image
                alt={barberia.nombre}
                className="h-44 w-full object-cover"
                height={220}
                src={barberia.portada}
                width={420}
              />
              <div className="p-4">
                <div className="mb-2 flex items-center gap-3">
                  <Image
                    alt={`Logo ${barberia.nombre}`}
                    className="h-12 w-12 rounded-full border border-zinc-300 object-cover"
                    height={48}
                    src={barberia.logo}
                    width={48}
                  />
                  <div>
                    <h2 className="font-bold text-black">{barberia.nombre}</h2>
                    <p className="text-sm text-zinc-600">{barberia.barrio}</p>
                  </div>
                </div>
                <p className="mb-3 flex items-center gap-2 text-sm text-zinc-700">
                  <MapPin size={14} /> {barberia.ciudad}, {barberia.departamento}
                </p>
                <p className="mb-1 text-xs text-zinc-600">{barberia.direccion}</p>
                <p className="mb-3 text-xs text-zinc-600">Contacto: {barberia.telefono}</p>
                <p className="mb-4 flex items-center gap-2 text-sm">
                  <Star className="text-blue-700" size={14} />
                  {barberia.calificacionPromedio} ({barberia.totalResenas} reseñas)
                </p>
                <Link
                  className="block rounded-xl bg-blue-700 px-4 py-2 text-center font-semibold text-white hover:bg-blue-600"
                  href={`/barberias/${barberia.id}`}
                >
                  Ver barbería
                </Link>
              </div>
            </motion.article>
          ))}
        </section>
      </main>

      <section className="border-t border-zinc-300 bg-zinc-50 px-4 py-6">
        <div className="mx-auto max-w-4xl">
          <h3 className="mb-3 text-center text-lg font-bold">Opiniones reales de clientes</h3>
          <AnimatePresence mode="wait">
            <motion.article
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-blue-200 bg-white p-4"
              exit={{ opacity: 0, y: 10 }}
              initial={{ opacity: 0, y: 12 }}
              key={actual.id}
            >
              <div className="flex items-center gap-3">
                <Image
                  alt={actual.nombreCliente}
                  className="h-11 w-11 rounded-full object-cover"
                  height={44}
                  src={actual.foto}
                  width={44}
                />
                <div>
                  <p className="font-semibold text-black">{actual.nombreCliente}</p>
                  <p className="text-xs text-zinc-600">{actual.ciudad}, Colombia</p>
                </div>
              </div>
              <p className="mt-2 text-sm text-zinc-800">{actual.comentario}</p>
              <p className="mt-1 text-sm text-red-600">
                {"★".repeat(actual.puntuacion)}
                {"☆".repeat(5 - actual.puntuacion)}
              </p>
            </motion.article>
          </AnimatePresence>
        </div>
      </section>

      <AuthModal onClose={() => setMostrarModal(false)} open={mostrarModal} />
    </div>
  );
}
