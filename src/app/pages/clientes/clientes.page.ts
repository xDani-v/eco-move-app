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
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonList,
  IonItemSliding,
  IonItem,
  IonAvatar,
  IonLabel,
  IonBadge,
  IonNote,
  IonItemOptions,
  IonItemOption,
} from '@ionic/angular/standalone';
import { ClienteService } from 'src/app/services/cliente.service';
import { AlertController, LoadingController } from '@ionic/angular';
import { Cliente } from '../../models/cliente.model';

@Component({
  selector: 'app-clientes',
  templateUrl: './clientes.page.html',
  styleUrls: ['./clientes.page.scss'],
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
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    IonList,
    IonItemSliding,
    IonItem,
    IonAvatar,
    IonLabel,
    IonBadge,
    IonNote,
    IonItemOptions,
    IonItemOption,
    CommonModule,
    FormsModule,
    RouterLink,
  ],
})
export class ClientesPage implements OnInit {
  clientes: Cliente[] | any = [];
  clientesFiltrados: Cliente[] = [];
  searchTerm = '';
  loading = false;

  constructor(
    private clienteService: ClienteService,
    private alertController: AlertController,
    private loadingController: LoadingController
  ) {}

  async ngOnInit() {
    await this.cargarClientes();
  }

  async cargarClientes() {
    this.loading = true;
    try {
      this.clientes = await this.clienteService.getClientes().toPromise();
      this.clientesFiltrados = [...this.clientes];
    } catch (error) {
      console.error('Error al cargar clientes:', error);
      this.mostrarError('Error al cargar clientes');
    } finally {
      this.loading = false;
    }
  }

  filtrarClientes(event: any) {
    const term = event.target.value.toLowerCase();
    this.searchTerm = term;

    if (!term) {
      this.clientesFiltrados = [...this.clientes];
      return;
    }

    this.clientesFiltrados = this.clientes.filter(
      (cliente: Cliente) =>
        cliente.nombre?.toLowerCase().includes(term) ||
        cliente.apellido?.toLowerCase().includes(term) ||
        cliente.dni?.includes(term) ||
        cliente.email?.toLowerCase().includes(term)
    );
  }

  async eliminarCliente(cliente: Cliente) {
    const alert = await this.alertController.create({
      header: 'Confirmar Eliminación',
      message: `¿Está seguro de eliminar a ${cliente.nombre} ${cliente.apellido}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          handler: async () => {
            await this.confirmarEliminar(cliente.id);
          },
        },
      ],
    });

    await alert.present();
  }

  async confirmarEliminar(id: number) {
    const loading = await this.loadingController.create({
      message: 'Eliminando...',
    });

    await loading.present();

    try {
      await this.clienteService.deleteCliente(id).toPromise();
      this.clientes = this.clientes.filter((c: Cliente) => c.id !== id);
      this.clientesFiltrados = this.clientesFiltrados.filter(
        (c: Cliente) => c.id !== id
      );
    } catch (error: any) {
      console.error('Error al eliminar cliente:', error);
      this.mostrarError(error.message || 'No se pudo eliminar el cliente');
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
    this.cargarClientes().finally(() => {
      event.target.complete();
    });
  }
}
