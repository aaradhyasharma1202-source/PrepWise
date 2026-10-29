import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft, Mail, Phone, Lock, Eye, Database, FileText } from 'lucide-react';

export default function PrivacyPolicy() {
  useEffect(() => {
    document.title = 'Privacy Policy - PrepWise Academic Planner';
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="legal-page-container animate-in">
      <div className="legal-page-header">
        <Link to="/" className="back-link">
          <ArrowLeft size={14} />
          <span>Back to Dashboard</span>
        </Link>
        <div className="legal-title-badge">
          <Shield size={14} />
          <span>Legal & Data Protection</span>
        </div>
        <h1 className="legal-title">Privacy Policy</h1>
        <p className="legal-meta">Last updated: October 28, 2026 · Effective Date: January 1, 2026</p>
      </div>

      <div className="legal-card">
        <section className="legal-section">
          <h2>1. Introduction & Academic Scope</h2>
          <p>
            PrepWise ("we", "our", or "the Platform") provides personal study planning, syllabus management,
            and academic performance tracking tools for students and educational institutions. This Privacy Policy
            discloses how we collect, store, safeguard, and process your academic and personal information when you use
            our web applications and related services.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Information We Collect</h2>
          <p>We collect only the data necessary to provide personalized study planning and progress tracking:</p>
          <ul>
            <li>
              <strong>Account & Profile Credentials:</strong> When registering or logging in, we collect your full name,
              verified academic email address, academic department, and enrollment semester.
            </li>
            <li>
              <strong>Academic Data & Study Records:</strong> Subjects enrolled, syllabus topics, target exam dates,
              study sessions, duration logs, Pomodoro timer metrics, and completion statuses.
            </li>
            <li>
              <strong>Authentication Tokens & Client Storage:</strong> If you connect via Supabase Authentication, secure
              session tokens (JWT) are stored in your browser's local storage to maintain authenticated sessions.
            </li>
            <li>
              <strong>Technical Logs:</strong> Device type, browser user agent, IP address for security rate-limiting, and
              diagnostic error logs.
            </li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>3. How We Use Your Academic Data</h2>
          <p>Your data is processed strictly for academic assistance and platform functionality:</p>
          <ul>
            <li>To generate personalized study schedules and calculate syllabus completion rates.</li>
            <li>To alert you to approaching exam deadlines and session milestones.</li>
            <li>To enforce Role-Based Access Control (RBAC), ensuring students only view their own study materials.</li>
            <li>To assist academic administrators in monitoring cohort-level academic performance and attendance trends.</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>4. Storage, Security & Row Level Security (RLS)</h2>
          <p>
            Data security is engineered into our architecture. PostgreSQL databases hosted via Supabase implement strict
            Row Level Security (RLS) policies. Student records can only be read or written by the authenticated user owning
            the specific user ID. All network transmissions are encrypted using standard Transport Layer Security (TLS 1.3).
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Cookies & Local Storage</h2>
          <p>
            PrepWise does not use invasive advertising or third-party tracking cookies. We utilize browser local storage
            solely to persist your theme preferences (light/dark mode), active study planner filters, and authenticated
            session tokens.
          </p>
        </section>

        <section className="legal-section">
          <h2>6. Data Retention & Student Rights</h2>
          <p>
            Under applicable privacy frameworks (including FERPA guidelines for academic institutions and GDPR principles),
            you possess the right to:
          </p>
          <ul>
            <li>Access, download, or export a portable copy of your enrolled subjects and study logs.</li>
            <li>Request rectification of incorrect academic profile information.</li>
            <li>Request deletion of your student account and all associated study session histories.</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>7. Contact Academic Support</h2>
          <p>
            For privacy inquiries, data deletion requests, or institutional security verification, please contact our
            designated academic privacy officer:
          </p>
          <div className="legal-contact-box">
            <div className="contact-item">
              <Mail size={16} />
              <a href="mailto:support@prepwise.edu">support@prepwise.edu</a>
            </div>
            <div className="contact-item">
              <Phone size={16} />
              <a href="tel:+18005550199">+1 (800) 555-0199</a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
