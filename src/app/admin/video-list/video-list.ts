import { Component, inject } from '@angular/core';
import { DialogService } from '../../shared/services/dialog-service';

@Component({
  selector: 'app-video-list',
  standalone: false,
  styleUrl: './video-list.css',
  templateUrl: './video-list.html',
})
export class VideoList {

  private dialogService = inject(DialogService);

  createNew() {
    const dialogRef = this.dialogService.openVideoFormDialog('create');
  }
}
