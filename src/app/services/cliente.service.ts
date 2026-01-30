// src/app/services/cliente.service.ts
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Cliente, ClienteForm } from '../models/cliente.model';
import { ApiService } from './api.service';
import { differenceInYears, parseISO } from 'date-fns';

@Injectable({
  providedIn: 'root',
})
export class ClienteService {
  constructor(private api: ApiService) {}

  getClientes(): Observable<Cliente[]> {
    return this.api.get<{ success: boolean; data: Cliente[] }>('clientes').pipe(
      map((response) => {
        if (response.success) {
          return response.data.map((cliente) => ({
            ...cliente,
            nombre_completo: `${cliente.nombre} ${cliente.apellido}`,
            edad: this.calcularEdad(cliente.fecha_nacimiento),
          }));
        }
        throw new Error('Error al obtener clientes');
      })
    );
  }

  getCliente(id: number): Observable<Cliente> {
    return this.api
      .get<{ success: boolean; data: Cliente }>(`clientes/${id}`)
      .pipe(
        map((response) => {
          if (response.success) {
            const cliente = response.data;
            return {
              ...cliente,
              nombre_completo: `${cliente.nombre} ${cliente.apellido}`,
              edad: this.calcularEdad(cliente.fecha_nacimiento),
            };
          }
          throw new Error('Error al obtener cliente');
        })
      );
  }

  createCliente(cliente: ClienteForm): Observable<Cliente> {
    return this.api
      .post<{ success: boolean; data: Cliente }>('clientes', cliente)
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al crear cliente');
        })
      );
  }

  updateCliente(id: number, cliente: ClienteForm): Observable<Cliente> {
    return this.api
      .put<{ success: boolean; data: Cliente }>('clientes', id, cliente)
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al actualizar cliente');
        })
      );
  }

  deleteCliente(id: number): Observable<void> {
    return this.api.delete<{ success: boolean }>('clientes', id).pipe(
      map((response) => {
        if (!response.success) {
          throw new Error('Error al eliminar cliente');
        }
      })
    );
  }

  calcularEdad(fechaNacimiento: string | Date): number {
    const fecha =
      typeof fechaNacimiento === 'string'
        ? parseISO(fechaNacimiento)
        : fechaNacimiento;
    return differenceInYears(new Date(), fecha);
  }

  validarEdadAlquiler(
    fechaNacimiento: string | Date,
    edadMinima: number | null
  ): boolean {
    if (edadMinima === null) return true;
    const edad = this.calcularEdad(fechaNacimiento);
    return edad >= edadMinima;
  }
}
