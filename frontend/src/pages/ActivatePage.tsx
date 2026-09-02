import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { Skeleton } from '../components/Skeleton';

export default function ActivatePage() {
  const { publicId } = useParams<{ publicId: string }>();
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [qrUrl, setQrUrl] = useState('');
  const [registered, setRegistered] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [registrationNumber, setRegistrationNumber] = useState('');
  const [model, setModel] = useState('');
  const [currentMileage, setCurrentMileage] = useState('');

  const canActivate =
    !!user &&
    (user.role === 'GARAGE_OWNER' || user.role === 'GARAGE_STAFF' || user.role === 'ADMIN');

  useEffect(() => {
    load();
  }, [publicId]);

  const load = async () => {
    try {
      const tag = await api.getTagQR(publicId!);
      setQrUrl(tag.qr_url);
      const result = await api.getVehicleByPublicId(publicId!.toUpperCase());
      if (result.vehicle) {
        // Already bound to a vehicle -- go straight there
        navigate(`/vehicle/${publicId}`, { replace: true });
        return;
      }
      if (result.kind !== 'UNASSIGNED') {
        setError(t.vehicle_not_found);
      }
    } catch (err: any) {
      setError(err.message || t.vehicle_not_found);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canActivate) return;
    setSaving(true);
    setError('');
    try {
      const result = await api.activateQr(publicId!.toUpperCase(), {
        registration_number: registrationNumber.trim().toUpperCase(),
        model: model.trim(),
        current_mileage: Number(currentMileage) || 0,
      });
      setRegistered(result.vehicle);
    } catch (err: any) {
      setError(err.message || 'Could not register vehicle');
    } finally {
      setSaving(false);
    }
  };

  // Success screen after activation
  if (registered) {
    return (
      <div className="page-container">
        <div className="card text-center py-10">
          <div className="text-5xl mb-3">✅</div>
          <h1 className="text-xl font-bold mb-4">{t.registration_success}</h1>
          <div className="mb-6">
            <div className="font-bold text-lg">{registered.model || '—'}</div>
            <div className="font-mono tracking-wider text-primary-600">
              {registered.registration_number}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Link to={`/vehicle/${publicId}`} className="btn-secondary w-full text-center">
              🚗 {t.vehicle}
            </Link>
            <button
              onClick={() => navigate(`/vehicle/${publicId}/service/new`)}
              className="btn-primary w-full"
            >
              + {t.add_service}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <button onClick={() => navigate(-1)} className="mb-4 text-gray-500 text-sm">
        ← {t.back}
      </button>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-6 w-1/2" />
          <div className="card space-y-4">
            <Skeleton className="h-28 w-full" />
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[48px] w-full" />
            ))}
            <Skeleton className="h-[52px] w-full" />
          </div>
        </div>
      ) : error ? (
        <div className="card text-center py-10 text-red-600">{error}</div>
      ) : (
        <>
          <h1 className="text-2xl font-bold mb-6">{t.activate_sticker}</h1>

          {/* Sticker preview */}
          <div className="card mb-6 p-4">
            <div className="flex gap-3">
              <div className="shrink-0 bg-white border border-gray-300 rounded-xl p-3">
                {qrUrl && <img src={qrUrl} alt="QR" className="w-20 h-20" />}
                <div className="text-center text-[9px] font-mono text-gray-500 mt-1">
                  {publicId}
                </div>
              </div>
              <div className="flex-1 border-2 border-dashed border-gray-500 rounded-xl p-2 flex flex-col justify-center">
                <div className="text-[9px] font-bold text-gray-500">{t.vehicle_number.toUpperCase()}</div>
                <div className="border-b border-gray-400 h-5 mb-2" />
                <div className="text-[9px] font-bold text-gray-500">{t.next_service.toUpperCase()}</div>
                <div className="border-b border-gray-400 h-5" />
              </div>
            </div>
          </div>

          {!canActivate ? (
            <div className="card text-center py-8">
              <div className="text-3xl mb-2">🔏</div>
              <p className="text-gray-600">{t.sticker_not_activated_message}</p>
              <Link to="/" className="btn-primary inline-block mt-4">{t.home}</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="card">
              <label className="label">{t.registration_number}</label>
              <input
                type="text"
                required
                autoCapitalize="characters"
                autoCorrect="off"
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value.toUpperCase())}
                placeholder="e.g., WP CAB-1234"
                className="input-field"
              />

              <label className="label mt-4">{t.model}</label>
              <input
                type="text"
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g., Aqua"
                className="input-field"
              />

              <label className="label mt-4">{t.odometer}</label>
              <input
                type="text"
                required
                inputMode="numeric"
                pattern="[0-9]*"
                value={currentMileage}
                onChange={(e) => setCurrentMileage(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="0"
                className="input-field"
              />

              {error && <p className="text-red-600 text-sm mt-3">{error}</p>}

              <button
                type="submit"
                disabled={saving || !registrationNumber || !model}
                className="btn-primary w-full mt-5"
              >
                {saving ? t.loading : t.activate_to_register}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}