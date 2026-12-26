import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, downloadFile } from '../api';
import { ApplicationDocuments, Banner, Empty, ErrorNote, Layout, Loading, Status } from '../components';
import { formatInr, formatWhen } from '../format';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    if (tick === 0) setLoading(true);
    api('/api/applications/mine')
      .then((data) => {
        if (!cancelled) {
          setApplications(data);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    const timer = setInterval(() => setTick((n) => n + 1), 15000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [tick]);

  async function withdraw(id) {
    setBusyId(id);
    setActionError('');
    try {
      await api(`/api/applications/${id}/withdraw`, { method: 'PATCH' });
      setTick((n) => n + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function downloadApplicationDocument(application, document) {
    setActionError('');
    try {
      await downloadFile(`/api/applications/${application._id}/documents/${document._id}`, document.fileName);
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <Layout>
      <h1>My applications</h1>
      <p className="lede">Status refreshes every 15 seconds.</p>
      <Banner message={actionError} />
      {loading && <Loading />}
      {!loading && error && <ErrorNote message={error} onRetry={() => setTick((n) => n + 1)} />}
      {!loading && !error && applications.length === 0 && (
        <Empty>You have not applied yet.</Empty>
      )}
      {!loading && !error && applications.map((application) => (
        <article className="card" key={application._id}>
          <div className="row-between">
            <h2>
              <Link to={`/worker/jobs/${application.jobId}`}>{application.job?.title || 'Job'}</Link>
            </h2>
            <Status value={application.status} />
          </div>
          {application.job && (
            <>
              <p className="pay">{formatInr(application.job.payAmount)}</p>
              <p className="meta">
                {formatWhen(application.job.startTime)} · {application.job.durationHours} h · job {application.job.status}
              </p>
              <p className="meta">{application.job.address}</p>
            </>
          )}
          {application.job?.owner?.phone && (
            <p className="contact">
              {application.job.owner.name} · {application.job.owner.phone}
            </p>
          )}
          <ApplicationDocuments
            documents={application.documents}
            onDownload={(document) => downloadApplicationDocument(application, document)}
          />
          {application.status === 'pending' && (
            <button className="btn btn-danger" type="button" disabled={busyId === application._id} onClick={() => withdraw(application._id)}>
              Withdraw
            </button>
          )}
        </article>
      ))}
    </Layout>
  );
}
