import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectorRef,
  Component,
  inject,
  NgZone,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize, timeout } from 'rxjs/operators';
import { ApiService } from '../api';

export type WorkoutRow = {
  id?: number
  exercise: string
  sets: number
  reps: number
  date: string
}

@Component({
  selector: 'app-workout',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './workout.html',
  styleUrl: './workout.scss',
})
export class WorkoutComponent implements OnInit {

  exercise = ''
  sets: number | null = null
  reps: number | null = null
  workouts: WorkoutRow[] = []
  loading = false
  /** False until a browser fetch actually starts — avoids infinite spinner if afterNextRender never runs. */
  listLoading = false
  listError: string | null = null
  deletingId: number | null = null

  private platformId = inject(PLATFORM_ID)
  /** Ensures we only auto-fetch once (ngOnInit + afterNextRender both try on the client). */
  private workoutsListBootstrapDone = false

  constructor(
    private api: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
  ) {
    afterNextRender(() => this.bootstrapWorkoutsList())
    // Hydration often skips ngOnInit on the client; schedule fetch after the current JS turn.
    if (isPlatformBrowser(this.platformId)) {
      queueMicrotask(() => this.bootstrapWorkoutsList())
    }
  }

  ngOnInit(): void {
    this.bootstrapWorkoutsList()
  }

  /**
   * Full page reload / hydration does not always run afterNextRender; ngOnInit in the browser does.
   * Using both with a guard covers CSR navigation and SSR + refresh.
   */
  private bootstrapWorkoutsList(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return
    }
    if (this.workoutsListBootstrapDone) {
      return
    }
    const id = localStorage.getItem('user_id')
    if (!id) {
      void this.router.navigate(['/'])
      return
    }
    this.workoutsListBootstrapDone = true
    this.loadWorkouts()
  }

  private userId(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null
    }
    return localStorage.getItem('user_id')
  }

  loadWorkouts(): void {
    const id = this.userId()
    if (!id) {
      this.listLoading = false
      return
    }

    this.listLoading = true
    this.listError = null
    this.ngZone.run(() => this.cdr.detectChanges())

    this.api
      .getWorkouts(id)
      .pipe(
        timeout(20000),
        finalize(() => {
          this.ngZone.run(() => {
            this.listLoading = false
            this.cdr.detectChanges()
          })
        }),
      )
      .subscribe({
        next: (raw: unknown) => {
          const list = Array.isArray(raw) ? raw : []
          this.workouts = list
            .map((row: Record<string, unknown>) => this.normalizeWorkout(row))
            .filter((w): w is WorkoutRow => w !== null)
          this.ngZone.run(() => this.cdr.detectChanges())
        },
        error: () => {
          this.workouts = []
          this.listError = 'Could not load workouts. Start Flask (python app.py) and use ng serve with the API proxy.'
          this.ngZone.run(() => this.cdr.detectChanges())
        },
      })
  }

  private normalizeWorkout(row: Record<string, unknown>): WorkoutRow | null {
    const exercise = row['exercise']
    const sets = row['sets']
    const reps = row['reps']
    const date = row['date']
    const idVal = row['id']
    if (typeof exercise !== 'string' || exercise.trim() === '') {
      return null
    }
    const s = Number(sets)
    const r = Number(reps)
    if (!Number.isFinite(s) || !Number.isFinite(r)) {
      return null
    }
    const out: WorkoutRow = {
      exercise: exercise.trim(),
      sets: s,
      reps: r,
      date: typeof date === 'string' ? date : String(date ?? ''),
    }
    if (typeof idVal === 'number' && Number.isFinite(idVal)) {
      out.id = idVal
    } else if (typeof idVal === 'string' && /^\d+$/.test(idVal)) {
      out.id = Number(idVal)
    }
    return out
  }

  submit(): void {
    const id = this.userId()
    if (!id || !this.exercise.trim() || this.sets == null || this.reps == null) {
      alert('Fill all fields and ensure you are logged in.')
      return
    }
    const uid = Number(id)
    if (!Number.isFinite(uid)) {
      alert('Invalid session. Please log in again.')
      this.router.navigate(['/'])
      return
    }

    const exercise = this.exercise.trim()
    const sets = this.sets
    const reps = this.reps
    const today = new Date().toISOString().slice(0, 10)

    this.loading = true
    this.api
      .addWorkout({
        user_id: uid,
        exercise,
        sets,
        reps,
      })
      .pipe(
        timeout(20000),
        finalize(() => {
          this.ngZone.run(() => {
            this.loading = false
            this.cdr.detectChanges()
          })
        }),
      )
      .subscribe({
        next: () => {
          this.exercise = ''
          this.sets = null
          this.reps = null
          // Show immediately, then reconcile with server (order + ids)
          this.workouts = [
            { exercise, sets, reps, date: today },
            ...this.workouts,
          ]
          this.ngZone.run(() => this.cdr.detectChanges())
          this.loadWorkouts()
        },
        error: (err: unknown) => {
          const name =
            err && typeof err === 'object' && 'name' in err
              ? String((err as { name: string }).name)
              : ''
          const timedOut = name === 'TimeoutError'
          alert(
            timedOut
              ? 'Request timed out. From the backend folder run: python app.py (port 5000), then restart ng serve so /api proxies correctly.'
              : 'Could not save workout. Start the Flask API and check the browser Network tab for /api/add_workout.',
          )
        },
      })
  }

  deleteAriaLabel(w: WorkoutRow): string {
    if (w.id != null && this.deletingId === w.id) {
      return 'Deleting workout'
    }
    return `Delete workout: ${w.exercise}`
  }

  deleteWorkout(w: WorkoutRow): void {
    if (w.id == null) {
      return
    }
    const id = this.userId()
    if (!id) {
      this.router.navigate(['/'])
      return
    }
    const uid = Number(id)
    if (!Number.isFinite(uid)) {
      return
    }
    if (!confirm(`Remove “${w.exercise}” (${w.sets}×${w.reps})?`)) {
      return
    }

    this.deletingId = w.id
    this.ngZone.run(() => this.cdr.detectChanges())

    this.api
      .deleteWorkout(w.id, uid)
      .pipe(
        timeout(20000),
        finalize(() => {
          this.ngZone.run(() => {
            this.deletingId = null
            this.cdr.detectChanges()
          })
        }),
      )
      .subscribe({
        next: () => {
          this.workouts = this.workouts.filter((row) => row.id !== w.id)
          this.ngZone.run(() => this.cdr.detectChanges())
        },
        error: () => {
          alert('Could not remove workout. Check that the API is running.')
        },
      })
  }
}
