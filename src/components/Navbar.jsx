import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Link, useLocation, useNavigate } from '../lib/router-compat';
import { Menu, X, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, profile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const displayName = profile?.name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Annu Shakya';

  // Smooth scroll handler ONLY when already on '/'; otherwise Next.js <Link href="/#id"> navigates home cleanly
  const handleScrollTo = (id) => (e) => {
    setIsOpen(false);
    if (location.pathname === '/') {
      e.preventDefault();
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  // Dedicated App Top Header (for Dashboard, Templates/Gallery, Profile, and Host pages)
  const isAppPage = [
    '/dashboard',
    '/host',
    '/templates',
    '/gallery',
    '/profile',
    '/buy',
  ].some((p) => location.pathname === p || location.pathname.startsWith(p + '/'));

  if (isAppPage) {
    const isDashboard = location.pathname === '/dashboard' || location.pathname === '/host';
    const isTemplates = location.pathname === '/templates' || location.pathname === '/gallery';

    return (
      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
        <div className="container-custom mx-auto px-4 sm:px-8 h-16 flex items-center justify-between max-w-6xl">
          {/* Left: Brand & Navigation Tabs */}
          <div className="flex items-center gap-8 h-16">
            <Link to="/" className="flex items-center gap-2.5 font-heading text-2xl font-bold text-[#512D38] tracking-tight">
              <Image
                src="/logo-aahvaaan-mark.webp"
                alt=""
                aria-hidden="true"
                width={34}
                height={34}
                className="h-8 w-8 rounded-full border border-gold/50 object-cover shrink-0 bg-[#FBF8EF]"
              />
              <span>Aahvaaan</span>
            </Link>

            <nav className="flex items-center gap-6 sm:gap-8 h-16 text-sm font-body">
              {user && (
                <Link
                  to="/dashboard"
                  className={`h-full flex items-center transition-colors relative font-medium ${
                    isDashboard
                      ? 'text-charcoal font-semibold border-b-2 border-[#512D38]'
                      : 'text-charcoal/70 hover:text-[#512D38]'
                  }`}
                >
                  My invitations
                </Link>
              )}

              <Link
                to="/templates"
                className={`h-full flex items-center transition-colors relative font-medium ${
                  isTemplates
                    ? 'text-charcoal font-semibold border-b-2 border-[#512D38]'
                    : 'text-charcoal/70 hover:text-[#512D38]'
                }`}
              >
                Templates
              </Link>
            </nav>
          </div>

          {/* Right: Auth-aware Action Button (Sign in when logged out; Dashboard + Profile when logged in) */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="px-4 py-1.5 rounded-full bg-[#512D38] hover:bg-[#3D1E28] text-white text-xs font-semibold shadow-xs transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 font-body text-sm text-charcoal/80 hover:text-[#512D38] transition-colors group"
                  title="Account Settings"
                >
                  <div className="w-8 h-8 rounded-full bg-ivory border border-champagne flex items-center justify-center text-charcoal/70 group-hover:border-[#512D38] group-hover:text-[#512D38] transition-colors">
                    <User size={16} />
                  </div>
                </Link>
              </>
            ) : (
              <Link
                to="/login"
                className="px-5 py-1.5 rounded-full bg-[#512D38] hover:bg-[#3D1E28] text-white text-xs font-semibold shadow-xs transition-colors"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
    );
  }

  // Marketing / Home Page Floating Pill Navigation
  return (
    <header className="fixed top-3 sm:top-5 left-0 right-0 z-50 flex justify-center px-3 sm:px-6 pointer-events-none">
      <div className="w-full max-w-5xl flex flex-col items-center">
        {/* Floating Pill Nav Bar */}
        <nav className="pointer-events-auto w-full bg-white/95 backdrop-blur-md rounded-full px-5 sm:px-7 py-2 sm:py-2.5 shadow-lg border border-champagne/60 flex items-center justify-between transition-all">
          {/* Logo on Left */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <Image
              src="/logo-aahvaaan-mark.webp"
              alt=""
              aria-hidden="true"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full border border-gold/50 object-cover shrink-0 bg-[#FBF8EF]"
            />
            <span className="font-heading text-xl sm:text-2xl font-bold text-wine tracking-tight">
              Aahvaaan
            </span>
          </Link>

          {/* Desktop Links in Center */}
          <div className="hidden md:flex items-center gap-6 lg:gap-7 text-xs font-semibold font-body text-charcoal/70">
            <Link to="/templates" className="hover:text-wine transition-colors">
              Templates
            </Link>
            <Link
              to="/#features"
              onClick={handleScrollTo('features')}
              className="hover:text-wine transition-colors cursor-pointer"
            >
              Features
            </Link>
            <Link
              to="/#send"
              onClick={handleScrollTo('send')}
              className="hover:text-wine transition-colors cursor-pointer"
            >
              Sending
            </Link>
            <Link
              to="/#faqs"
              onClick={handleScrollTo('faqs')}
              className="hover:text-wine transition-colors cursor-pointer"
            >
              FAQs
            </Link>
            <Link to="/blog" className="hover:text-wine transition-colors">
              Guides
            </Link>
            <Link to="/about" className="hover:text-wine transition-colors">
              About
            </Link>
          </div>

          {/* Right Action Button */}
          <div className="flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="px-4 sm:px-5 py-2 rounded-full bg-wine hover:bg-gold text-white font-body text-xs font-semibold shadow-xs transition-colors shrink-0"
                >
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  className="w-8 h-8 rounded-full bg-ivory text-wine hover:bg-wine hover:text-white flex items-center justify-center transition-colors border border-champagne shrink-0"
                  title="My Profile & Settings"
                >
                  <User size={15} />
                </Link>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-5 sm:px-6 py-2 rounded-full bg-wine hover:bg-gold text-white font-body text-xs font-semibold shadow-xs transition-colors shrink-0"
              >
                Sign in
              </Link>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-1.5 text-wine hover:text-gold transition-colors ml-1"
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {/* Mobile Navigation Dropdown Card */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto w-full mt-2 bg-white rounded-3xl border border-champagne shadow-2xl p-5 space-y-3 md:hidden"
            >
              <div className="space-y-1 font-body text-sm font-semibold text-charcoal">
                <Link
                  to="/templates"
                  onClick={() => setIsOpen(false)}
                  className="block py-2 px-3 rounded-xl hover:bg-ivory hover:text-wine transition-colors"
                >
                  Templates
                </Link>
                <Link
                  to="/#features"
                  onClick={handleScrollTo('features')}
                  className="block py-2 px-3 rounded-xl hover:bg-ivory hover:text-wine transition-colors"
                >
                  Features
                </Link>
                <Link
                  to="/#send"
                  onClick={handleScrollTo('send')}
                  className="block py-2 px-3 rounded-xl hover:bg-ivory hover:text-wine transition-colors"
                >
                  Sending
                </Link>
                <Link
                  to="/#faqs"
                  onClick={handleScrollTo('faqs')}
                  className="block py-2 px-3 rounded-xl hover:bg-ivory hover:text-wine transition-colors"
                >
                  FAQs
                </Link>
                <Link
                  to="/blog"
                  onClick={() => setIsOpen(false)}
                  className="block py-2 px-3 rounded-xl hover:bg-ivory hover:text-wine transition-colors"
                >
                  Wedding Guides
                </Link>
                <Link
                  to="/about"
                  onClick={() => setIsOpen(false)}
                  className="block py-2 px-3 rounded-xl hover:bg-ivory hover:text-wine transition-colors"
                >
                  About us
                </Link>
              </div>

              <div className="pt-2 border-t border-champagne/60 flex flex-col gap-2">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      onClick={() => setIsOpen(false)}
                      className="w-full py-2.5 text-center rounded-full bg-wine text-white font-body text-xs font-semibold shadow-xs"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setIsOpen(false)}
                      className="w-full py-2.5 text-center rounded-full border border-champagne text-charcoal font-body text-xs font-semibold"
                    >
                      My Profile & Settings
                    </Link>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="w-full py-2.5 text-center rounded-full bg-wine text-white font-body text-xs font-semibold shadow-xs"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
