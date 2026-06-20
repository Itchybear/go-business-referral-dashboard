import React from 'react'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-brand-icon">GB</span>
          <span className="footer-brand-name">Go Business</span>
        </div>
        <nav aria-label="Footer" className="footer-nav">
          <a href="#">About</a>
          <a href="#">Privacy</a>
        </nav>
        <p className="footer-copy">© 2024 Go Business</p>
      </div>
    </footer>
  )
}
