const API_BASE = '/api';

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('vsp_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
    role?: string;
  }) =>
    request<{ token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMe: () => request<{ user: any }>('/auth/me'),

  // Vehicles
  getVehicleByPublicId: (publicId: string) =>
    request<{
      kind?: string;
      vehicle: any;
      qr_tag: any;
      service_history: any[];
      primary_owner_id: string;
    }>(`/vehicles/by-public/${publicId}`),

  getVehicle: (id: string) =>
    request<{ vehicle: any; qr_tag: any; next_service: any }>(`/vehicles/${id}`),

  createVehicle: (data: {
    registration_number: string;
    make: string;
    model: string;
    year: number;
    current_mileage: number;
  }) =>
    request<{ vehicle: any; qr_tag: any }>('/vehicles', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  searchVehicles: (q: string) =>
    request<{ vehicles: any[] }>(`/vehicles/search?q=${encodeURIComponent(q)}`),

  updateMileage: (id: string, mileage: number) =>
    request<{ message: string }>(`/vehicles/${id}/mileage`, {
      method: 'PATCH',
      body: JSON.stringify({ mileage }),
    }),

  // Services
  getServiceHistory: (vehicleId: string) =>
    request<{ records: any[] }>(`/service-records/vehicle/${vehicleId}`),

  createService: (
    vehicleId: string,
    data: {
      mileage: number;
      service_items: string[];
      description?: string;
      notes?: string;
      next_service_mileage?: number;
      next_service_date?: string;
    }
  ) =>
    request<{ record: any }>(`/service-records/vehicle/${vehicleId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  createCustomerService: (
    vehicleId: string,
    data: {
      mileage: number;
      service_items: string[];
      description?: string;
      notes?: string;
      garage_name?: string;
      service_date?: string;
    }
  ) =>
    request<{ record: any }>(`/service-records/vehicle/${vehicleId}/customer`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  requestCorrection: (serviceRecordId: string, reason: string) =>
    request<{ message: string }>(`/service-records/${serviceRecordId}/correction-request`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  // QR
  getQR: (vehicleId: string) =>
    request<{ qr_url: string; vehicle_url: string; public_id: string }>(`/qr/${vehicleId}/qr`),

  getQRTag: (vehicleId: string) =>
    request<{ qr_tag: any }>(`/qr/${vehicleId}/tag`),

  getTagQR: (publicId: string) =>
    request<{ qr_url: string; public_id: string }>(`/qr/tag/${publicId}/qr`),

  replaceQR: (vehicleId: string) =>
    request<{ qr_tag: any }>(`/qr/${vehicleId}/replace`, {
      method: 'POST',
    }),

  createQrBatch: (count: number) =>
    request<{ stickers: any[] }>('/qr/batch', {
      method: 'POST',
      body: JSON.stringify({ count }),
    }),

  activateQr: (
    publicId: string,
    data: {
      registration_number: string;
      model: string;
      make?: string;
      year?: number;
      current_mileage: number;
    }
  ) =>
    request<{ vehicle: any; qr_tag: any; already_activated?: boolean }>(
      `/qr/activate/${publicId}`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    ),

  // Garage
  registerGarage: (data: {
    name: string;
    owner_name: string;
    phone: string;
    email?: string;
    address?: string;
    district?: string;
    preferred_language?: string;
  }) =>
    request<{ garage: any }>('/garages/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMyGarage: () =>
    request<{ garage: any; role: string }>('/garages/my/garage'),

  getGarage: (id: string) =>
    request<{ garage: any }>(`/garages/${id}`),

  getGarageStats: (id: string) =>
    request<{
      total_vehicles: number;
      services_today: number;
      upcoming_services: number;
      recent_vehicles: any[];
    }>(`/garages/${id}/stats`),

  // Admin
  getAdminStats: () =>
    request<{
      total_vehicles: number;
      total_garages: number;
      total_services: number;
      active_qr_codes: number;
      verified_garages: number;
      customer_reported_records: number;
    }>('/admin/stats'),

  getAdminGarages: (params?: { page?: number; status?: string; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.status) searchParams.set('status', params.status);
    if (params?.search) searchParams.set('search', params.search);
    return request<{ garages: any[]; total: number }>(`/admin/garages?${searchParams}`);
  },

  updateGarageStatus: (id: string, status: string) =>
    request<{ message: string }>(`/admin/garages/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  getAdminVehicles: (params?: { page?: number; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.search) searchParams.set('search', params.search);
    return request<{ vehicles: any[]; total: number }>(`/admin/vehicles?${searchParams}`);
  },

  getAdminServices: (params?: { page?: number; vehicle_id?: string; garage_id?: string; verification_status?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.vehicle_id) searchParams.set('vehicle_id', params.vehicle_id);
    if (params?.garage_id) searchParams.set('garage_id', params.garage_id);
    if (params?.verification_status) searchParams.set('verification_status', params.verification_status);
    return request<{ records: any[]; total: number }>(`/admin/services?${searchParams}`);
  },

  getCorrectionRequests: (status?: string) =>
    request<{ requests: any[] }>(`/admin/corrections?status=${status || 'PENDING'}`),

  resolveCorrection: (id: string, status: string) =>
    request<{ message: string }>(`/admin/corrections/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};
