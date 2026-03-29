import { Timestamp } from '@angular/fire/firestore';

// Interface pour les documents Firestore (avec métadonnées)
export interface FirestoreDocument {
  id?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

// Utilitaires pour convertir entre Date et Timestamp
export class FirestoreUtils {
  static dateToTimestamp(date: Date): Timestamp {
    return Timestamp.fromDate(date);
  }

  static timestampToDate(timestamp: Timestamp): Date {
    return timestamp.toDate();
  }

  static now(): Timestamp {
    return Timestamp.now();
  }
}
