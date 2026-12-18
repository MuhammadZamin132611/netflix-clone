import { inject, Service } from '@angular/core';
import { NotificationService } from './notification-service';

@Service()
export class ErrorHandlerService {

    private notification = inject(NotificationService);

    handle(err: any, fallbackMessage: string) {
        const errorMsg = err.error?.error || fallbackMessage;
        this.notification.error(errorMsg);
        console.error('API Error: ', err);
    }
}
