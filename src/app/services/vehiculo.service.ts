// src/app/services/vehiculo.service.ts
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Vehiculo } from '../models/vehiculo.model';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class VehiculoService {
  constructor(private api: ApiService) {}

  getVehiculos(disponibles = false): Observable<Vehiculo[]> {
    const endpoint = disponibles ? 'vehiculos?disponibles=true' : 'vehiculos';
    return this.api.get<{ success: boolean; data: Vehiculo[] }>(endpoint).pipe(
      map((response) => {
        if (response.success) {
          return response.data;
        }
        throw new Error('Error al obtener vehículos');
      })
    );
  }

  getVehiculosDisponiblesPorEdad(edad: number): Observable<Vehiculo[]> {
    return this.api
      .get<{ success: boolean; data: Vehiculo[] }>(
        `vehiculos/disponibles/${edad}`
      )
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al obtener vehículos disponibles');
        })
      );
  }

  getVehiculo(id: string): Observable<Vehiculo> {
    return this.api
      .get<{ success: boolean; data: Vehiculo }>(`vehiculos/${id}`)
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al obtener vehículo');
        })
      );
  }

  createVehiculo(vehiculo: Partial<Vehiculo>): Observable<Vehiculo> {
    return this.api
      .post<{ success: boolean; data: Vehiculo }>('vehiculos', vehiculo)
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al crear vehículo');
        })
      );
  }

  updateVehiculo(
    id: string,
    vehiculo: Partial<Vehiculo>
  ): Observable<Vehiculo> {
    return this.api
      .put<{ success: boolean; data: Vehiculo }>('vehiculos', id, vehiculo)
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al actualizar vehículo');
        })
      );
  }

  deleteVehiculo(id: string): Observable<void> {
    return this.api.delete<{ success: boolean }>('vehiculos', id).pipe(
      map((response) => {
        if (!response.success) {
          throw new Error('Error al eliminar vehículo');
        }
      })
    );
  }

  cambiarEstado(id: string, estado: Vehiculo['estado']): Observable<Vehiculo> {
    return this.api
      .post<{ success: boolean; data: Vehiculo }>(`vehiculos/${id}/estado`, {
        estado,
      })
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al cambiar estado');
        })
      );
  }

  getEstadisticas(): Observable<any> {
    return this.api
      .get<{ success: boolean; data: any }>('vehiculos/estadisticas')
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al obtener estadísticas');
        })
      );
  }
}
