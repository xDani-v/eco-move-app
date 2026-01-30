import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonButton,
  IonIcon,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonList,
  IonItemSliding,
  IonItem,
  IonAvatar,
  IonBadge,
  IonItemOptions,
  IonItemOption,
} from '@ionic/angular/standalone';
import { AlertController, LoadingController } from '@ionic/angular';
import { VehiculoService } from '../../services/vehiculo.service';
import { Vehiculo } from '../../models/vehiculo.model';

@Component({
  selector: 'app-vehiculos',
  templateUrl: './vehiculos.page.html',
  styleUrls: ['./vehiculos.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    IonList,
    IonItemSliding,
    IonItem,
    IonAvatar,
    IonBadge,
    IonItemOptions,
    IonItemOption,
    CommonModule,
    FormsModule,
    RouterLink,
  ],
})
export class VehiculosPage implements OnInit {
  vehiculos: Vehiculo[] | any = [];
  vehiculosFiltrados: Vehiculo[] = [];
  searchTerm = '';
  filtroEstado = 'todos'; // 'todos', 'disponible', 'alquilado', 'mantenimiento'
  loading = false;

  constructor(
    private vehiculoService: VehiculoService,
    private alertController: AlertController,
    private loadingController: LoadingController
  ) {}

  async ngOnInit() {
    await this.cargarVehiculos();
  }

  async cargarVehiculos() {
    this.loading = true;
    try {
      this.vehiculos = await this.vehiculoService.getVehiculos().toPromise();
      this.aplicarFiltros();
    } catch (error) {
      console.error('Error al cargar vehículos:', error);
      this.mostrarError('Error al cargar vehículos');
    } finally {
      this.loading = false;
    }
  }

  filtrarVehiculos(event: any) {
    this.searchTerm = event.target.value.toLowerCase();
    this.aplicarFiltros();
  }

  cambiarFiltroEstado(event: any) {
    this.filtroEstado = event.detail.value;
    this.aplicarFiltros();
  }

  aplicarFiltros() {
    let resultados = [...this.vehiculos];

    // Filtrar por estado
    if (this.filtroEstado !== 'todos') {
      resultados = resultados.filter(
        (v) => v.estado === this.filtroEstado.toUpperCase()
      );
    }

    // Filtrar por búsqueda
    if (this.searchTerm) {
      resultados = resultados.filter(
        (vehiculo) =>
          vehiculo.nombre.toLowerCase().includes(this.searchTerm) ||
          vehiculo.codigo.toLowerCase().includes(this.searchTerm) ||
          vehiculo.id.toLowerCase().includes(this.searchTerm)
      );
    }

    this.vehiculosFiltrados = resultados;
  }

  getColorEstado(estado: string): string {
    switch (estado) {
      case 'DISPONIBLE':
        return 'success';
      case 'ALQUILADO':
        return 'warning';
      case 'MANTENIMIENTO':
        return 'danger';
      default:
        return 'medium';
    }
  }

  getTextoEstado(estado: string): string {
    switch (estado) {
      case 'DISPONIBLE':
        return 'Disponible';
      case 'ALQUILADO':
        return 'Alquilado';
      case 'MANTENIMIENTO':
        return 'Mantenimiento';
      default:
        return estado;
    }
  }

  async eliminarVehiculo(vehiculo: Vehiculo) {
    // Verificar si el vehículo está alquilado
    if (vehiculo.estado === 'ALQUILADO') {
      this.mostrarError('No se puede eliminar un vehículo alquilado');
      return;
    }

    const alert = await this.alertController.create({
      header: 'Confirmar Eliminación',
      message: `¿Está seguro de eliminar ${vehiculo.nombre}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          handler: async () => {
            await this.confirmarEliminar(vehiculo.id);
          },
        },
      ],
    });

    await alert.present();
  }

  async confirmarEliminar(id: string) {
    const loading = await this.loadingController.create({
      message: 'Eliminando...',
    });

    await loading.present();

    try {
      await this.vehiculoService.deleteVehiculo(id).toPromise();
      this.vehiculos = this.vehiculos.filter((v: Vehiculo) => v.id !== id);
      this.vehiculosFiltrados = this.vehiculosFiltrados.filter(
        (v: Vehiculo) => v.id !== id
      );
    } catch (error: any) {
      console.error('Error al eliminar vehículo:', error);
      this.mostrarError(error.message || 'No se pudo eliminar el vehículo');
    } finally {
      await loading.dismiss();
    }
  }

  async cambiarEstado(vehiculo: Vehiculo, nuevoEstado: Vehiculo['estado']) {
    const loading = await this.loadingController.create({
      message: 'Actualizando estado...',
    });

    await loading.present();

    try {
      const actualizado = await this.vehiculoService
        .cambiarEstado(vehiculo.id, nuevoEstado)
        .toPromise();

      // Actualizar en la lista
      const index = this.vehiculos.findIndex(
        (v: Vehiculo) => v.id === vehiculo.id
      );
      if (index !== -1) {
        this.vehiculos[index] = actualizado;
        this.aplicarFiltros();
      }
    } catch (error: any) {
      console.error('Error al cambiar estado:', error);
      this.mostrarError(error.message || 'No se pudo cambiar el estado');
    } finally {
      await loading.dismiss();
    }
  }

  async mostrarError(mensaje: string) {
    const alert = await this.alertController.create({
      header: 'Error',
      message: mensaje,
      buttons: ['OK'],
    });

    await alert.present();
  }

  doRefresh(event: any) {
    this.cargarVehiculos().finally(() => {
      event.target.complete();
    });
  }

  getIconoTipo(codigo: string): string {
    switch (codigo) {
      case 'V01':
        return 'bicycle'; // Scooter
      case 'V02':
        return 'bicycle-outline'; // Bicicleta
      case 'V03':
        return 'game-controller-outline'; // Monopatín
      case 'V04':
        return 'bicycle'; // Moto
      default:
        return 'car-outline';
    }
  }
}
