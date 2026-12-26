import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import { Layout, Loading } from './components';
import Login from './pages/Login';
import Register from './pages/Register';
import OwnerJobs from './pages/OwnerJobs';
import PostJob from './pages/PostJob';
import OwnerJobDetail from './pages/OwnerJobDetail';
import NearbyJobs from './pages/NearbyJobs';
import WorkerJobDetail from './pages/WorkerJobDetail';
import MyApplications from './pages/MyApplications';

function homePath(user) {
  return user.role === 'owner' ? '/owner/jobs' : '/worker/jobs';
}

function Home() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <Layout>
        <Loading />
      </Layout>
    );
  }
  if (!user) return <LandingPage />;
  return <Navigate to={homePath(user)} replace />;
}

function LandingPage() {
  const categories = [
    { icon: 'retail', name: 'Shop shifts', detail: 'Extra hands for a busy local business' },
    { icon: 'home', name: 'Home moving', detail: 'Help packing, lifting, and shifting household items' },
    { icon: 'packing', name: 'Stock & pack', detail: 'Get orders ready and shelves set' },
    { icon: 'help', name: 'One-off help', detail: 'Extra hands for everyday tasks and events' },
  ];

  return (
    <Layout>
      <div className="landing">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> LOCAL WORK, CLOSE TO HOME</p>
            <h1>Extra hands for the hours that matter.</h1>
            <p className="hero-lede">
              Find a short shift nearby, or find the right person for a personal task or busy workday.
            </p>
            <div className="hero-actions">
              <Link className="btn hero-primary" to="/register?role=worker">Find a shift <span aria-hidden="true">→</span></Link>
              <Link className="btn hero-secondary" to="/register?role=owner">Post a job</Link>
            </div>
            <p className="hero-note">Flexible local work. Clear pay. Simple applications.</p>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="art-orbit"><img src="/favicon.png" alt="EXTRA HANDS logo" width="1280" height="1280" /></div>
            <div className="shift-card">
              <span className="shift-card-kicker"><span /> EXAMPLE SHORT SHIFT</span>
              <strong>Home moving helper</strong>
              <span className="shift-card-meta">Flexible hours · Pay shown upfront</span>
              <div className="shift-card-footer"><span>Good work, nearby</span></div>
            </div>
          </div>
        </section>

        <section className="category-section" aria-labelledby="category-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A GOOD PLACE TO START</p>
              <h2 id="category-heading">What kind of local job are you looking for?</h2>
            </div>
            <p>From home projects to busy shops, find the help you need nearby.</p>
          </div>
          <div className="category-grid">
            {categories.map((category) => (
              <Link className="category-card" to="/register?role=worker" key={category.name}>
                <span className="category-icon" aria-hidden="true"><CategoryIcon name={category.icon} /></span>
                <span className="category-name">{category.name}</span>
                <span className="category-detail">{category.detail}</span>
                <span className="category-arrow" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="promise-section">
          <div className="promise-copy">
            <p className="eyebrow">MADE FOR REAL NEIGHBOURHOODS</p>
            <h2>Good work should feel straightforward.</h2>
            <p className="section-copy">Short shifts work best when everyone knows what to expect.</p>
            <ul className="promise-list">
              <li><span className="promise-check">✓</span><span><strong>See the pay first</strong><small>Know the amount before you apply.</small></span></li>
              <li><span className="promise-check">✓</span><span><strong>Find work close by</strong><small>Browse open shifts around your area.</small></span></li>
              <li><span className="promise-check">✓</span><span><strong>Keep it simple</strong><small>Apply to a shift in just a few steps.</small></span></li>
            </ul>
          </div>
          <aside className="promo-card">
            <span className="promo-kicker">FOR PEOPLE & BUSINESSES</span>
            <div className="promo-content">
              <img className="promo-mark" src="/favicon.png" alt="EXTRA HANDS logo" width="1280" height="1280" />
              <h2>When a little help makes a big day.</h2>
              <p>Meet the people and local businesses that make your community go.</p>
              <Link className="promo-link" to="/register">Get started <span aria-hidden="true">→</span></Link>
            </div>
          </aside>
        </section>

        <section className="spotlight-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">SMALL SHIFTS, REAL IMPACT</p>
              <h2>There’s room for an extra hand.</h2>
            </div>
            <p>Whether you’re picking up hours or sharing the workload, start right here.</p>
          </div>
          <div className="spotlight-grid">
            <article className="spotlight-card spotlight-green"><span className="spotlight-number">01</span><div><h3>For workers</h3><p>Choose a nearby shift that fits your day.</p><Link to="/register?role=worker">Find your next shift <span aria-hidden="true">→</span></Link></div></article>
            <article className="spotlight-card spotlight-coral"><span className="spotlight-number">02</span><div><h3>For hirers</h3><p>Get help with a home task or a busy workday.</p><Link to="/register?role=owner">Post a short job <span aria-hidden="true">→</span></Link></div></article>
            <article className="spotlight-card spotlight-lilac"><span className="spotlight-number">03</span><div><h3>For the community</h3><p>Keep good work and good people close.</p><Link to="/register">Join EXTRA HANDS <span aria-hidden="true">→</span></Link></div></article>
          </div>
        </section>
      </div>
    </Layout>
  );
}

function CategoryIcon({ name }) {
  const icons = {
    retail: <><path d="M3 10h18l-2-6H5l-2 6Z" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
    home: <><path d="m3 10 9-7 9 7v10H3V10Z" /><path d="M9 20v-6h6v6" /></>,
    packing: <><path d="m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Z" /><path d="M3.5 7.7 12 12l8.5-4.3M12 12v9m0-9 3-1.5" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M12 8v8m-4-4h8" /></>,
  };

  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}

function RequireAuth({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <Layout>
        <Loading />
      </Layout>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={homePath(user)} replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/owner/jobs" element={<RequireAuth role="owner"><OwnerJobs /></RequireAuth>} />
      <Route path="/owner/jobs/new" element={<RequireAuth role="owner"><PostJob /></RequireAuth>} />
      <Route path="/owner/jobs/:id" element={<RequireAuth role="owner"><OwnerJobDetail /></RequireAuth>} />
      <Route path="/worker/jobs" element={<RequireAuth role="worker"><NearbyJobs /></RequireAuth>} />
      <Route path="/worker/jobs/:id" element={<RequireAuth role="worker"><WorkerJobDetail /></RequireAuth>} />
      <Route path="/worker/applications" element={<RequireAuth role="worker"><MyApplications /></RequireAuth>} />
      <Route path="*" element={<Layout><p className="status-line">Page not found.</p></Layout>} />
    </Routes>
  );
}
