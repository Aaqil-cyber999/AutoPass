import { useState, useEffect } from 'react';
import { useI18n } from '../i18n';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { PageSkeleton } from '../components/Skeleton';
import StickerGenerator from '../components/StickerGenerator';

type Tab = 'overview' | 'garages' | 'vehicles' | 'services' | 'stickers';

export default function AdminDashboard() {
  const { t } = useI18n();
  const { logout } = useAuth();
  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<any>(null);
  const [garages, setGarages] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    if (tab === 'garages') loadGarages();
    if (tab === 'vehicles') loadVehicles();
    if (tab === 'services') loadServices();
  }, [tab, search, statusFilter]);

  const loadStats = async () => {
    try {
      const s = await api.getAdminStats();
      setStats(s);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadGarages = async () => {
    try {
      const result = await api.getAdminGarages({ search: search || undefined, status: statusFilter || undefined });
      setGarages(result.garages);
    } catch (err) {
      console.error(err);
    }
  };

  const loadVehicles = async () => {
    try {
      const result = await api.getAdminVehicles({ search: search || undefined });
      setVehicles(result.vehicles);
    } catch (err) {
      console.error(err);
    }
  };

  const loadServices = async () => {
    try {
      const result = await api.getAdminServices({ verification_status: statusFilter || undefined });
      setServices(result.records);
    } catch (err) {
      console.error(err);
    }
  };

  const handleGarageStatus = async (id: string, status: string) => {
    try {
      await api.updateGarageStatus(id, status);
      loadGarages();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) {
    return <PageSkeleton />;
  }

  return (
    <div className="page-container max-w-2xl">
      <div className={`flex items-center justify-between mb-6 ${tab === 'stickers' ? 'no-print' : ''}`}>
        <h1 className="text-2xl font-bold">{t.admin_dashboard}</h1>
        <button onClick={logout} className="text-gray-500 text-sm">{t.logout}</button>
      </div>

      {/* Tab Navigation */}
      <div className={`flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl overflow-x-auto ${tab === 'stickers' ? 'no-print' : ''}`}>
        {[
          { key: 'overview', label: '📊 Overview' },
          { key: 'garages', label: '🔧 Garages' },
          { key: 'vehicles', label: '🚗 Vehicles' },
          { key: 'services', label: '📋 Services' },
          { key: 'stickers', label: '📄 Stickers' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key as Tab)}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              tab === item.key
                ? 'bg-white shadow text-primary-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && stats && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: t.total_vehicles, value: stats.total_vehicles, color: 'text-primary-600' },
              { label: t.total_garages, value: stats.total_garages, color: 'text-green-600' },
              { label: t.total_services, value: stats.total_services, color: 'text-accent-500' },
              { label: t.active_qr, value: stats.active_qr_codes, color: 'text-primary-500' },
            ].map((item) => (
              <div key={item.label} className="card text-center">
                <div className={`text-3xl font-bold ${item.color}`}>{item.value}</div>
                <div className="text-xs text-gray-500 mt-1">{item.label}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Verified Garages</div>
                <div className="text-lg font-bold text-green-600">{stats.verified_garages}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Customer Reports</div>
                <div className="text-lg font-bold text-yellow-600">{stats.customer_reported_records}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Garages Tab */}
      {tab === 'garages' && (
        <div>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search garages..."
              className="input-field flex-1 text-sm py-2"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-auto text-sm py-2"
            >
              <option value="">All Status</option>
              <option value="VERIFIED">Verified</option>
              <option value="PENDING">Pending</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </div>

          <div className="space-y-2">
            {garages.map((g) => (
              <div key={g.id} className="card">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="font-semibold">{g.name}</div>
                    <div className="text-xs text-gray-500">{g.district}</div>
                  </div>
                  <span className={`badge-${g.status === 'VERIFIED' ? 'verified' : g.status === 'SUSPENDED' ? 'pending' : 'customer'}`}>
                    {g.status}
                  </span>
                </div>
                <div className="flex gap-4 text-xs text-gray-500 mb-2">
                  <span>🚗 {g.vehicle_count || 0}</span>
                  <span>🔧 {g.service_count || 0}</span>
                </div>
                <div className="flex gap-2">
                  {g.status !== 'VERIFIED' && (
                    <button
                      onClick={() => handleGarageStatus(g.id, 'VERIFIED')}
                      className="text-xs bg-green-50 text-green-700 px-3 py-1 rounded-lg font-medium"
                    >
                      ✓ Verify
                    </button>
                  )}
                  {g.status !== 'SUSPENDED' && (
                    <button
                      onClick={() => handleGarageStatus(g.id, 'SUSPENDED')}
                      className="text-xs bg-red-50 text-red-700 px-3 py-1 rounded-lg font-medium"
                    >
                      Suspend
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vehicles Tab */}
      {tab === 'vehicles' && (
        <div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vehicles..."
            className="input-field mb-4 text-sm py-2"
          />
          <div className="space-y-2">
            {vehicles.map((v) => (
              <div key={v.id} className="card flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-sm">
                  🚗
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{v.registration_number}</div>
                  <div className="text-xs text-gray-500">{v.make} {v.model} ({v.year})</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-400">{v.current_mileage?.toLocaleString()} km</div>
                  <div className={`text-xs ${v.qr_status === 'ACTIVE' ? 'text-green-600' : 'text-gray-400'}`}>
                    QR: {v.qr_status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stickers Tab */}
      {tab === 'stickers' && (
        <div>
          <p className="text-sm text-gray-500 mb-6">
            Generate blank pre-printed stickers (QR left, blank box right), print them, and
            distribute to garages. Each sticker is activated by scanning.
          </p>
          <StickerGenerator />
        </div>
      )}

      {/* Services Tab */}
      {tab === 'services' && (
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field mb-4 text-sm py-2"
          >
            <option value="">All Types</option>
            <option value="VERIFIED_GARAGE">Verified Garage</option>
            <option value="CUSTOMER_REPORTED">Customer Reported</option>
          </select>
          <div className="space-y-2">
            {services.map((r) => (
              <div key={r.id} className="card">
                <div className="flex items-center justify-between mb-1">
                  <span className={`badge-${r.verification_status === 'VERIFIED_GARAGE' ? 'verified' : 'customer'}`}>
                    {r.verification_status === 'VERIFIED_GARAGE' ? '🟢' : '🟡'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(r.service_date).toLocaleDateString()}
                  </span>
                </div>
                <div className="text-sm font-semibold">
                  {r.vehicle?.registration_number || 'N/A'} — {r.vehicle?.make} {r.vehicle?.model}
                </div>
                <div className="text-xs text-gray-500">
                  🔧 {r.garage_name || 'Customer'} | 📍 {r.mileage?.toLocaleString()} km
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
