import React from 'react';
import './Privacy.css';

export default function Privacy() {
  return (
    <div className="privacy-page">
      <div className="privacy-container">
        <h1>Privacy Policy</h1>
        <p className="privacy-updated">Last updated: November 30, 2026</p>

        <section>
          <h2>1. Introduction</h2>
          <p>
            MUXX Digital (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is a Sri Lanka-based creative and technology startup
            founded by Manura Anuhas. This Privacy Policy explains how we collect, use, disclose, and
            safeguard your information when you visit our website or use our services.
          </p>
        </section>

        <section>
          <h2>2. Information We Collect</h2>
          <p>We may collect the following types of information:</p>
          <ul>
            <li><strong>Personal Information:</strong> Name, email address, phone number, and other contact details you provide when placing an order or contacting us.</li>
            <li><strong>WhatsApp Communication:</strong> When you message us via WhatsApp, we may store conversation history to provide better customer support.</li>
            <li><strong>Usage Data:</strong> Information about how you interact with our website (pages visited, time spent, browser type).</li>
            <li><strong>Project Files:</strong> Files you upload for your design or development projects.</li>
          </ul>
        </section>

        <section>
          <h2>3. How We Use Your Information</h2>
          <ul>
            <li>To process and manage your orders and projects.</li>
            <li>To communicate with you about your project status, invoices, and deliverables.</li>
            <li>To provide customer support via WhatsApp and other channels.</li>
            <li>To improve our services and website experience.</li>
            <li>To send you updates about our services (you may opt out at any time).</li>
          </ul>
        </section>

        <section>
          <h2>4. WhatsApp Business API</h2>
          <p>
            We use the Meta WhatsApp Business API to communicate with clients. When you message
            our business WhatsApp number (<strong>+94 77 296 4020</strong>), your messages may be
            processed through Meta&apos;s WhatsApp Business Platform. By messaging us, you consent to
            this communication. We do not share your WhatsApp conversation data with third parties.
          </p>
        </section>

        <section>
          <h2>5. Data Storage &amp; Security</h2>
          <p>
            Your data is stored securely on Supabase (hosted on AWS) with encryption at rest and in
            transit. We implement industry-standard security measures to protect your personal
            information from unauthorized access, disclosure, or destruction.
          </p>
        </section>

        <section>
          <h2>6. Data Sharing</h2>
          <p>We do not sell, trade, or rent your personal information to third parties. We may share data with:</p>
          <ul>
            <li><strong>Service Providers:</strong> Supabase (database), Vercel (hosting), Meta (WhatsApp API) — only as necessary to deliver our services.</li>
            <li><strong>Legal Requirements:</strong> If required by law or to protect our rights.</li>
          </ul>
        </section>

        <section>
          <h2>7. Your Rights</h2>
          <p>You have the right to:</p>
          <ul>
            <li>Access the personal information we hold about you.</li>
            <li>Request correction or deletion of your personal data.</li>
            <li>Opt out of marketing communications.</li>
            <li>Request your data in a portable format.</li>
          </ul>
          <p>To exercise these rights, contact us at <a href="mailto:info.muxxdigital@gmail.com">info.muxxdigital@gmail.com</a> or WhatsApp <a href="https://wa.me/94772964020">+94 77 296 4020</a>.</p>
        </section>

        <section>
          <h2>8. Cookies</h2>
          <p>
            Our website may use cookies to enhance your browsing experience. You can disable cookies
            in your browser settings, though this may affect website functionality.
          </p>
        </section>

        <section>
          <h2>9. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. Changes will be posted on this page
            with an updated &quot;Last updated&quot; date.
          </p>
        </section>

        <section>
          <h2>10. Contact Us</h2>
          <p>If you have any questions about this Privacy Policy, please contact us:</p>
          <ul>
            <li><strong>Business:</strong> MUXX Digital</li>
            <li><strong>WhatsApp:</strong> <a href="https://wa.me/94772964020">+94 77 296 4020</a></li>
            <li><strong>Website:</strong> <a href="https://muxx-digital.vercel.app">muxx-digital.vercel.app</a></li>
            <li><strong>Location:</strong> No. 26, Rividewgama, Panadura, Sri Lanka</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
