import { CarFront, Check, ShieldCheck, Wrench } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import Container from '../components/common/Container'

export default function AuthLayout() {
  return (
    <div className="auth-page">
      <a className="skip-link" href="#auth-main">Skip to content</a>
      <header className="auth-header">
        <Container className="auth-header-inner">
          <Link className="brand" to="/" aria-label="Drive Assist home">
            <span className="brand-mark"><CarFront size={22} strokeWidth={2.2} aria-hidden="true" /></span>
            <span>drive<span className="brand-accent">assist</span></span>
          </Link>
          <Link className="auth-home-link" to="/">Back to Drive Assist</Link>
        </Container>
      </header>

      <main className="auth-main" id="auth-main">
        <Container className="auth-grid">
          <aside className="auth-aside">
            <div>
              <span className="auth-aside-icon"><ShieldCheck size={23} aria-hidden="true" /></span>
              <p className="eyebrow">Your journey, supported</p>
              <h1>Vehicle care starts with a little peace of mind.</h1>
              <p className="auth-aside-description">
                Keep your automotive needs organized in one place, from trusted services to the parts that keep you moving.
              </p>
            </div>
            <ul className="auth-benefits">
              <li><Check size={17} aria-hidden="true" /> Find services for every journey</li>
              <li><Check size={17} aria-hidden="true" /> Keep your account details together</li>
              <li><Wrench size={17} aria-hidden="true" /> More Drive Assist tools are on the way</li>
            </ul>
            <span className="auth-aside-watermark" aria-hidden="true"><CarFront size={160} /></span>
          </aside>
          <section className="auth-panel" aria-label="Account">
            <Outlet />
          </section>
        </Container>
      </main>

      <footer className="auth-footer">
        <Container>Drive Assist · Account access is connected. Password recovery is not available yet.</Container>
      </footer>
    </div>
  )
}
