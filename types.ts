
export enum AppMode {
  STUDY = 'study',
  PRACTICE = 'practice',
  EXAM = 'exam',
  COACHING = 'coaching'
}

export enum AppView {
  DASHBOARD = 'dashboard',
  TUTOR = 'tutor',
  PLANNING = 'planning',
  STATS = 'stats',
  PROFILE = 'profile',
  SUBSCRIPTION = 'subscription'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
  attachment?: string;
  images?: string[]; // Liste d'images base64 générées par l'IA
}

export interface SubjectProgress {
  name: string;
  progress: number;
  lastActive: string;
  color: string;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  unlocked: boolean;
}

export interface UserProfile {
  name: string;
  isSubscriber: boolean;
  dailyMessageLimit: number;
  messagesSentToday: number;
}
