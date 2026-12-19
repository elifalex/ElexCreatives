"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import emailjs from '@emailjs/browser';
import ServiceSchema from './components/schemas/ServiceSchema';

interface AppCardProps {
  icon: string;
  name: string;
  category: string;
  timeline: string;
  description: string;
  features: string[];
  challenges: string[];
  techStack: string[];
  appStoreUrl?: string;
  playStoreUrl?: string;
  screenshots: string[];
  comingSoon?: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}

function AppCard({
  icon,
  name,
  category,
  timeline,
  description,
  features,
  challenges,
  techStack,
  appStoreUrl,
  playStoreUrl,
  screenshots,
  comingSoon,
  isExpanded,
  onToggle
}: AppCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isExpanded && cardRef.current) {
      // Wait for expansion animation, then scroll
      setTimeout(() => {
        const headerHeight = 80; // Account for sticky header
        const cardTop = cardRef.current!.getBoundingClientRect().top + window.scrollY;
        const scrollTo = cardTop - headerHeight - 20; // 20px padding from header

        window.scrollTo({ top: scrollTo, behavior: 'smooth' });
      }, 100);
    }
  }, [isExpanded]);

  return (
    <div
      ref={cardRef}
      className={`bg-white/60 backdrop-blur-xl border border-gray-200/50 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden ${
        isExpanded ? 'ring-2 ring-black/5' : ''
      }`}
      onClick={onToggle}
    >
      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <Image
          src={icon}
          alt={`${name} icon`}
          width={64}
          height={64}
          className="rounded-2xl flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1 flex-wrap">
            <h3 className="text-xl font-medium text-black">{name}</h3>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
              {category}
            </span>
          </div>
          <p className="text-sm text-gray-400">{timeline}</p>
        </div>
      </div>

      {/* Description */}
      <p className="text-gray-600 text-sm leading-relaxed mb-4">
        {description}
      </p>

      {/* Expand indicator */}
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
        <span>{isExpanded ? '← Click to hide details' : 'Click to view details →'}</span>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <div className="pt-4 border-t border-gray-200/50 space-y-6 overflow-x-hidden" onClick={(e) => e.stopPropagation()}>
          {/* Screenshots */}
          {screenshots.length > 0 && (
            <div className="flex justify-center mb-6 w-full">
              <ScreenshotCarousel appName={name} screenshots={screenshots} />
            </div>
          )}

          {/* Features */}
          <div>
            <h4 className="text-sm font-medium text-black mb-3">Main features</h4>
            <ul className="space-y-1 text-gray-600 text-sm">
              {features.map((feature, index) => (
                <li key={index}>• {feature}</li>
              ))}
            </ul>
          </div>

          {/* Challenges */}
          <div>
            <h4 className="text-sm font-medium text-black mb-3">Key challenges tackled</h4>
            <ul className="space-y-1 text-gray-600 text-sm">
              {challenges.map((challenge, index) => (
                <li key={index}>• {challenge}</li>
              ))}
            </ul>
          </div>

          {/* Tech Stack */}
          <div>
            <div className="flex flex-wrap gap-2">
              {techStack.map((tech, index) => (
                <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 text-xs">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Store Links */}
          <div className="flex gap-4 pt-2">
            {comingSoon ? (
              <div className="inline-block px-6 py-3 border border-gray-300 text-gray-400 text-sm font-medium cursor-not-allowed">
                Coming Soon
              </div>
            ) : (
              <>
                {appStoreUrl && (
                  <a
                    href={appStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block px-6 py-3 border border-black text-black text-sm font-medium hover:bg-black hover:text-white transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    App Store
                  </a>
                )}
                {playStoreUrl && (
                  <a
                    href={playStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block px-6 py-3 bg-black text-white text-sm font-medium hover:bg-gray-800 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Google Play
                  </a>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface ScreenshotCarouselProps {
  appName: string;
  screenshots: string[];
}

function ScreenshotCarousel({ appName, screenshots }: ScreenshotCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 640);
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % screenshots.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;
    const currentTouch = e.targetTouches[0].clientX;
    const diff = currentTouch - touchStart;
    setDragOffset(diff);
    setTouchEnd(currentTouch);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      nextSlide();
    }
    if (isRightSwipe) {
      prevSlide();
    }

    setTouchStart(0);
    setTouchEnd(0);
    setIsDragging(false);
    setDragOffset(0);
  };

  const imageWidth = isMobile ? 160 : 200;
  const gap = isMobile ? 12 : 16;

  return (
    <div className="relative w-full max-w-sm mx-auto overflow-hidden">
      <div
        className="touch-pan-y select-none py-4"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex gap-4 sm:gap-6 transition-transform duration-300 ease-out"
          style={{
            transform: `translateX(calc(50% - ${imageWidth / 2}px - ${currentIndex * (imageWidth + gap)}px + ${isDragging ? dragOffset : 0}px))`,
            transition: isDragging ? 'none' : 'transform 0.3s ease-out'
          }}
        >
          {screenshots.map((screenshot, index) => (
            <div
              key={index}
              className={`flex-shrink-0 w-[160px] sm:w-[200px] transition-all duration-300 ${
                index === currentIndex ? 'opacity-100 scale-100' : 'opacity-30 scale-95'
              }`}
            >
              <Image
                src={screenshot}
                alt={`${appName} screenshot ${index + 1}`}
                width={200}
                height={400}
                className="w-full h-auto object-contain pointer-events-none rounded-2xl shadow-xl"
              />
            </div>
          ))}
        </div>
      </div>

      {screenshots.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-colors z-10 shadow-lg text-sm sm:text-base"
            aria-label="Previous screenshot"
          >
            ←
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-colors z-10 shadow-lg text-sm sm:text-base"
            aria-label="Next screenshot"
          >
            →
          </button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-2 bg-black/60 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full">
            {screenshots.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-colors ${
                  index === currentIndex ? 'bg-white' : 'bg-white/40'
                }`}
                aria-label={`Go to screenshot ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function Home() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    projectType: "",
    timeline: "",
    message: "",
  });
  const [formStatus, setFormStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [expandedApp, setExpandedApp] = useState<string | null>(null);
  const [notification, setNotification] = useState<{show: boolean, type: 'success' | 'error', message: string}>({
    show: false,
    type: 'success',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus("sending");

    try {
      // EmailJS configuration
      const serviceId = 'service_kme1o1f';
      const templateId = 'template_hnamvvk';  // Template for email to elexcreatives@gmail.com
      const autoReplyTemplateId = 'template_p9o9po7';  // Template for confirmation to user
      const publicKey = 'J85w1TmWlGhUcK7xU';

      const templateParams = {
        from_name: formData.name,
        from_email: formData.email,
        project_type: formData.projectType,
        timeline: formData.timeline,
        message: formData.message,
        to_email: 'elexcreatives@gmail.com',
      };

      // Send email to elexcreatives@gmail.com (this is the critical one)
      console.log('Sending main email to elexcreatives@gmail.com...');
      await emailjs.send(serviceId, templateId, templateParams, publicKey);
      console.log('Main email sent successfully!');

      // Try to send auto-reply - if this fails, still show success
      try {
        console.log('Sending auto-reply to user...');
        await emailjs.send(serviceId, autoReplyTemplateId, templateParams, publicKey);
        console.log('Auto-reply sent successfully!');
      } catch (autoReplyError) {
        console.warn('Auto-reply failed (but main email was sent):', autoReplyError);
        // Don't throw - we still want to show success since main email worked
      }

      setFormStatus("sent");
      setFormData({ name: "", email: "", projectType: "", timeline: "", message: "" });
      setNotification({
        show: true,
        type: 'success',
        message: 'Thank you! Your message has been sent successfully. We\'ll get back to you shortly.'
      });

      setTimeout(() => {
        setFormStatus("idle");
        setNotification({show: false, type: 'success', message: ''});
      }, 5000);
    } catch (error) {
      console.error('Email sending failed:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      setFormStatus("error");
      setNotification({
        show: true,
        type: 'error',
        message: 'Oops! Something went wrong. Please try again or email us directly at elexcreatives@gmail.com'
      });

      setTimeout(() => {
        setFormStatus("idle");
        setNotification({show: false, type: 'error', message: ''});
      }, 5000);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeMobileMenu = () => document.getElementById('mobile-menu')?.classList.add('hidden');

  return (
    <div className="min-h-screen bg-white">
      <ServiceSchema />

      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <button
                onClick={scrollToTop}
                className="hover:opacity-70 transition-opacity"
              >
                <Image
                  src="/icons/ElexCreatives Logo - Website.png"
                  alt="ElexCreatives"
                  width={140}
                  height={36}
                  className="h-8 w-auto"
                />
              </button>

              <div className="hidden md:flex items-center gap-8">
                <a href="#apps" className="text-sm text-gray-600 hover:text-black transition-colors">
                  Work
                </a>
                <Link href="/services/mobile-app-development-for-startups" className="text-sm text-gray-600 hover:text-black transition-colors">
                  Services
                </Link>
                <Link href="/blog" className="text-sm text-gray-600 hover:text-black transition-colors">
                  Blog
                </Link>
                <Link href="/faq" className="text-sm text-gray-600 hover:text-black transition-colors">
                  FAQ
                </Link>
                <a
                  href="#contact"
                  className="px-5 py-2.5 bg-black text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
                >
                  Start a project
                </a>
              </div>

              <button
                onClick={() => document.getElementById('mobile-menu')?.classList.toggle('hidden')}
                className="md:hidden text-black p-2"
                aria-label="Toggle menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>

            <div id="mobile-menu" className="hidden md:hidden pt-4 pb-2">
              <div className="flex flex-col gap-3">
                <a href="#apps" onClick={closeMobileMenu} className="text-sm text-gray-600 hover:text-black transition-colors px-2 py-1">
                  Work
                </a>
                <Link href="/services/mobile-app-development-for-startups" className="text-sm text-gray-600 hover:text-black transition-colors px-2 py-1">
                  Services
                </Link>
                <Link href="/blog" className="text-sm text-gray-600 hover:text-black transition-colors px-2 py-1">
                  Blog
                </Link>
                <Link href="/faq" className="text-sm text-gray-600 hover:text-black transition-colors px-2 py-1">
                  FAQ
                </Link>
                <a
                  href="#contact"
                  onClick={closeMobileMenu}
                  className="inline-block text-center px-5 py-2.5 bg-black text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors mt-2"
                >
                  Start a project
                </a>
              </div>
            </div>
          </div>
        </nav>

      {/* Notification Toast */}
      {notification.show && (
        <div className={`fixed top-24 left-4 right-4 sm:left-auto sm:right-8 sm:max-w-md z-[60] p-5 rounded-2xl bg-white border shadow-lg animate-slide-down ${
          notification.type === 'success' ? 'border-gray-200 text-black' : 'border-red-300 text-red-900'
        }`}>
          <p className="text-sm leading-relaxed">{notification.message}</p>
        </div>
      )}

      {/* Hero */}
      <section className="bg-stone-50 border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 pt-20 pb-16 lg:pt-28 lg:pb-24 grid lg:grid-cols-[1fr_1.1fr] gap-14 lg:gap-16 items-center">
          <div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-black leading-[1.05] tracking-tight mb-6">
              We design and build mobile apps for founders.
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed mb-10 max-w-md">
              From first idea to the App Store in 6–8 weeks. Fixed price, with revisions until it&apos;s right.
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <a
                href="#contact"
                className="inline-block px-7 py-3.5 bg-black text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
              >
                Start a project
              </a>
              <a href="#apps" className="text-sm font-medium text-black underline underline-offset-4 decoration-gray-300 hover:decoration-black transition-colors">
                See our work
              </a>
            </div>
          </div>

          {/* Real work: one screen from each shipped app */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 items-start">
            {[
              { src: '/screenshots/avid/1.png', alt: 'Avid goal tracker app screen', offset: 'mt-10' },
              { src: '/screenshots/SpeedDots/SpeedDots - 1.png', alt: 'SpeedDots game app screen', offset: '' },
              { src: '/screenshots/DailyIntentions/1.png', alt: 'DailyIntentions app screen', offset: 'mt-10' },
            ].map((shot) => (
              <div key={shot.src} className={`${shot.offset} rounded-2xl overflow-hidden border border-gray-200 bg-white`}>
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  width={1242}
                  height={2688}
                  priority
                  sizes="(min-width: 1024px) 200px, 30vw"
                  className="w-full h-auto"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Signals Stats Bar */}
      <section className={"border-b border-gray-200 bg-white py-10"}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-6 md:gap-8 text-center items-center">
            <div>
              <div className="text-3xl md:text-4xl font-bold text-black mb-2">3+2</div>
              <div className="text-sm text-gray-600">Delivered / Ongoing</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-black mb-2">10+</div>
              <div className="text-sm text-gray-600">Code Audits</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-black mb-2">300+</div>
              <div className="text-sm text-gray-600">Active Users</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-black mb-2">5.0★</div>
              <div className="text-sm text-gray-600">Average Rating</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-black mb-2">6-8</div>
              <div className="text-sm text-gray-600">Weeks to Launch</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-black mb-2">Week 2</div>
              <div className="text-sm text-gray-600">Revenue Generated</div>
            </div>
          </div>
        </div>
      </section>

      {/* User Reviews Section */}
      <section className={"max-w-full mx-auto pt-16 pb-16 bg-white overflow-hidden"}>
        <div className="max-w-6xl mx-auto px-6 mb-8">
          <h2 className="text-xl font-medium text-black mb-2 text-center">What Users Say</h2>
          <p className="text-center text-gray-600 text-sm">Real feedback from App Store & Google Play</p>
        </div>

        {/* Auto-scrolling carousel */}
        <div className="relative">
          <div className="flex animate-scroll-left gap-4" style={{ width: 'max-content' }}>
            {/* Mixed reviews from all apps */}
            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"Epic time passing game. Becomes very addictive."</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center text-white text-xs font-bold">W</div>
                <div>
                  <p className="text-sm font-medium text-black">William T.</p>
                  <p className="text-xs text-gray-500">SpeedDots • Google Play</p>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"Really helps me stay consistent with my goals. Love the widgets on my home screen!"</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">M</div>
                <div>
                  <p className="text-sm font-medium text-black">mitchb_92</p>
                  <p className="text-xs text-gray-500">Avid • App Store</p>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"Love this game, simple and very effective"</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">T</div>
                <div>
                  <p className="text-sm font-medium text-black">Toteeeem</p>
                  <p className="text-xs text-gray-500">SpeedDots • App Store</p>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"The prompts are thoughtful and help me reflect. Perfect for my morning routine."</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-pink-500 rounded-full flex items-center justify-center text-white text-xs font-bold">E</div>
                <div>
                  <p className="text-sm font-medium text-black">Emma</p>
                  <p className="text-xs text-gray-500">DailyIntentions • App Store</p>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(4)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
                <span className="text-gray-300 text-lg">★</span>
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"Good habit tracker with nice widgets. Would love a dark mode though!"</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">J</div>
                <div>
                  <p className="text-sm font-medium text-black">JKWilliams</p>
                  <p className="text-xs text-gray-500">Avid • App Store</p>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"Very good to improve how fast you react"</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-red-400 to-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">A</div>
                <div>
                  <p className="text-sm font-medium text-black">Aquapark</p>
                  <p className="text-xs text-gray-500">SpeedDots • App Store</p>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"Simple app but really effective. The streak counter keeps me motivated!"</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">S</div>
                <div>
                  <p className="text-sm font-medium text-black">sarah_chen</p>
                  <p className="text-xs text-gray-500">Avid • App Store</p>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(4)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
                <span className="text-gray-300 text-lg">★</span>
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"Nice journaling app with good prompts. Wish I could customize them more."</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 to-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-bold">A</div>
                <div>
                  <p className="text-sm font-medium text-black">AlexP</p>
                  <p className="text-xs text-gray-500">DailyIntentions • Google Play</p>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"Been using it every morning. Really helps me start the day with intention."</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-teal-500 rounded-full flex items-center justify-center text-white text-xs font-bold">L</div>
                <div>
                  <p className="text-sm font-medium text-black">lisaharden</p>
                  <p className="text-xs text-gray-500">DailyIntentions • App Store</p>
                </div>
              </div>
            </div>

            {/* Duplicate set for seamless loop */}
            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"Epic time passing game. Becomes very addictive."</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center text-white text-xs font-bold">W</div>
                <div>
                  <p className="text-sm font-medium text-black">William T.</p>
                  <p className="text-xs text-gray-500">SpeedDots • Google Play</p>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"Really helps me stay consistent with my goals. Love the widgets on my home screen!"</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">M</div>
                <div>
                  <p className="text-sm font-medium text-black">mitchb_92</p>
                  <p className="text-xs text-gray-500">Avid • App Store</p>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"Love this game, simple and very effective"</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">T</div>
                <div>
                  <p className="text-sm font-medium text-black">Toteeeem</p>
                  <p className="text-xs text-gray-500">SpeedDots • App Store</p>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (<span key={i} className="text-yellow-500 text-lg">★</span>))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">"The prompts are thoughtful and help me reflect. Perfect for my morning routine."</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-pink-500 rounded-full flex items-center justify-center text-white text-xs font-bold">E</div>
                <div>
                  <p className="text-sm font-medium text-black">Emma</p>
                  <p className="text-xs text-gray-500">DailyIntentions • App Store</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Apps Section */}
      <section id="apps" className={"max-w-5xl mx-auto px-6 pt-20 pb-16 border-t border-gray-200 scroll-mt-20"}>
        <h2 className="text-3xl font-semibold tracking-tight text-black mb-10">Selected work</h2>

        {/* App Selector Cards - App Store Style */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Avid Card */}
          <button
            onClick={() => setExpandedApp(expandedApp === 'Avid' ? null : 'Avid')}
            className={`bg-white border rounded-2xl p-4 text-left transition-colors duration-200 cursor-pointer ${
              expandedApp === 'Avid' ? 'border-black' : 'border-gray-200 hover:border-gray-400'
            }`}
          >
            <div className="flex items-start gap-4">
              <Image
                src="/icons/Avid Icon.png"
                alt="Avid"
                width={60}
                height={60}
                className="rounded-xl flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-black mb-1">Avid: Goal Tracker</h3>
                <p className="text-xs text-gray-500 mb-2">Productivity</p>
                <p className="text-xs text-gray-600 line-clamp-2">Track goals, build habits</p>
              </div>
            </div>
          </button>

          {/* SpeedDots Card */}
          <button
            onClick={() => setExpandedApp(expandedApp === 'SpeedDots' ? null : 'SpeedDots')}
            className={`bg-white border rounded-2xl p-4 text-left transition-colors duration-200 cursor-pointer ${
              expandedApp === 'SpeedDots' ? 'border-black' : 'border-gray-200 hover:border-gray-400'
            }`}
          >
            <div className="flex items-start gap-4">
              <Image
                src="/icons/SpeedDots logo 1024x1024.png"
                alt="SpeedDots"
                width={60}
                height={60}
                className="rounded-xl flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-black mb-1">SpeedDots: How fast are you?</h3>
                <p className="text-xs text-gray-500 mb-2">Gaming</p>
                <p className="text-xs text-gray-600 line-clamp-2">The ultimate speed test</p>
              </div>
            </div>
          </button>

          {/* DailyIntention Card */}
          <button
            onClick={() => setExpandedApp(expandedApp === 'DailyIntention' ? null : 'DailyIntention')}
            className={`bg-white border rounded-2xl p-4 text-left transition-colors duration-200 cursor-pointer ${
              expandedApp === 'DailyIntention' ? 'border-black' : 'border-gray-200 hover:border-gray-400'
            }`}
          >
            <div className="flex items-start gap-4">
              <Image
                src="/icons/DailyIntentions_appIcon_android.png"
                alt="DailyIntention"
                width={60}
                height={60}
                className="rounded-xl flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-black mb-1">DailyIntentions</h3>
                <p className="text-xs text-gray-500 mb-2">Wellness</p>
                <p className="text-xs text-gray-600 line-clamp-2">Manifestation through Action</p>
              </div>
            </div>
          </button>
        </div>

        {/* Detail View */}
        {expandedApp && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8">
            {expandedApp === 'Avid' && (
              <div>
                {/* Top: Title and Description - Full Width */}
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-black mb-2">Avid: Goal Tracker</h3>
                  <p className="text-sm text-gray-500 mb-4">Productivity • 6-8 weeks</p>

                  {/* Results Bar */}
                  <p className="text-sm font-medium text-black mb-4">5.0 Rating · Revenue Week 2 · 7 Weeks to Launch</p>

                  <p className="text-gray-600 leading-relaxed text-sm">
                    Minimalistic wellness and goal tracker helping users build sustainable healthy habits through daily to-dos, meal planning, and gamification with streaks and achievement badges.
                  </p>
                </div>

                {/* Bottom: Two Columns - Details + Screenshots */}
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Left: Features, Challenges, Tech Stack */}
                  <div>
                    <div className="mb-5">
                      <h4 className="text-sm font-semibold text-black mb-2">Main features</h4>
                      <ul className="space-y-1 text-gray-600 text-sm">
                        <li>• Daily to-do tracking with calendar view</li>
                        <li>• Meal planning and calorie tracking</li>
                        <li>• Weekly routines that auto-populate calendar</li>
                        <li>• Gamification with 12+ unlockable badges</li>
                        <li>• iOS home and lock screen widgets</li>
                      </ul>
                    </div>

                    <div className="mb-5">
                      <h4 className="text-sm font-semibold text-black mb-2">Key challenges tackled</h4>
                      <ul className="space-y-1 text-gray-600 text-sm">
                        <li>• iOS Widget development with React Native using custom plugins</li>
                        <li>• Complex streak logic for maintaining and resetting user streaks</li>
                        <li>• Dynamic badge system with conditional achievement unlocking</li>
                        <li>• Syncing between local AsyncStorage and Firebase with offline support</li>
                      </ul>
                    </div>

                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-black mb-2">Tech Stack</h4>
                      <div className="flex flex-wrap gap-2">
                        {['React Native', 'Expo', 'TypeScript', 'Firebase', 'RevenueCat'].map((tech) => (
                          <span key={tech} className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-full">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <a
                      href="https://apps.apple.com/id/app/avid-goal-tracker/id6756402199"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block px-6 py-3 bg-black text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
                    >
                      App Store
                    </a>
                  </div>

                  {/* Right: Screenshots */}
                  <div className="flex items-start justify-center">
                    <ScreenshotCarousel appName="Avid" screenshots={[
                      '/screenshots/avid/1.png',
                      '/screenshots/avid/2.png',
                      '/screenshots/avid/3.png',
                      '/screenshots/avid/4.png',
                      '/screenshots/avid/5.png',
                      '/screenshots/avid/6.png',
                    ]} />
                  </div>
                </div>
              </div>
            )}

            {expandedApp === 'SpeedDots' && (
              <div>
                {/* Top: Title and Description - Full Width */}
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-black mb-2">SpeedDots: How fast are you?</h3>
                  <p className="text-sm text-gray-500 mb-4">Gaming • 6-8 weeks</p>

                  {/* Results Bar */}
                  <p className="text-sm font-medium text-black mb-4">5.0 Rating · iOS + Android · 8 Weeks to Launch</p>

                  <p className="text-gray-600 leading-relaxed text-sm">
                    Arcade game testing reaction speed with global competition. Players tap dots as fast as possible across multiple game modes.
                  </p>
                </div>

                {/* Bottom: Two Columns - Details + Screenshots */}
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Left: Features, Challenges, Tech Stack */}
                  <div>
                    <div className="mb-5">
                      <h4 className="text-sm font-semibold text-black mb-2">Main features</h4>
                      <ul className="space-y-1 text-gray-600 text-sm">
                        <li>• Firebase authentication</li>
                        <li>• 5-leaderboard system</li>
                        <li>• AdMob rewarded video ads</li>
                        <li>• Real-time score synchronization</li>
                        <li>• Multi-touch gesture handling</li>
                      </ul>
                    </div>

                    <div className="mb-5">
                      <h4 className="text-sm font-semibold text-black mb-2">Key challenges tackled</h4>
                      <ul className="space-y-1 text-gray-600 text-sm">
                        <li>• Cross-leaderboard score aggregation across all game modes</li>
                        <li>• Firebase optimization: 5-minute cache to prevent write conflicts</li>
                        <li>• 60fps gameplay with instant haptic feedback on multi-touch</li>
                        <li>• Scalable architecture for 100-1,000+ concurrent players</li>
                      </ul>
                    </div>

                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-black mb-2">Tech Stack</h4>
                      <div className="flex flex-wrap gap-2">
                        {['React Native', 'Expo', 'TypeScript', 'Firebase', 'AdMob'].map((tech) => (
                          <span key={tech} className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-full">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <a
                        href="https://apps.apple.com/us/app/speeddots-how-fast-are-you/id6755077344"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block px-6 py-3 bg-black text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
                      >
                        App Store
                      </a>
                      <a
                        href="https://play.google.com/store/apps/details?id=com.alexprv.speeddots"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block px-6 py-3 border border-black text-black text-sm font-medium rounded-full hover:bg-black hover:text-white transition-colors"
                      >
                        Google Play
                      </a>
                    </div>
                  </div>

                  {/* Right: Screenshots */}
                  <div className="flex items-start justify-center">
                    <ScreenshotCarousel appName="SpeedDots" screenshots={[
                      '/screenshots/SpeedDots/SpeedDots - 1.png',
                      '/screenshots/SpeedDots/SpeedDots - 2.png',
                      '/screenshots/SpeedDots/SpeedDots - 3.png',
                      '/screenshots/SpeedDots/SpeedDots - 4.png',
                      '/screenshots/SpeedDots/SpeedDots - 5.png',
                    ]} />
                  </div>
                </div>
              </div>
            )}

            {expandedApp === 'DailyIntention' && (
              <div>
                {/* Top: Title and Description - Full Width */}
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-black mb-2">DailyIntentions</h3>
                  <p className="text-sm text-gray-500 mb-4">Wellness - Lifestyle • 6-8 weeks</p>

                  {/* Results Bar */}
                  <p className="text-sm font-medium text-black mb-4">5.0 Rating · iOS + Android · 7 Weeks to Launch</p>

                  <p className="text-gray-600 leading-relaxed text-sm">
                    Manifestation and intention-setting app helping users align daily actions with long-term goals through guided prompts and journaling.
                  </p>
                </div>

                {/* Bottom: Two Columns - Details + Screenshots */}
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Left: Features, Challenges, Tech Stack */}
                  <div>
                    <div className="mb-5">
                      <h4 className="text-sm font-semibold text-black mb-2">Main features</h4>
                      <ul className="space-y-1 text-gray-600 text-sm">
                        <li>• Firebase authentication with data migration</li>
                        <li>• RevenueCat subscription system</li>
                        <li>• Push notifications for daily reminders</li>
                        <li>• Weekly streak tracking</li>
                        <li>• Personal journal data export</li>
                      </ul>
                    </div>

                    <div className="mb-5">
                      <h4 className="text-sm font-semibold text-black mb-2">Key challenges tackled</h4>
                      <ul className="space-y-1 text-gray-600 text-sm">
                        <li>• Seamless local-to-cloud data migration for users' journal data</li>
                        <li>• Full RevenueCat integration for cross-platform payment handling</li>
                        <li>• Designed intuitive UI to create a calm, focused experience</li>
                        <li>• Weekly streak system and push notifications to build daily habits</li>
                      </ul>
                    </div>

                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-black mb-2">Tech Stack</h4>
                      <div className="flex flex-wrap gap-2">
                        {['React Native', 'Expo', 'TypeScript', 'Firebase', 'RevenueCat'].map((tech) => (
                          <span key={tech} className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-full">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <a
                        href="https://apps.apple.com/us/app/dailyintentions/id6754063190"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block px-6 py-3 bg-black text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
                      >
                        App Store
                      </a>
                      <a
                        href="https://play.google.com/store/apps/details?id=com.alexprv.dailyintentions"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block px-6 py-3 border border-black text-black text-sm font-medium rounded-full hover:bg-black hover:text-white transition-colors"
                      >
                        Google Play
                      </a>
                    </div>
                  </div>

                  {/* Right: Screenshots */}
                  <div className="flex items-start justify-center">
                    <ScreenshotCarousel appName="DailyIntention" screenshots={[
                      '/screenshots/DailyIntentions/1.png',
                      '/screenshots/DailyIntentions/2.png',
                      '/screenshots/DailyIntentions/3.png',
                      '/screenshots/DailyIntentions/4.png',
                      '/screenshots/DailyIntentions/5.png',
                    ]} />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Services Section */}
      <section id="services" className="max-w-5xl mx-auto px-6 py-16 border-t border-gray-200 bg-gradient-to-b from-white to-gray-50">
        <h2 className="text-3xl font-semibold tracking-tight text-black mb-6">How we work</h2>
        <p className="text-gray-600 leading-relaxed mb-12 max-w-3xl text-sm">
          ElexCreatives is a product studio that partners with founders to design, build, and launch mobile apps that users love. From first concept to App Store launch, we handle design, development, and deployment — so you can focus on your vision.
        </p>

        {/* Problem/Solution Cards */}
        <div className="mb-12">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Card 1: Idea */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h3 className="text-base font-semibold text-black mb-2">
                Have an app idea?
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                No technical background needed. We translate your vision into a fully functional app.
              </p>
            </div>

            {/* Card 2: Fixed Price */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h3 className="text-base font-semibold text-black mb-2">
                Fixed price, no surprises
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Transparent pricing from day one. No unpredictable hourly rates or hidden costs.
              </p>
            </div>

            {/* Card 3: Design + Dev */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h3 className="text-base font-semibold text-black mb-2">
                Design + Development
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                No need to coordinate multiple teams. We handle both beautiful design and solid code.
              </p>
            </div>

            {/* Card 4: Timeline */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h3 className="text-base font-semibold text-black mb-2">
                Weeks, not months
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Traditional agencies take forever. We deliver production-ready apps in 8 weeks or less.
              </p>
            </div>

            {/* Card 5: Full Cycle */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h3 className="text-base font-semibold text-black mb-2">
                Full cycle execution
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                From brand identity to App Store launch. We handle every step of the journey.
              </p>
            </div>

            {/* Card 6: Iteration */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h3 className="text-base font-semibold text-black mb-2">
                Unlimited revisions
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                We iterate until you're satisfied. Your success is our priority.
              </p>
            </div>
          </div>
        </div>

        {/* Tools */}
        <p className="mt-10 text-sm text-gray-500">
          Built with React Native, Expo, TypeScript, Firebase and RevenueCat, so one codebase ships to both iOS and Android.
        </p>

        <div className="border-t border-gray-200 mt-16 pt-12">
          <h2 className="text-3xl font-semibold tracking-tight text-black mb-8">Services</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Service 1: Turn-key Development */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8">
            <h3 className="text-lg font-medium text-black mb-3">Turn-key Development</h3>
            <p className="text-gray-600 mb-4 leading-relaxed text-sm">
              From idea to App Store delivery. We handle the complete journey—brand identity, logo design,
              UX/UI, and React Native development for iOS and Android.
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="text-black mt-1">→</span>
                <div>
                  <p className="text-sm font-medium text-black">Brand Identity & Logos</p>
                  <p className="text-xs text-gray-600">Visual identity that resonates</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-black mt-1">→</span>
                <div>
                  <p className="text-sm font-medium text-black">UX/UI Design</p>
                  <p className="text-xs text-gray-600">Fluid, modern user experiences</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-black mt-1">→</span>
                <div>
                  <p className="text-sm font-medium text-black">React Native Development</p>
                  <p className="text-xs text-gray-600">Clean architecture, tested code</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-black mt-1">→</span>
                <div>
                  <p className="text-sm font-medium text-black">API Integrations</p>
                  <p className="text-xs text-gray-600">OpenAI, Firebase, RevenueCat, and more</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-black mt-1">→</span>
                <div>
                  <p className="text-sm font-medium text-black">App Store Launch</p>
                  <p className="text-xs text-gray-600">Full deployment to iOS & Android</p>
                </div>
              </div>
            </div>
          </div>

          {/* Service 2: Code Review & Revamp */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8">
            <h3 className="text-lg font-medium text-black mb-3">Code Review & Revamp</h3>
            <p className="text-gray-600 mb-4 leading-relaxed text-sm">
              Already have a React Native app? We audit your codebase, identify issues, and revamp it
              with best practices, performance improvements, and modern architecture.
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="text-black mt-1">→</span>
                <div>
                  <p className="text-sm font-medium text-black">Code Audit</p>
                  <p className="text-xs text-gray-600">Deep dive into your existing codebase</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-black mt-1">→</span>
                <div>
                  <p className="text-sm font-medium text-black">Performance Optimization</p>
                  <p className="text-xs text-gray-600">Faster load times, smoother interactions</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-black mt-1">→</span>
                <div>
                  <p className="text-sm font-medium text-black">Architecture Refactoring</p>
                  <p className="text-xs text-gray-600">Scalable, maintainable code structure</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-black mt-1">→</span>
                <div>
                  <p className="text-sm font-medium text-black">Bug Fixes & Testing</p>
                  <p className="text-xs text-gray-600">Resolve issues, add comprehensive tests</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA to detailed service page */}
        <div className="mt-12 text-center">
          <Link
            href="/services/mobile-app-development-for-startups"
            className="inline-block bg-black text-white px-7 py-3.5 rounded-full hover:bg-gray-800 transition-colors font-medium text-sm"
          >
            Learn More About Our Process →
          </Link>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="max-w-5xl mx-auto px-6 py-16 border-t border-gray-200">
        <h2 className="text-3xl font-semibold tracking-tight text-black mb-10">About</h2>

        <div className="max-w-2xl">
          <p className="text-gray-600 leading-relaxed mb-4 text-sm">
            ElexCreatives is a product studio that partners with founders to transform app ideas into successful products.
          </p>
          <p className="text-gray-600 leading-relaxed mb-4 text-sm">
            We specialize in building mobile apps that users love — combining clear design,
            clean code, and strategic thinking to deliver products that drive real business results.
          </p>
          <p className="text-gray-600 leading-relaxed mb-4 text-sm">
            Working with startups and entrepreneurs worldwide, we handle everything from initial concept to App Store launch.
            Every project gets our full attention, with unlimited revisions until you're completely satisfied.
          </p>
          <p className="text-gray-600 leading-relaxed text-sm">
            If you have an app idea and need a partner who understands both the business and technical side,
            ElexCreatives is built for you.
          </p>
        </div>
      </section>

      {/* Blog/Resources Section */}
      <section className="max-w-5xl mx-auto px-6 py-16 border-t border-gray-200 bg-gradient-to-b from-gray-50 to-white">
        <h2 className="text-3xl font-semibold tracking-tight text-black mb-6">Resources</h2>
        <p className="text-gray-600 leading-relaxed mb-8 max-w-3xl text-sm">
          Learn about mobile app development, React Native, and startup best practices from our blog.
        </p>
        <Link
          href="/blog"
          className="inline-block bg-white border border-black text-black px-7 py-3.5 rounded-full hover:bg-black hover:text-white transition-colors font-medium text-sm"
        >
          Read Our Blog →
        </Link>
      </section>

      {/* Contact Section */}
      <section id="contact" className="max-w-5xl mx-auto px-6 py-16 border-t border-gray-200">
        <h2 className="text-3xl font-semibold tracking-tight text-black mb-10">Contact</h2>

        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <p className="text-gray-600 mb-6 leading-relaxed text-sm">
              Got an app idea? Need to revamp existing code? Let's discuss your project.
            </p>
            <div className="space-y-3 text-sm text-gray-600">
              <p>
                Fill out the form with details about your project, and we'll get back to you within 48 hours with a personalized proposal.
              </p>
              <p>
                Or email us directly at:{" "}
                <a href="mailto:elexcreatives@gmail.com" className="text-black hover:underline font-medium">
                  elexcreatives@gmail.com
                </a>
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name & Email - Side by side on desktop */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Name *
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 text-black focus:border-black focus:outline-none transition-colors"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 text-black focus:border-black focus:outline-none transition-colors"
                  placeholder="your@email.com"
                />
              </div>
            </div>

            {/* Project Type */}
            <div>
              <label htmlFor="projectType" className="block text-sm font-medium text-gray-700 mb-2">
                What do you need? *
              </label>
              <select
                id="projectType"
                value={formData.projectType}
                onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-lg border border-gray-300 text-black focus:border-black focus:outline-none transition-colors bg-white"
              >
                <option value="">Select a service</option>
                <option value="New App Development">New App Development</option>
                <option value="Code Review & Audit">Code Review & Audit</option>
                <option value="Feature Addition">Feature Addition to Existing App</option>
                <option value="Not Sure / Consultation">Not Sure / Need Consultation</option>
              </select>
            </div>

            {/* Timeline */}
            <div>
              <label htmlFor="timeline" className="block text-sm font-medium text-gray-700 mb-2">
                Timeline
              </label>
              <select
                id="timeline"
                value={formData.timeline}
                onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 text-black focus:border-black focus:outline-none transition-colors bg-white"
              >
                <option value="">Flexible</option>
                <option value="1-2 months">1-2 months</option>
                <option value="2-3 months">2-3 months</option>
                <option value="3+ months">3+ months</option>
                <option value="Just exploring">Just exploring</option>
              </select>
            </div>

            {/* Project Description */}
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                Tell us about your project *
              </label>
              <textarea
                id="message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
                rows={5}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 text-black focus:border-black focus:outline-none transition-colors resize-none"
                placeholder="Describe your app idea, current challenges, or what you're looking to build..."
              />
            </div>

            <button
              type="submit"
              disabled={formStatus === "sending"}
              className="w-full px-6 py-4 rounded-full bg-black text-white text-sm font-medium hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {formStatus === "sending" ? "Sending..." : formStatus === "sent" ? "Sent" : formStatus === "error" ? "Try Again" : "Send Project Details"}
            </button>

            <p className="text-xs text-gray-500 text-center">
              We'll review your project and respond within 48 hours
            </p>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <p className="text-sm text-gray-400">© {new Date().getFullYear()} Elex Creatives</p>
            <a
              href="https://www.linkedin.com/company/elexcreatives/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-400 hover:text-black transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
              </svg>
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
