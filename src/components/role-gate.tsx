"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { obtenerSesionDemo } from "@/lib/demo-auth";
import { RolUsuario } from "@/types";

type Props = {
  permitido: RolUsuario;
  children: React.ReactNode;
};

export function RoleGate({ permitido, children }: Props) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    async function validar() {
      const sesionDemo = obtenerSesionDemo();
      if (sesionDemo) {
        if (sesionDemo.rol !== permitido) {
          router.replace(sesionDemo.rol === "barbero" ? "/barbero" : "/cliente");
          return;
        }
        setOk(true);
        return;
      }

      if (!supabase) {
        router.replace("/");
        return;
      }

      const { data } = await supabase.auth.getUser();
      const rol = data.user?.user_metadata?.rol as RolUsuario | undefined;

      if (!data.user) {
        router.replace("/");
        return;
      }

      if (rol && rol !== permitido) {
        router.replace(rol === "barbero" ? "/barbero" : "/cliente");
        return;
      }

      setOk(true);
    }

    void validar();
  }, [permitido, router, supabase]);

  if (!ok) {
    return (
      <main className="grid min-h-screen place-items-center bg-zinc-950 text-zinc-100">
        Validando acceso...
      </main>
    );
  }

  return <>{children}</>;
}
