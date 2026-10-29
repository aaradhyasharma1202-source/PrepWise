import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft, Mail, Phone, CheckSquare, AlertCircle, Scale } from 'lucide-react';

export default function TermsConditions() {
  useEffect(() => {
    document.title = 'Terms and Conditions - PrepWise Academic Planner';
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
          <Scale size={14} />
          <span>Institutional Terms of Service</span>
        </div>
        <h1 className="legal-title">Terms & Conditions</h1>
        <p className="legal-meta">Last updated: October 28, 2026 · Effective Date: January 1, 2026</p>
      </div>

      <div className="legal-card">
        <section className="legal-section">
          <h2>1. Agreement to Terms</h2>
          <p>
            By accessing or using the PrepWise application (available at this domain and associated subdomains),
            you agree to be bound by these Terms and Conditions. If you do not agree with any portion of these terms,
            you must discontinue access immediately.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Academic Use & Account Responsibilities</h2>
          <p>
            PrepWise is engineered specifically for bona fide educational planning, personal study management, and
            institutional administration. As a registered user or guest student, you agree to:
          </p>
          <ul>
            <li>Provide accurate and authentic academic enrollment information.</li>
            <li>Maintain the confidentiality of your account credentials and immediately notify staff of unauthorized access.</li>
            <li>Use the focus timer, study sessions, and syllabus organizers solely for lawful academic preparation.</li>
            <li>Refrain from attempting to bypass Row Level Security (RLS) or elevate administrative privileges.</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>3. Intellectual Property Rights</h2>
          <p>
            All interface layouts, design tokens, software code, database structures, documentation, and visual brand assets
            belong exclusively to PrepWise and its licensors. You retain full ownership of any personal notes, syllabus
            schedules, and study data entered into your personal profile.
          </p>
        </section>

        <section className="legal-section">
          <h2>4. Institutional Administration & Data Integrity</h2>
          <p>
            Accounts assigned the <code>admin</code> role have administrative authority to manage student rosters, review
            institutional cohort performance, export aggregated academic reports, and archive inactive subjects.
            Administrators must adhere to applicable student record privacy regulations (such as FERPA) when accessing student metrics.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Disclaimers & Limitation of Liability</h2>
          <p>
            PrepWise is provided on an "as is" and "as available" basis. While we strive for 99.9% availability and accurate
            countdown calculations, we make no express warranties regarding unbroken availability or guaranteed exam
            outcomes. PrepWise is an academic productivity aid; students remain ultimately responsible for meeting their
            official university or board examination deadlines.
          </p>
        </section>

        <section className="legal-section">
          <h2>6. Termination of Access</h2>
          <p>
            We reserve the right to suspend or terminate accounts that violate academic conduct rules, engage in automated
            scraping, or compromise system infrastructure.
          </p>
        </section>

        <section className="legal-section">
          <h2>7. Contact and Support</h2>
          <p>
            For questions regarding these Terms or academic institutional licensing, please reach out through our official
            channels:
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
