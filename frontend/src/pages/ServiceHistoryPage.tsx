import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { api } from '../lib/api';
import { SERVICE_TYPE_ICONS } from '../../../shared/types';
import { ListSkeleton, Skeleton } from '../components/Skeleton';

export default function ServiceHistoryPage() {
  const { publicId } = useParams<{ publicId: string }>();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [correctionId, setCorrectionId] = useState<string | null>(null);
  const [correctionReason, setCorrectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (publicId) loadData();
  }, [publicId]);

  const loadData = async () => {
    try {
      const vehicleResult = await api.getVehicleByPublicId(publicId!);
      setVehicle(vehicleResult.vehicle);
      const historyResult = await api.getServiceHistory(vehicleResult.vehicle.id);
      setRecords(historyResult.records);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const submitCorrection = async () => {
    if (!correctionId || !correctionReason.trim()) return;
    setSubmitting(true);
    try {
      await api.requestCorrection(correctionId, correctionReason);
      setCorrectionId(null);
      setCorrectionReason('');
      alert('Correction request submitted');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-lg mx-auto px-4 py-6 pb-24 space-y-4">
          <Skeleton className="h-6 w-1/2" />
          <ListSkeleton rows={5} />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <button onClick={() => navigate(-1)} className="mb-4 text-gray-500 text-sm">
        ← {t.back}
      </button>

      {vehicle && (
        <div className="mb-6">
          <h1 className="text-xl font-bold">{vehicle.make} {vehicle.model}</h1>
          <p className="text-gray-500 font-mono">{vehicle.registration_number}</p>
        </div>
      )}

      <h2 className="font-bold text-lg mb-4">{t.service_history_title}</h2>

      {records.length === 0 ? (
        <div className="card text-center py-8">
          <p className="text-gray-500">{t.no_services_yet}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((record) => {
            const isVerified = record.verification_status === 'VERIFIED_GARAGE';
            const isCustomer = record.verification_status === 'CUSTOMER_REPORTED';
            const items = typeof record.service_items === 'string'
              ? JSON.parse(record.service_items) : record.service_items || [];

            return (
              <div key={record.id} className="card">
                <div className="flex items-center justify-between mb-2">
                  <span className={isVerified ? 'badge-verified' : 'badge-customer'}>
                    {isVerified ? '🟢 Verified' : '🟡 Customer Reported'}
                  </span>
                  <span className="text-sm text-gray-500">
                    {new Date(record.service_date).toLocaleDateString('en-GB', {
                      day: '2-digit', month: 'short', year: 'numeric',
                    })}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1 mb-2">
                  {items.map((item: string) => (
                    <span key={item} className="bg-gray-100 px-2 py-0.5 rounded text-xs">
                      {SERVICE_TYPE_ICONS[item as keyof typeof SERVICE_TYPE_ICONS]} {item}
                    </span>
                  ))}
                </div>

                <div className="text-sm text-gray-600">
                  📍 {record.mileage?.toLocaleString()} {t.km}
                </div>

                {record.garage_name && (
                  <div className="text-sm text-gray-500">🔧 {record.garage_name}</div>
                )}

                {record.notes && (
                  <div className="text-sm text-gray-400 mt-1 italic">"{record.notes}"</div>
                )}

                {/* Correction Request */}
                <button
                  onClick={() => setCorrectionId(correctionId === record.id ? null : record.id)}
                  className="text-xs text-gray-400 mt-2 hover:text-gray-600"
                >
                  {t.report_error}
                </button>

                {correctionId === record.id && (
                  <div className="mt-2 p-3 bg-gray-50 rounded-xl">
                    <input
                      type="text"
                      value={correctionReason}
                      onChange={(e) => setCorrectionReason(e.target.value)}
                      placeholder="What's wrong with this record?"
                      className="input-field text-sm py-2 mb-2"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={submitCorrection}
                        disabled={submitting || !correctionReason.trim()}
                        className="btn-primary text-sm py-2 flex-1"
                      >
                        Submit
                      </button>
                      <button
                        onClick={() => { setCorrectionId(null); setCorrectionReason(''); }}
                        className="btn-secondary text-sm py-2 flex-1"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
