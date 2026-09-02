import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { api } from '../lib/api';
import { PageSkeleton } from '../components/Skeleton';

export default function StickerPrintPage() {
  const { vehicleId } = useParams<{ vehicleId: string }>();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState<any>(null);
  const [qrData, setQrData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadData();
  }, [vehicleId]);

  const loadData = async () => {
    try {
      const vehicleResult = await api.getVehicle(vehicleId!);
      setVehicle(vehicleResult.vehicle);
      const qrResult = await api.getQR(vehicleId!);
      setQrData(qrResult);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <PageSkeleton />;
  }

  if (!vehicle || !qrData) {
    return (
      <div className="page-container text-center py-12">
        <p>Vehicle or QR data not found</p>
        <button onClick={() => navigate(-1)} className="btn-primary mt-4">{t.back}</button>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="no-print">
        <button onClick={() => navigate(-1)} className="mb-4 text-gray-500 text-sm">
          ← {t.back}
        </button>
        <h1 className="text-2xl font-bold mb-6">{t.sticker_print}</h1>
      </div>

      {/* Print Button */}
      <div className="no-print mb-6">
        <button onClick={handlePrint} className="btn-primary w-full">
          🖨️ Print Sticker
        </button>
      </div>

      {/* Sticker Preview */}
      <div className="flex justify-center">
        <div ref={printRef} className="print-area">
          <div className="bg-white border-2 border-gray-300 rounded-2xl p-6 max-w-[280px] mx-auto shadow-lg">
            {/* Garage Name */}
            <div className="text-center text-[10px] text-gray-500 font-semibold tracking-wider mb-1">
              DIGITAL SERVICE PASSPORT
            </div>

            {/* Vehicle Info */}
            <div className="text-center mb-3">
              <div className="text-sm font-bold text-gray-900">
                {vehicle.make} {vehicle.model}
              </div>
              <div className="font-mono text-lg font-bold text-primary-600 tracking-wider">
                {vehicle.registration_number}
              </div>
            </div>

            {/* Mileage & Next Service */}
            <div className="grid grid-cols-2 gap-2 mb-3 text-[10px]">
              <div className="bg-gray-100 rounded-lg p-2 text-center">
                <div className="text-gray-500">{t.current_mileage}</div>
                <div className="font-bold text-xs">{vehicle.current_mileage?.toLocaleString()} {t.km}</div>
              </div>
              <div className="bg-accent-50 rounded-lg p-2 text-center">
                <div className="text-gray-500">{t.next_service}</div>
                <div className="font-bold text-xs text-accent-600">
                  {vehicle.current_mileage ? `${(vehicle.current_mileage + 5000).toLocaleString()} ${t.km}` : '—'}
                </div>
              </div>
            </div>

            {/* QR Code */}
            <div className="bg-gray-50 rounded-xl p-3 mb-2">
              {qrData.qr_url && (
                <img src={qrData.qr_url} alt="QR Code" className="w-32 h-32 mx-auto" />
              )}
            </div>

            {/* Footer */}
            <div className="text-center text-[8px] text-gray-400">
              Scan for Digital Service History
            </div>
            <div className="text-center text-[8px] text-gray-300 mt-1">
              vsp.lk
            </div>
          </div>
        </div>
      </div>

      {/* Multiple copies option */}
      <div className="no-print mt-6">
        <p className="text-sm text-gray-500 text-center mb-2">Print multiple copies for your label printer</p>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={handlePrint} className="btn-secondary text-sm">
            1x Sticker
          </button>
          <button
            onClick={() => {
              const content = printRef.current;
              if (content) {
                const printWindow = window.open('', '_blank');
                if (printWindow) {
                  printWindow.document.write(`
                    <html><head><title>QR Stickers</title>
                    <style>
                      body { font-family: sans-serif; }
                      .sticker { border: 2px solid #ccc; border-radius: 16px; padding: 24px; max-width: 260px; margin: 20px auto; page-break-after: always; }
                      .sticker img { width: 128px; height: 128px; margin: 0 auto; display: block; }
                    </style></head><body>
                  `);
                  for (let i = 0; i < 4; i++) {
                    printWindow.document.write(`<div class="sticker">${content.innerHTML}</div>`);
                  }
                  printWindow.document.write('</body></html>');
                  printWindow.document.close();
                  printWindow.print();
                }
              }
            }}
            className="btn-secondary text-sm"
          >
            4x on A4
          </button>
        </div>
      </div>
    </div>
  );
}
