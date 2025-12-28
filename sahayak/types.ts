
export enum UserType {
  CUSTOMER = 'CUSTOMER',
  PROVIDER = 'PROVIDER'
}

export enum TaskStatus {
  POSTED = 'POSTED',
  COMMISSION_PAID = 'COMMISSION_PAID',
  ACCEPTED = 'ACCEPTED',
  COMPLETED = 'COMPLETED'
}

export enum ServiceCategory {
  PLUMBING = 'Plumbing',
  CLEANING = 'Cleaning',
  ELECTRICAL = 'Electrical',
  GARDENING = 'Gardening',
  MISC = 'General Labor'
}

export interface User {
  id: string;
  name: string;
  phone: string;
  type: UserType;
  city: string;
  location?: string; // Neighborhood/Area
  earnings?: number;
  hourlyRate?: number; // Rate in INR per hour
  primaryCategory?: ServiceCategory;
}

export interface Task {
  id: string;
  customerId: string;
  providerId?: string;
  title: string;
  description: string;
  category: ServiceCategory;
  price: number;
  commission: number;
  status: TaskStatus;
  datePosted: number;
  location: string; // Captured from customer at time of post
  simpleSummary?: string; // AI generated simple summary for providers
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  timestamp: number;
  isRead: boolean;
}
