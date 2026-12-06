import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">🐔 Poultry<span>Connect</span></div>
            <p>Kenya's leading poultry farm management and marketplace platform. Helping farmers grow better and sell smarter.</p>
          </div>
          <div className="footer-col">
            <h4>Platform</h4>
            <ul>
              <li><Link to="/marketplace">Marketplace</Link></li>
              <li><Link to="/dashboard">Dashboard</Link></li>
              <li><Link to="/register">Get Started</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Farmers</h4>
            <ul>
              <li><Link to="/dashboard/farms">My Farms</Link></li>
              <li><Link to="/dashboard/batches">Batches</Link></li>
              <li><Link to="/dashboard/finances">Finances</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Support</h4>
            <ul>
              <li><a href="#">Help Center</a></li>
              <li><a href="#">Contact Us</a></li>
              <li><a href="#">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} PoultryConnect. All rights reserved.</span>
          <span>Made with ❤️ for Kenyan farmers</span>
        </div>
      </div>
    </footer>
  )
}
