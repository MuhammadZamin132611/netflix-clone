import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { RATINGS, VIDEO_CATEGORIES } from '../../../shared/constants/aap.constants';
import { VideoService } from '../../../shared/services/video-service';
import { MediaService } from '../../../shared/services/media-service';
import { NotificationService } from '../../../shared/services/notification-service';
import { ErrorHandlerService } from '../../../shared/services/error-handler-service';

@Component({
  selector: 'app-manage-video',
  standalone: false,
  styleUrl: './manage-video.css',
  templateUrl: './manage-video.html',
})
export class ManageVideo implements OnInit {
  isSaving = false;
  uploadProgress = 0;
  posterProgress = 0;

  categoriesAll = VIDEO_CATEGORIES;
  ratings = RATINGS;
  videoForm: any;

  videoPreviewUrl: string | null = null;
  posterPreviewUrl: string | null = null;
  videoLoading = false;
  posterLoading = false;
  isEditMode = false;
  error = '';

  private fb = inject(FormBuilder);
  private videoService = inject(VideoService);
  private notification = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);
  private mediaService = inject(MediaService);
  public dialogRef = inject(MatDialogRef<ManageVideo>);
  private errorHandlerService = inject(ErrorHandlerService);
  public data = inject<any>(MAT_DIALOG_DATA);

  constructor() {
    this.isEditMode = this.data?.mode === 'edit';

    this.videoForm = this.fb.group({
      title: ['', [Validators.required]],
      description: ['', [Validators.required]],
      year: [new Date().getFullYear(), Validators.required],
      rating: ['', Validators.required],
      categories: [[] as string[], [Validators.required, ManageVideo.arrayNotEmpty]],
      duration: [0],
      src: ['', [Validators.required]], // Fixed: was 'scr'
      poster: ['', [Validators.required]],
      published: [false]
    });
  }

  ngOnInit(): void {
    if (this.isEditMode) {
      const video = this.data.video;

      this.videoForm.patchValue({
        title: video.title,
        description: video.description,
        year: video.year,
        rating: video.rating,
        categories: video.categories || [],
        duration: video.duration,
        src: this.extractUuidFromUrl(video.src),
        poster: this.extractUuidFromUrl(video.poster),
        published: video.published
      });

      if (video.src) this.loadVideoPreview(video.src);
      if (video.poster) this.loadPosterPreview(video.poster);
    }
  }

  static arrayNotEmpty(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value || (Array.isArray(value) && value.length === 0)) {
      return { required: true };
    }
    return null;
  }

  private loadVideoPreview(value: string | null): void {
    this.videoPreviewUrl = this.mediaService.getaMediaUrl(value, 'video');
    this.videoLoading = false;
    this.cdr.detectChanges();
  }

  private loadPosterPreview(value: string | null): void {
    this.posterPreviewUrl = this.mediaService.getaMediaUrl(value, 'image');
    this.posterLoading = false;
    this.cdr.detectChanges();
  }

  private extractUuidFromUrl(value: string | undefined | null): string {
    if (!value) return '';
    if (!value.includes('/')) return value;
    const segments = value.split('/');
    return segments[segments.length - 1] || '';
  }

  onVideoPicked(ev: Event) {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file) return;

    const validVideoExtensions = ['.mp4', '.mkv', '.avi', '.mov', '.wmv', '.flv', '.webm', '.m4v', '.3gp', '.mpeg', '.mpg', '.ogg'];
    const fileName = file.name.toLowerCase();
    const hasValidExtension = validVideoExtensions.some(ext => fileName.endsWith(ext));
    const hasValidMimeType = file.type.startsWith('video/') || file.type === 'application/octet-stream';

    if (!hasValidMimeType && !hasValidExtension) {
      this.notification.error('Please select a valid video file (MP4, MKV, etc.)');
      return;
    }

    if (this.videoPreviewUrl && this.videoPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(this.videoPreviewUrl);
    }

    const localBlobUrl = URL.createObjectURL(file);
    this.videoPreviewUrl = localBlobUrl;
    this.extractDurationFromBlobUrl(localBlobUrl);

    this.uploadProgress = 0;
    this.cdr.detectChanges();

    this.mediaService.uploadFile(file).subscribe({
      next: ({ progress, uuid }) => {
        this.uploadProgress = progress;
        if (uuid) {
          this.videoForm.patchValue({ src: uuid });
          this.notification.success('Video uploaded successfully');
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.notification.error('Failed to upload video. Please try again.');
        this.uploadProgress = 0;
        if (this.videoPreviewUrl === localBlobUrl) {
          URL.revokeObjectURL(localBlobUrl);
          this.videoPreviewUrl = null;
        }
        this.cdr.detectChanges();
      }
    });
  }

  onPosterPicked(ev: Event) {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.notification.error('Please select a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      this.posterPreviewUrl = e.target?.result as string;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);

    this.posterProgress = 0;
    this.cdr.detectChanges();

    this.mediaService.uploadFile(file).subscribe({
      next: ({ progress, uuid }) => {
        this.posterProgress = progress;
        if (uuid) {
          this.videoForm.patchValue({ poster: uuid });
          this.notification.success('Poster uploaded successfully');
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.notification.error('Failed to upload poster. Please try again.');
        this.posterProgress = 0;
        this.posterPreviewUrl = null;
        this.cdr.detectChanges();
      }
    });
  }

  private extractDurationFromBlobUrl(blobUrl: string) {
    const videoElement = document.createElement('video');
    videoElement.preload = 'metadata';
    videoElement.src = blobUrl;

    videoElement.onloadedmetadata = () => {
      const duration = isFinite(videoElement.duration) ? Math.round(videoElement.duration) : 0;
      this.videoForm.patchValue({ duration });
      this.cdr.detectChanges();
    };

    videoElement.onerror = (e) => {
      console.log('Error loading video for duration extraction:', e);
    };
  }

  onSave() {
    this.isSaving = true;
    const formData = this.videoForm.value as Partial<any>;

    const op$ = this.isEditMode
      ? this.videoService.updateVideoByAdmin(this.data.video.id, formData)
      : this.videoService.createVideoByAdmin(formData);

    op$.subscribe({
      next: (response: any) => {
        this.isSaving = false;
        this.notification.success(response?.message || 'Video saved successfully.');
        this.dialogRef.close(true);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.isSaving = false;
        this.errorHandlerService.handle(err, 'Failed to save video. Please try again.');
        this.cdr.detectChanges();
      }
    });
  }

  closeDialog() {
    this.dialogRef.close();
  }

  removeVideo() {
    if (this.videoPreviewUrl && this.videoPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(this.videoPreviewUrl);
    }
    this.videoPreviewUrl = null;
    this.videoForm.patchValue({ src: '', duration: 0 });
    this.uploadProgress = 0;
    this.cdr.detectChanges();
  }

  removePoster() {
    if (this.posterPreviewUrl && this.posterPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(this.posterPreviewUrl);
    }
    this.posterPreviewUrl = null;
    this.videoForm.patchValue({ poster: '' });
    this.posterProgress = 0;
    this.cdr.detectChanges();
  }
}