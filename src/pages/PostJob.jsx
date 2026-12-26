import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { Banner, ErrorNote, Field, Layout, Loading, useGeolocation } from '../components';
import { localDateTimeValue } from '../format';

export default function PostJob() {
  const geo = useGeolocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    requirements: '',
    payAmount: '',
    startTime: '',
    durationHours: '4',
    address: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!geo.loc) return;
    setBusy(true);
    setError('');
    try {
      const job = await api('/api/jobs', {
        method: 'POST',
        body: {
          title: form.title.trim(),
          description: form.description.trim(),
          requirements: form.requirements.trim(),
          payAmount: Number(form.payAmount),
          startTime: new Date(form.startTime).toISOString(),
          durationHours: Number(form.durationHours),
          address: form.address.trim(),
          location: geo.loc,
        },
      });
      navigate(`/owner/jobs/${job._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Layout>
      <h1>Post a job</h1>
      <p className="lede">Post any short job, from a home move to a busy shop. One worker is paid the amount below; payment stays offline.</p>
      {geo.locating && <Loading />}
      {!geo.locating && geo.error && <ErrorNote message={geo.error} onRetry={geo.retry} />}
      {geo.loc && (
        <>
          <Banner message={error} />
          <form className="card form" onSubmit={onSubmit}>
            <Field label="Title">
              <input value={form.title} onChange={(e) => setField('title', e.target.value)} required maxLength={80} />
            </Field>
            <Field label="Description">
              <textarea value={form.description} onChange={(e) => setField('description', e.target.value)} required rows={3} />
            </Field>
            <Field label="Requirements (optional)">
              <textarea
                value={form.requirements}
                onChange={(e) => setField('requirements', e.target.value)}
                placeholder="List experience, equipment, or documents the worker needs to bring."
                maxLength={2000}
                rows={3}
              />
            </Field>
            <Field label="Pay (INR, total)">
              <input inputMode="decimal" min="1" step="1" type="number" value={form.payAmount} onChange={(e) => setField('payAmount', e.target.value)} required />
            </Field>
            <Field label="Start">
              <input type="datetime-local" min={localDateTimeValue(new Date())} value={form.startTime} onChange={(e) => setField('startTime', e.target.value)} required />
            </Field>
            <Field label="Duration (hours)">
              <select value={form.durationHours} onChange={(e) => setField('durationHours', e.target.value)}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((hours) => (
                  <option key={hours} value={hours}>{hours}</option>
                ))}
              </select>
            </Field>
            <Field label="Address">
              <input value={form.address} onChange={(e) => setField('address', e.target.value)} required />
            </Field>
            <p className="meta">Location captured: {geo.loc.lat.toFixed(5)}, {geo.loc.lng.toFixed(5)}</p>
            <button className="btn" type="submit" disabled={busy}>{busy ? 'Posting…' : 'Post job'}</button>
          </form>
        </>
      )}
    </Layout>
  );
}
