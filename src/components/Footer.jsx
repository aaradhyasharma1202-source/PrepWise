import { Link } from 'react-router-dom';
import { GraduationCap, Mail, Phone, Shield, ExternalLink, Heart } from 'lucide-react';

export default function Footer({ onOpenTimer }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-container">
        {/* Col 1: Brand Info */}
        <div className="footer-col brand-col">
          <Link to="/" className="footer-brand-logo">
            <div className="footer-brand-icon">
              <GraduationCap size={20} />
            </div>
            <span className="footer-brand-title">PrepWise</span>
          </Link>
          <p className="footer-desc">
            A student-focused academic planner engineered to organize course subjects, structure daily study sessions,
            and monitor syllabus readiness.
          </p>
          <div className="footer-contact-links">
            <a href="mailto:support@prepwise.edu" className="footer-contact-link">
              <Mail size={14} />
              <span>support@prepwise.edu</span>
            </a>
            <a href="tel:+18005550199" className="footer-contact-link">
              <Phone size={14} />
              <span>+1 (800) 555-0199</span>
            </a>
          </div>
        </div>

        {/* Col 2: Navigation Links */}
        <div className="footer-col">
          <h2 className="footer-col-title">Academic Tools</h2>
          <ul className="footer-links-list">
            <li><Link to="/">Dashboard Overview</Link></li>
            <li><Link to="/subjects">Course Subjects & Syllabus</Link></li>
            <li><Link to="/planner">Study Session Planner</Link></li>
            <li><Link to="/progress">Exam Readiness & Analytics</Link></li>
            {onOpenTimer && (
              <li>
                <button
                  type="button"
                  className="footer-btn-link"
                  onClick={() => onOpenTimer('Focus Session')}
                >
                  Focus Mode (Pomodoro)
                </button>
              </li>
            )}
          </ul>
        </div>

        {/* Col 3: Portal & Legal */}
        <div className="footer-col">
          <h2 className="footer-col-title">Portal & Governance</h2>
          <ul className="footer-links-list">
            <li><Link to="/auth">Student Sign In</Link></li>
            <li><Link to="/admin/login">Staff & Admin Login</Link></li>
            <li><Link to="/privacy">Privacy Policy</Link></li>
            <li><Link to="/terms">Terms & Conditions</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom-bar">
        <div className="footer-bottom-container">
          <p className="copyright-text">
            © {currentYear} PrepWise Academic Systems. All rights reserved.
          </p>
          <div className="footer-legal-inline">
            <Link to="/privacy">Privacy</Link>
            <span className="divider-dot">·</span>
            <Link to="/terms">Terms</Link>
            <span className="divider-dot">·</span>
            <Link to="/admin">Admin Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
