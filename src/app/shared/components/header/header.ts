import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { filter, Subscription } from 'rxjs';
import { AuthService } from '../../services/auth-service';
import { DialogService } from '../../services/dialog-service';
import { NavigationEnd, Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: false,
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header implements OnInit, OnDestroy {
  @Input() showRouterOutlet: boolean = true;
  currentuser: any = null;
  isAdminMode: boolean = false;
  private routerSubscription: Subscription | null = null;

  private authService = inject(AuthService);
  private dialogService = inject(DialogService);
  private router = inject(Router);

  constructor() { }

  ngOnInit(): void {
    this.currentuser = this.authService.getCurrentUser();
    this.updateMode();

    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)).subscribe({
        next: () => {
          this.updateMode();
        }
      })

  }

  private updateMode(): void {
    this.isAdminMode = this.router.url.startsWith('/admin');
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  isAdmin(): boolean {
    return this.currentuser?.role === 'ADMIN';
  }

  switchMode(): void {
    if (this.isAdminMode) {
      this.router.navigate(['/home']);
    } else {
      this.router.navigate(['/admin']);
    }
  }

  openChangePassword() {
    this.dialogService.openChangePasswordDialg();
  }

  logout() {
    this.dialogService.openConfirmation(
      'Logout?',
      "Are you sure want to logout form your account?",
      'Logout',
      'Cancel',
      'warning'
    ).subscribe({
      next: (result => {
        if (result) {
          this.authService.logout();
        }
      })
    });
  }

}
