import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../shared/services/auth-service';
import { Router } from '@angular/router';
import { NotificationService } from '../shared/services/notification-service';
import { ErrorHandlerService } from '../shared/services/error-handler-service';

@Component({
  selector: 'app-login',
  standalone: false,
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login implements OnInit {
  hide: boolean = true;
  loginForm!: FormGroup;
  loading: boolean = true;
  showResendLink: boolean = false;
  userEmail = '';

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private notification = inject(NotificationService);
  private errorHandlerService = inject(ErrorHandlerService);

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.authService.redirectBasedOnRole();
    }
  }

  submit() {
    this.loading = true;
    const formData = this.loginForm.value;
    const data = {
      email: formData.email?.trim().toLowerCase(),
      password: formData.password
    }

    this.authService.login(data).subscribe({
      next: (response: any) => {
        this.loading = false;
        this.authService.redirectBasedOnRole();
      }, error: (err: any) => {
        this.loading = false;
        const errorMsg = err.error?.error || 'Login failed. Please check your credentials.';

        if (err.status === 403 && errorMsg.toLowerCase().includes('verify')) {
          this.showResendLink = true;
          this.userEmail = this.loginForm.value.email;
        } else {
          this.showResendLink = false;
        }
        this.notification.error(errorMsg);
        console.error('Login error: ', err);
      }
    })
  }

  resendVarificationCode() {
    if (!this.userEmail) {
      this.notification.error('Please enter your email address');
      return;
    }
    this.showResendLink = false;
    this.loading = true;
    this.authService.resendVerificationEmail(this.userEmail).subscribe({
      next: (response: any) => {
        this.loading = false;
        this.notification.success(response.message || 'Verification email sent! Please check your inbox');
      }, error: (err: any) => {
        this.loading = false;
        this.errorHandlerService.handle(err, 'Failed to send verification email. Please try again');
      }
    });
  }

  forgot() {
    this.router.navigate(['/forgot-password']);
  }

}
