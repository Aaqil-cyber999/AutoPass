import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../i18n';
import { api } from '../lib/api';
import { PageSkeleton } from '../components/Skeleton';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [garage, setGarage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      if (user?.role === 'ADMIN') {
        navigate('/admin');
        return;
      }

      if (user?.role === 'GARAGE_OWNER' || user?.role === 'GARAGE_STAFF') {
        const garageRes = await api.getMyGarage().catch(() => null);
        if (garageRes?.garage) {
          setGarage(garageRes.garage);
          const statsRes = await api.getGarageStats(garageRes.garage.id);
          setStats(statsRes);
        }
      }
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <PageSkeleton />;
  }

  return (
    <div className="page-container">
      {/* Garage Dashboard */}
      {garage ? (
        <>
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">{garage.name}</h1>
            <p className="text-gray-500 flex items-center gap-1 mt-1">
              {garage.status === 'VERIFIED' && (
                <span className="badge-verified">✓ {t.verified}</span>
              )}
              {garage.status === 'PENDING' && (
                <span className="badge-pending">{t.pending}</span>
              )}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="card text-center">
              <div className="text-2xl font-bold text-primary-600">{stats?.total_vehicles || 0}</div>
              <div className="text-xs text-gray-500 mt-1">{t.vehicles}</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-accent-500">{stats?.services_today || 0}</div>
              <div className="text-xs text-gray-500 mt-1">{t.services_today}</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-yellow-500">{stats?.upcoming_services || 0}</div>
              <div className="text-xs text-gray-500 mt-1">{t.upcoming_services}</div>
            </div>
          </div>

          {/* Main Actions */}
          <div className="space-y-3 mb-8">
            <button
              onClick={() => navigate('/scan')}
              className="btn-primary w-full flex items-center justify-center gap-2 text-lg py-4"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
              {t.scan_vehicle}
            </button>

            <button
              onClick={() => navigate('/vehicle/register')}
              className="btn-secondary w-full flex items-center justify-center gap-2"
            >
              <span className="text-lg">+</span> {t.register_vehicle}
            </button>
          </div>

          {/* Recent Vehicles */}
          {stats?.recent_vehicles?.length > 0 && (
            <div>
              <h2 className="font-bold text-lg mb-3">{t.recent_vehicles}</h2>
              <div className="space-y-2">
                {stats.recent_vehicles.map((v: any) => (
                  <Link
                    key={v.id}
                    to={`/vehicle/${v.public_id}`}
                    className="card flex items-center gap-3 active:bg-gray-50"
                  >
                    <div className="w-10 h-10 bg-primary-100 text-primary-600 rounded-xl 
                                    flex items-center justify-center font-bold text-sm">
                      🚗
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{v.registration_number}</div>
                      <div className="text-xs text-gray-500">{v.make} {v.model}</div>
                    </div>
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Customer Dashboard */
        <>
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.full_name}</h1>
            <p className="text-gray-500">Vehicle Owner</p>
          </div>

          <div className="card mb-6">
            <h2 className="font-bold mb-2">My Vehicles</h2>
            <p className="text-gray-500 text-sm">
              Scan your vehicle's QR sticker to view its service history.
            </p>
            <button
              onClick={() => navigate('/scan')}
              className="btn-primary w-full mt-4"
            >
              📱 {t.scan_vehicle}
            </button>
          </div>

          <div className="card bg-gray-50">
            <p className="text-sm text-gray-600">
              Your vehicle's service history is always available through the QR sticker.
              Each garage you visit adds verified records automatically.
            </p>
          </div>
        </>
      )}

      {/* Logout */}
      <div className="mt-8">
        <button onClick={logout} className="text-gray-500 text-sm w-full text-center">
          {t.logout}
        </button>
      </div>
    </div>
  );
}
