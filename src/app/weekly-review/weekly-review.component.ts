import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {ApiService, ReviewConfirmRow, ReviewSlot, ReviewStatus} from '../core/api.service';
import {FormsModule} from '@angular/forms';

type UiRow = ReviewSlot & {
  checked: boolean;
  price: number | null;
  status: ReviewStatus;
};

@Component({
  selector: 'app-weekly-review',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './weekly-review.component.html',
  styleUrls: ['./weekly-review.component.scss']
})
export class WeeklyReviewComponent implements OnInit {
  loading = signal(true);
  saving = signal(false);

  weekStart = signal<Date>(this.mondayOf(new Date())); // поточний тиждень
  rows = signal<UiRow[]>([]);

  rangeLabel = computed(() => {
    const start = this.weekStart();
    const end = new Date(start.getTime() + 6*86400000);
    return `${this.fmtDate(start)} – ${this.fmtDate(end)}`;
  });

  grouped = computed(() => {
    const map: Record<string, UiRow[]> = {};
    for (const r of this.rows()) {
      (map[r.date] ??= []).push(r);
    }

    // helpers
    const parseLocal = (s: string) => {
      const [y, m, d] = s.split('-').map(Number);
      return new Date(y, (m - 1), d); // локально, без зсувів
    };
    const isoWeekday = (d: Date) => {
      const wd = d.getDay();           // 0..6 (Нд..Сб)
      return wd === 0 ? 7 : wd;        // 1..7 (Пн..Нд)
    };
    const today = new Date();
    const todayWd = isoWeekday(today);

    // пріоритет дня відносно сьогодні: 0=сьогодні, 1=завтра, ..., 6=вчора
    const dayPriority = (dateStr: string) => {
      const wd = isoWeekday(parseLocal(dateStr));
      return (wd - todayWd + 7) % 7;
    };

    return Object
      .entries(map)
      .map(([date, items]) => ({
        date,
        items: items.sort((a, b) => (a.start + a.name).localeCompare(b.start + b.name))
      }))
      .sort((a, b) => {
        const pa = dayPriority(a.date);
        const pb = dayPriority(b.date);
        if (pa !== pb) return pa - pb;
        // тай-брейк усередині одного пріоритету — за реальною датою
        return a.date.localeCompare(b.date);
      });
  });


  constructor(private api: ApiService) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    const startIso = this.isoLocal(this.weekStart());
    this.api.getWeekReview(startIso).subscribe({
      next: slots => {
        this.rows.set(slots.map(s => ({
          ...s,
          checked: s.logged,                              // уже відмічені логами — позначаємо
          price: s.log?.price ?? s.price_default ?? 0,    // дефолт з учня або 0
          status: s.log?.status ?? 'done',
          is_paid: s.log?.is_paid ?? false
        })));
        this.loading.set(false);
      },
      error: _ => this.loading.set(false)
    });
  }

  prevWeek(){ this.weekStart.set(new Date(this.weekStart().getTime() - 7*86400000)); this.load(); }
  nextWeek(){ this.weekStart.set(new Date(this.weekStart().getTime() + 7*86400000)); this.load(); }

  toggleAll(activeOnly = false) {
    const arr = this.rows();
    const next = arr.map(r => {
      const shouldCheck = activeOnly ? r.is_active : true;
      return { ...r, checked: shouldCheck ? true : r.checked };
    });
    this.rows.set(next);
  }

  // замість computed для кнопки можна лишити:
  anyChecked = computed(() => this.rows().some(r => r.checked));

// допиши хендлери
  onCheck(row: UiRow, val: boolean) {
    const next = this.rows().map(r => r === row ? { ...r, checked: val } : r);
    this.rows.set(next);
  }

  onPrice(row: UiRow, val: number | string) {
    const price = Number(val ?? 0);
    const next = this.rows().map(r => r === row ? { ...r, price } : r);
    this.rows.set(next);
  }

  onStatus(row: UiRow, val: ReviewStatus) {
    const next = this.rows().map(r => r === row ? { ...r, status: val } : r);
    this.rows.set(next);
  }

  save() {
    const toSend: ReviewConfirmRow[] = this.rows()
      .filter(r => r.checked)
      .map(r => ({
        lesson_id: r.lesson_id,
        student_id: r.student_id,
        class_date: r.date,
        start_time: r.start,
        end_time: r.end,
        price: Number(r.price || 0),
        status: r.status
      }));

    if (!toSend.length) return;

    this.saving.set(true);
    this.api.confirmWeek(toSend).subscribe({
      next: _ => { this.saving.set(false); this.load(); },
      error: _ => this.saving.set(false)
    });
  }

  // helpers
  private mondayOf(d: Date) {
    const dd = new Date(d);
    const wd = dd.getDay();         // 0..6, 0 = Sun
    const delta = (wd === 0 ? -6 : 1 - wd);
    dd.setDate(dd.getDate() + delta);
    dd.setHours(0,0,0,0);
    return dd;
  }
  private isoLocal(d: Date) {
    const y = d.getFullYear();
    const m = String(d.getMonth()+1).padStart(2,'0');
    const day = String(d.getDate()).padStart(2,'0');
    return `${y}-${m}-${day}`;
  }
  private fmtDate(d: Date){
    const dd = String(d.getDate()).padStart(2,'0');
    const mm = String(d.getMonth()+1).padStart(2,'0');
    return `${dd}.${mm}`;
  }

  fullName(r: UiRow){ return r.surname ? `${r.name} ${r.surname}` : r.name; }
  badgeStyle(r: UiRow){
    return r.is_active && r.color ? {'background-color': r.color, 'border-color': r.color} : null;
  }

  fmtDateWithDay(d: string) {
    const date = new Date(d);
    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const dd = String(date.getDate()).padStart(2,'0');
    const mm = String(date.getMonth()+1).padStart(2,'0');
    const dayName = days[date.getDay()];
    return `${dd}.${mm} (${dayName})`;
  }
}
