import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})

export class ApiService {

  /** Same-origin `/api` — proxied to Flask in dev (`proxy.conf.json`) and in `server.ts` for SSR. */
  private readonly base = '/api'

  constructor(private http: HttpClient) {}

  login(data: any) {
    return this.http.post(`${this.base}/login`, data)
  }

  register(data: any) {
    return this.http.post(`${this.base}/register`, data)
  }

  addWorkout(data: any) {
    return this.http.post(`${this.base}/add_workout`, data)
  }

  getWorkouts(user_id: any) {
    return this.http.get(`${this.base}/workouts/${user_id}`)
  }

  deleteWorkout(workoutId: number, userId: number) {
    const params = new HttpParams().set('user_id', String(userId))
    return this.http.delete<{ status: string }>(`${this.base}/workout/${workoutId}`, {
      params,
    })
  }

  addDiet(data: any) {
    return this.http.post(`${this.base}/add_diet`, data)
  }
}