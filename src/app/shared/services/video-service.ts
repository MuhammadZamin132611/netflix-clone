import { inject, Service } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';

@Service()
export class VideoService {
    private apiUrl = environment.apiUrl + '/videos';
    private apiUrlAdmin = environment.apiUrl + '/videos/admin';

    private http = inject(HttpClient);

    getAllAdminVideos(page: number, size: number, search?: string) {
        let params = new HttpParams()
            .set('page', page)
            .set('size', size);

        if (search) {
            params = params.set('search', search);
        }

        return this.http.get(this.apiUrlAdmin, { params });
    }

    createVideoByAdmin(data: any) {
        return this.http.post(this.apiUrlAdmin, data);
    }

    updateVideoByAdmin(id: string | number, data: any) {
        return this.http.put(this.apiUrlAdmin + '/' + id, data);
    }

    deleteVideoByAdmin(id: string | number) {
        return this.http.delete(this.apiUrlAdmin + '/' + id);
    }

    setPublishedByAdmin(id: string | number, published: boolean) {
        return this.http.patch(`${this.apiUrlAdmin}/${id}/publish`, {}, {
            params: { value: String(!!published) }
        });
    }

    getStatsByAdmin() {
        return this.http.get(this.apiUrlAdmin + '/stats');
    }

    getPublishedVideosPaginated(page: number = 0, size: number = 10, search?: string) {
        let params = new HttpParams()
            .set('page', page)
            .set('size', size);

        if (search) {
            params = params.set('search', search);
        }

        return this.http.get(this.apiUrl + '/published', { params });
    }

    getFeaturedVideos() {
        return this.http.get(this.apiUrl + '/featured');
    }
}
