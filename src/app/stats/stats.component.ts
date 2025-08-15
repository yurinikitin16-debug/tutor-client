import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {ApiService, StatsSummary} from '../core/api.service';
import {FormsModule} from '@angular/forms';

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

  constructor(private api: ApiService) {
    const {start, end} = this.thisWeek();
    this.start = start; this.end = end;
    this.load();
  }

  load() {
    this.loading = true;
    this.api.getStats(this.start, this.end).subscribe({
      next: s => { this.summary = s; this.loading = false; },
      error: _ => { this.loading = false; }
    });
  }

  // пресети
  setThisWeek(){ const r=this.thisWeek(); this.start=r.start; this.end=r.end; this.load(); }
  setLastWeek(){ const r=this.lastWeek(); this.start=r.start; this.end=r.end; this.load(); }
  setThisMonth(){ const r=this.thisMonth(); this.start=r.start; this.end=r.end; this.load(); }

  // helpers (Mon..Sun)

  private mondayOf(d: Date){ const wd=d.getDay(); const delta=(wd===0?-6:1-wd); const x=new Date(d); x.setDate(x.getDate()+delta); x.setHours(0,0,0,0); return x; }
// НА ОСЬ ЦЮ:
  private fmtLocal(d: Date){
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;  // локальна дата без зсуву
  }

// Використай fmtLocal у всіх пресетах:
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
