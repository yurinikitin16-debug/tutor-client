import {Component, Input, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { NgbActiveModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { ApiService, Student } from '../../core/api.service';

type FormVal = {
  id?: number;
  student_id: number|null;
  day: number;
  lesson_start: string; // HH:mm
  lesson_end: string;   // HH:mm
  is_active: boolean;
};

@Component({
  selector: 'app-lesson-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgbModalModule],
  template: `
    <div class="modal-header py-2 px-3">
      <h6 class="modal-title m-0">{{ mode==='edit' ? 'Edit lesson' : 'Add lesson' }}</h6>
      <button type="button" class="btn-close" (click)="activeModal.dismiss()"></button>
    </div>

    <form [formGroup]="form" (ngSubmit)="save()">
      <div class="modal-body py-2 px-3">
        <div class="row g-2">
          <div class="col-12">
            <select class="form-select form-select-sm" formControlName="student_id">
              <option [ngValue]="null" disabled>Select student…</option>
              <option *ngFor="let s of students" [ngValue]="s.id">
                {{ s.name }} <ng-container *ngIf="s.surname"> {{ s.surname }}</ng-container>
              </option>
            </select>
          </div>

          <div class="col-6">
            <select class="form-select form-select-sm" formControlName="day">
              <option [ngValue]="1">Mon</option><option [ngValue]="2">Tue</option>
              <option [ngValue]="3">Wed</option><option [ngValue]="4">Thu</option>
              <option [ngValue]="5">Fri</option><option [ngValue]="6">Sat</option>
              <option [ngValue]="7">Sun</option>
            </select>
          </div>

          <div class="col-3">
            <input type="time" class="form-control form-control-sm" formControlName="lesson_start">
          </div>
          <div class="col-3">
            <input type="time" class="form-control form-control-sm" formControlName="lesson_end">
          </div>

          <div class="col-12 d-flex align-items-center gap-2">
            <input type="checkbox" class="form-check-input" id="isActive" formControlName="is_active">
            <label for="isActive" class="form-check-label small">Active</label>
          </div>

          <div *ngIf="errorMessage" class="alert alert-danger py-1 small mb-0">
            {{ errorMessage }}
          </div>
        </div>
      </div>

      <div class="modal-footer py-2 px-3 gap-2">
        <button type="button" class="btn btn-outline-secondary btn-sm" (click)="activeModal.dismiss()">Cancel</button>
        <button type="submit" class="btn btn-primary btn-sm" [disabled]="form.invalid">{{ mode==='edit' ? 'Save' : 'Create' }}</button>
      </div>
    </form>
  `
})
export class LessonFormModalComponent implements OnInit {
  @Input() mode: 'add' | 'edit' = 'add';
  @Input() initial?: Partial<FormVal>;   // для edit або префіллу
  @Input() presetDay?: number;
  @Input() presetStart?: string;
  @Input() presetEnd?: string;

  students: Student[] = [];
  form!: FormGroup;
  errorMessage: string | null = null;

  constructor(public activeModal: NgbActiveModal, private fb: FormBuilder, private api: ApiService) {}

  ngOnInit() {
    console.log(this.initial)
    this.form = this.fb.group<FormVal>({
      id: this.initial?.['id'] as any,
      student_id: [this.initial?.['student_id'] ?? null, Validators.required],
      day: [this.initial?.['day'] ?? this.today(), Validators.required],
      lesson_start: [this.initial?.['lesson_start'] ?? '', Validators.required],
      lesson_end:   [this.initial?.['lesson_end'] ?? '', Validators.required],
      is_active: [this.initial?.['is_active'] ?? true]
    } as any);

    this.api.getStudents().subscribe(s => this.students = s);
  }

  save() {
    if (this.form.invalid) return;
    const v = this.form.value as FormVal;
    if (v.lesson_start >= v.lesson_end) {
      this.errorMessage = 'End time must be after start time';
      return;
    }
    this.errorMessage = null;
    this.activeModal.close(v); // віддаємо наверх; API викликається у компоненті-клієнті
  }

  private today(){ const d=new Date().getDay(); return d===0?7:d; }
}
