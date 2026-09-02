import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { api } from '../lib/api';

const DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mullaitivu',
  'Vavuniya', 'Mannar', 'Trincomalee', 'Batticaloa', 'Ampara', 'Kurunegala',
  'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla', 'Monaragala', 'Ratnapura',
  'Kegalle', 'Bandarawela',
];

export default function GarageRegisterPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    owner_name: '',
    phone: '',
    email: '',
    address: '',
    district: '',
    preferred_language: 'en',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.registerGarage(formData);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || t.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <button onClick={() => navigate(-1)} className="mb-4 text-gray-500 text-sm">
        ← {t.back}
      </button>

      <h1 className="text-2xl font-bold mb-6">{t.register_garage}</h1>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-xl mb-4 text-sm font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">{t.garage_name_label}</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="label">{t.owner_name}</label>
          <input
            type="text"
            value={formData.owner_name}
            onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="label">{t.phone}</label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="input-field"
            placeholder="+94"
            required
          />
        </div>

        <div>
          <label className="label">{t.email} ({t.optional})</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="label">{t.address} ({t.optional})</label>
          <input
            type="text"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="label">{t.district}</label>
          <select
            value={formData.district}
            onChange={(e) => setFormData({ ...formData, district: e.target.value })}
            className="input-field"
          >
            <option value="">Select District</option>
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">{t.preferred_language}</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: 'en', label: t.english },
              { value: 'si', label: t.sinhala },
              { value: 'ta', label: t.tamil },
            ].map((lang) => (
              <button
                key={lang.value}
                type="button"
                onClick={() => setFormData({ ...formData, preferred_language: lang.value })}
                className={`py-3 px-2 rounded-xl border-2 text-sm font-medium transition-all ${
                  formData.preferred_language === lang.value
                    ? 'border-primary-500 bg-primary-50 text-primary-600'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full mt-4">
          {loading ? t.loading : t.register_garage}
        </button>
      </form>
    </div>
  );
}
