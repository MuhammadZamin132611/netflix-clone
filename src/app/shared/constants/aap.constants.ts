export const VIDEO_CATEGORIES = [
    'Action',
    'Drama',
    'Comedy',
    'Sci-Fi',
    'Thriller',
    'Documentary',
    'Horror',
    'Romance',
    'Adventure',
    'Fantasy',
    'Animation',
    'Crime',
    'Mystery',
    'Biography',
    'History',
    'War',
    'Western',
    'Musical',
    'Sport',
    'Family',
];

export const RATINGS = ['G', 'PG', 'PG-13', 'R', 'NC-17'];

export const DIALOG_CONFIG = {
    VIDEO_PLAYER: {
        width: '100vw',
        height: '100vh',
        maxWidth: '100vw',
        maxHeight: '100vh',
        pannelClass: 'video-player-dialog',
        hasBackDrop: true,
        disableClose: false
    },
    CHANGE_PASSWORD: {
        width: '600px',
        maxWidth: '90vw',
        pannelClass: 'user-dialog',
        hasBackDrop: true,
        disableClose: false
    },
    CONFIRM: {
        width: '500px',
        pannelClass: 'custom-dialog-container',
        hasBackDrop: true,
        disableClose: false
    },
    MANAGE_USER: {
        width: '600px',
        maxWidth: '90vw',
        pannelClass: 'user-dialog',
        hasBackDrop: true,
        disableClose: false
    },
    VIDEO_FORM: {
        width: '950vw',
        maxWidth: '1400px',
        height: 'auto',
        maxHeight: '95vh',
        pannelClass: 'video-form-dialog',
        hasBackDrop: true,
        disableClose: false
    }
}