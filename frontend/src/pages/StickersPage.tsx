import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import StickerGenerator from '../components/StickerGenerator';

export default function StickersPage() {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <div className="page-container no-print">
      <button onClick={() => navigate(-1)} className="mb-4 text-gray-500 text-sm">
        ← {t.back}
      </button>
      <h1 className="text-2xl font-bold mb-2">{t.print_stickers}</h1>
      <p className="text-sm text-gray-500 mb-6">
        Print blank stickers in advance, distribute to garages, and activate them by scanning (like a SIM card).
      </p>
      <StickerGenerator />
    </div>
  );
}