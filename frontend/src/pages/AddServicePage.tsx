import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { api } from '../lib/api';
import { SERVICE_TYPES, SERVICE_TYPE_ICONS } from '../../../shared/types';
import { FormSkeleton, Skeleton } from '../components/Skeleton';

export default function AddServicePage() {
  const { vehicleId } = useParams<{ vehicleId: string }>();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [customItem, setCustomItem] = useState('');
  const [mileage, setMileage] = useState('');
  const [nextMileage, setNextMileage] = useState('');
  const [nextDate, setNextDate] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (vehicleId) loadVehicle();
  }, [vehicleId]);

  const loadVehicle = async () => {
    try {
      const result = await api.getVehicle(vehicleId!);
      setVehicle(result.vehicle);
      setMileage(String(result.vehicle.current_mileage));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = (item: string) => {
    setSelectedItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSave = async () => {
    if (!mileage || selectedItems.length === 0) {
      setError('Please enter mileage and select at least one service type');
      return;
    }
    if (selectedItems.includes('other') && !customItem.trim()) {
      setError('Please describe the other service type');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const serviceItems = selectedItems.includes('other')
        ? [...selectedItems.filter((i) => i !== 'other'), customItem.trim()]
        : selectedItems;
      await api.createService(vehicleId!, {
        mileage: Number(mileage),
        service_items: serviceItems,
        notes: notes || undefined,
        next_service_mileage: nextMileage ? Number(nextMileage) : undefined,
        next_service_date: nextDate || undefined,
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || t.error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-lg mx-auto px-4 py-6 pb-24 space-y-4">
          <Skeleton className="h-24 w-full" />
          <FormSkeleton lines={4} />
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="page-container">
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-xl font-bold mb-4">{t.service_saved}</h1>
          <div className="space-y-1 text-sm text-gray-500 mb-6">
            <p>{vehicle?.make} {vehicle?.model}</p>
            <p>{vehicle?.registration_number}</p>
            <p>{Number(mileage).toLocaleString()} {t.km}</p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate('/scan')}
              className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-lg"
            >
              📷 {t.scan_next_vehicle}
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-secondary w-full"
            >
              {t.dashboard}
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

      {/* Vehicle Info */}
      {vehicle && (
        <div className="card mb-6 bg-primary-50 border-primary-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">🚗</div>
            <div>
              <div className="font-bold">{vehicle.make} {vehicle.model}</div>
              <div className="text-sm text-gray-500 font-mono">{vehicle.registration_number}</div>
            </div>
          </div>
        </div>
      )}

      <h1 className="text-2xl font-bold mb-2">{t.new_service}</h1>
      <p className="text-gray-500 text-sm mb-6">{t.qr_scan_instruction}</p>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-xl mb-4 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* Mileage - BIG INPUT */}
        <div>
          <label className="label text-base font-bold">{t.mileage} ({t.km})</label>
          <input
            type="number"
            value={mileage}
            onChange={(e) => setMileage(e.target.value)}
            className="input-field text-center text-3xl font-bold py-4"
            placeholder="0"
            min={0}
            required
          />
        </div>

        {/* Service Types - Large Buttons */}
        <div>
          <label className="label text-base font-bold mb-3">{t.select_service_types}</label>
          <div className="grid grid-cols-2 gap-2">
            {SERVICE_TYPES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem(item)}
                className={`service-chip ${
                  selectedItems.includes(item) ? 'service-chip-selected' : 'service-chip-unselected'
                }`}
              >
                <span className="text-lg">{SERVICE_TYPE_ICONS[item]}</span>
                <span>{t[item as keyof typeof t] || item}</span>
              </button>
            ))}
          </div>
          {selectedItems.includes('other') && (
            <div className="mt-3">
              <label className="label">{t.other}</label>
              <input
                type="text"
                value={customItem}
                onChange={(e) => setCustomItem(e.target.value)}
                placeholder="Describe the service, e.g. Paint job"
                className="input-field"
                autoFocus
              />
            </div>
          )}
        </div>

        {/* Next Service Mileage */}
        <div>
          <label className="label">{t.next_service_mileage} ({t.optional})</label>
          <input
            type="number"
            value={nextMileage}
            onChange={(e) => setNextMileage(e.target.value)}
            className="input-field text-center text-lg"
            placeholder={`${Number(mileage || 0) + 5000}`}
            min={Number(mileage || 0)}
          />
        </div>

        {/* Next Service Date */}
        <div>
          <label className="label">{t.next_service_date} ({t.optional})</label>
          <input
            type="date"
            value={nextDate}
            onChange={(e) => setNextDate(e.target.value)}
            className="input-field"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="label">{t.notes} ({t.optional})</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="input-field resize-none h-20"
            placeholder="Any additional notes..."
          />
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving || !mileage || selectedItems.length === 0}
          className="btn-primary w-full py-5 text-lg"
        >
          {saving ? t.loading : `✅ ${t.save_service}`}
        </button>
      </div>
    </div>
  );
}
