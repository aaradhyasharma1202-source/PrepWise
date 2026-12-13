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
          <p>
            We collect account details and academic information needed to provide study planning and class features:
          </p>
          <ul>
            <li>
              <strong>Account Profile:</strong> Username, email address, full name, student grade or class, account role,
              and a salted password hash. Teacher accounts are created by an administrator.
            </li>
            <li>
              <strong>Academic Data & Study Records:</strong> Subjects enrolled, syllabus topics, target exam dates,
              study sessions, completion statuses, class memberships, teacher-created assignments, and assignment
              completion status.
            </li>
            <li>
              <strong>Class Progress:</strong> Teachers can view profile details and study-progress summaries only for
              students who join one of that teacher’s classes with its class code.
            </li>
            <li>
              <strong>Authentication Tokens & Client Storage:</strong> The web app stores a bearer token in browser
              local storage to maintain the session. The Java backend keeps active tokens in memory.
            </li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>3. How We Use Your Academic Data</h2>
          <p>Your data is processed strictly for academic assistance and platform functionality:</p>
          <ul>
            <li>To generate personalized study schedules and calculate syllabus completion rates.</li>
            <li>To alert you to approaching exam deadlines and session milestones.</li>
            <li>To ensure students access their own study data and teachers see progress only for students in their classes.</li>
            <li>To let teachers share assignments with the students who joined their classes.</li>
            <li>To let administrators create and manage teacher accounts.</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>4. Storage & Security</h2>
          <p>
            Account and study records are stored in the MySQL database configured for the Java backend. API authorization
            scopes student data to the account and class relationships. Local development uses HTTP; deploy the API behind
            HTTPS before transmitting real student information over a network.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Cookies & Local Storage</h2>
          <p>
            PrepWise does not use advertising or third-party tracking cookies. Browser local storage contains theme
            preferences, the Java backend session token, and local demo admin data.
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
