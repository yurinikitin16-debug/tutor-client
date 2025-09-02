import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {ApiService, LessonSummary} from '../../core/api.service';
import {NgbDropdownModule, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {LessonFormModalComponent} from './lesson-form.modal';

type Summary = { start:string; end:string; name:string; surname?:string|null; link?:string|null };
type Row = LessonSummary & { hour: string };


@Component({
  selector: 'app-journal',
  standalone: true,
  imports: [CommonModule, NgbDropdownModule],
  templateUrl: './journal.component.html',
  styleUrls: ['./journal.component.scss']
})
export class JournalComponent implements OnInit {
  loading = signal(true);
  rows = signal<Row[]>([]);

  // 1..7 (Mon..Sun)
  selectedDay = signal<number>(this.today());
  dayLabel = computed(() => this.days[this.selectedDay()-1].label);
  days = [
    { val:1, label:'Mon' }, { val:2, label:'Tue' }, { val:3, label:'Wed' },
    { val:4, label:'Thu' }, { val:5, label:'Fri' }, { val:6, label:'Sat' }, { val:7, label:'Sun' },
  ];

  startHour = 8; endHour = 23;


  groups = computed(() => {
    const map: Record<string, Row[]> = {};
    for (let h = this.startHour; h <= this.endHour; h++) {
      const label = `${h.toString().padStart(2,'0')}:00`;
      map[label] = [];
    }
    for (const r of this.rows()) (map[r.hour] ??= []).push(r);
    return Object.entries(map)
      .map(([hour, items]) => ({
        hour,
        items: items.sort((a,b)=>a.start.localeCompare(b.start))
      }))
      .sort((a,b)=>a.hour.localeCompare(b.hour));
  });


  constructor(private api: ApiService, private modal: NgbModal) {}


  ngOnInit() { this.load(this.selectedDay()); }

  changeDay(day:number) {
    if (day===this.selectedDay()) return;
    this.selectedDay.set(day);
    this.load(day);
  }

  private load(day:number) {
    this.loading.set(true);
    this.api.getLessonsSummaryByDay(day).subscribe({
      next: data => {
        this.rows.set(
          data.map(d => ({
            ...d,
            hour: d.start.slice(0,2)+':00',
            start: d.start.slice(0,5),
            end: d.end.slice(0,5)
          }))
        );
        this.loading.set(false);
      },
      error: _ => this.loading.set(false)
    });
  }

  openAddLesson() {
    const ref = this.modal.open(LessonFormModalComponent, { centered: true });
    ref.result.then((payload) => {
      if (!payload) return;
      this.api.addLesson(payload).subscribe(() => this.reload());
    }).catch(() => {});
  }

  reload() {
    this.loading.set(true);
    this.api.getLessonsTodaySummary().subscribe({
      next: data => {
        this.rows.set(data.map(d => ({
          ...d,
          hour: d.start.slice(0,2) + ':00',
          start: d.start.slice(0,5),
          end: d.end.slice(0,5)
        })));
        this.loading.set(false);
      },
      error: _ => this.loading.set(false)
    });
  }

  del(r: Row) {
    const ok = confirm(`Delete lesson for ${this.fullName(r)} at ${r.start}-${r.end}?`);
    if (!ok) return;

    this.loading.set(true);
    this.api.deleteLesson(r.id).subscribe({
      next: () => this.load(this.selectedDay()),
      error: _ => this.loading.set(false)
    });
  }

  edit(r: Row) {
    const ref = this.modal.open(LessonFormModalComponent, { centered: true });
    ref.componentInstance.mode = 'edit';
    ref.componentInstance.initial = {
      id: r.id,
      student_id: r.student_id,
      day: this.selectedDay(),
      lesson_start: r.start.slice(0,5), // HH:mm для інпуту
      lesson_end: r.end.slice(0,5),
      is_active: true
    };
    ref.result.then((val) => {
      if (!val) return;
      const payload = {
        student_id: val.student_id,
        day: val.day,
        lesson_start: this.toSS(val.lesson_start),
        lesson_end: this.toSS(val.lesson_end),
        is_active: !!val.is_active
      };
      this.api.updateLesson(r.id, payload).subscribe(() => this.load(this.selectedDay()));
    }).catch(() => {});
  }

  private toSS(t: string){ return t.length===5 ? `${t}:00` : t; }

  private today(): number { const g = new Date().getDay(); return g===0 ? 7 : g; }
  fullName(x: Summary) { return x.surname ? `${x.name} ${x.surname}` : x.name; }


  private addMinutes(hhmm: string, mins: number) {
    const [h, m] = hhmm.split(':').map(Number);
    const d = new Date(); d.setHours(h, m, 0, 0);
    d.setMinutes(d.getMinutes() + mins);
    const H = String(d.getHours()).padStart(2,'0');
    const M = String(d.getMinutes()).padStart(2,'0');
    return `${H}:${M}`;
  }

  laneClick(hour: string) {

    const start = `${hour.slice(0,2)}:00`;
    const end   = this.addMinutes(start, 60);

    // відкриваємо модал з префілом
    const ref = this.modal.open(LessonFormModalComponent, { centered: true });
    ref.componentInstance.mode = 'add';
    ref.componentInstance.initial = {
      day: this.selectedDay(),
      lesson_start: start,
      lesson_end: end,
      is_active: true
    };

    ref.result.then((val) => {
      if (!val) return;
      const payload = {
        student_id:  val.student_id,
        day:         val.day,
        lesson_start:this.toSS(val.lesson_start),
        lesson_end:  this.toSS(val.lesson_end),
        is_active:  !!val.is_active
      };
      this.api.addLesson(payload).subscribe(() => this.load(this.selectedDay()));
    }).catch(() => {});
  }
}
