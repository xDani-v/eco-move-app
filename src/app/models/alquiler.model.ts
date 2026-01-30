// src/app/models/alquiler.model.ts
export interface Alquiler {
  id: number;
  codigo_alquiler: string;
  cliente_id: number;
  vehiculo_id: string;
  fecha_inicio: string | Date;
  fecha_tentativa_devolucion: string | Date;
  fecha_real_devolucion: string | Date | null;
  dias: number;
  importe: number;
  descuento_uso_extendido: number;
  descuento_cliente_frecuente: number;
  deposito: number;
  multa_retraso: number;
  deposito_devuelto: number;
  total_pagar: number;
  estado: 'ACTIVO' | 'DEVUELTO' | 'CANCELADO';
  fecha_registro: string | Date;
  cliente_nombre?: string;
  vehiculo_nombre?: string;
}

export interface CalculoAlquiler {
  dias: number;
  importe: number;
  descuentoUsoExtendido: number;
  descuentoClienteFrecuente: number;
  deposito: number;
  totalPagar: number;
}

export interface AlquilerForm {
  cliente_id: number;
  vehiculo_id: string;
  fecha_inicio: string;
  fecha_tentativa_devolucion: string;
}
