import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, StatsSummary } from '../core/api.service';
import { FormsModule } from '@angular/forms';

type SortKey = 'lessons' | 'amount' | 'minutes' | 'name';
type Dir = 'asc' | 'desc';

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './stats.component.html',
  styleUrls: ['./stats.component.scss']
})
export class StatsComponent {
  loading = false;
  summary: StatsSummary | null = null;

  // діапазон
  start!: string; // YYYY-MM-DD
  end!: string;

  // пошук/фільтри/сортування
  q = '';
  minLessons = 0;
  sortBy: SortKey = 'lessons';
  dir: Dir = 'desc';

  // що рендеримо (після застосування пошуку/фільтрів/сорту)
  view: Array<{ student_id: number; name: string; surname?: string; lessons: number; minutes: number; amount: number }> = [];

  // для коректного сорту імен (укр/рос/англ)
  private collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

  constructor(private api: ApiService) {
    const { start, end } = this.thisWeek();
    this.start = start; this.end = end;
    this.load();
  }

  load() {
    this.loading = true;
    this.api.getStats(this.start, this.end).subscribe({
      next: s => {
        this.summary = s;
        this.loading = false;
        this.applyFilters(); // важливо, щоб оновити view
      },
      error: _ => { this.loading = false; }
    });
  }

  /** застосувати пошук/фільтри/сортування до summary.byStudent */
  applyFilters(): void {
    const rows = this.summary?.byStudent ?? [];
    const term = this.q.trim().toLowerCase();

    // пошук
    let res = rows.filter(r => {
      if (!term) return true;
      const full = `${r.name ?? ''} ${r.surname ?? ''}`.toLowerCase();
      return full.includes(term);
    });

    // фільтр по мін. кількості уроків
    if (this.minLessons > 0) {
      res = res.filter(r => r.lessons >= this.minLessons);
    }

    // сортування
    const dirMul = this.dir === 'asc' ? 1 : -1;
    res = [...res].sort((a, b) => {
      switch (this.sortBy) {
        case 'name': {
          const an = `${a.name ?? ''} ${a.surname ?? ''}`.trim();
          const bn = `${b.name ?? ''} ${b.surname ?? ''}`.trim();
          return dirMul * this.collator.compare(an, bn);
        }
        case 'lessons': return dirMul * (a.lessons - b.lessons);
        case 'minutes': return dirMul * (a.minutes - b.minutes);
        case 'amount':  return dirMul * (a.amount  - b.amount);
      }
    });

    this.view = res as any;
  }

  setSort(field: SortKey) {
    if (this.sortBy === field) {
      this.toggleDir();
    } else {
      this.sortBy = field;
    }
    this.applyFilters();
  }

  toggleDir() {
    this.dir = this.dir === 'asc' ? 'desc' : 'asc';
  }

  resetFilters() {
    this.q = '';
    this.minLessons = 0;
    this.sortBy = 'lessons';
    this.dir = 'desc';
    this.applyFilters();
  }

  // пресети
  setThisWeek(){ const r=this.thisWeek(); this.start=r.start; this.end=r.end; this.load(); }
  setLastWeek(){ const r=this.lastWeek(); this.start=r.start; this.end=r.end; this.load(); }
  setThisMonth(){ const r=this.thisMonth(); this.start=r.start; this.end=r.end; this.load(); }

  // helpers (Mon..Sun)
  private mondayOf(d: Date){ const wd=d.getDay(); const delta=(wd===0?-6:1-wd); const x=new Date(d); x.setDate(x.getDate()+delta); x.setHours(0,0,0,0); return x; }

  // ЛОКАЛЬНА дата YYYY-MM-DD без зсуву (вже правильно)
  private fmtLocal(d: Date){
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  private thisWeek(){
    const s=this.mondayOf(new Date());
    const e=new Date(s.getTime()+6*86400000);
    return { start:this.fmtLocal(s), end:this.fmtLocal(e) };
  }
  private lastWeek(){
    const s=this.mondayOf(new Date(new Date().getTime()-7*86400000));
    const e=new Date(s.getTime()+6*86400000);
    return { start:this.fmtLocal(s), end:this.fmtLocal(e) };
  }
  private thisMonth(){
    const now=new Date();
    const s=new Date(now.getFullYear(), now.getMonth(), 1);
    const e=new Date(now.getFullYear(), now.getMonth()+1, 0);
    return { start:this.fmtLocal(s), end:this.fmtLocal(e) };
  }

  get hoursTotal(){ return this.summary ? (this.summary.totalMinutes/60).toFixed(1) : '0.0'; }
}
