// src/app/models/vehiculo.model.ts
export interface Vehiculo {
  id: string;
  codigo: string; // V01, V02, V03, V04
  nombre: string;
  tarifa_diaria: number;
  edad_minima: number | null;
  estado: 'DISPONIBLE' | 'ALQUILADO' | 'MANTENIMIENTO';
  fecha_registro: string | Date;
}
