import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { SERVICE_TYPE_ICONS } from '../../../shared/types';
import { Skeleton } from '../components/Skeleton';

export default function VehiclePage() {
  const { publicId } = useParams<{ publicId: string }>();
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState<any>(null);
  const [serviceHistory, setServiceHistory] = useState<any[]>([]);
  const [unassigned, setUnassigned] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (publicId) loadVehicle();
  }, [publicId]);

  const loadVehicle = async () => {
    try {
      const result = await api.getVehicleByPublicId(publicId!);
      if (result.kind === 'UNASSIGNED') {
        setUnassigned(true);
        setVehicle(null);
        setServiceHistory([]);
        return;
      }
      setVehicle(result.vehicle);
      setServiceHistory(result.service_history || []);
    } catch (err: any) {
      setError(err.message || t.vehicle_not_found);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-lg mx-auto px-4 py-6 pb-24 space-y-4">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-16 w-full" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 bg-white rounded-2xl p-4 border border-gray-100">
              <Skeleton className="w-11 h-11 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (unassigned) {
    const isGarageUser =
      user && (user.role === 'GARAGE_OWNER' || user.role === 'GARAGE_STAFF' || user.role === 'ADMIN');
    return (
      <div className="page-container">
        <div className="card text-center py-10">
          <div className="text-5xl mb-3">📄</div>
          <h1 className="text-xl font-bold mb-2">{t.sticker_not_activated}</h1>
          <p className="text-gray-500 mb-4">{t.sticker_not_activated_message}</p>
          <p className="text-xs font-mono text-gray-400 mb-6">ID: {publicId}</p>

          {isGarageUser ? (
            <button
              onClick={() => navigate(`/activate/${publicId}`)}
              className="btn-primary w-full"
            >
              🚗 {t.activate_to_register}
            </button>
          ) : (
            <Link to="/" className="btn-primary inline-block">{t.home}</Link>
          )}
        </div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-5xl mb-4">🔍</div>
          <h1 className="text-xl font-bold mb-2">{t.vehicle_not_found}</h1>
          <p className="text-gray-500 mb-6">{error}</p>
          <Link to="/" className="btn-primary inline-block">{t.home}</Link>
        </div>
      </div>
    );
  }

  const latestService = serviceHistory[0];
  const nextMileage = latestService?.next_service_mileage;
  const nextDate = latestService?.next_service_date;

  return (
    <div className="page-container">
      {/* Vehicle Header */}
      <div className="card mb-6 bg-gradient-to-br from-primary-600 to-primary-700 text-white">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">
            🚗
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold">{vehicle.make || ''} {vehicle.model}</h1>
            <p className="text-primary-100 font-mono tracking-wider">{vehicle.registration_number}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="bg-white/10 rounded-xl p-3">
            <div className="text-primary-200 text-xs">{t.year}</div>
            <div className="font-bold">{vehicle.year || '—'}</div>
          </div>
          <div className="bg-white/10 rounded-xl p-3">
            <div className="text-primary-200 text-xs">{t.current_mileage}</div>
            <div className="font-bold">{vehicle.current_mileage?.toLocaleString()} {t.km}</div>
          </div>
        </div>
      </div>

      {/* Next Service */}
      {(nextMileage || nextDate) && (
        <div className="card mb-6 border-l-4 border-accent-500">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">⏰</span>
            <h2 className="font-bold">{t.next_service}</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-2">
            {nextMileage && (
              <div>
                <div className="text-xs text-gray-500">{t.next_service_mileage}</div>
                <div className="font-semibold">{nextMileage?.toLocaleString()} {t.km}</div>
              </div>
            )}
            {nextDate && (
              <div>
                <div className="text-xs text-gray-500">{t.next_service_date}</div>
                <div className="font-semibold">{new Date(nextDate).toLocaleDateString()}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action buttons for logged-in garage users / admin */}
      {user && (user.role === 'GARAGE_OWNER' || user.role === 'GARAGE_STAFF') && (
        <div className="grid grid-cols-1 gap-3 mb-6">
          <button
            onClick={() => navigate(`/vehicle/${vehicle.id}/service/new`)}
            className="btn-primary"
          >
            + {t.add_service}
          </button>
        </div>
      )}

      {/* Admin-only print sticker */}
      {user && user.role === 'ADMIN' && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            onClick={() => navigate(`/vehicle/${vehicle.id}/service/new`)}
            className="btn-primary"
          >
            + {t.add_service}
          </button>
          <Link
            to={`/vehicle/${vehicle.id}/sticker`}
            className="btn-secondary text-center"
          >
            🖨️ {t.sticker_print}
          </Link>
        </div>
      )}

      {/* Customer Add Service */}
      {user && user.role === 'CUSTOMER' && (
        <button
          onClick={() => navigate(`/vehicle/${vehicle.id}/service/customer`)}
          className="btn-accent w-full mb-6"
        >
          + {t.customer_report}
        </button>
      )}

      {/* Service History */}
      <div>
        <h2 className="font-bold text-lg mb-4">{t.service_history_title}</h2>

        {serviceHistory.length === 0 ? (
          <div className="card text-center py-8">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-gray-500">{t.no_services_yet}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {serviceHistory.map((record) => {
              const isVerified = record.verification_status === 'VERIFIED_GARAGE';
              const isCustomer = record.verification_status === 'CUSTOMER_REPORTED';
              const items = typeof record.service_items === 'string'
                ? JSON.parse(record.service_items)
                : record.service_items || [];

              return (
                <div key={record.id} className="card">
                  {/* Status badge */}
                  <div className="flex items-center justify-between mb-3">
                    <span className={isVerified ? 'badge-verified' : isCustomer ? 'badge-customer' : 'badge-pending'}>
                      {isVerified ? '🟢 Verified Garage' : isCustomer ? '🟡 Customer Reported' : '⏳ Pending'}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(record.service_date).toLocaleDateString('en-GB', {
                        day: '2-digit', month: 'short', year: 'numeric',
                      })}
                    </span>
                  </div>

                  {/* Service items */}
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {items.map((item: string) => (
                      <span key={item} className="bg-gray-100 text-gray-700 px-2 py-1 rounded-lg text-xs font-medium">
                        {SERVICE_TYPE_ICONS[item as keyof typeof SERVICE_TYPE_ICONS]}{' '}
                        {t[item as keyof typeof t] || item}
                      </span>
                    ))}
                  </div>

                  {/* Mileage */}
                  <div className="text-sm text-gray-600">
                    📍 {record.mileage?.toLocaleString()} {t.km}
                  </div>

                  {/* Garage */}
                  {record.garage_name && (
                    <div className="text-sm text-gray-500 mt-1">
                      🔧 {record.garage_name}
                      {isVerified && record.garage_verified && (
                        <span className="text-green-600 ml-1">✓</span>
                      )}
                    </div>
                  )}

                  {/* Notes */}
                  {record.notes && (
                    <div className="text-sm text-gray-500 mt-2 italic">
                      "{record.notes}"
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Back */}
      <div className="mt-6">
        <button onClick={() => navigate(-1)} className="text-gray-500 text-sm">
          ← {t.back}
        </button>
      </div>
    </div>
  );
}
