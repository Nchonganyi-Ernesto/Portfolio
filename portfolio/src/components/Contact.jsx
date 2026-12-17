import React, { useState, useEffect, useRef, useId } from 'react';
import './Contact.css';

const socialLinksData = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'nchonganyi-ernesto',
    url: 'https://www.linkedin.com/in/nchonganyi-ernesto-5a3549369/',
    isExternal: true,
    iconClass: 'linkedin-icon',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c.97 0 1.75-.79 1.75-1.76s-.78-1.75-1.75-1.75c-.97 0-1.76.78-1.76 1.75s.79 1.76 1.76 1.76m1.39 9.74v-8.37H5.07v8.37h2.78z"/>
      </svg>
    )
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: 'Nchonganyi-Ernesto',
    url: 'https://github.com/Nchonganyi-Ernesto/',
    isExternal: true,
    iconClass: 'github-icon',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
      </svg>
    )
  },
  {
    id: 'email',
    label: 'Email',
    handle: 'nchonganyiernesto27@gmail.com',
    url: 'mailto:nchonganyiernesto27@gmail.com',
    isExternal: false,
    iconClass: 'mail-icon',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="16" x="2" y="4" rx="2"></rect>
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
      </svg>
    )
  }
];

export default function Contact({ isStandalonePage = false }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('idle'); // 'idle' | 'success' | 'error'
  const [submitError, setSubmitError] = useState('');
  const [isHeaderVisible, setIsHeaderVisible] = useState(false);
  const [isWrapArrowActive, setIsWrapArrowActive] = useState(false);
  const [isGlassCardVisible, setIsGlassCardVisible] = useState(false);
  const [isFormColumnVisible, setIsFormColumnVisible] = useState(false);
  const [animatedSocials, setAnimatedSocials] = useState({});

  const svgUid = useId().replace(/:/g, '');
  const dividerGradId = `contact-divider-grad-${svgUid}`;
  const dividerMaskId = `contact-divider-mask-${svgUid}`;
  const backMaskId = `contact-back-mask-${svgUid}`;

  const headerRef = useRef(null);
  const glassCardRef = useRef(null);
  const formColumnRef = useRef(null);
  const formRef = useRef(null);
  const socialRefs = useRef({});

  // 1. Header Central Viewport Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsHeaderVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.15,
        rootMargin: '-10% 0px -20% 0px'
      }
    );

    if (headerRef.current) {
      observer.observe(headerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // 1b. Wrap-Around Arrow Viewport Observer (animately wraps whenever header enters the window)
  useEffect(() => {
    if (isStandalonePage) return;
    const target = headerRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.18) {
          setIsWrapArrowActive(true);
        } else if (!entry.isIntersecting) {
          setIsWrapArrowActive(false);
        }
      },
      {
        threshold: [0, 0.18]
      }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [isStandalonePage]);

  // 2. Glassmorphism Social Card Central Viewport Observer (Independent on mobile)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsGlassCardVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.15,
        rootMargin: '-10% 0px -20% 0px'
      }
    );

    if (glassCardRef.current) {
      observer.observe(glassCardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // 3. Contact Form Column Central Viewport Observer (Independent on mobile)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsFormColumnVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.12,
        rootMargin: '-10% 0px -20% 0px'
      }
    );

    if (formColumnRef.current) {
      observer.observe(formColumnRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // 4. Independent Social Links Observer (LinkedIn, GitHub, Email stagger & central trigger)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const socialId = entry.target.dataset.socialId;
            if (socialId) {
              setAnimatedSocials((prev) => ({ ...prev, [socialId]: true }));
              observer.unobserve(entry.target);
            }
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '-10% 0px -20% 0px'
      }
    );

    Object.values(socialRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setSubmitError('');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          access_key: 'cd274a2b-854c-41fc-a24c-dd2d212b60d2',
          name: formData.name,
          email: formData.email,
          service: formData.service || 'General Inquiry',
          message: formData.message,
          subject: `Portfolio Inquiry: ${formData.service || 'New Project'} from ${formData.name}`,
          from_name: formData.name
        })
      });

      const data = await response.json();

      if (data.success) {
        setSubmitStatus('success');
        setFormData({
          name: '',
          email: '',
          service: '',
          message: ''
        });
        setTimeout(() => {
          setSubmitStatus('idle');
        }, 5000);
      } else {
        setSubmitStatus('error');
        setSubmitError(data.message || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      setSubmitStatus('error');
      setSubmitError('Unable to send message. Please check your network connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToForm = () => {
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section 
      className={`contact-section ${isStandalonePage ? 'contact-page-standalone' : 'contact-section-home'} ${isHeaderVisible ? 'in-view' : ''}`} 
      id="contact"
    >
      {/* Compressed WebP Background Image Layer from public/bg-image.webp */}
      <div 
        className="contact-bg-layer" 
        style={{ backgroundImage: `url('/bg-image.webp')` }}
        aria-hidden="true"
      />

      <div className="contact-container">
        {isStandalonePage ? (
          <>
            {/* Dedicated Contact Page Hero Header with Centered Fading Grid Lines */}
            <header className="contact-hero-header" ref={headerRef}>
              {/* Center Grid Lines with Fading Edges (Affects Hero Section Only) */}
              <div className="contact-grid-lines" aria-hidden="true" />

              {/* Left Column: Eyebrow + Huge Title + Left Subtext */}
              <div className="contact-hero-left">
                <div className="contact-hero-code-tag">
                  <span className="code-bracket">&lt;/</span>
                  <span className="status-text">Available for New Projects</span>
                  <span className="code-bracket">&gt;</span>
                </div>

                <h1 className="contact-hero-title">Contact</h1>

                <p className="contact-hero-subtext">
                  Let's start a conversation. Whether you have an ambitious build in mind, need technical consultation, or want to explore collaboration opportunities—I'm here to connect.
                </p>
              </div>
            </header>

            {/* Horizontal Line Below Hero Header (Full Width Left to Right) */}
            <div className="contact-hero-divider" aria-hidden="true" />
          </>
        ) : (
          /* Standard Home Page Section Header (Split Two-Column with Vertical Separator & Animated Wrap Arrow) */
          <div className={`contact-header-wrap ${isHeaderVisible ? 'is-animated' : ''}`} ref={headerRef}>
            {/* Left Side: Availability Code Tag + Editorial Headline */}
            <div className="contact-header-left">
              <div className="contact-code-tag">
                <span className="code-bracket">&lt;/</span>
                <span className="status-text">Available for New Project</span>
                <span className="code-bracket">&gt;</span>
              </div>

              <h2 className="contact-headline">
                HAVE A PROJECT
                <br />
                IN MIND?
              </h2>
            </div>

            {/* Center: Vertical Separating Line + Animated Wrap-Around Arrow SVG */}
            <div
              className={`contact-header-separator ${isWrapArrowActive ? 'is-wrapping' : ''}`}
              aria-hidden="true"
            >
              <svg
                className="contact-wrap-svg"
                viewBox="0 0 120 160"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id={dividerGradId} x1="60" y1="6" x2="60" y2="154" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
                    <stop offset="14%" stopColor="currentColor" stopOpacity="0.28" />
                    <stop offset="86%" stopColor="currentColor" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                  </linearGradient>

                  {/* Animated overpass mask so front wrap segments pass cleanly in front of the divider */}
                  <mask
                    id={dividerMaskId}
                    maskUnits="userSpaceOnUse"
                    maskContentUnits="userSpaceOnUse"
                    x="0"
                    y="0"
                    width="120"
                    height="160"
                  >
                    <rect x="0" y="0" width="120" height="160" fill="#ffffff" />
                    <path
                      className="wrap-mask-front-1"
                      d="M 10 42 C 36 32, 82 40, 82 62"
                      stroke="#000000"
                      strokeWidth="8"
                      strokeLinecap="round"
                      pathLength="100"
                    />
                    <path
                      className="wrap-mask-front-2"
                      d="M 38 90 C 38 118, 82 118, 108 110"
                      stroke="#000000"
                      strokeWidth="8"
                      strokeLinecap="round"
                      pathLength="100"
                    />
                  </mask>

                  {/* Underpass mask so the back wrap segment tucks cleanly behind the vertical divider */}
                  <mask
                    id={backMaskId}
                    maskUnits="userSpaceOnUse"
                    maskContentUnits="userSpaceOnUse"
                    x="0"
                    y="0"
                    width="120"
                    height="160"
                  >
                    <rect x="0" y="0" width="120" height="160" fill="#ffffff" />
                    <line x1="60" y1="6" x2="60" y2="154" stroke="#000000" strokeWidth="7" />
                  </mask>
                </defs>

                {/* Layer 1: Back loop wrapping BEHIND the vertical separator */}
                <path
                  className="wrap-arrow-back"
                  d="M 82 62 C 82 82, 38 70, 38 90"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  pathLength="100"
                  mask={`url(#${backMaskId})`}
                />

                {/* Layer 2: Vertical Separating Line (grouped with full-canvas bounds for cross-browser mask safety) */}
                <g mask={`url(#${dividerMaskId})`}>
                  <rect x="0" y="0" width="120" height="160" fill="transparent" />
                  <line
                    className="wrap-vertical-divider"
                    x1="60"
                    y1="6"
                    x2="60"
                    y2="154"
                    stroke={`url(#${dividerGradId})`}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    pathLength="100"
                  />
                </g>

                {/* Layer 3: Origin anchor + Front wrap segments + Arrowhead */}
                <circle className="wrap-arrow-origin" cx="10" cy="42" r="2.75" fill="currentColor" />

                <path
                  className="wrap-arrow-front-1"
                  d="M 10 42 C 36 32, 82 40, 82 62"
                  stroke="currentColor"
                  strokeWidth="2.15"
                  strokeLinecap="round"
                  pathLength="100"
                />

                <path
                  className="wrap-arrow-front-2"
                  d="M 38 90 C 38 118, 82 118, 108 110"
                  stroke="currentColor"
                  strokeWidth="2.15"
                  strokeLinecap="round"
                  pathLength="100"
                />

                <path
                  className="wrap-arrow-head"
                  d="M 96.5 106.7 L 108 110 L 100.4 119.2"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength="100"
                />
              </svg>
            </div>

            {/* Right Side: Value Proposition Description + Primary CTA */}
            <div className="contact-header-right">
              <p className="contact-subtext">
                Together, we can create something clear and impactful. Let's collaborate to bring our
                ideas to life in a way that resonates with everyone.
              </p>

              <div className="contact-cta-wrapper">
                <button className="contact-cta-btn" onClick={scrollToForm}>
                  <span>Contact Me</span>
                  <svg 
                    width="15" 
                    height="15" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2.5" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  >
                    <line x1="7" y1="17" x2="17" y2="5"></line>
                    <polyline points="5 12 12 5 19 12"></polyline>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2-Column Split Layout: Left Glassmorphism Social Card | Right Form */}
        <div className="contact-split-grid">
          {/* LEFT: Glassmorphism Socials & Contact Card (Independently observed & animated) */}
          <div 
            className={`contact-glass-card ${isGlassCardVisible ? 'is-animated' : ''}`}
            ref={glassCardRef}
          >
            <div className="glass-card-header">
              <div className="glass-avatar-wrapper">
                <img 
                  src="/heroimage-avatar.webp" 
                  alt="Nchonganyi Ernesto" 
                  className="glass-avatar-img"
                  width="50"
                  height="50"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="glass-user-info">
                <h3 className="glass-user-name">Nchonganyi Ernesto</h3>
                <p className="glass-user-role">Frontend & UI/UX Developer</p>
              </div>
            </div>

            <p className="glass-bio-text">
              Looking for a dedicated developer to craft modern web apps, fluid animations, or sleek interfaces? Let's connect directly:
            </p>

            {/* Social & Contact Direct Links (Staggered Independently: LinkedIn, GitHub, Email) */}
            <div className="glass-social-list">
              {socialLinksData.map((link, index) => {
                const isAnimated = Boolean(animatedSocials[link.id]);
                return (
                  <a 
                    key={link.id}
                    ref={(el) => { socialRefs.current[link.id] = el; }}
                    data-social-id={link.id}
                    href={link.url}
                    target={link.isExternal ? '_blank' : undefined}
                    rel={link.isExternal ? 'noopener noreferrer' : undefined}
                    className={`glass-social-item ${isAnimated ? 'is-animated' : ''}`}
                    style={{ '--stagger-delay': `${0.1 + index * 0.18}s` }}
                  >
                    <div className="social-item-left">
                      <div className={`social-item-icon ${link.iconClass}`}>
                        {link.icon}
                      </div>
                      <div className="social-item-text">
                        <span className="social-label">{link.label}</span>
                        <span className="social-handle">{link.handle}</span>
                      </div>
                    </div>
                    <span className="social-item-arrow">↗</span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Input Form Section (Independently observed & animated) */}
          <div 
            className={`contact-form-column ${isFormColumnVisible ? 'is-animated' : ''}`}
            ref={formColumnRef}
          >
            <form className="contact-form" onSubmit={handleSubmit} ref={formRef}>
              {/* Your Name */}
              <div className={`floating-group ${formData.name ? 'has-value' : ''}`}>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  placeholder=" "
                  value={formData.name}
                  onChange={handleChange}
                  className="floating-input"
                  autoComplete="name"
                />
                <label htmlFor="name" className="floating-label">Your Name</label>
              </div>

              {/* Email */}
              <div className={`floating-group ${formData.email ? 'has-value' : ''}`}>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  placeholder=" "
                  value={formData.email}
                  onChange={handleChange}
                  className="floating-input"
                  autoComplete="email"
                />
                <label htmlFor="email" className="floating-label">Email</label>
              </div>

              {/* Service */}
              <div className={`floating-group ${formData.service ? 'has-value' : ''}`}>
                <select
                  id="service"
                  name="service"
                  required
                  value={formData.service}
                  onChange={handleChange}
                  className="floating-select"
                >
                  <option value="" disabled hidden></option>
                  <option value="Web Design & Dev">Web Design & Development</option>
                  <option value="Motions & Animations">Motions & Interactive Animations</option>
                  <option value="Deployment & Cloud Management">Deployment & Cloud Management</option>
                  <option value="Branding & UI/UX">Branding & UI/UX Design System</option>
                  <option value="Other Project">Other / General Consultation</option>
                </select>
                <label htmlFor="service" className="floating-label">Service</label>
                <div className="select-arrow-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </div>
              </div>

              {/* Project Detail */}
              <div className={`floating-group ${formData.message ? 'has-value' : ''}`}>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows="4"
                  placeholder=" "
                  value={formData.message}
                  onChange={handleChange}
                  className="floating-textarea"
                ></textarea>
                <label htmlFor="message" className="floating-label">Project Detail</label>
              </div>

              <div className="form-submit-row">
                <button 
                  type="submit" 
                  className="form-submit-btn"
                  disabled={isSubmitting}
                >
                  <span>
                    {isSubmitting
                      ? 'Sending...'
                      : submitStatus === 'success'
                      ? 'Message Sent!'
                      : 'Send Message'}
                  </span>
                  {!isSubmitting && (
                    <svg 
                      width="16" 
                      height="16" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="2.5" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                    >
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  )}
                </button>
                {submitStatus === 'success' && (
                  <span className="submit-success-msg">Thank you! Your message has been sent directly to Ernesto.</span>
                )}
                {submitStatus === 'error' && (
                  <span className="submit-error-msg">{submitError || 'Failed to send message. Please try again.'}</span>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
