export interface UserProfile {
  signedIn: boolean;
  name: string;
  email: string;
  picture?: string;
  isFirstAppointment: boolean;
}

export interface Review {
  id: string;
  author: string;
  timeAgo: string;
  rating: number;
  text: string;
  tag?: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  date: string;
  timeSlot: string;
  service: string;
  notes?: string;
  hasDiscount: boolean;
  originalPrice: number;
  finalPrice: number;
  status: 'confirmed' | 'pending' | 'completed';
  createdAt: string;
}

export interface DentalService {
  id: string;
  name: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  duration: string;
  iconName: string;
  benefits: string[];
}

export interface SymptomQuizState {
  primaryConcern: string;
  painLevel: number;
  sensitivity: string;
  lastVisit: string;
}
