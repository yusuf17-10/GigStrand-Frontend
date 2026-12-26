import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { Empty, ErrorNote, Layout, Loading, Status } from '../components';
import { formatInr, formatWhen } from '../format';

export default function OwnerJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function load() {
    setLoading(true);
    setError('');
    api('/api/jobs/mine')
      .then(setJobs)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <Layout>
      <div className="row-between">
        <h1>My jobs</h1>
        <Link className="btn btn-small" to="/owner/jobs/new">Post job</Link>
      </div>
      {loading && <Loading />}
      {!loading && error && <ErrorNote message={error} onRetry={load} />}
      {!loading && !error && jobs.length === 0 && (
        <Empty>You have not posted a job yet.</Empty>
      )}
      {!loading && !error && jobs.map((job) => (
        <Link className="card link-card" key={job._id} to={`/owner/jobs/${job._id}`}>
          <div className="row-between">
            <h2>{job.title}</h2>
            <Status value={job.status} />
          </div>
          <p className="pay">{formatInr(job.payAmount)}</p>
          <p className="meta">{formatWhen(job.startTime)} · {job.durationHours} h · {job.pendingCount} waiting</p>
        </Link>
      ))}
    </Layout>
  );
}
