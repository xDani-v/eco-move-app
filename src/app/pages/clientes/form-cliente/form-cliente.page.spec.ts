import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormClientePage } from './form-cliente.page';

describe('FormClientePage', () => {
  let component: FormClientePage;
  let fixture: ComponentFixture<FormClientePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(FormClientePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
