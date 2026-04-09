import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../api';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class LoginComponent {

  email = ''
  password = ''
  loading = false

  constructor(
    private api: ApiService,
    private router: Router,
  ) {}

  login(): void {
    const data = { email: this.email, password: this.password }
    this.loading = true
    this.api.login(data).subscribe({
      next: (res: any) => {
        if (res.status === 'success') {
          localStorage.setItem('user_id', String(res.user_id))
          this.router.navigate(['/dashboard'])
        } else {
          alert('Invalid login')
        }
      },
      error: () => alert('Could not reach the server. Is the API running?'),
      complete: () => { this.loading = false },
    })
  }
}
