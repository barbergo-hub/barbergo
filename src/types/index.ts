export type RolUsuario = "cliente" | "barbero" | "admin";

export type Servicio = {
  id: string;
  nombre: string;
  precio: number;
  duracion: string;
};

export type Resena = {
  id: string;
  nombreCliente: string;
  comentario: string;
  puntuacion: number;
  ciudad: string;
  foto: string;
};

export type Barbero = {
  id: string;
  nombre: string;
  ciudad: string;
  departamento: string;
  distanciaKm: number;
  precioDesde: number;
  calificacionPromedio: number;
  totalResenas: number;
  foto: string;
  especialidades: string[];
  disponibilidadHoy: string[];
};

export type Barberia = {
  id: string;
  nombre: string;
  barrio: string;
  ciudad: string;
  departamento: string;
  direccion: string;
  telefono: string;
  horario: string;
  logo: string;
  portada: string;
  calificacionPromedio: number;
  totalResenas: number;
  domicilio: boolean;
  descripcion: string;
  servicios: Servicio[];
  mejoresCortes: string[];
};
