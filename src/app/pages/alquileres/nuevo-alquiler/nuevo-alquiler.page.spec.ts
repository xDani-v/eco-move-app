import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NuevoAlquilerPage } from './nuevo-alquiler.page';

describe('NuevoAlquilerPage', () => {
  let component: NuevoAlquilerPage;
  let fixture: ComponentFixture<NuevoAlquilerPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(NuevoAlquilerPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
