import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../api';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class RegisterComponent {

  name = ''
  email = ''
  password = ''
  loading = false

  constructor(
    private api: ApiService,
    private router: Router,
  ) {}

  register(): void {
    const data = { name: this.name, email: this.email, password: this.password }
    this.loading = true
    this.api.register(data).subscribe({
      next: (res: any) => {
        if (res.status === 'registered') {
          alert('Registration successful')
          this.router.navigate(['/'])
        } else {
          alert(res.message || 'Registration failed')
        }
      },
      error: (err) => {
        const msg = err.error?.message || 'Registration failed'
        alert(msg)
      },
      complete: () => { this.loading = false },
    })
  }
}
