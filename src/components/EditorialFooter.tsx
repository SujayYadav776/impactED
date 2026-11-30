import React from 'react';

interface EditorialFooterProps {
  onSelectCategory?: (category: string) => void;
  onScrollToFeed?: () => void;
  onNavigateHome?: () => void;
  onNavigateExplore?: () => void;
  onNavigateAbout?: () => void;
  onNavigateCommunity?: () => void;
  onNavigateWrite?: () => void;
  loading?: boolean;
}

export const EditorialFooter: React.FC<EditorialFooterProps> = ({
  onScrollToFeed,
  onNavigateHome,
  onNavigateExplore,
  onNavigateAbout,
  onNavigateCommunity,
  onNavigateWrite,
  loading: _loading = false,
}) => {
  const handleExplore = () => {
    if (onNavigateExplore) {
      onNavigateExplore();
    } else if (onScrollToFeed) {
      onScrollToFeed();
    }
  };

  return (
    <footer
      id="editorial-footer"
      className="bg-gradient-to-b from-[#2d1e16] via-[#1d130d] to-[#0d0a08] text-[#ded6c7] border-t border-[#422c20] relative overflow-hidden selection:bg-[#523624] selection:text-[#fcdcb6]"
    >
      <div className="relative max-w-6xl mx-auto px-6 sm:px-8 lg:px-10 pt-12 sm:pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-[45%_55%] gap-10 md:gap-16">
          {/* LEFT: Brand identity */}
          <div className="flex flex-col gap-4">
            <h2 
              onClick={onNavigateHome}
              className="font-display font-bold italic tracking-tighter text-4xl sm:text-5xl md:text-6xl text-[#fcdcb6] leading-none cursor-pointer hover:text-amber-200 transition-colors"
            >
              impactED
            </h2>
            <p className="font-serif italic text-sm sm:text-base text-[#b0a797] leading-relaxed max-w-md">
              A global student-led platform bringing together authentic stories, experiences, and perspectives from learners around the world.
            </p>
          </div>

          {/* RIGHT: Navigation + Socials */}
          <div className="grid grid-cols-2 gap-8 sm:gap-12">
            <div>
              <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#938b7e] font-semibold mb-4">
                Explore
              </h3>
              <ul className="flex flex-col gap-2.5 font-platform-sans">
                <li>
                  <button
                    onClick={handleExplore}
                    className="text-sm text-[#ded6c7]/80 hover:text-[#fcdcb6] transition-colors relative group cursor-pointer text-left"
                  >
                    <span className="relative">
                      Explore Stories
                      <span className="absolute left-0 -bottom-0.5 w-0 h-px bg-[#fcdcb6] transition-all duration-300 group-hover:w-full" />
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={onNavigateAbout}
                    className="text-sm text-[#ded6c7]/80 hover:text-[#fcdcb6] transition-colors relative group cursor-pointer text-left"
                  >
                    <span className="relative">
                      About impactED
                      <span className="absolute left-0 -bottom-0.5 w-0 h-px bg-[#fcdcb6] transition-all duration-300 group-hover:w-full" />
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={onNavigateCommunity}
                    className="text-sm text-[#ded6c7]/80 hover:text-[#fcdcb6] transition-colors relative group cursor-pointer text-left"
                  >
                    <span className="relative">
                      Our Community
                      <span className="absolute left-0 -bottom-0.5 w-0 h-px bg-[#fcdcb6] transition-all duration-300 group-hover:w-full" />
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={onNavigateWrite}
                    className="text-sm text-[#ded6c7]/80 hover:text-[#fcdcb6] transition-colors relative group cursor-pointer text-left"
                  >
                    <span className="relative">
                      Share Your Story
                      <span className="absolute left-0 -bottom-0.5 w-0 h-px bg-[#fcdcb6] transition-all duration-300 group-hover:w-full" />
                    </span>
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#938b7e] font-semibold mb-4">
                Connect
              </h3>
              <ul className="flex flex-col gap-2.5 font-platform-sans">
                {[
                  { label: 'Instagram', href: 'https://instagram.com' },
                  { label: 'LinkedIn', href: 'https://linkedin.com' },
                  { label: 'YouTube', href: 'https://youtube.com' },
                  { label: 'Email Editors', href: 'mailto:hello@impactedglobal.xyz' },
                ].map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel="noopener noreferrer"
                      className="text-sm text-[#ded6c7]/80 hover:text-[#fcdcb6] transition-colors relative group"
                    >
                      <span className="relative">
                        {item.label}
                        <span className="absolute left-0 -bottom-0.5 w-0 h-px bg-[#fcdcb6] transition-all duration-300 group-hover:w-full" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom strip */}
        <div className="mt-12 pt-5 border-t border-[#26211c] flex flex-col sm:flex-row items-center justify-between gap-3 text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.14em] text-[#7d7465]">
          <p>© 2026 impactED. A student-led global publishing initiative.</p>
          <div className="flex items-center gap-5">
            <span className="text-[#938b7e]">Authentic Student Voices</span>
            <span className="text-stone-600">•</span>
            <span className="text-[#938b7e]">Non-Exclusive Educational License</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default EditorialFooter;
