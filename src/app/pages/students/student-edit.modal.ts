import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { Student } from '../../core/api.service';

@Component({
  selector: 'app-student-edit-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgbModalModule],
  template: `
    <div class="modal-header py-2 px-3">
      <h6 class="modal-title m-0">{{ student?.id ? 'Edit student' : 'Add student' }}</h6>
      <button type="button" class="btn-close" (click)="activeModal.dismiss()"></button>
    </div>

    <form [formGroup]="form" (ngSubmit)="save()">
      <div class="modal-body py-2 px-3">
        <div class="row g-2">
          <!-- row 1 -->
          <div class="col-6">
            <input class="form-control form-control-sm" placeholder="Name *" formControlName="name">
          </div>
          <div class="col-6">
            <input class="form-control form-control-sm" placeholder="Surname" formControlName="surname">
          </div>

          <!-- row 2 -->
          <div class="col-4">
            <input type="number" class="form-control form-control-sm" placeholder="Price" formControlName="price">
          </div>
          <div class="col-6">
            <input type="url" class="form-control form-control-sm" placeholder="Link (https://...)" formControlName="link">
          </div>
          <div class="col-2 d-flex align-items-center">
            <input type="color" class="form-control form-control-color form-control-color-sm w-100" formControlName="color" title="Color">
          </div>
        </div>
      </div>

      <div class="modal-footer py-2 px-3 gap-2">
        <button type="button" class="btn btn-outline-secondary btn-sm" (click)="activeModal.dismiss()">Cancel</button>
        <button type="submit" class="btn btn-primary btn-sm" [disabled]="form.invalid">Save</button>
      </div>
    </form>
  `,
  styles: [`
    /* компактні відступи у формі */
    .modal-body { padding-top: .5rem !important; padding-bottom: .5rem !important; }
    .modal-header, .modal-footer { padding-top: .5rem !important; padding-bottom: .5rem !important; }
    .form-control-sm { padding: .25rem .5rem; height: 2rem; font-size: .9rem; }
    .form-control-color-sm { height: 2rem; padding: .15rem; }
    .row.g-2 { --bs-gutter-x: .5rem; --bs-gutter-y: .5rem; }
  `]
})
export class StudentEditModalComponent implements OnInit {
  @Input() student?: Student;

  form!: FormGroup;

  constructor(public activeModal: NgbActiveModal, private fb: FormBuilder) {}

  ngOnInit(): void {
    // 1) створюємо форму
    this.form = this.fb.group({
      name: ['', Validators.required],
      surname: [''],
      price: [300],
      link: [''],
      color: ['#8ecae6']
    });

    // 2) якщо редагування — підставляємо значення
    if (this.student) {
      this.form.patchValue({
        name: this.student.name ?? '',
        surname: this.student.surname ?? '',
        price: this.student.price ?? 300,
        link: this.student.link ?? '',
        color: this.student.color ?? '#8ecae6'
      });
    }
  }

  save(): void {
    if (this.form.invalid) return;
    this.activeModal.close(this.form.value); // повертаємо дані викликачеві
  }
}
