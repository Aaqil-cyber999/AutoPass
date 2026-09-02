import { useState } from 'react';
import { useI18n } from '../i18n';
import { api } from '../lib/api';

export default function StickerGenerator() {
  const { t } = useI18n();
  const [count, setCount] = useState(20);
  const [stickers, setStickers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generate = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.createQrBatch(count);
      setStickers(data.stickers);
    } catch (err: any) {
      setError(err.message || 'Could not generate stickers');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <div className="card mb-6">
        <label className="label">{t.sticker_count}</label>
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            max={200}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
            className="input-field text-center text-lg"
          />
          <button onClick={generate} disabled={loading} className="btn-primary whitespace-nowrap">
            {loading ? t.loading : t.generate_stickers}
          </button>
        </div>
        {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
      </div>

      {stickers.length > 0 && (
        <>
          <div className="card mb-6 flex items-center justify-between">
            <span className="text-sm font-semibold">
              {stickers.length} {t.sticker_count.toLowerCase()}
            </span>
            <button onClick={handlePrint} className="btn-primary">
              🖨️ Print
            </button>
          </div>

          <style>{`
            @media print {
              .no-print { display: none !important; }
              .blank-sheet { margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 10mm; }
              body { margin: 8mm; }
            }
            @page { margin: 8mm; }
          `}</style>

          <div className="blank-sheet">
            {stickers.map((s) => (
              <div
                key={s.id}
                className="bg-white border-2 border-gray-400 rounded-xl p-4 flex gap-3 break-inside-avoid"
              >
                <div className="flex flex-col items-center justify-center shrink-0">
                  {s.qr_url && <img src={s.qr_url} alt="QR" className="w-24 h-24" />}
                  <span className="text-[8px] text-gray-500 mt-1 font-mono">{s.public_id}</span>
                </div>
                <div className="flex-1 border-2 border-dashed border-gray-500 rounded-lg p-2 flex flex-col justify-center">
                  <div className="mb-3">
                    <div className="text-[9px] font-bold text-gray-700 tracking-wide">
                      {t.vehicle_number.toUpperCase()}
                    </div>
                    <div className="border-b border-gray-400 h-5" />
                  </div>
                  <div>
                    <div className="text-[9px] font-bold text-gray-700 tracking-wide">
                      {t.next_service.toUpperCase()}
                    </div>
                    <div className="border-b border-gray-400 h-5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}