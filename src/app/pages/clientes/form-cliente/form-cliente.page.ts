import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonNote,
  IonDatetime,
  IonToggle,
  IonGrid,
  IonRow,
  IonCol,
  IonButton,
  IonIcon,
} from '@ionic/angular/standalone';
import {
  AlertController,
  LoadingController,
  NavController,
} from '@ionic/angular';
import { ClienteService } from '../../../services/cliente.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-form-cliente',
  templateUrl: './form-cliente.page.html',
  styleUrls: ['./form-cliente.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonNote,
    IonDatetime,
    IonToggle,
    IonGrid,
    IonRow,
    IonCol,
    IonButton,
    IonIcon,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
  ],
})
export class FormClientePage implements OnInit {
  clienteForm: FormGroup;
  isEdit = false;
  clienteId?: number;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private clienteService: ClienteService,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private navCtrl: NavController
  ) {
    this.clienteForm = this.fb.group({
      dni: ['', [Validators.required, Validators.pattern('^[0-9]{8}$')]],
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      fecha_nacimiento: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', Validators.required],
      es_frecuente: [false],
    });
  }

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.isEdit = true;
      this.clienteId = parseInt(id);
      await this.cargarCliente(this.clienteId);
    }
  }

  async cargarCliente(id: number) {
    this.loading = true;
    try {
      const cliente = await this.clienteService.getCliente(id).toPromise();
      if (!cliente) {
        throw new Error('Cliente no encontrado');
      }

      // Formatear fecha para el input date
      const fecha = new Date(cliente.fecha_nacimiento);
      const fechaFormateada = fecha.toISOString().split('T')[0];

      this.clienteForm.patchValue({
        ...cliente,
        fecha_nacimiento: fechaFormateada,
      });
    } catch (error) {
      console.error('Error cargando cliente:', error);
      this.mostrarError('Error al cargar cliente');
    } finally {
      this.loading = false;
    }
  }

  async guardarCliente() {
    if (this.clienteForm.invalid) {
      this.mostrarError('Complete todos los campos correctamente');
      return;
    }

    const loading = await this.loadingController.create({
      message: this.isEdit ? 'Actualizando...' : 'Guardando...',
    });

    await loading.present();

    try {
      const clienteData = this.clienteForm.value;

      let result;
      if (this.isEdit && this.clienteId) {
        result = await this.clienteService
          .updateCliente(this.clienteId, clienteData)
          .toPromise();
      } else {
        result = await this.clienteService
          .createCliente(clienteData)
          .toPromise();
      }

      if (result) {
        const mensaje = this.isEdit
          ? 'Cliente actualizado exitosamente'
          : 'Cliente creado exitosamente';

        const alert = await this.alertController.create({
          header: 'Éxito',
          message: mensaje,
          buttons: [
            {
              text: 'OK',
              handler: () => {
                this.navCtrl.navigateBack('/clientes');
              },
            },
          ],
        });

        await alert.present();
      }
    } catch (error: any) {
      console.error('Error guardando cliente:', error);
      this.mostrarError(error.message || 'Error al guardar cliente');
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

  calcularEdad(): number {
    const fechaNac = this.clienteForm.get('fecha_nacimiento')?.value;
    if (!fechaNac) return 0;

    const hoy = new Date();
    const nacimiento = new Date(fechaNac);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();

    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }

    return edad;
  }
}
