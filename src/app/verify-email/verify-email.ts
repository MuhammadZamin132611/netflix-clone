import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../shared/services/auth-service';

@Component({
  selector: 'app-verify-email',
  standalone: false,
  styleUrl: './verify-email.css',
  templateUrl: './verify-email.html',
})
export class VerifyEmail implements OnInit {

  loading: boolean = true;
  success: boolean = false;
  message = '';

  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');

    if (!token) {
      this.loading = false;
      this.success = false;
      this.message = 'Invalid verification link. No token provided.';
      return;
    }

    this.authService.verifyEmail(token).subscribe({
      next: (response: any) => {
        this.loading = false;
        this.success = true;
        this.message = response.message || 'Email verified successfully! You can now login.';
      }, error: (err: any) => {
        this.loading = false;
        this.success = false;
        this.message = err.error?.error || 'Verification failed. The link may have expired or is invalid.';
      }
    });
  }
}
