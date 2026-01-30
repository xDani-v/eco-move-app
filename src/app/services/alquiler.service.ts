// src/app/services/alquiler.service.ts
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Alquiler, AlquilerForm } from '../models/alquiler.model';

@Injectable({
  providedIn: 'root',
})
export class AlquilerService {
  constructor(private api: ApiService) {}

  // Solo consumimos el API - la lógica de cálculo está en el backend
  getAlquileres(): Observable<Alquiler[]> {
    return this.api
      .get<{ success: boolean; data: Alquiler[] }>('alquileres')
      .pipe(map((response) => (response.success ? response.data : [])));
  }

  getAlquileresActivos(): Observable<Alquiler[]> {
    return this.api
      .get<{ success: boolean; data: Alquiler[] }>('alquileres/activos')
      .pipe(map((response) => (response.success ? response.data : [])));
  }

  getAlquiler(id: number): Observable<Alquiler> {
    return this.api
      .get<{ success: boolean; data: Alquiler }>(`alquileres/${id}`)
      .pipe(map((response) => response.data));
  }

  // El backend se encarga de TODOS los cálculos
  crearAlquiler(alquilerData: AlquilerForm): Observable<any> {
    return this.api.post<{ success: boolean; data: any }>(
      'alquileres',
      alquilerData
    );
  }

  // El backend calcula multas, retenciones, etc.
  procesarDevolucion(
    alquilerId: number,
    fechaRealDevolucion: string
  ): Observable<any> {
    return this.api.post<{ success: boolean; data: any }>(
      'alquileres/devolucion',
      {
        alquiler_id: alquilerId,
        fecha_real_devolucion: fechaRealDevolucion,
      }
    );
  }
}
