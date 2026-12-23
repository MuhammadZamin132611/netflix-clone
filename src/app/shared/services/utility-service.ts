import { Service } from '@angular/core';

@Service()
export class UtilityService {

    formateDuration(second: number | undefined): string {
        if (!second || isNaN(second)) return '0:00';

        const hours = Math.floor(second / 3600);
        const mins = Math.floor((second % 3600) / 60);
        const secs = Math.floor(second % 60);

        if (hours > 0) {
            return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
}
