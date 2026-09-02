import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { api } from '../lib/api';

const CAR_MAKES = [
  'Toyota', 'Honda', 'Suzuki', 'Nissan', 'Mitsubishi', 'Mazda',
  'Hyundai', 'Kia', 'BMW', 'Mercedes', 'Other',
];

const COMMON_MODELS: Record<string, string[]> = {
  Toyota: ['Aqua', 'Prius', 'Vitz', 'Corolla', 'Camry', 'Harrier', 'Land Cruiser', 'Rush'],
  Honda: ['Fit', 'Civic', 'City', 'CR-V', 'Vezel', 'Stream', 'Freed'],
  Suzuki: ['Wagon R', 'Alto', 'Swift', 'Jimny', 'Celerio', 'Baleno'],
  Nissan: ['March', 'Note', 'Leaf', 'X-Trail', 'Serena', 'Tiida'],
  Mitsubishi: ['Lancer', 'Outlander', 'Pajero', 'Montero', 'Mirage'],
  Mazda: ['Demio', 'Axela', 'CX-5', 'CX-3', 'BT-50'],
  Hyundai: ['i10', 'i20', 'Tucson', 'Santa Fe'],
  Kia: ['Picanto', 'Sportage', 'Cerato', 'Sorento'],
};

type Step = 'scan' | 'details' | 'success';

export default function RegisterVehiclePage() {
  const { t } = useI18n();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>('scan');
  const [publicId, setPublicId] = useState('');
  const [formData, setFormData] = useState({
    registration_number: '',
    make: '',
    model: '',
    current_mileage: 0,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState<any>(null);

  // Scanner state
  const [useScanner, setUseScanner] = useState(false);
  const [manualId, setManualId] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      setUseScanner(true);
      setError('');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        scanLoop();
      }
    } catch (err) {
      setError('Camera access denied. Please enter the sticker ID manually.');
      setUseScanner(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setUseScanner(false);
  };

  const scanLoop = async () => {
    if ('BarcodeDetector' in window) {
      const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
      const scan = async () => {
        if (!videoRef.current || !useScanner) return;
        try {
          const barcodes = await detector.detect(videoRef.current);
          if (barcodes.length > 0) {
            const value = barcodes[0].rawValue;
            // Extract public_id from /vehicle/XXXX or bare sticker id
            const match = value.match(/\/vehicle\/([A-Z0-9]+)/i) || value.match(/^\s*([A-Z0-9]{6,10})\s*$/i);
            if (match) {
              await lookupSticker(match[1].toUpperCase());
              stopCamera();
              return;
            }
          }
        } catch {}
        if (useScanner) requestAnimationFrame(scan);
      };
      scan();
    }
  };

  const lookupSticker = async (id: string) => {
    setError('');
    setLoading(true);
    try {
      const result = await api.getVehicleByPublicId(id);
      if (result.kind === 'UNASSIGNED') {
        // Blank pre-built sticker -- eligible for registration
        setPublicId(id);
        setStep('details');
        return;
      }
      if (result.vehicle) {
        // Already registered -- go to the vehicle page
        navigate(`/vehicle/${result.vehicle.public_id}`);
        return;
      }
      setError('Sticker not found');
    } catch (err: any) {
      setError(err.message || 'Sticker not found');
    } finally {
      setLoading(false);
    }
  };

  const handleManualLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = manualId.trim().toUpperCase();
    if (!id) return;
    await lookupSticker(id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await api.activateQr(publicId, {
        registration_number: formData.registration_number,
        make: formData.make,
        model: formData.model,
        current_mileage: formData.current_mileage,
      });
      setRegistered(result.vehicle);
      setStep('success');
    } catch (err: any) {
      setError(err.message || t.error);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <div className="page-container">
        <div className="card text-center py-8">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="text-xl font-bold mb-2">Vehicle Registered!</h1>
          <p className="text-gray-500 mb-1">{registered.registration_number}</p>
          <p className="text-sm text-gray-400 mb-1">{registered.make} {registered.model}</p>
          <p className="text-xs mb-6">
            <span className="text-gray-400">Sticker ID: </span>
            <span className="font-mono font-bold text-primary-600">{publicId}</span>
          </p>

          <div className="space-y-3">
            <button
              onClick={() => navigate(`/vehicle/${registered.id}/service/new`)}
              className="btn-primary w-full"
            >
              + {t.add_service}
            </button>
            <button
              onClick={() => navigate(`/vehicle/${publicId}`)}
              className="btn-secondary w-full"
            >
              🚗 {t.vehicle}
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-gray-500 text-sm w-full"
            >
              ← {t.dashboard}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'details') {
    return (
      <div className="page-container">
        <button onClick={() => { setStep('scan'); stopCamera(); }} className="mb-4 text-gray-500 text-sm">
          ← {t.back}
        </button>

        {/* Registered sticker banner */}
        <div className="card mb-6 flex items-center gap-3 bg-gradient-to-r from-primary-50 to-fuchsia-50 border-primary-200">
          <div className="w-12 h-12 bg-white rounded-xl border border-gray-200 flex items-center justify-center shrink-0">
            <span className="text-lg">🎫</span>
          </div>
          <div className="flex-1">
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">
              Pre-built Sticker Scanned
            </div>
            <div className="font-mono font-extrabold text-primary-700 text-lg tracking-wider">
              {publicId}
            </div>
          </div>
          <span className="text-2xl text-green-500">✓</span>
        </div>

        <h1 className="text-2xl font-bold mb-1">{t.register_vehicle}</h1>
        <p className="text-sm text-gray-500 mb-6">Register this vehicle to the scanned sticker</p>

        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-xl mb-4 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">{t.registration_number}</label>
            <input
              type="text"
              value={formData.registration_number}
              onChange={(e) => setFormData({ ...formData, registration_number: e.target.value.toUpperCase() })}
              placeholder="e.g., WP CAB-1234"
              className="input-field uppercase tracking-wider text-center text-lg"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">{t.make}</label>
              <select
                value={formData.make}
                onChange={(e) => setFormData({ ...formData, make: e.target.value, model: '' })}
                className="input-field"
                required
              >
                <option value="">Select</option>
                {CAR_MAKES.map((make) => (
                  <option key={make} value={make}>{make}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">{t.model}</label>
              <select
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="input-field"
                required
                disabled={!formData.make}
              >
                <option value="">Select</option>
                {(COMMON_MODELS[formData.make] || []).map((model) => (
                  <option key={model} value={model}>{model}</option>
                ))}
                {formData.make && !COMMON_MODELS[formData.make] && (
                  <option value={formData.model}>{formData.model}</option>
                )}
              </select>
            </div>
          </div>

          <div>
            <div>
              <label className="label">{t.current_mileage}</label>
              <input
                type="number"
                value={formData.current_mileage || ''}
                onChange={(e) => setFormData({ ...formData, current_mileage: Number(e.target.value) })}
                placeholder="km"
                className="input-field text-center"
                min={0}
                required
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full mt-4">
            {loading ? t.loading : '✓ Register Vehicle'}
          </button>
        </form>
      </div>
    );
  }

  // Scan step
  return (
    <div className="page-container">
      <button onClick={() => navigate(-1)} className="mb-4 text-gray-500 text-sm">
        ← {t.back}
      </button>

      <h1 className="text-2xl font-bold mb-2">{t.register_vehicle}</h1>
      <p className="text-[15px] text-gray-500 mb-6">
        Scan the pre-built QR sticker on the vehicle to register it. Just like activating a SIM.
      </p>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-xl mb-4 text-sm font-medium">
          {error}
        </div>
      )}

      {useScanner ? (
        <div className="mb-6">
          <div className="relative bg-black rounded-2xl overflow-hidden">
            <video
              ref={videoRef}
              className="w-full aspect-[4/3] object-cover"
              playsInline
              muted
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 border-2 border-white/60 rounded-2xl" />
            </div>
          </div>
          <p className="text-center text-sm text-gray-500 mt-3">
            Point the camera at the sticker's QR code
          </p>
          <button onClick={stopCamera} className="btn-secondary w-full mt-4">
            {t.cancel}
          </button>
        </div>
      ) : (
        <>
          <button
            onClick={startCamera}
            className="btn-primary w-full mb-6 flex items-center justify-center gap-2 py-5 text-lg"
          >
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
            Scan QR Sticker
          </button>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-sm text-gray-400">or enter sticker ID</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <form onSubmit={handleManualLookup}>
            <label className="label">Sticker ID</label>
            <input
              type="text"
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
              placeholder="e.g., 8F29K4X8"
              className="input-field text-center text-lg tracking-wider uppercase"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-4"
            >
              {loading ? t.loading : 'Continue'}
            </button>
          </form>
        </>
      )}
    </div>
  );
}