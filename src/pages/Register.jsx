import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth';
import { Banner, Field, Layout, Loading } from '../components';

export default function Register() {
  const { user, loading, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState(() => searchParams.get('role') === 'owner' ? 'owner' : 'worker');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    password: '',
    shopName: '',
    shopType: '',
  });
  const [hirerType, setHirerType] = useState('individual');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return <Layout><Loading /></Layout>;
  if (user) return <Navigate to={user.role === 'owner' ? '/owner/jobs' : '/worker/jobs'} replace />;

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const body = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      password: form.password,
      role,
    };
    if (role === 'owner') {
      body.hirerType = hirerType;
      if (hirerType === 'business') {
        body.shopName = form.shopName.trim();
        if (form.shopType.trim()) body.shopType = form.shopType.trim();
      }
    }
    try {
      const account = await register(body);
      navigate(account.role === 'owner' ? '/owner/jobs' : '/worker/jobs');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Layout>
      <div className="auth-layout register-layout">
        <section className="auth-story">
          <p className="eyebrow">GOOD PEOPLE, GOOD WORK</p>
          <h2>Start with one good connection.</h2>
          <p>EXTRA HANDS brings nearby workers together with people and businesses that need a hand.</p>
          <ul className="auth-points">
            <li><span>✓</span> Pick the account that suits you</li>
            <li><span>✓</span> Share only the details you need</li>
            <li><span>✓</span> Get started in a few minutes</li>
          </ul>
          <div className="auth-story-note"><p>A little help can make a busy day feel lighter.</p></div>
        </section>
        <section className="auth-card">
          <div className="auth-heading">
            <p className="eyebrow">LET’S GET YOU STARTED</p>
            <h1>Create your account</h1>
            <p>Choose how you’d like to use EXTRA HANDS.</p>
          </div>
          <Banner message={error} />
          <form className="form" onSubmit={onSubmit}>
            <div className="role-pick" data-role={role} aria-label="Account type">
              <label className={role === 'worker' ? 'picked' : ''}>
                <input type="radio" name="role" value="worker" checked={role === 'worker'} onChange={() => setRole('worker')} />
                <span><strong>Find work</strong><small>I’m looking for a shift</small></span>
              </label>
              <label className={role === 'owner' ? 'picked' : ''}>
                <input type="radio" name="role" value="owner" checked={role === 'owner'} onChange={() => setRole('owner')} />
                <span><strong>Hire help</strong><small>For a personal task or a business</small></span>
              </label>
            </div>
            <Field label="Name">
              <input autoComplete="name" placeholder="Your name" value={form.name} onChange={(e) => setField('name', e.target.value)} required />
            </Field>
            <Field label="Phone number">
              <input inputMode="numeric" autoComplete="tel" pattern="\d{10}" maxLength={10} placeholder="10-digit phone number" value={form.phone} onChange={(e) => setField('phone', e.target.value)} required />
            </Field>
            <Field label="Password">
              <input type="password" autoComplete="new-password" minLength={6} placeholder="At least 6 characters" value={form.password} onChange={(e) => setField('password', e.target.value)} required />
            </Field>
            {role === 'owner' && (
              <div className="shop-fields">
                <Field label="Who is hiring?">
                  <select value={hirerType} onChange={(e) => setHirerType(e.target.value)}>
                    <option value="individual">I’m hiring as an individual</option>
                    <option value="business">I’m hiring for a shop or business</option>
                  </select>
                </Field>
                {hirerType === 'business' && (
                  <>
                    <Field label="Shop or business name">
                      <input placeholder="Your shop or business name" value={form.shopName} onChange={(e) => setField('shopName', e.target.value)} required />
                    </Field>
                    <Field label="Business type (optional)">
                      <input placeholder="Any type of business" value={form.shopType} onChange={(e) => setField('shopType', e.target.value)} maxLength={80} />
                    </Field>
                  </>
                )}
              </div>
            )}
            <button className="btn auth-submit" type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create account'} <span aria-hidden="true">→</span></button>
          </form>
          <p className="switch">Already registered? <Link to="/login">Log in</Link></p>
        </section>
      </div>
    </Layout>
  );
}
