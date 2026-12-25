import { ChangeDetectorRef, Component, HostListener, inject, OnInit } from '@angular/core';
import { UserService } from '../../shared/services/user-service';
import { AuthService } from '../../shared/services/auth-service';
import { DialogService } from '../../shared/services/dialog-service';
import { NotificationService } from '../../shared/services/notification-service';
import { ErrorHandlerService } from '../../shared/services/error-handler-service';

@Component({
  selector: 'app-user-list',
  standalone: false,
  styleUrl: './user-list.css',
  templateUrl: './user-list.html',
})
export class UserList implements OnInit {
  paginatedUsers: any[] = [];
  loading: boolean = true;
  loadingMore: boolean = false;
  error: boolean = false;
  currentUserEmail: string | null = null;
  searchQuery: string = '';

  pageSize: number = 10;
  currentPage: number = 0;
  totalPage: number = 0;
  totalUser: number = 0;
  hasMoreUser: boolean = true;

  private userService = inject(UserService);
  private authService = inject(AuthService);
  private dialogService = inject(DialogService);
  private notification = inject(NotificationService);
  private errorHandlerService = inject(ErrorHandlerService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    this.currentUserEmail = currentUser?.email || null;
    this.loadUser();
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const scrollPosition = window.pageYOffset + window.innerHeight;
    const pageHeight = document.documentElement.scrollHeight;
    if (scrollPosition >= pageHeight - 200 && !this.loadingMore && !this.loading && this.hasMoreUser) {
      this.loadMoreUsers();
    }
  }

  loadUser(): void {
    this.loading = true;
    this.error = false;
    this.currentPage = 0;
    this.paginatedUsers = [];
    this.cdr.detectChanges();

    const search = this.searchQuery.trim() || undefined;

    this.userService.getAllUsers(this.currentPage, this.pageSize, search).subscribe({
      next: (response: any) => {
        this.paginatedUsers = response?.content || [];
        this.totalUser = response?.totalElements ?? 0;
        this.totalPage = response?.totalPages ?? 0;
        this.currentPage = response?.number ?? 0;
        this.hasMoreUser = this.currentPage < this.totalPage - 1;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error = true;
        this.loading = false;
        this.errorHandlerService.handle(err, 'Failed to load users');
        this.cdr.detectChanges();
      }
    });
  }

  loadMoreUsers(): void {
    if (this.loadingMore || !this.hasMoreUser) return; // Fixed: added !

    this.loadingMore = true;
    this.cdr.detectChanges();

    const nextPage = this.currentPage + 1;
    const search = this.searchQuery.trim() || undefined;

    this.userService.getAllUsers(nextPage, this.pageSize, search).subscribe({
      next: (response: any) => {
        this.paginatedUsers = [...this.paginatedUsers, ...(response?.content || [])];
        this.currentPage = response?.number ?? nextPage;
        this.hasMoreUser = this.currentPage < this.totalPage - 1;
        this.loadingMore = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loadingMore = false;
        this.errorHandlerService.handle(err, 'Failed to load more users.');
        this.cdr.detectChanges();
      }
    });
  }

  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery = input.value;
    this.currentPage = 0;
    this.loadUser();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.currentPage = 0;
    this.loadUser();
  }

  createUser(): void {
    const dialogRef = this.dialogService.openManageUserDialog('create');
    dialogRef.afterClosed().subscribe(response => {
      if (response) {
        this.loadUser();
      }
    });
  }

  editUser(user: any): void {
    const dialogRef = this.dialogService.openManageUserDialog('edit', user);
    dialogRef.afterClosed().subscribe(response => {
      if (response) {
        this.loadUser();
      }
    });
  }

  isCurrentUser(user: any): boolean {
    return user.email === this.currentUserEmail;
  }

  toggleUserSatus(user: any): void {
    this.userService.toggleUserStatus(user.id).subscribe({
      next: (response: any) => {
        this.notification.success(response.message);
        this.loadUser();
      },
      error: (err: any) => {
        this.errorHandlerService.handle(err, 'Failed to update user status.');
        this.cdr.detectChanges();
      }
    });
  }

  deleteUser(user: any): void {
    this.dialogService.openConfirmation(
      'Delete User?',
      `Are you sure you want to delete user "${user.fullName}"? This action cannot be undone.`,
      'Delete',
      'Cancel',
      'danger'
    ).subscribe(response => {
      if (response) {
        this.userService.deleteUser(user.id).subscribe({
          next: (response: any) => {
            this.notification.success(response?.message);
            this.loadUser();
          },
          error: (err: any) => {
            this.errorHandlerService.handle(err, 'Failed to delete user.');
            this.cdr.detectChanges();
          }
        });
      }
    });
  }

  changeUserRole(user: any): void {
    const newRole = user.role === 'ADMIN' ? 'USER' : 'ADMIN';

    this.dialogService.openConfirmation(
      'Change User Role?',
      `Are you sure you want to change ${user.fullName}'s role to ${newRole}?`,
      'Change Role',
      'Cancel',
      'warning'
    ).subscribe(response => {
      if (response) {
        this.userService.changeUserRole(user.id, newRole).subscribe({
          next: (response: any) => {
            this.notification.success(response?.message);
            this.loadUser();
          },
          error: (err: any) => {
            this.errorHandlerService.handle(err, 'Failed to change user role.');
            this.cdr.detectChanges();
          }
        });
      }
    });
  }

  getRoleBadgeClass(role: string): string {
    return role === 'ADMIN' ? 'role-badge admin' : 'role-badge user';
  }

  getStatusBadgeClass(active: boolean): string {
    return active ? 'status-badge active' : 'status-badge inactive';
  }

  formateDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}