import { inject, Service } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Service()
export class NotificationService {

    private snackBar = inject(MatSnackBar);

    success(message:string, duration:number = 4000){
        this.snackBar.open(message, 'Close', {
            duration:duration,
            horizontalPosition:'center',
            verticalPosition:'top',
            panelClass:['notification-success']
        })
    }

    error(message:string, duration:number = 5000){
        this.snackBar.open(message, 'Close', {
            duration:duration,
            horizontalPosition:'center',
            verticalPosition:'top',
            panelClass:['notification-error']
        })
    }
}
