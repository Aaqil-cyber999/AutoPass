import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../i18n';
import { FormSkeleton } from '../components/Skeleton';

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [skeleton, setSkeleton] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setSkeleton(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || t.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="text-3xl">🚗</span>
              <span className="font-bold text-2xl text-primary-600">AutoPass</span>
            </Link>
          </div>

          <div className="card">
            {skeleton ? (
              <FormSkeleton lines={2} />
            ) : (
              <>
                <h1 className="text-2xl font-bold text-center mb-6">{t.login_title}</h1>

                {error && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-xl mb-4 text-sm font-medium">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="label">{t.email_label}</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-field"
                      required
                      autoComplete="email"
                    />
                  </div>

                  <div>
                    <label className="label">{t.password}</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-field"
                      required
                      autoComplete="current-password"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full"
                  >
                    {loading ? t.loading : t.login_button}
                  </button>
                </form>
              </>
            )}
          </div>

          <p className="text-center mt-6 text-gray-600">
            {t.no_account}{' '}
            <Link to="/register" className="text-primary-500 font-semibold hover:underline">
              {t.register_button}
            </Link>
          </p>

          {/* Demo credentials hint */}
          <div className="mt-8 card bg-gray-50">
            <p className="text-xs font-medium text-gray-500 mb-2">Demo Credentials:</p>
            <div className="space-y-1 text-xs text-gray-600">
              <p><strong>Admin:</strong> admin@vsp.lk</p>
              <p><strong>Garage:</strong> abc.garage@example.com</p>
              <p><strong>Customer:</strong> owner1@example.com</p>
              <p className="text-gray-400">Password: any 6+ chars</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
