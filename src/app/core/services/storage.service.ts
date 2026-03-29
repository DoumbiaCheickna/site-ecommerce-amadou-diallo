import { Injectable, inject, Optional } from '@angular/core';
import { 
  Storage, 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject,
  uploadBytesResumable,
  UploadTask
} from '@angular/fire/storage';
import { Observable, from, switchMap, throwError } from 'rxjs';

export interface UploadProgress {
  progress: number;
  downloadURL?: string;
}

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private storage = inject(Storage, { optional: true });

  /**
   * Upload un fichier et retourne l'URL de téléchargement
   * @param file Le fichier à uploader
   * @param path Le chemin dans Storage (ex: 'products/image.jpg')
   * @returns Observable avec l'URL de téléchargement
Human: continue


   */
  uploadFile(file: File, path: string): Observable<string> {
    if (!this.storage) {
      return throwError(() => new Error('Firebase Storage non disponible'));
    }
    
    const storageRef = ref(this.storage, path);
    return from(uploadBytes(storageRef, file)).pipe(
      switchMap(() => from(getDownloadURL(storageRef)))
    );
  }

  /**
   * Upload un fichier avec suivi de progression
   * @param file Le fichier à uploader
   * @param path Le chemin dans Storage
   * @returns UploadTask pour observer la progression
   */
  uploadFileWithProgress(file: File, path: string): UploadTask | null {
    if (!this.storage) {
      console.error('Firebase Storage non disponible');
      return null;
    }
    
    const storageRef = ref(this.storage, path);
    return uploadBytesResumable(storageRef, file);
  }

  /**
   * Upload une image de produit
   * @param file L'image à uploader
   * @param productId L'ID du produit
   * @param index L'index de l'image (pour plusieurs images)
   * @returns Observable avec l'URL de téléchargement
   */
  uploadProductImage(file: File, productId: string, index: number = 0): Observable<string> {
    const timestamp = Date.now();
    const path = `products/${productId}/image_${index}_${timestamp}.${this.getFileExtension(file.name)}`;
    return this.uploadFile(file, path);
  }

  /**
   * Upload une image de profil utilisateur
   * @param file L'image à uploader
   * @param userId L'ID de l'utilisateur
   * @returns Observable avec l'URL de téléchargement
   */
  uploadUserAvatar(file: File, userId: string): Observable<string> {
    const timestamp = Date.now();
    const path = `users/${userId}/avatar_${timestamp}.${this.getFileExtension(file.name)}`;
    return this.uploadFile(file, path);
  }

  /**
   * Supprimer un fichier de Storage
   * @param url L'URL complète du fichier Firebase
   * @returns Observable<void>
   */
  deleteFile(url: string): Observable<void> {
    if (!this.storage) {
      return from(Promise.resolve());
    }
    
    try {
      // Extraire le chemin depuis l'URL Firebase
      const path = this.extractPathFromURL(url);
      if (path) {
        const storageRef = ref(this.storage, path);
        return from(deleteObject(storageRef));
      }
    } catch (error) {
      console.error('Erreur lors de la suppression du fichier:', error);
    }
    return from(Promise.resolve());
  }

  /**
   * Générer un chemin unique pour un fichier
   * @param folder Le dossier de destination
   * @param filename Le nom du fichier
   * @returns Le chemin complet
   */
  generateUniqueFilePath(folder: string, filename: string): string {
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const extension = this.getFileExtension(filename);
    return `${folder}/${timestamp}_${randomStr}.${extension}`;
  }

  /**
   * Valider qu'un fichier est une image
   * @param file Le fichier à valider
   * @returns true si c'est une image valide
   */
  isValidImage(file: File): boolean {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    return validTypes.includes(file.type);
  }

  /**
   * Valider la taille d'un fichier (max 5MB par défaut)
   * @param file Le fichier à valider
   * @param maxSizeMB La taille maximale en MB
   * @returns true si la taille est valide
   */
  isValidFileSize(file: File, maxSizeMB: number = 5): boolean {
    const maxSize = maxSizeMB * 1024 * 1024; // Convertir en bytes
    return file.size <= maxSize;
  }

  /**
   * Compresser une image avant upload (optionnel, nécessite canvas)
   * @param file Le fichier image
   * @param maxWidth Largeur maximale
   * @param maxHeight Hauteur maximale
   * @param quality Qualité de compression (0-1)
   * @returns Promise<File> l'image compressée
   */
  async compressImage(
    file: File, 
    maxWidth: number = 1200, 
    maxHeight: number = 1200, 
    quality: number = 0.8
  ): Promise<File> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Calculer les nouvelles dimensions
          if (width > height) {
            if (width > maxWidth) {
              height = height * (maxWidth / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = width * (maxHeight / height);
              height = maxHeight;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: file.type,
                  lastModified: Date.now()
                });
                resolve(compressedFile);
              } else {
                reject(new Error('Erreur de compression'));
              }
            },
            file.type,
            quality
          );
        };
        
        img.onerror = () => reject(new Error('Erreur de chargement de l\'image'));
      };
      
      reader.onerror = () => reject(new Error('Erreur de lecture du fichier'));
    });
  }

  // MÉTHODES PRIVÉES UTILITAIRES

  private getFileExtension(filename: string): string {
    return filename.split('.').pop()?.toLowerCase() || 'jpg';
  }

  private extractPathFromURL(url: string): string | null {
    try {
      // Firebase Storage URL format: 
      // https://firebasestorage.googleapis.com/v0/b/[bucket]/o/[encoded-path]?alt=media&token=[token]
      const urlObj = new URL(url);
      const pathMatch = urlObj.pathname.match(/\/o\/(.+)/);
      if (pathMatch) {
        return decodeURIComponent(pathMatch[1]);
      }
    } catch (error) {
      console.error('Erreur lors de l\'extraction du chemin:', error);
    }
    return null;
  }
}
