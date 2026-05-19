"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Trash2, Pencil, PlusCircle, LogOut } from "lucide-react";
import { obtenerSesionDemo, limpiarSesionDemo, guardarSesionDemo } from "@/lib/demo-auth";
import { deleteBarberia, getBarberias, upsertBarberia } from "@/lib/store/barberias";
import { Barberia } from "@/types";

function plantillaBarberia(): Barberia {
  return {
    id: crypto.randomUUID(),
    nombre: "Nueva barbería",
    barrio: "Centro",
    ciudad: "Montería",
    departamento: "Córdoba",
    direccion: "Dirección por definir",
    telefono: "+57 300 000 0000",
    horario: "7:00 AM - 10:00 PM",
    logo: "https://www.logosymbol.com/zb_users/upload/2025/03/free-barber-shop-logo-design.png",
    portada: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1400&q=80",
    calificacionPromedio: 4.5,
    totalResenas: 10,
    domicilio: true,
    descripcion: "Descripción pendiente.",
    servicios: [
      { id: crypto.randomUUID(), nombre: "Corte", precio: 30000, duracion: "45 min" },
    ],
    mejoresCortes: [
      "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?auto=format&fit=crop&w=900&q=80",
    ],
  };
}

export default function AdminPage() {
  const sesion = obtenerSesionDemo();
  const [barberias, setBarberias] = useState(() => getBarberias());

  const autorizado = useMemo(() => sesion?.rol === "admin", [sesion?.rol]);

  function loginAdminDemo() {
    const usuario = prompt("Usuario admin");
    const pass = prompt("Contraseña admin");
    if (usuario === "adminb" && pass === "123456789") {
      guardarSesionDemo({ usuario: "adminb", rol: "admin" });
      window.location.reload();
      return;
    }
    alert("Credenciales inválidas.");
  }

  function editar(barberia: Barberia) {
    const nombre = prompt("Nombre", barberia.nombre) ?? barberia.nombre;
    const direccion = prompt("Dirección", barberia.direccion) ?? barberia.direccion;
    const telefono = prompt("Teléfono", barberia.telefono) ?? barberia.telefono;
    const horario = prompt("Horario", barberia.horario) ?? barberia.horario;
    const logo = prompt("URL logo", barberia.logo) ?? barberia.logo;
    const portada = prompt("URL portada", barberia.portada) ?? barberia.portada;

    const actualizada: Barberia = {
      ...barberia,
      nombre,
      direccion,
      telefono,
      horario,
      logo,
      portada,
    };
    setBarberias(upsertBarberia(actualizada));
  }

  function agregar() {
    setBarberias(upsertBarberia(plantillaBarberia()));
  }

  function eliminar(id: string) {
    if (!confirm("¿Eliminar esta barbería?")) return;
    setBarberias(deleteBarberia(id));
  }

  if (!autorizado) {
    return (
      <main className="grid min-h-screen place-items-center bg-white p-6 text-black">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 p-6">
          <h1 className="text-2xl font-black">Administrador</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Ingresa con <b>adminb</b> / <b>123456789</b>.
          </p>
          <button
            className="mt-5 w-full rounded-xl bg-red-600 px-4 py-3 font-semibold text-white"
            onClick={loginAdminDemo}
            type="button"
          >
            Iniciar sesión admin
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white px-6 py-8 text-black md:px-12">
      <header className="mx-auto mb-6 flex max-w-6xl items-center justify-between">
        <div>
          <p className="text-sm text-zinc-600">Panel administrador</p>
          <h1 className="text-3xl font-black">CRUD de barberías</h1>
        </div>
        <div className="flex gap-2">
          <button
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 font-semibold text-white"
            onClick={agregar}
            type="button"
          >
            <PlusCircle size={18} /> Agregar
          </button>
          <button
            className="inline-flex items-center gap-2 rounded-xl border border-black px-4 py-2 font-semibold"
            onClick={() => {
              limpiarSesionDemo();
              window.location.href = "/";
            }}
            type="button"
          >
            <LogOut size={18} /> Cerrar sesión
          </button>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2 lg:grid-cols-3">
        {barberias.map((b) => (
          <article className="overflow-hidden rounded-2xl border border-zinc-200" key={b.id}>
            <Image alt={b.nombre} className="h-40 w-full object-cover" height={220} src={b.portada} width={600} />
            <div className="p-4">
              <div className="mb-2 flex items-center gap-3">
                <Image alt={`Logo ${b.nombre}`} className="h-10 w-10 rounded-full border border-zinc-200 object-cover" height={40} src={b.logo} width={40} />
                <div>
                  <p className="font-bold">{b.nombre}</p>
                  <p className="text-xs text-zinc-600">{b.direccion}</p>
                </div>
              </div>
              <p className="text-xs text-zinc-600">{b.telefono} · {b.horario}</p>
              <div className="mt-3 flex gap-2">
                <button className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-3 py-2 text-sm" onClick={() => editar(b)} type="button">
                  <Pencil size={16} /> Editar
                </button>
                <button className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm text-white" onClick={() => eliminar(b.id)} type="button">
                  <Trash2 size={16} /> Eliminar
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

