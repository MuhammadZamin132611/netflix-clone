import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { AuthService } from '../../services/auth-service';
import { NotificationService } from '../../services/notification-service';
import { ErrorHandlerService } from '../../services/error-handler-service';

@Component({
  selector: 'app-change-password-dialog',
  standalone: false,
  styleUrl: './change-password-dialog.css',
  templateUrl: './change-password-dialog.html',
})
export class ChangePasswordDialog {

  changePasswordForm!: FormGroup;
  loading: boolean = false;

  hideCurrent: boolean = true;
  hideNew: boolean = true;
  hideConfirm: boolean = true;

  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<ChangePasswordDialog>);
  private authService = inject(AuthService);
  private notofication = inject(NotificationService);
  private errorHandlerService = inject(ErrorHandlerService);

  constructor() {
    this.changePasswordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, this.authService.passwordMatchValidator('newPassword')]]
    });
  }

  submit(){
    this.loading = true;
    const formData = this.changePasswordForm.value;
    const data ={
      currentPassword:formData.currentPassword,
      newPassword: formData.newPassword,
    }

    this.authService.changePassword(data).subscribe({
      next:(response:any)=>{
        this.loading = false;
        this.notofication.success(response.message || 'Password changed successfully!');
        this.dialogRef.close(true);
      },error:(err:any)=>{
        this.loading = false;
        this.errorHandlerService.handle(err, 'Failed to change password. Please try again.');
      }
    });
  }

  cancel(){
    this.dialogRef.close(false);
  }
}
