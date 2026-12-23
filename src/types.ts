export type ServiceCategory = 'Hair' | 'Skin & Care' | 'Makeup' | 'Mehndi';

export type ServiceMotif = 'styling' | 'party' | 'treatment' | 'eyebrow' | 'default';

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  price: number;
  duration: string;
  description: string;
  image?: string;
  motif?: ServiceMotif;
  available: boolean;
}

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface AppointmentServiceRef {
  id: string;
  name: string;
  price: number;
}

export interface Appointment {
  id: string;
  customerName: string;
  customerPhone: string;
  services: AppointmentServiceRef[];
  totalAmount: number;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  notes?: string;
  status: AppointmentStatus;
  source: 'WhatsApp' | 'Walk-in';
  createdAt: string; // ISO string
}

export interface SalonSettings {
  name: string;
  phone: string;
  whatsappNumber: string;
  openTime: string;
  closeTime: string;
  hoursLabel: string;
  daysLabel: string;
  tagline: string;
  addressNote: string;
  adminPin: string;
}

export type ActiveView = 'storefront' | 'admin';
