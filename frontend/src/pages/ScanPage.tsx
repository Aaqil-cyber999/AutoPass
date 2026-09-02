import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';

export default function ScanPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [manualId, setManualId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [useScanner, setUseScanner] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const isGarageUser =
    !!user && (user.role === 'GARAGE_OWNER' || user.role === 'GARAGE_STAFF' || user.role === 'ADMIN');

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
        // Start scanning loop
        scanLoop();
      }
    } catch (err) {
      setError('Camera access denied. Please enter the QR code manually.');
      setUseScanner(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setUseScanner(false);
  };

  const scanLoop = async () => {
    // Simple QR scan using BarcodeDetector API if available
    if ('BarcodeDetector' in window) {
      const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
      const scan = async () => {
        if (!videoRef.current || !useScanner) return;
        try {
          const barcodes = await detector.detect(videoRef.current);
          if (barcodes.length > 0) {
            const value = barcodes[0].rawValue;
            // Extract public_id from URL like /vehicle/XXXX or full URL
            const match = value.match(/\/vehicle\/([A-Z0-9]+)/i);
            if (match) {
              await lookupVehicle(match[1]);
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

  const lookupVehicle = async (publicId: string) => {
    setError('');
    setLoading(true);
    try {
      const result = await api.getVehicleByPublicId(publicId.toUpperCase());
      if (result.kind === 'UNASSIGNED') {
        // Blank pre-printed sticker -- show the activation page
        navigate(`/vehicle/${publicId.toUpperCase()}`);
      } else if (result.vehicle) {
        if (isGarageUser) {
          // Mechanic flow: straight into service entry, no browsing needed
          navigate(`/vehicle/${result.vehicle.id}/service/new`);
        } else {
          navigate(`/vehicle/${result.vehicle.public_id}`);
        }
      } else {
        setError(t.vehicle_not_found);
      }
    } catch (err: any) {
      setError(err.message || t.vehicle_not_found);
    } finally {
      setLoading(false);
    }
  };

  const handleManualLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualId.trim()) return;
    // Try as public_id first, then as registration number
    const cleanId = manualId.trim().toUpperCase();
    await lookupVehicle(cleanId);
  };

  return (
    <div className="page-container">
      <button onClick={() => navigate(-1)} className="mb-4 text-gray-500 text-sm">
        ← {t.back}
      </button>

      <h1 className="text-2xl font-bold mb-6">{t.scan_vehicle}</h1>

      {/* Camera Scanner */}
      {useScanner ? (
        <div className="mb-6">
          <div className="relative bg-black rounded-2xl overflow-hidden">
            <video
              ref={videoRef}
              className="w-full aspect-[4/3] object-cover"
              playsInline
              muted
            />
            {/* Scan overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 border-2 border-white/60 rounded-2xl" />
            </div>
          </div>
          <p className="text-center text-sm text-gray-500 mt-3">{t.qr_scan_instruction}</p>
          <button
            onClick={stopCamera}
            className="btn-secondary w-full mt-4"
          >
            {t.cancel}
          </button>
        </div>
      ) : (
        <>
          {/* Camera button */}
          <button
            onClick={startCamera}
            className="btn-primary w-full mb-6 flex items-center justify-center gap-2 py-5 text-lg"
          >
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
            Open Camera
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-sm text-gray-400">or enter manually</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Manual Entry */}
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
              disabled={loading || !manualId.trim()}
              className="btn-primary w-full mt-4"
            >
              {loading ? t.loading : t.search}
            </button>
          </form>
        </>
      )}

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl mt-4 text-sm font-medium">
          {error}
        </div>
      )}
    </div>
  );
}
