import { ChangeDetectorRef, Component, HostListener, inject, OnInit } from '@angular/core';
import { DialogService } from '../../shared/services/dialog-service';
import { NotificationService } from '../../shared/services/notification-service';
import { VideoService } from '../../shared/services/video-service';
import { UtilityService } from '../../shared/services/utility-service';
import { MediaService } from '../../shared/services/media-service';
import { ErrorHandlerService } from '../../shared/services/error-handler-service';

@Component({
  selector: 'app-video-list',
  standalone: false,
  styleUrl: './video-list.css',
  templateUrl: './video-list.html',
})
export class VideoList implements OnInit {
  pagedVideos: any[] = [];
  loading: boolean = false;
  loadingMore: boolean = false;
  searchQuery: string = '';

  pageSize: number = 10;
  currentPage: number = 0;
  totalPages: number = 0;
  totalElements: number = 0;
  hasMoreVideos: boolean = true;

  totalVideos: number = 0;
  publishedVideos: number = 0;
  totalDurationSecond: number = 0;

  private dialogService = inject(DialogService);
  private notification = inject(NotificationService);
  private videoService = inject(VideoService);
  public utilityService = inject(UtilityService);
  public mediaService = inject(MediaService);
  private errorHandlerService = inject(ErrorHandlerService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.load();
    this.loadStats();
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const scrollPosition = window.pageYOffset + window.innerHeight;
    const pageHeight = document.documentElement.scrollHeight;
    if (scrollPosition >= pageHeight - 200 && !this.loadingMore && !this.loading && this.hasMoreVideos) {
      this.loadMoreVideos();
    }
  }

  load(): void {
    this.loading = true;
    this.currentPage = 0;
    this.pagedVideos = [];

    const search = this.searchQuery.trim() || undefined;

    this.videoService.getAllAdminVideos(this.currentPage, this.pageSize, search).subscribe({
      next: (response: any) => {
        this.pagedVideos = response?.content || [];
        this.totalElements = response?.totalElements ?? 0;
        this.totalPages = response?.totalPages ?? 0;
        this.currentPage = response?.number ?? 0;
        this.hasMoreVideos = this.currentPage < this.totalPages - 1;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loading = false;
        this.errorHandlerService.handle(err, 'Failed to load videos');
        this.cdr.detectChanges();
      }
    });
  }

  loadMoreVideos(): void {
    if (this.loadingMore || !this.hasMoreVideos) return;

    this.loadingMore = true;
    const nextPage = this.currentPage + 1;
    const search = this.searchQuery.trim() || undefined;

    this.videoService.getAllAdminVideos(nextPage, this.pageSize, search).subscribe({
      next: (response: any) => {
        this.pagedVideos = [...this.pagedVideos, ...(response?.content || [])];
        this.currentPage = response?.number ?? nextPage;
        this.hasMoreVideos = this.currentPage < this.totalPages - 1;
        this.loadingMore = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loadingMore = false;
        this.errorHandlerService.handle(err, 'Failed to load more videos');
        this.cdr.detectChanges();
      }
    });
  }

  loadStats(): void {
    this.videoService.getStatsByAdmin().subscribe({
      next: (stats: any) => {
        this.totalVideos = stats?.totalVideos ?? 0;
        this.publishedVideos = stats?.publishedVideos ?? 0;
        this.totalDurationSecond = stats?.totalDuration ?? 0;
        this.cdr.detectChanges();
      }
    });
  }

  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery = input.value;
    this.currentPage = 0;
    this.load();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.currentPage = 0;
    this.load();
  }

  play(video: any): void {
    // Update this to open your video player dialog/route
    this.dialogService.openVideoPlayer(video);
  }

  createNew(): void {
    const dialogRef = this.dialogService.openVideoFormDialog('create');
    dialogRef.afterClosed().subscribe({
      next: (response: any) => {
        if (response) {
          this.load();
          this.loadStats();
        }
      }
    });
  }

  edit(video: any): void {
    const dialogRef = this.dialogService.openVideoFormDialog('edit', video);
    dialogRef.afterClosed().subscribe({
      next: (response: any) => {
        if (response) {
          this.load();
          this.loadStats();
        }
      }
    });
  }

  remove(video: any): void {
    this.dialogService.openConfirmation(
      'Delete Video?',
      `Are you sure you want to delete "${video.title}"? This action cannot be undone.`,
      'Delete',
      'Cancel',
      'danger'
    ).subscribe({
      next: (response: any) => {
        if (response) {
          this.loading = true;
          this.videoService.deleteVideoByAdmin(video.id).subscribe({
            next: () => {
              this.notification.success('Video deleted successfully');
              this.load();
              this.loadStats();
            },
            error: (err: any) => {
              this.loading = false;
              this.errorHandlerService.handle(err, 'Failed to delete video. Please try again.');
              this.cdr.detectChanges();
            }
          });
        }
      }
    });
  }

  togglePublish(event: any, video: any): void {
    const newPublishedState = event.checked;
    this.videoService.setPublishedByAdmin(video.id, newPublishedState).subscribe({
      next: () => {
        video.published = newPublishedState;
        this.notification.success(`Video ${video.published ? 'published' : 'unpublished'} successfully.`);
        this.loadStats();
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        video.published = !newPublishedState;
        this.errorHandlerService.handle(err, 'Failed to update publish status. Please try again.');
        this.cdr.detectChanges();
      }
    });
  }

  getPublishedCount(): number {
    return this.publishedVideos;
  }

  getTotalDuration(): string {
    const total = this.totalDurationSecond || 0;
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }

  formatDuration(second: number): string {
    return this.utilityService.formateDuration(second);
  }

  // getPosterUrl(video: any): string {
  //   return this.mediaService.getaMediaUrl(video?.poster, 'image', {
  //     useCache: true
  //   });
  // }
  getPosterUrl(video: any) {
    return this.mediaService.getaMediaUrl(video, 'image', {
      useCache: true
    });
  }
}
