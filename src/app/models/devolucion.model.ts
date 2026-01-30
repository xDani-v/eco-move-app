// src/app/models/devolucion.model.ts
export interface Devolucion {
  id: number;
  alquiler_id: number;
  fecha_devolucion: string | Date;
  dias_mora: number;
  multa_total: number;
  deposito_retenido: number;
  diferencia_pagar: number;
  observaciones?: string;
  fecha_registro: string | Date;
}

export interface DevolucionForm {
  alquiler_id: number;
  fecha_real_devolucion: string;
}
