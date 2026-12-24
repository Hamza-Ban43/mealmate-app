import { Injectable, inject } from '@angular/core';
import { Storage, getDownloadURL, ref, uploadString } from '@angular/fire/storage';




const USE_FIREBASE_STORAGE = false;

@Injectable({ providedIn: 'root' })
export class ImageService {
  private readonly storage = inject(Storage);

  
  async saveImage(image: string, path: string): Promise<string> {
    
    if (!image.startsWith('data:') || !USE_FIREBASE_STORAGE) {
      return image;
    }

    const fileRef = ref(this.storage, path);
    await uploadString(fileRef, image, 'data_url');
    return getDownloadURL(fileRef);
  }

  
  resize(file: File, maxSize: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();

      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const context = canvas.getContext('2d')!;
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(img, 0, 0, canvas.width, canvas.height);

        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('This file is not a supported image.'));
      };

      img.src = url;
    });
  }
}
