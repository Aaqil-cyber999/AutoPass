import { v4 as uuidv4 } from 'uuid';

function generatePublicId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export interface SeedServiceRecord {
  id: string;
  vehicle_id: string;
  garage_id: string | null;
  created_by_user_id: string | null;
  service_date: string;
  mileage: number;
  service_items: string;
  notes: string;
  next_service_mileage?: number;
  next_service_date?: string;
  verification_status: string;
}

/**
 * Builds deterministic-linked demo data.
 * userByEmail maps known demo emails -> their real auth.user UUIDs
 * (users missing from auth are skipped in links).
 */
export function buildDemoData(userByEmail: Record<string, string>) {
  const userId = (email: string) => userByEmail[email.toLowerCase()] || null;

  const garages = [
    {
      id: '00000000-0000-4000-8000-000000000001',
      name: 'ABC Auto Service',
      owner_name: 'Kamal Perera',
      phone: '+94771234568',
      email: 'abc.garage@example.com',
      address: '123 Galle Road, Colombo 03',
      district: 'Colombo',
      preferred_language: 'en',
      status: 'VERIFIED',
    },
    {
      id: '00000000-0000-4000-8000-000000000002',
      name: 'Kandy Auto Care',
      owner_name: 'Nimal Silva',
      phone: '+94771234569',
      email: 'kandy.garage@example.com',
      address: '45 Peradeniya Road, Kandy',
      district: 'Kandy',
      preferred_language: 'si',
      status: 'VERIFIED',
    },
    {
      id: '00000000-0000-4000-8000-000000000003',
      name: 'City Motors',
      owner_name: 'Sunil Fernando',
      phone: '+94771234570',
      email: 'city.motors@example.com',
      address: '78 Main Street, Negombo',
      district: 'Gampaha',
      preferred_language: 'en',
      status: 'VERIFIED',
    },
    {
      id: '00000000-0000-4000-8000-000000000004',
      name: 'Lanka Auto Garage',
      owner_name: 'Ruwan Jayasinghe',
      phone: '+94771234571',
      email: 'lanka.auto@example.com',
      address: '12 Temple Road, Jaffna',
      district: 'Jaffna',
      preferred_language: 'ta',
      status: 'PENDING',
    },
  ];

  // Vehicles with deterministic QA-style public IDs for demo
  const vehicleDefs = [
    {
      registration_number: 'WP CAB-1234',
      make: 'Toyota',
      model: 'Aqua',
      year: 2018,
      current_mileage: 86420,
      garage: garages[0],
      owner: userId('owner1@example.com'),
    },
    {
      registration_number: 'CP CAE-4521',
      make: 'Honda',
      model: 'Fit',
      year: 2019,
      current_mileage: 62300,
      garage: garages[1],
      owner: userId('owner2@example.com'),
    },
    {
      registration_number: 'SP CBA-7823',
      make: 'Toyota',
      model: 'Prius',
      year: 2017,
      current_mileage: 124500,
      garage: garages[0],
      owner: userId('owner2@example.com'),
    },
    {
      registration_number: 'NP CAA-1934',
      make: 'Suzuki',
      model: 'Wagon R',
      year: 2020,
      current_mileage: 38200,
      garage: garages[2],
      owner: userId('owner3@example.com'),
    },
    {
      registration_number: 'WP CAC-5567',
      make: 'Toyota',
      model: 'Vitz',
      year: 2016,
      current_mileage: 95800,
      garage: garages[1],
      owner: userId('owner1@example.com'),
    },
    {
      registration_number: 'CP CAD-8901',
      make: 'Nissan',
      model: 'March',
      year: 2019,
      current_mileage: 45600,
      garage: garages[2],
      owner: userId('owner3@example.com'),
    },
  ];

  const vehicles = vehicleDefs.map((v, i) => ({
    id: `10000000-0000-4000-8000-00000000000${i + 1}`,
    public_id: generatePublicId(),
    registration_number: v.registration_number,
    make: v.make,
    model: v.model,
    year: v.year,
    current_mileage: v.current_mileage,
    qrTagId: `20000000-0000-4000-8000-00000000000${i + 1}`,
    garage_id: v.garage.id,
    ownerId: v.owner,
    next_service_mileage: v.current_mileage + 5000,
  }));

  const serviceRecords: SeedServiceRecord[] = [
    {
      id: '30000000-0000-4000-8000-000000000001',
      vehicle_id: vehicles[0].id,
      garage_id: garages[0].id,
      created_by_user_id: userId('abc.garage@example.com'),
      service_date: '2026-09-01T10:00:00Z',
      mileage: 86420,
      service_items: JSON.stringify(['oil', 'filter', 'inspection']),
      notes: 'Regular service completed',
      next_service_mileage: 91000,
      next_service_date: '2026-12-01T00:00:00Z',
      verification_status: 'VERIFIED_GARAGE',
    },
    {
      id: '30000000-0000-4000-8000-000000000002',
      vehicle_id: vehicles[0].id,
      garage_id: garages[1].id,
      created_by_user_id: userId('kandy.garage@example.com'),
      service_date: '2026-05-12T14:30:00Z',
      mileage: 82100,
      service_items: JSON.stringify(['brake', 'inspection']),
      notes: 'Brake pads at 60% - no replacement needed',
      verification_status: 'VERIFIED_GARAGE',
    },
    {
      id: '30000000-0000-4000-8000-000000000003',
      vehicle_id: vehicles[0].id,
      garage_id: null,
      created_by_user_id: userId('owner1@example.com'),
      service_date: '2026-01-20T09:00:00Z',
      mileage: 75400,
      service_items: JSON.stringify(['battery']),
      notes: 'Battery replaced at local mechanic',
      verification_status: 'CUSTOMER_REPORTED',
    },
    {
      id: '30000000-0000-4000-8000-000000000004',
      vehicle_id: vehicles[1].id,
      garage_id: garages[1].id,
      created_by_user_id: userId('kandy.garage@example.com'),
      service_date: '2026-08-15T11:00:00Z',
      mileage: 62300,
      service_items: JSON.stringify(['oil', 'filter']),
      notes: 'Synthetic oil used',
      next_service_mileage: 67000,
      verification_status: 'VERIFIED_GARAGE',
    },
    {
      id: '30000000-0000-4000-8000-000000000005',
      vehicle_id: vehicles[2].id,
      garage_id: garages[0].id,
      created_by_user_id: userId('abc.garage@example.com'),
      service_date: '2026-07-20T09:30:00Z',
      mileage: 124500,
      service_items: JSON.stringify(['oil', 'filter', 'brake', 'tyre']),
      notes: 'Full service with tyre rotation',
      next_service_mileage: 130000,
      verification_status: 'VERIFIED_GARAGE',
    },
    {
      id: '30000000-0000-4000-8000-000000000006',
      vehicle_id: vehicles[3].id,
      garage_id: garages[2].id,
      created_by_user_id: userId('city.motors@example.com'),
      service_date: '2026-08-28T15:00:00Z',
      mileage: 38200,
      service_items: JSON.stringify(['ac', 'filter']),
      notes: 'AC gas refilled',
      next_service_mileage: 43000,
      verification_status: 'VERIFIED_GARAGE',
    },
  ];

  const garageUserLinks = garages.map((g, i) => ({
    garage_id: g.id,
    user_id: userId(g.email!),
    role: 'GARAGE_OWNER' as const,
  }));

  return { garages, garageUserLinks, vehicles, serviceRecords };
}