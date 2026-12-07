export const CATEGORY_IDS = [
  'licensing',
  'cars-rental',
  'insurance',
  'money-tax',
  'apps-earnings',
  'rules-pcns',
  'airports',
  'ev-charging',
  'health-comfort',
  'safety',
  'driver-kit',
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

/** Sign shapes borrow from UK road-sign grammar: circles order, triangles warn, rectangles inform. */
export type SignShape = 'rect' | 'circle' | 'triangle';

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  blurb: string;
  icon: string;
  shape: SignShape;
  /** Line colour on the route map dividers. */
  line: string;
}

export const CATEGORIES: Category[] = [
  {
    id: 'licensing',
    name: 'Licensing',
    short: 'Licence',
    blurb: 'Getting and renewing your PCO licence: the topographical test, SERU, medicals and DBS.',
    icon: 'badge',
    shape: 'rect',
    line: '#FFB400',
  },
  {
    id: 'cars-rental',
    name: 'Cars & Rental',
    short: 'Cars',
    blurb: 'Hire, rent-to-buy or buy. EV or hybrid. What TfL will and won’t licence.',
    icon: 'car',
    shape: 'rect',
    line: '#3DD6D0',
  },
  {
    id: 'insurance',
    name: 'Insurance',
    short: 'Insurance',
    blurb: 'PCO cover explained: hire and reward, temporary cover, and what moves the price.',
    icon: 'shield',
    shape: 'rect',
    line: '#8E7CFF',
  },
  {
    id: 'money-tax',
    name: 'Money & Tax',
    short: 'Money',
    blurb: 'Self Assessment, what you can claim, mileage vs actual costs, and the apps that help.',
    icon: 'pound',
    shape: 'circle',
    line: '#5BD97A',
  },
  {
    id: 'apps-earnings',
    name: 'Apps & Earnings',
    short: 'Earnings',
    blurb: 'Uber vs Bolt vs FREENOW, real take-home pay, and when the work is there.',
    icon: 'phone',
    shape: 'rect',
    line: '#FF8A3D',
  },
  {
    id: 'rules-pcns',
    name: 'Rules & PCNs',
    short: 'Rules',
    blurb: 'Avoid fines, appeal the unfair ones, and get the Congestion Charge and ULEZ right.',
    icon: 'warning',
    shape: 'triangle',
    line: '#FF5A4E',
  },
  {
    id: 'airports',
    name: 'Airports',
    short: 'Airports',
    blurb: 'Heathrow and the rest: queues, drop-off charges and how to make the trip pay.',
    icon: 'plane',
    shape: 'rect',
    line: '#6FA8FF',
  },
  {
    id: 'ev-charging',
    name: 'EV Charging',
    short: 'Charging',
    blurb: 'Rapid chargers near the hotspots, what they cost, and running an EV on the apps.',
    icon: 'plug',
    shape: 'circle',
    line: '#3DD6D0',
  },
  {
    id: 'health-comfort',
    name: 'Health & Comfort',
    short: 'Health',
    blurb: 'Sitting all day, back care, staying sharp on nights, toilets and cheap food stops.',
    icon: 'seat',
    shape: 'circle',
    line: '#F28CC0',
  },
  {
    id: 'safety',
    name: 'Safety',
    short: 'Safety',
    blurb: 'Difficult passengers, dashcams, reporting incidents and keeping safe at night.',
    icon: 'eye',
    shape: 'triangle',
    line: '#FFB400',
  },
  {
    id: 'driver-kit',
    name: 'Driver Kit',
    short: 'Kit',
    blurb: 'Gear worth having in the car: mounts, dashcams, chargers, hoovers, cushions.',
    icon: 'kit',
    shape: 'rect',
    line: '#C9CDD3',
  },
];

export const categoryById = (id: string): Category | undefined => CATEGORIES.find((c) => c.id === id);
