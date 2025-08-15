import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {ApiService, Student} from '../../core/api.service';
import {StudentEditModalComponent} from './student-edit.modal';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {RouterLink} from '@angular/router';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './students.component.html',
  styleUrls: ['./students.component.scss']
})
export class StudentsComponent implements OnInit {
  students: Student[] = [];
  loading = false;

  form!: FormGroup;


  constructor(private api: ApiService, private fb: FormBuilder, private modal: NgbModal) {}


  addNew() {
    const ref = this.modal.open(StudentEditModalComponent, { centered: true });
    ref.result.then(val => {
      if (val) this.api.addStudent(val).subscribe(() => this.load());
    }).catch(() => {});
  }

  edit(s: Student) {
    const ref = this.modal.open(StudentEditModalComponent, { centered: true });
    ref.componentInstance.student = s;
    ref.result.then(val => {
      if (val && s.id) this.api.updateStudent(s.id, val).subscribe(() => this.load());
    }).catch(() => {});
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      surname: [''],
      price: [300],
      link: [''],
      color: ['#8ecae6']
    });
    this.load();
  }

  load(): void {
    this.loading = true;
    this.api.getStudents().subscribe({
      next: d => { this.students = d; this.loading = false; },
      error: _ => { this.loading = false; }
    });
  }

  add(): void {
    if (this.form.invalid) return;
    this.api.addStudent(this.form.value).subscribe({
      next: _ => { this.form.reset({ color: '#8ecae6' }); this.load(); }
    });
  }

  remove(s: Student): void {
    if (!s.id) return;
    this.api.deleteStudent(s.id).subscribe({ next: _ => this.load() });
  }
}
