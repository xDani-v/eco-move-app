// src/app/models/cliente.model.ts
export interface Cliente {
  id: number;
  dni: string;
  nombre: string;
  apellido: string;
  fecha_nacimiento: string | Date;
  email: string;
  telefono: string;
  es_frecuente: boolean;
  fecha_registro: string | Date;
  edad?: number;
  nombre_completo?: string;
}

export interface ClienteForm {
  dni: string;
  nombre: string;
  apellido: string;
  fecha_nacimiento: string;
  email: string;
  telefono: string;
  es_frecuente: boolean;
}
