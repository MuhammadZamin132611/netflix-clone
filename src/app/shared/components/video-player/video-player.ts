import { Component, ElementRef, Inject, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UtilityService } from '../../services/utility-service';
import { MediaService } from '../../services/media-service';

@Component({
  selector: 'app-video-player',
  standalone: false,
  styleUrl: './video-player.css',
  templateUrl: './video-player.html',
})
export class VideoPlayer implements OnInit, OnDestroy {
  @ViewChild('videoPlayer', { static: false }) videoEmelment!: ElementRef<HTMLVideoElement>;

  isPlaying: boolean = false;
  currentTime = 0;
  duration = 0;
  volume = 1;
  isMuted: boolean = false;
  isFullscreen: boolean = false;
  showControls: boolean = true;
  controlsTimeout: any;
  private bounFullscreenHandler: any;
  private bounKeydownHandler: any;
  authenticatedVideoUrl: string | null = null;

  public utilityService = inject(UtilityService);
  private mediaService = inject(MediaService);

  // 1. Constructor
  constructor(public dialogRef: MatDialogRef<VideoPlayer>,
    @Inject(MAT_DIALOG_DATA) public video: any
  ) {
    this.bounFullscreenHandler = this.onFullscreenChange.bind(this);
    this.bounKeydownHandler = this.onKeyDown.bind(this);

    this.loadAuthenticatedVideo();
  }

  // 2. Lifecycle hooks
  ngOnInit(): void {
    this.startControlsTimer();

    document.addEventListener('fullscreenchange', this.bounFullscreenHandler);
    document.addEventListener('keydown', this.bounKeydownHandler);

    this.dialogRef.beforeClosed().subscribe(()=>{
      this.cleanup();
    });
  }

  ngOnDestroy(): void {
    this.cleanup();
  }

  // 3. Initialization & cleanup
  private loadAuthenticatedVideo(): void {
    this.authenticatedVideoUrl = this.mediaService.getaMediaUrl(this.video.src, 'video');
  }

  private cleanup(){
    if(this.controlsTimeout){
      clearTimeout(this.controlsTimeout);
      this.controlsTimeout = null;
    }

    document.removeEventListener('fullscreenchange', this.bounFullscreenHandler);
    document.removeEventListener('keydown', this.bounKeydownHandler);

    if(this.videoEmelment?.nativeElement){
      const video = this.videoEmelment.nativeElement;
      video.pause();
      video.currentTime = 0;
      video.src = '';
      video.load();
      this.isPlaying = false;
    }

    if(document.fullscreenElement){
      document.exitFullscreen().catch(()=>{});
    }
  }

  // 4. Event Handler
  onKeyDown(event: KeyboardEvent) {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    switch (event.key.toLowerCase()) {
      case ' ':

      case 'k':
        event.preventDefault();
        this.togglePlay();
        break;

      case 'arrowleft':
        event.preventDefault();
        this.seekBackward();
        break;

      case 'arrowright':
        event.preventDefault();
        this.seekForward();
        break;

      case 'arrowup':
        event.preventDefault();
        this.increaseVolume();
        break;

      case 'arrowdown':
        event.preventDefault();
        this.decreaseVolume();
        break;

      case 'm':
        event.preventDefault();
        this.toggleMute();
        break;

      case 'f':
        event.preventDefault();
        this.toggleFullscreen();
        break;

      case 'escape':
        if (document.fullscreenElement) {
          event.preventDefault();
          document.exitFullscreen();
        } else {
          this.closePlayer();
        }
        break;

    }
  }


  onFullscreenChange() {
    this.isFullscreen = !!document.fullscreenElement;
  }

  onLoadedMetadata() {
    if (this.videoEmelment?.nativeElement) {
      this.duration = this.videoEmelment.nativeElement.duration;
    }
  }

  onTimeUpdate() {
    if (this.videoEmelment?.nativeElement) {
      this.currentTime = this.videoEmelment.nativeElement.currentTime;
    }
  }

  onMouseMove() {
    this.showControls = true;
    this.startControlsTimer();
  }

  onVideoClick() {
    this.togglePlay();
  }

  onProgressClick(event: MouseEvent) {
    if (!this.videoEmelment?.nativeElement || !this.duration) return;
    const progressBar = event.currentTarget as HTMLElement;
    const rect = progressBar.getBoundingClientRect();
    const pos = (event.clientX - rect.left) / rect.width;
    const newTime = pos * this.duration;

    this.videoEmelment.nativeElement.currentTime = newTime;
    this.currentTime = newTime;
  }

  // 5. video Playback controls

  togglePlay() {
    if (!this.videoEmelment?.nativeElement) return;

    const video = this.videoEmelment.nativeElement;
    this.pauseAllOtherVideos(video);

    if (video.paused) {
      video.play().then(() => {
        this.isPlaying = true;
      }).catch(err => {
        console.error("Play error: ", err);
        this.isPlaying = false;
      });
    } else {
      video.pause();
      this.isPlaying = false;
    }
  }

  private pauseAllOtherVideos(currentVideo: HTMLVideoElement) {
    const allVideos = document.querySelectorAll('video')
    allVideos.forEach((video: HTMLVideoElement) => {
      if (video !== currentVideo && !video.paused) {
        video.pause();
      }
    })
  }

  seekForward() {
    if (!this.videoEmelment?.nativeElement) return;

    const video = this.videoEmelment.nativeElement;
    video.currentTime = Math.min(video.duration, video.currentTime + 10);

  }

  seekBackward() {
    if (!this.videoEmelment?.nativeElement) return;

    const video = this.videoEmelment.nativeElement;
    video.currentTime = Math.max(0, video.currentTime - 10);

  }

  // 6. Volume controls
  toggleMute() {
    if (!this.videoEmelment?.nativeElement) return;

    const video = this.videoEmelment.nativeElement;
    video.muted = !video.muted;
    this.isMuted = video.muted;
  }

  changeVolume(event: Event) {
    if (!this.videoEmelment?.nativeElement) return;

    const target = event.target as HTMLInputElement;
    const value = parseFloat(target.value);

    this.setVolume(value);
    this.isMuted = this.volume === 0;
  }

  increaseVolume() {
    if (!this.videoEmelment?.nativeElement) return;

    const newVolume = Math.min(1, this.volume + 0.1);
    this.setVolume(newVolume);
    this.isMuted = false;
    this.videoEmelment.nativeElement.muted = false;
  }

  decreaseVolume() {
    if (!this.videoEmelment?.nativeElement) return;

    const newVolume = Math.max(0, this.volume - 0.1);
    this.setVolume(newVolume);
    this.isMuted = newVolume === 0;
  }

  private setVolume(value: number) {
    if (!this.videoEmelment?.nativeElement) return;

    const video = this.videoEmelment.nativeElement;
    video.volume = value;
    this.volume = value;
  }

  // 7. FullScreen Controls
  toggleFullscreen() {
    const container = document.querySelector('.player-container');
    if (!document.fullscreenElement) {
      container?.requestFullscreen();
      this.isFullscreen = true;
    } else {
      document.exitFullscreen();
      this.isFullscreen = false;
    }
  }

  // 8. UI Controls 
  startControlsTimer() {
    if (this.controlsTimeout) {
      clearTimeout(this.controlsTimeout);
    }
    this.controlsTimeout = setTimeout(() => {
      if (this.isPlaying) {
        this.showControls = false;
      }
    }, 3000);
  }

  closePlayer() {
    this.dialogRef.close();
  }

  // 9. Utility methods
  formatTime(seconds: number): string {
    return this.utilityService.formateDuration(seconds);
  }

  // 10. Getter
  get videoSrc(): string | null {
    return this.authenticatedVideoUrl;
  }

  get progressPercent(): number {
    return this.duration ? (this.currentTime / this.duration) * 100 : 0;
  }

  get volumePercent(): number {
    return this.volume * 100;
  }
}
