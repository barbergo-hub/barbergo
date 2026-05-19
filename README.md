# BarberGo

Plataforma web de barbería a domicilio en Colombia, construida con Next.js 15, TypeScript, Tailwind, Framer Motion y Supabase.

## Stack principal

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion
- Supabase (auth + base de datos + RLS)

## Configuración local

1. Instala dependencias:

```bash
npm install
```

2. Crea tus variables de entorno:

```bash
cp .env.example .env.local
```

3. Completa `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

4. Ejecuta el esquema SQL de `supabase/schema.sql` en tu proyecto de Supabase.

5. Inicia la app:

```bash
npm run dev
```

## Rutas implementadas

- `/` Landing page dinámica + modal de autenticación
- `/cliente` Vista principal del cliente con filtros y reserva
- `/barbero` Panel del barbero con reservas, perfil y métricas

## Notas

- La interfaz está en español (Colombia).
- El proyecto usa modo oscuro como base visual.
