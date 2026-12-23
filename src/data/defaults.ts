import type { Appointment, SalonSettings, ServiceItem } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_bridal_salon_1798037214434.jpg';

export const TIME_SLOTS: string[] = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
];

export const SERVICE_CATEGORIES = [
  'All',
  'Hair',
  'Skin & Care',
  'Makeup',
  'Mehndi',
] as const;

export const DEFAULT_SETTINGS: SalonSettings = {
  name: 'Tarini Beauty Parlour',
  phone: '7735748330',
  whatsappNumber: '917735748330',
  openTime: '10:00',
  closeTime: '18:00',
  hoursLabel: '10 AM to 6 PM',
  daysLabel: 'Monday – Sunday',
  tagline: 'Refined hair, skin, bridal makeup, and traditional mehndi care.',
  addressNote: 'Walk-ins welcome daily during opening hours. Advance booking recommended for bridal and party slots.',
  adminPin: '2026',
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'hair-cutting',
    name: 'Hair Cutting',
    category: 'Hair',
    price: 30,
    duration: '30 min',
    description: 'Clean trim, classic straight cut, or shaped layers finished neatly to suit your face.',
    image: '/src/assets/images/service_hair_cutting_1798037210303.jpg',
    available: true,
  },
  {
    id: 'facial',
    name: 'Facial',
    category: 'Skin & Care',
    price: 120,
    duration: '45 min',
    description: 'Gentle cleansing, exfoliation, soothing massage, and nourishing herbal mask for refreshed skin.',
    image: '/src/assets/images/service_facial_care_1798037212953.jpg',
    available: true,
  },
  {
    id: 'hair-styling',
    name: 'Hair Styling',
    category: 'Hair',
    price: 60,
    duration: '40 min',
    description: 'Smooth blow-dry, soft curls, traditional bun, or festive braid tailored to your outfit.',
    motif: 'styling',
    available: true,
  },
  {
    id: 'bridal-makeup',
    name: 'Bridal Makeup',
    category: 'Makeup',
    price: 1200,
    duration: '2.5 hrs',
    description: 'Complete wedding-day look with long-wear skin prep, eye artistry, saree draping, and hair setting.',
    image: '/src/assets/images/service_bridal_makeup_1798037212885.jpg',
    available: true,
  },
  {
    id: 'party-makeup',
    name: 'Party Makeup',
    category: 'Makeup',
    price: 300,
    duration: '60 min',
    description: 'Radiant, camera-ready finish for receptions, festivals, family functions, and evening events.',
    motif: 'party',
    available: true,
  },
  {
    id: 'hair-coloring',
    name: 'Hair Coloring',
    category: 'Hair',
    price: 180,
    duration: '60 min',
    description: 'Even root touch-up or full-length shade with glossy conditioning care for healthy softness.',
    image: '/src/assets/images/service_hair_coloring_1798037215334.jpg',
    available: true,
  },
  {
    id: 'beauty-treatment',
    name: 'Beauty Treatment',
    category: 'Skin & Care',
    price: 150,
    duration: '50 min',
    description: 'Restorative skin care session targeting tan, dullness, and uneven texture for natural radiance.',
    motif: 'treatment',
    available: true,
  },
  {
    id: 'mehndi-design',
    name: 'Mehndi Design',
    category: 'Mehndi',
    price: 60,
    duration: '40 min',
    description: 'Neat traditional or floral Arabic henna patterns crafted cleanly with rich, lasting stain.',
    image: '/src/assets/images/service_mehndi_design_1798037213094.jpg',
    available: true,
  },
  {
    id: 'eyebrow-shape',
    name: 'Eyebrow Shape',
    category: 'Skin & Care',
    price: 30,
    duration: '15 min',
    description: 'Precise threading and gentle shaping for clean, well-defined brows that frame your face naturally.',
    motif: 'eyebrow',
    available: true,
  },
];

function formatDateOffset(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'TBP-1041',
    customerName: 'Ananya Mohanty',
    customerPhone: '9861204412',
    services: [
      { id: 'facial', name: 'Facial', price: 120 },
      { id: 'hair-cutting', name: 'Hair Cutting', price: 30 },
    ],
    totalAmount: 150,
    date: formatDateOffset(0),
    timeSlot: '11:00 AM',
    notes: 'Prefers herbal mask.',
    status: 'Confirmed',
    source: 'WhatsApp',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: 'TBP-1042',
    customerName: 'Priyanka Swain',
    customerPhone: '9437812290',
    services: [
      { id: 'bridal-makeup', name: 'Bridal Makeup', price: 1200 },
      { id: 'mehndi-design', name: 'Mehndi Design', price: 60 },
    ],
    totalAmount: 1260,
    date: formatDateOffset(1),
    timeSlot: '10:00 AM',
    notes: 'Morning wedding slot. Traditional red saree.',
    status: 'Pending',
    source: 'WhatsApp',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
  },
  {
    id: 'TBP-1043',
    customerName: 'Subhashree Nayak',
    customerPhone: '8249110345',
    services: [
      { id: 'party-makeup', name: 'Party Makeup', price: 300 },
      { id: 'hair-styling', name: 'Hair Styling', price: 60 },
    ],
    totalAmount: 360,
    date: formatDateOffset(0),
    timeSlot: '4:00 PM',
    notes: 'Evening reception look.',
    status: 'Confirmed',
    source: 'Walk-in',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
];
