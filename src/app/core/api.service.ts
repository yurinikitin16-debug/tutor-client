import {Injectable} from '@angular/core';
import {map, Observable} from 'rxjs';
import {HttpClient} from '@angular/common/http';

export interface Student {
  id?: number;
  name: string;
  surname?: string | null;
  price?: number | null;
  link?: string | null;
  color?: string | null;
  created_at?: string;
  lesson?: any[]; // можна типізувати пізніше
}

export interface Lesson {
  id?: number;
  lesson_start: string; // "HH:mm:ss"
  lesson_end: string;   // "HH:mm:ss"
  day: number;          // 1..7 (Mon..Sun)
  is_active: boolean;
  student_id: number;
}

export interface LessonSummary {
  id: number;
  student_id: number;
  start: string; // HH:mm:ss
  end: string;   // HH:mm:ss
  name: string;
  surname?: string | null;
  link?: string | null;
  is_active: boolean;
  color?: string | null;
}

// --- REVIEW / STATS types ---
export type ReviewStatus = 'done' | 'postponed' | 'cancelled';

export interface ReviewSlot {
  // для UI
  date: string;            // "YYYY-MM-DD"
  hour: string;            // "HH:00"
  start: string;           // "HH:mm:ss"
  end: string;             // "HH:mm:ss"
  is_active: boolean;
  color?: string | null;
  name: string;
  surname?: string | null;
  link?: string | null;
  price_default?: number | null;

  // для бекенда
  lesson_id: number;
  student_id: number;

  // факт, якщо вже існує
  logged: boolean;
  log: null | {
    id: number;
    price: number;
    status: ReviewStatus;
    is_paid: boolean;
  };
}

export interface ReviewConfirmRow {
  lesson_id: number;
  student_id: number;
  class_date: string;     // "YYYY-MM-DD"
  start_time: string;     // "HH:mm:ss"
  end_time: string;       // "HH:mm:ss"
  price: number;
  status: ReviewStatus;
}

export interface StatsByStudent {
  student_id: number;
  name?: string;
  surname?: string;
  lessons: number;
  amount: number;
  minutes: number;
}
export interface StatsSummary {
  totalAmount: number;
  totalLessons: number;
  totalMinutes: number;
  byStudent: StatsByStudent[];
}


@Injectable({providedIn: 'root'})
export class ApiService {
  private base = 'https://api-6bud7qlata-lm.a.run.app/'; // твій Express

  constructor(private http: HttpClient) {
  }

  // Students
  getStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(`${this.base}/api/students`).pipe(
      map(students =>
        students.sort((a, b) => a.name.localeCompare(b.name, 'uk')) // сортування за іменем
      )
    );
  }

  addStudent(student: Partial<Student>): Observable<Student> {
    return this.http.post<Student>(`${this.base}/api/students`, student);
  }

  deleteStudent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/api/students/${id}`);
  }

  updateStudent(id: number, student: Partial<Student>) {
    return this.http.patch<Student>(`${this.base}/api/students/${id}`, student);
  }

  // Journal / Lessons
  getLessonsTodaySummary(): Observable<LessonSummary[]> {
    return this.http.get<LessonSummary[]>(`${this.base}/api/lessons/today`);
  }

  addLesson(lesson: Partial<Lesson>) {
    return this.http.post<Lesson>(`${this.base}/api/lessons`, lesson);
  }

  deleteLesson(id: number) {
    return this.http.delete<void>(`${this.base}/api/lessons/${id}`);
  }

  getLessonsSummaryByDay(day: number) {
    return this.http.get<LessonSummary[]>(`${this.base}/api/lessons/day/${day}/summary`);
  }

  updateLesson(id: number, patch: Partial<Lesson>) {
    return this.http.patch<Lesson>(`${this.base}/api/lessons/${id}`, patch);
  }

  getWeekReview(startIso: string) {
    return this.http.get<ReviewSlot[]>(`${this.base}/api/review/week`, { params: { start: startIso }});
  }
  confirmWeek(rows: ReviewConfirmRow[]) {
    return this.http.post(`${this.base}/api/review/confirm-week`, rows);
  }
  getStats(startIso: string, endIso: string) {
    return this.http.get<StatsSummary>(`${this.base}/api/review/stats/summary`, { params: { start: startIso, end: endIso }});
  }
}
