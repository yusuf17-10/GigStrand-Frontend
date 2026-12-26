import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, downloadFile } from '../api';
import { ApplicationDocuments, Banner, JobSummary, Layout, Loading, ErrorNote, Status } from '../components';

const MAX_DOCUMENTS = 3;
const MAX_DOCUMENT_BYTES = 4 * 1024 * 1024;
const ALLOWED_DOCUMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

function readDocument(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.onload = () => {
      const value = String(reader.result || '');
      resolve({ fileName: file.name, mimeType: file.type, data: value.slice(value.indexOf(',') + 1) });
    };
    reader.readAsDataURL(file);
  });
}

export default function WorkerJobDetail() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [documentError, setDocumentError] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load(silent) {
      if (!silent) setLoading(true);
      try {
        const [nextJob, mine] = await Promise.all([
          api(`/api/jobs/${id}`),
          api('/api/applications/mine'),
        ]);
        if (!cancelled) {
          setJob(nextJob);
          setApplication(mine.find((item) => String(item.jobId) === String(id)) || null);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load(tick > 0);
    const timer = setInterval(() => setTick((n) => n + 1), 15000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [id, tick]);

  async function act(path, method, body) {
    setBusy(true);
    setActionError('');
    try {
      await api(path, { method, body });
      setTick((n) => n + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function selectDocuments(event) {
    const selected = Array.from(event.target.files || []);
    setDocumentError('');
    if (selected.length > MAX_DOCUMENTS) {
      setDocumentError(`Choose up to ${MAX_DOCUMENTS} documents.`);
      setDocuments([]);
      event.target.value = '';
      return;
    }
    const invalid = selected.find((file) => !ALLOWED_DOCUMENT_TYPES.includes(file.type) || file.size === 0 || file.size > MAX_DOCUMENT_BYTES);
    if (invalid) {
      setDocumentError('Use PDF, JPG, or PNG files that are each 4 MB or smaller.');
      setDocuments([]);
      event.target.value = '';
      return;
    }
    setDocuments(selected);
  }

  async function applyWithDocuments() {
    setBusy(true);
    setActionError('');
    try {
      const uploads = await Promise.all(documents.map(readDocument));
      await api(`/api/jobs/${id}/apply`, { method: 'POST', body: { documents: uploads } });
      setTick((n) => n + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const openForApply = job && job.status === 'open' && new Date(job.startTime) > new Date() && !application;

  return (
    <Layout>
      {loading && <Loading />}
      {!loading && error && <ErrorNote message={error} onRetry={() => setTick((n) => n + 1)} />}
      {job && !error && (
        <>
          <JobSummary job={job} />
          <Banner message={actionError} />
          {application && (
            <p className="meta">Your application is <Status value={application.status} />.</p>
          )}
          {application && (
            <ApplicationDocuments
              documents={application.documents}
              onDownload={(document) => downloadFile(
                `/api/applications/${application._id}/documents/${document._id}`,
                document.fileName
              ).catch((err) => setActionError(err.message))}
            />
          )}
          {job.owner?.phone && (
            <p className="contact">Owner {job.owner.name} · {job.owner.phone}</p>
          )}
          {openForApply && (
            <>
              <Banner message={documentError} />
              <div className="document-upload">
                <label htmlFor="application-documents">Supporting documents (optional)</label>
                <input
                  id="application-documents"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  multiple
                  onChange={selectDocuments}
                />
                <p className="hint">Upload any documents requested in the job requirements. Up to 3 PDF, JPG, or PNG files; 4 MB each.</p>
                {documents.length > 0 && (
                  <ul className="selected-documents">
                    {documents.map((document, index) => (
                      <li key={`${document.name}-${index}`}>
                        <span>{document.name}</span>
                        <button type="button" onClick={() => setDocuments((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="hint">Documents are shared only with you and the job poster.</p>
              </div>
              <button className="btn" type="button" disabled={busy} onClick={applyWithDocuments}>
                {busy ? 'Applying…' : 'Apply'}
              </button>
            </>
          )}
          {application?.status === 'pending' && (
            <button className="btn btn-danger" type="button" disabled={busy} onClick={() => act(`/api/applications/${application._id}/withdraw`, 'PATCH')}>
              Withdraw
            </button>
          )}
          {application && application.status !== 'pending' && job.status === 'open' && (
            <p className="meta">You cannot apply to this job again.</p>
          )}
        </>
      )}
    </Layout>
  );
}
