import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonNote,
} from '@ionic/angular/standalone';
import { ClienteService } from '../services/cliente.service';
import { VehiculoService } from '../services/vehiculo.service';
import { AlquilerService } from '../services/alquiler.service';
import { ReporteService } from '../services/reporte.service';
import { Alquiler } from '../models/alquiler.model';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    CommonModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonButton,
    IonIcon,
    IonRefresher,
    IonRefresherContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
  ],
})
export class HomePage {
  estadisticas = {
    totalClientes: 0,
    totalVehiculos: 0,
    vehiculosDisponibles: 0,
    alquileresActivos: 0,
    totalRecaudado: 0,
  };

  alquileresActivos: Alquiler[] | any = [];
  loading = true;

  constructor(
    private clienteService: ClienteService,
    private vehiculoService: VehiculoService,
    private alquilerService: AlquilerService,
    private reporteService: ReporteService
  ) {}

  async ngOnInit() {
    await this.cargarDashboard();
  }

  async cargarDashboard() {
    this.loading = true;
    try {
      // Cargar en paralelo para mejor performance
      await Promise.all([
        this.cargarEstadisticasClientes(),
        this.cargarEstadisticasVehiculos(),
        this.cargarAlquileresActivos(),
        this.cargarTotalRecaudado(),
      ]);
    } catch (error) {
      console.error('Error cargando dashboard:', error);
    } finally {
      this.loading = false;
    }
  }

  async cargarEstadisticasClientes() {
    try {
      const clientes = await this.clienteService.getClientes().toPromise();
      this.estadisticas.totalClientes = clientes?.length || 0;
    } catch (error) {
      console.error('Error cargando clientes:', error);
    }
  }

  async cargarEstadisticasVehiculos() {
    try {
      const vehiculos = await this.vehiculoService.getVehiculos().toPromise();
      this.estadisticas.totalVehiculos = vehiculos?.length || 0;
      this.estadisticas.vehiculosDisponibles =
        vehiculos?.filter((v) => v.estado === 'DISPONIBLE').length || 0;
    } catch (error) {
      console.error('Error cargando vehículos:', error);
    }
  }

  async cargarAlquileresActivos() {
    try {
      this.alquileresActivos = await this.alquilerService
        .getAlquileresActivos()
        .toPromise();
      this.estadisticas.alquileresActivos = this.alquileresActivos.length;
    } catch (error) {
      console.error('Error cargando alquileres activos:', error);
    }
  }

  async cargarTotalRecaudado() {
    try {
      const total = await this.reporteService.getTotalRecaudado().toPromise();
      this.estadisticas.totalRecaudado = total?.total_recaudado || 0;
    } catch (error) {
      console.error('Error cargando total recaudado:', error);
    }
  }

  doRefresh(event: any) {
    this.cargarDashboard().finally(() => {
      event.target.complete();
    });
  }

  cargarEstadisticas() {
    this.cargarDashboard();
  }
}
