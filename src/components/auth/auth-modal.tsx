"use client";

import { FormEvent, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Phone, UserRound, Scissors, LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { guardarSesionDemo } from "@/lib/demo-auth";
import { RolUsuario } from "@/types";

type Props = {
  open: boolean;
  onClose: () => void;
  redirectTo?: string;
};

export function AuthModal({ open, onClose, redirectTo = "/" }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [modo, setModo] = useState<"login" | "registro">("login");
  const [rol, setRol] = useState<RolUsuario>("cliente");
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  async function manejarAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCargando(true);
    setMensaje("");

    const data = new FormData(event.currentTarget);
    const usuario = String(data.get("usuario") ?? "");
    const correo = String(data.get("correo") ?? "");
    const contrasena = String(data.get("contrasena") ?? "");

    try {
      // Acceso de prueba solicitado para barberos.
      if (modo === "login" && usuario === "barbero1" && contrasena === "123456") {
        guardarSesionDemo({ usuario: "barbero1", rol: "barbero" });
        setMensaje("Inicio de sesión de prueba exitoso.");
        setTimeout(() => {
          window.location.href = "/barbero";
        }, 700);
        return;
      }
      if (modo === "login" && usuario === "adminb" && contrasena === "123456789") {
        guardarSesionDemo({ usuario: "adminb", rol: "admin" });
        setMensaje("Inicio de sesión admin exitoso.");
        setTimeout(() => {
          window.location.href = "/admin";
        }, 700);
        return;
      }

      if (modo === "login" && !supabase) {
        guardarSesionDemo({ usuario: usuario || "cliente-demo", rol: "cliente" });
        setMensaje("Ingreso demo exitoso.");
        setTimeout(() => {
          window.location.href = redirectTo === "/" ? "/cliente" : redirectTo;
        }, 700);
        return;
      }

      if (modo === "registro" && !supabase) {
        guardarSesionDemo({ usuario: usuario || "nuevo-usuario", rol });
        setMensaje("Cuenta demo creada correctamente.");
        setTimeout(() => {
          window.location.href = rol === "barbero" ? "/barbero" : "/cliente";
        }, 700);
        return;
      }

      if (modo === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: correo,
          password: contrasena,
        });
        if (error) throw error;
        setMensaje("Inicio de sesión exitoso. Redirigiendo...");
      } else {
        const { error } = await supabase.auth.signUp({
          email: correo,
          password: contrasena,
          options: {
            data: {
              rol,
              experiencia: data.get("experiencia"),
              servicios: data.get("servicios"),
            },
          },
        });
        if (error) throw error;
        setMensaje("Cuenta creada. Revisa tu correo para confirmar el acceso.");
      }

      setTimeout(() => {
        if (modo === "login") {
          window.location.href = redirectTo === "/" ? "/cliente" : redirectTo;
          return;
        }
        if (rol === "barbero") {
          window.location.href = "/barbero";
          return;
        }
        window.location.href = "/cliente";
      }, 900);
    } catch (error) {
      setMensaje(
        error instanceof Error
          ? error.message
          : "No fue posible completar la solicitud.",
      );
    } finally {
      setCargando(false);
    }
  }

  async function loginConGoogle() {
    if (!supabase) {
      setMensaje("Inicio con Google disponible próximamente.");
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/cliente` },
    });
    if (error) setMensaje(error.message);
  }

  async function loginConTelefono() {
    const telefono = prompt("Ingresa tu celular colombiano. Ej: +573001112233");
    if (!telefono) return;

    if (!supabase) {
      setMensaje(`Te enviamos un SMS de confirmación al ${telefono} (modo prueba).`);
      return;
    }

    const { error } = await supabase.auth.signInWithOtp({ phone: telefono });
    setMensaje(
      error ? error.message : "Te enviamos un código por SMS para ingresar.",
    );
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-full max-w-xl rounded-3xl border border-red-200/30 bg-white p-6 shadow-2xl"
            initial={{ y: 25, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 16, scale: 0.96 }}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-black">Acceso BarberGo</h2>
              <button
                className="rounded-full px-3 py-1 text-sm text-zinc-700 hover:bg-zinc-100"
                onClick={onClose}
                type="button"
              >
                Cerrar
              </button>
            </div>

            <div className="mb-4 flex gap-2 rounded-xl bg-zinc-100 p-1">
              {(["login", "registro"] as const).map((item) => (
                <button
                  key={item}
                  className={`flex-1 rounded-lg px-3 py-2 text-sm transition ${
                    modo === item
                      ? "bg-red-600 text-white"
                      : "text-zinc-700 hover:bg-white"
                  }`}
                  onClick={() => setModo(item)}
                  type="button"
                >
                  {item === "login" ? "Inicia sesión" : "Regístrate"}
                </button>
              ))}
            </div>

            <form className="space-y-3" onSubmit={manejarAuth}>
              <input
                className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                name="usuario"
                placeholder="Usuario (ej: barbero1)"
                required
                type="text"
              />
              <input
                className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                name="correo"
                placeholder="Correo electrónico"
                type="email"
              />
              <input
                className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                name="contrasena"
                placeholder="Contraseña segura"
                required
                type="password"
              />
              {modo === "registro" ? (
                <>
                  <div className="flex rounded-xl border border-zinc-300 bg-zinc-100 p-1">
                    {(["cliente", "barbero"] as const).map((tipo) => (
                      <button
                        className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm ${
                          rol === tipo
                            ? "bg-blue-700 text-white"
                            : "text-zinc-700 hover:bg-white"
                        }`}
                        key={tipo}
                        onClick={() => setRol(tipo)}
                        type="button"
                      >
                        {tipo === "cliente" ? <UserRound size={14} /> : <Scissors size={14} />}
                        {tipo === "cliente" ? "Cliente" : "Barbero"}
                      </button>
                    ))}
                  </div>
                  {rol === "barbero" ? (
                    <>
                      <input
                        className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                        name="experiencia"
                        placeholder="Años de experiencia"
                        required
                      />
                      <input
                        className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                        name="servicios"
                        placeholder="Servicios: corte, barba, tintura..."
                        required
                      />
                      <input
                        className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                        name="telefono"
                        placeholder="Celular (+57...)"
                        required
                      />
                    </>
                  ) : null}
                </>
              ) : null}

              <button
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 font-semibold text-white transition hover:bg-red-500"
                disabled={cargando}
                type="submit"
              >
                {cargando ? <LoaderCircle className="animate-spin" size={16} /> : null}
                {modo === "login" ? "Entrar a BarberGo" : "Crear mi cuenta"}
              </button>
            </form>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm text-zinc-900 hover:bg-zinc-100"
                onClick={loginConGoogle}
                type="button"
              >
                Continuar con Google
              </button>
              <button
                className="flex items-center justify-center gap-2 rounded-xl border border-zinc-300 px-3 py-2 text-sm text-zinc-900 hover:bg-zinc-100"
                onClick={loginConTelefono}
                type="button"
              >
                <Phone size={14} /> Ingresar por celular
              </button>
            </div>

            {mensaje ? <p className="mt-4 text-sm text-blue-700">{mensaje}</p> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
