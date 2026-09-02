export type UserRole = 'ADMIN' | 'GARAGE_OWNER' | 'GARAGE_STAFF' | 'CUSTOMER';

export type GarageStatus = 'PENDING' | 'VERIFIED' | 'SUSPENDED';

export type VerificationStatus = 'VERIFIED_GARAGE' | 'CUSTOMER_REPORTED' | 'PENDING' | 'REJECTED';

export type QRStatus = 'UNASSIGNED' | 'ASSIGNED' | 'ACTIVE' | 'REPLACED' | 'DEACTIVATED';

export type Language = 'en' | 'si' | 'ta';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface Garage {
  id: string;
  name: string;
  owner_name: string;
  phone: string;
  email?: string;
  address?: string;
  district?: string;
  preferred_language: Language;
  status: GarageStatus;
  created_at: string;
  updated_at: string;
}

export interface GarageUser {
  id: string;
  garage_id: string;
  user_id: string;
  role: UserRole;
  created_at: string;
}

export interface Vehicle {
  id: string;
  public_id: string;
  registration_number: string;
  make: string;
  model: string;
  year: number;
  current_mileage: number;
  created_at: string;
  updated_at: string;
}

export interface VehicleOwner {
  id: string;
  vehicle_id: string;
  user_id: string;
  is_primary: boolean;
  created_at: string;
}

export interface QRTag {
  id: string;
  vehicle_id: string;
  status: QRStatus;
  created_at: string;
  updated_at: string;
}

export interface ServiceRecord {
  id: string;
  vehicle_id: string;
  garage_id: string | null;
  created_by_user_id: string;
  service_date: string;
  mileage: number;
  service_items: string[];
  description?: string;
  notes?: string;
  next_service_mileage?: number;
  next_service_date?: string;
  verification_status: VerificationStatus;
  garage_name?: string;
  created_at: string;
  updated_at: string;
}

export interface ServiceCorrectionRequest {
  id: string;
  service_record_id: string;
  requested_by_user_id: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  resolved_by?: string;
  resolved_at?: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details?: Record<string, unknown>;
  created_at: string;
}

export interface Reminder {
  id: string;
  vehicle_id: string;
  garage_id: string | null;
  next_service_mileage?: number;
  next_service_date?: string;
  created_at: string;
}

export interface VehiclePublicInfo {
  vehicle: Vehicle;
  qr_tag: QRTag;
  service_history: ServiceRecord[];
  garage?: Garage;
}

export interface GarageStats {
  total_vehicles: number;
  services_today: number;
  upcoming_services: number;
}

export interface AdminStats {
  total_vehicles: number;
  total_garages: number;
  total_services: number;
  active_qr_codes: number;
  verified_garages: number;
  customer_reported_records: number;
}

export const SERVICE_TYPES = [
  'oil',
  'filter',
  'brake',
  'battery',
  'ac',
  'tyre',
  'engine',
  'electrical',
  'inspection',
  'transmission',
  'coolant',
  'suspension',
  'other',
] as const;

export type ServiceType = typeof SERVICE_TYPES[number];

export const SERVICE_TYPE_ICONS: Record<ServiceType, string> = {
  oil: '🛢️',
  filter: '🔧',
  brake: '🛑',
  battery: '🔋',
  ac: '❄️',
  tyre: '⭕',
  engine: '⚙️',
  electrical: '⚡',
  inspection: '🔍',
  transmission: '🔄',
  coolant: '💧',
  suspension: '🔩',
  other: '📋',
};
