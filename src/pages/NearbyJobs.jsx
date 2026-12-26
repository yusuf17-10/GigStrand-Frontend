import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { Empty, ErrorNote, Layout, Loading, MapPin, useGeolocation } from '../components';
import { formatInr, formatWhen } from '../format';

export default function NearbyJobs() {
  const geo = useGeolocation();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!geo.loc) return undefined;
    let cancelled = false;
    setLoading(true);
    setError('');
    const params = new URLSearchParams({
      lat: String(geo.loc.lat),
      lng: String(geo.loc.lng),
      radiusKm: '5',
    });
    api(`/api/jobs/nearby?${params.toString()}`)
      .then((data) => {
        if (!cancelled) setJobs(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [geo.loc, attempt]);

  return (
    <Layout>
      <h1>Nearby jobs</h1>
      <p className="lede">Open shifts within 5 km that have not started. Nearest first.</p>
      {geo.locating && <Loading />}
      {!geo.locating && geo.error && <ErrorNote message={geo.error} onRetry={geo.retry} />}
      {geo.loc && loading && <Loading />}
      {geo.loc && !loading && error && <ErrorNote message={error} onRetry={() => setAttempt((n) => n + 1)} />}
      {geo.loc && !loading && !error && jobs.length === 0 && (
        <Empty>No open jobs within 5 km.</Empty>
      )}
      {geo.loc && !loading && !error && jobs.map((job) => (
        <article className="card nearby-job-card" key={job._id}>
          <Link className="job-card-main" to={`/worker/jobs/${job._id}`}>
            <h2>{job.title}</h2>
            <p className="shop">
              {job.hirerType === 'business'
                ? [job.shopName, job.shopType].filter(Boolean).join(' · ') || `Posted by ${job.ownerName || 'a business'}`
                : `Posted by ${job.ownerName || 'an individual'}`}
            </p>
            <p className="pay">{formatInr(job.payAmount)}</p>
            <p className="meta">{formatWhen(job.startTime)} · {job.durationHours} h · {job.distanceKm} km</p>
            <p className="meta">{job.address}</p>
          </Link>
          <MapPin lat={job.location?.lat} lng={job.location?.lng} label={job.title} />
        </article>
      ))}
    </Layout>
  );
}
