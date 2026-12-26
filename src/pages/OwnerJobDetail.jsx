import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, downloadFile } from '../api';
import { ApplicationDocuments, Banner, Empty, ErrorNote, JobSummary, Layout, Loading, Status } from '../components';
import { formatWhen } from '../format';

export default function OwnerJobDetail() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load(silent) {
      if (!silent) setLoading(true);
      try {
        const [nextJob, nextApplications] = await Promise.all([
          api(`/api/jobs/${id}`),
          api(`/api/jobs/${id}/applications`),
        ]);
        if (!cancelled) {
          setJob(nextJob);
          setApplications(nextApplications);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load(false);
    const timer = setInterval(() => load(true), 15000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [id]);

  async function act(path, method = 'PATCH') {
    setBusy(true);
    setActionError('');
    try {
      await api(path, { method });
      const [nextJob, nextApplications] = await Promise.all([
        api(`/api/jobs/${id}`),
        api(`/api/jobs/${id}/applications`),
      ]);
      setJob(nextJob);
      setApplications(nextApplications);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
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

  const firstPending = applications.find((item) => item.status === 'pending');
  const started = job ? new Date(job.startTime) <= new Date() : false;

  return (
    <Layout>
      {loading && <Loading />}
      {!loading && error && <ErrorNote message={error} onRetry={() => window.location.reload()} />}
      {job && !error && (
        <>
          <JobSummary job={job} />
          {job.assignedWorker && (
            <p className="contact">
              Assigned to {job.assignedWorker.name}
              {job.assignedWorker.phone ? ` · ${job.assignedWorker.phone}` : ''}
            </p>
          )}
          <Banner message={actionError} />
          <div className="btn-row">
            {job.status === 'filled' && (
              <button className="btn" type="button" disabled={busy || !started} onClick={() => act(`/api/jobs/${id}/complete`)}>
                {started ? 'Mark completed' : 'Complete after start'}
              </button>
            )}
            {(job.status === 'open' || job.status === 'filled') && (
              <button
                className="btn btn-danger"
                type="button"
                disabled={busy}
                onClick={() => {
                  if (window.confirm('Cancel this job?')) act(`/api/jobs/${id}/cancel`);
                }}
              >
                Cancel job
              </button>
            )}
          </div>
          <h2>Applicants</h2>
          <p className="meta">Review uploaded documents against the requirements before you approve or reject an applicant.</p>
          {job.status === 'open' && started && <p className="meta">This job has started, so it can no longer be filled.</p>}
          {applications.length === 0 && <Empty>No one has applied yet.</Empty>}
          <ol className="queue">
            {applications.map((application, index) => {
              const isFirst = firstPending && application._id === firstPending._id && job.status === 'open' && !started;
              return (
                <li className="card" key={application._id}>
                  <div className="row-between">
                    <strong>{index + 1}. {application.worker?.name || 'Worker'}</strong>
                    <Status value={application.status} />
                  </div>
                  <p className="meta">Applied {formatWhen(application.appliedAt)}</p>
                  {application.worker?.phone && <p className="contact">Phone {application.worker.phone}</p>}
                  <ApplicationDocuments
                    documents={application.documents}
                    onDownload={(document) => downloadApplicationDocument(application, document)}
                    emptyMessage="No documents uploaded."
                  />
                  {isFirst && <p className="first">First in line</p>}
                  {isFirst && (
                    <div className="btn-row">
                      <button className="btn" type="button" disabled={busy} onClick={() => act(`/api/applications/${application._id}/approve`)}>
                        Approve
                      </button>
                      <button className="btn btn-danger" type="button" disabled={busy} onClick={() => act(`/api/applications/${application._id}/reject`)}>
                        Reject
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </Layout>
  );
}
