import { AtSign, Camera, CarFront, MapPin, Mail, Phone, Share2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../common/Container'

const footerLinks = [
  { label: 'Home', to: '/' },
  { label: 'Spare parts', to: '/parts' },
  { label: 'Services', to: '/services' },
  { label: 'Providers', to: '/providers' },
  { label: 'My bookings', to: '/my-bookings' },
  { label: 'Compare cars', to: '/compare' },
]

export default function Footer() {
  return (
    <footer className="site-footer">
      <Container>
        <div className="footer-main">
          <div className="footer-brand-column">
            <Link className="brand footer-brand" to="/">
              <span className="brand-mark"><CarFront size={22} strokeWidth={2.2} aria-hidden="true" /></span>
              <span>drive<span className="brand-accent">assist</span></span>
            </Link>
            <p className="footer-copy">A simpler way to take care of every drive.</p>
            <div className="social-links" aria-label="Social media">
              <a href="https://www.facebook.com/" aria-label="Facebook"><Share2 size={17} /></a>
              <a href="https://www.instagram.com/" aria-label="Instagram"><Camera size={17} /></a>
              <a href="https://www.linkedin.com/" aria-label="LinkedIn"><AtSign size={17} /></a>
            </div>
          </div>
          <div className="footer-column">
            <h2>Explore</h2>
            {footerLinks.map(({ label, to }) => <Link key={to} to={to}>{label}</Link>)}
          </div>
          <div className="footer-column footer-contact">
            <h2>Get in touch</h2>
            <a href="mailto:hello@driveassist.example"><Mail size={16} /> hello@driveassist.example</a>
            <a href="tel:+920000000000"><Phone size={16} /> +92 (000) 000-0000</a>
            <span><MapPin size={16} /> Lahore, Pakistan</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Drive Assist. University project demo.</span>
          <span>Built for better journeys.</span>
        </div>
      </Container>
    </footer>
  )
}