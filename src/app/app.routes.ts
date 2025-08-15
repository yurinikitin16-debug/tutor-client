import { Routes } from '@angular/router';
import {JournalComponent} from './pages/journal/journal.component';
import {StudentsComponent} from './pages/students/students.component';
import {StatsComponent} from './stats/stats.component';
import {WeeklyReviewComponent} from './weekly-review/weekly-review.component';

export const routes: Routes = [
  { path: '', redirectTo: 'journal', pathMatch: 'full' },
  { path: 'journal', component: JournalComponent },
  { path: 'students', component: StudentsComponent },
  { path: 'review', component: WeeklyReviewComponent },
  { path: 'stats', component: StatsComponent },
];
