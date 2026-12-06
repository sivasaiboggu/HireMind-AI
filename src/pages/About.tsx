import React from 'react';
import { Link } from 'react-router-dom';
import { Brand } from '../components/layout/Brand';
import { MarkedSheet } from '../components/landing/MarkedSheet';
import { PageHeading } from '../components/ui/PageHeading';

/**
 * About HireMind. Built with the HireMind brand skill: off-white paper,
 * ink, marker pink, Mona Sans only, 8px buttons, one quick curve, plain words,
 * the full-width marked sheet, and the four jobs as a numbered ledger.
 */
export const About: React.FC = () => {
  return (
    <div className="auth-page">
      <header className="auth-header"><Brand /><Link to="/auth">Sign in</Link></header>
      <main className="about-hero">
        <MarkedSheet className="auth-marked" />
        <div className="container tool-page privacy-page">
          <PageHeading title="About HireMind">A quiet desk for hiring and getting hired.</PageHeading>
          <section>
            <h2>What it is</h2>
            <p>HireMind is a workspace for the end of the working day. Hiring managers review applications, keep interview notes, and set the next step. Job seekers review their resume, practise interview answers, and work through a study plan.</p>
          </section>
          <section>
            <h2>The four jobs</h2>
            <ol className="auth-ledger">
              <li><span className="auth-ledger-num" aria-hidden="true">01</span><strong>Hiring pipeline</strong><span>Review applications and record interview outcomes.</span></li>
              <li><span className="auth-ledger-num" aria-hidden="true">02</span><strong>Resume review</strong><span>Find missing keywords and bullets to rewrite.</span></li>
              <li><span className="auth-ledger-num" aria-hidden="true">03</span><strong>Mock interviews</strong><span>Answer by voice or text and review your feedback.</span></li>
              <li><span className="auth-ledger-num" aria-hidden="true">04</span><strong>Coding practice</strong><span>Run JavaScript or Python against test cases.</span></li>
            </ol>
          </section>
          <section>
            <h2>How it feels</h2>
            <p>Like a resume marked up by hand: off-white paper, ink, and one pink marker line under the number that matters. One thing to look at per screen, and every number in plain sight.</p>
          </section>
          <section>
            <h2>Your work stays yours</h2>
            <p>Guest work stays in this browser. Sign in to pick it up on another device. Read the full detail on the privacy page.</p>
            <div className="review-actions">
              <Link to="/auth" className="button primary-button">Sign in</Link>
              <Link to="/privacy" className="button ghost-button">Privacy and data</Link>
            </div>
          </section>
        </div>
      </main>
      <footer className="auth-footer"><Link to="/auth">Sign in</Link><span aria-hidden="true"> · </span><Link to="/privacy">Privacy and data</Link></footer>
    </div>
  );
};

export default About;
