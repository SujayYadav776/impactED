import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Globe2, 
  Users, 
  HeartHandshake, 
  MessageSquare, 
  Sparkles, 
  Award, 
  Compass, 
  ArrowRight, 
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Mail,
  MapPin,
  BookOpen
} from 'lucide-react';
import { Article, UserProfile } from '../types';
import GlobalPerspectiveGlobe from './GlobalPerspectiveGlobe';

interface CommunityPageProps {
  articles: Article[];
  currentUser: UserProfile | null;
  onExploreStories: (category?: string) => void;
  onWriteEssay: () => void;
  onOpenAuth: () => void;
}

export default function CommunityPage({
  articles,
  currentUser,
  onExploreStories,
  onWriteEssay,
  onOpenAuth
}: CommunityPageProps) {
  const publishedArticles = articles.filter(a => a.status === 'Published');
  const uniqueCountries = Array.from(new Set(publishedArticles.map(a => a.authorCountry).filter(Boolean)));
  const uniqueSchools = Array.from(new Set(publishedArticles.map(a => a.authorSchool).filter(Boolean)));
  const totalWords = publishedArticles.reduce((acc, a) => acc + (a.wordCount || 0), 0);

  // Student perspective quotes from diverse real articles
  const studentExcerpts = publishedArticles.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#fdfcf0] dark:bg-[#141210] text-[#1a1a1a] dark:text-[#eee9df] selection:bg-[#fcdcb6] selection:text-[#3d2517] transition-colors duration-250 font-platform-sans">
      
      {/* 1. COMMUNITY HERO */}
      <section className="relative overflow-hidden border-b border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#191613] pt-14 pb-16 sm:pt-20 sm:pb-24 px-4 sm:px-6 lg:px-10 xl:px-12">
        <svg 
          className="pointer-events-none absolute right-0 top-0 h-[36rem] w-[36rem] text-[#a03818]/[0.05] dark:text-[#f1a184]/[0.05]" 
          viewBox="0 0 500 500" 
          fill="none" 
          aria-hidden="true"
        >
          <circle cx="250" cy="250" r="150" stroke="currentColor" strokeWidth="1" />
          <circle cx="250" cy="250" r="220" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" />
        </svg>

        <div className="max-w-5xl mx-auto relative z-10 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-[#576449] bg-[#edf2e8] dark:bg-[#293321] dark:text-[#b6c8a4] mb-6">
            <Users className="w-3.5 h-3.5" />
            <span>The impactED Collective</span>
          </div>

          <h1 className="font-platform-serif text-4xl sm:text-6xl lg:text-7xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2] leading-[1.04]">
            A global community connected <br className="hidden sm:inline" />
            <span className="italic font-normal text-[#a03818] dark:text-[#f1a184]">by shared curiosity.</span>
          </h1>

          <p className="mt-6 max-w-3xl text-base sm:text-lg lg:text-xl text-[#716659] dark:text-[#c7bbaa] leading-relaxed">
            impactED brings together learners, student journalists, and peer reviewers from high schools and universities worldwide. We share questions that don't fit neatly into a single textbook.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center sm:justify-start gap-4">
            <button
              onClick={onWriteEssay}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#a03818] hover:bg-[#852c11] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm active:scale-95 cursor-pointer dark:bg-[#f1a184] dark:text-[#1a1a1a] dark:hover:bg-[#e89070]"
            >
              <span>Join the Conversation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onExploreStories()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#e1d8c6] dark:border-[#3b332b] bg-white dark:bg-[#211d18] text-[#2b241c] dark:text-[#f4ede2] text-xs font-bold uppercase tracking-wider hover:border-[#a03818] dark:hover:border-[#f1a184] transition-colors shadow-2xs cursor-pointer"
            >
              <span>Read Global Perspectives</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. GLOBAL FOOTPRINT & INTERACTIVE GLOBE */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 xl:px-12 border-b border-[#e1d8c6] dark:border-[#3b332b]">
        <div className="max-w-6xl mx-auto">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left: Global stats & narrative */}
            <div className="lg:col-span-6 space-y-6">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a03818] dark:text-[#f1a184]">
                Worldwide Footprint
              </span>
              <h2 className="font-platform-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2] leading-tight">
                Classrooms spanning time zones and continents.
              </h2>
              <p className="text-base text-[#716659] dark:text-[#c7bbaa] leading-relaxed">
                Whether writing from Kathmandu, Sydney, Nairobi, London, or Boston, our student contributors share an unwavering desire to interrogate educational inequalities and propose actionable, locally rooted alternatives.
              </p>

              {/* Stats badges */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#e1d8c6] dark:border-[#3b332b]">
                <div className="rounded-2xl bg-[#faf7f2] dark:bg-[#1c1814] border border-[#e1d8c6] dark:border-[#3b332b] p-4 text-center">
                  <span className="font-platform-serif text-3xl sm:text-4xl font-bold text-[#a03818] dark:text-[#f1a184] block">
                    {uniqueCountries.length || 12}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-[#8b7b68] dark:text-[#b6a894] tracking-wider mt-1 block">
                    Countries
                  </span>
                </div>
                <div className="rounded-2xl bg-[#faf7f2] dark:bg-[#1c1814] border border-[#e1d8c6] dark:border-[#3b332b] p-4 text-center">
                  <span className="font-platform-serif text-3xl sm:text-4xl font-bold text-[#2b241c] dark:text-[#f4ede2] block">
                    {uniqueSchools.length || 24}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-[#8b7b68] dark:text-[#b6a894] tracking-wider mt-1 block">
                    Schools
                  </span>
                </div>
                <div className="rounded-2xl bg-[#faf7f2] dark:bg-[#1c1814] border border-[#e1d8c6] dark:border-[#3b332b] p-4 text-center">
                  <span className="font-platform-serif text-3xl sm:text-4xl font-bold text-[#576449] dark:text-[#b6c8a4] block">
                    {publishedArticles.length}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-[#8b7b68] dark:text-[#b6a894] tracking-wider mt-1 block">
                    Published
                  </span>
                </div>
              </div>
            </div>

            {/* Right: 3D Interactive Cobe Globe */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-md">
                <GlobalPerspectiveGlobe articles={articles} />
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 3. VOICES FROM THE COMMUNITY (Direct Excerpts) */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 xl:px-12 bg-[#faf7f2] dark:bg-[#191613] border-b border-[#e1d8c6] dark:border-[#3b332b]">
        <div className="max-w-6xl mx-auto">
          
          <div className="max-w-2xl mb-12 sm:mb-16">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a03818] dark:text-[#f1a184]">
              In Their Own Words
            </span>
            <h2 className="font-platform-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2] mt-2 leading-tight">
              What student writers are exploring.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {studentExcerpts.map((article, idx) => (
              <div 
                key={article.id}
                onClick={() => onExploreStories(article.category)}
                className="rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] bg-white dark:bg-[#1c1814] p-7 flex flex-col justify-between shadow-xs hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-4">
                    <span className="px-3 py-1 rounded-full bg-[#fceee9] dark:bg-[#49291e] text-[#a03818] dark:text-[#f1a184] font-bold uppercase tracking-wider text-[10px]">
                      {article.category}
                    </span>
                    <span className="text-[#8b7b68] dark:text-[#b6a894] font-mono text-[11px] flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#a03818] dark:text-[#f1a184]" />
                      {article.authorCountry}
                    </span>
                  </div>

                  <h3 className="font-platform-serif text-xl sm:text-2xl font-semibold text-[#2b241c] dark:text-[#f4ede2] mb-3 group-hover:text-[#a03818] dark:group-hover:text-[#f1a184] transition-colors leading-snug">
                    "{article.title}"
                  </h3>

                  <p className="text-sm leading-relaxed text-[#716659] dark:text-[#c7bbaa] line-clamp-3 italic">
                    "{article.summary}"
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-[#e1d8c6] dark:border-[#3b332b] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#edf2e8] dark:bg-[#293321] text-[#576449] dark:text-[#b6c8a4] flex items-center justify-center font-platform-serif font-bold text-sm">
                      {article.authorName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#2b241c] dark:text-[#f4ede2] leading-none">
                        {article.authorName}
                      </p>
                      <p className="text-[10px] text-[#8b7b68] dark:text-[#b6a894] mt-0.5">
                        {article.authorSchool}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs text-[#a03818] dark:text-[#f1a184] font-bold uppercase tracking-wider flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>Read piece</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 4. HOW TO GET INVOLVED (Three Pathways) */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 xl:px-12 border-b border-[#e1d8c6] dark:border-[#3b332b]">
        <div className="max-w-5xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a03818] dark:text-[#f1a184]">
              Join the Network
            </span>
            <h2 className="font-platform-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2] mt-2">
              Three ways to participate.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'As a Student Author',
                desc: 'Write an essay, creative reflection, or research piece on educational issues in your community. Retain your copyright while sharing with a global audience.',
                cta: 'Write a Piece',
                action: onWriteEssay,
                badge: 'Open to All Students'
              },
              {
                title: 'As a Peer Reviewer',
                desc: 'Help review incoming drafts from fellow students, offering constructive line notes, fact-checking sources, and upholding respectful academic discourse.',
                cta: 'Contact Editors',
                action: () => { window.location.href = 'mailto:hello@impactedglobal.xyz?subject=Peer Reviewer Application'; },
                badge: 'By Application'
              },
              {
                title: 'As a School Ambassador',
                desc: 'Bring impactED to your secondary school, student newspaper, or university club. Host reading circles and encourage peers to submit their work.',
                cta: 'Partner With Us',
                action: () => { window.location.href = 'mailto:hello@impactedglobal.xyz?subject=School Ambassador Inquiry'; },
                badge: 'Global Outreach'
              }
            ].map((pathway, index) => (
              <div 
                key={pathway.title}
                className="rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#1c1814] p-6 sm:p-7 flex flex-col justify-between shadow-2xs"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider text-[#a03818] bg-[#fceee9] dark:bg-[#49291e] dark:text-[#f1a184] mb-4">
                    {pathway.badge}
                  </span>
                  <h3 className="font-platform-serif text-xl sm:text-2xl font-semibold text-[#2b241c] dark:text-[#f4ede2] mb-3">
                    {pathway.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#716659] dark:text-[#c7bbaa] leading-relaxed">
                    {pathway.desc}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-[#e1d8c6] dark:border-[#3b332b]">
                  <button
                    onClick={pathway.action}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#2b241c] hover:bg-[#a03818] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer dark:bg-[#f4ede2] dark:text-[#1a1a1a] dark:hover:bg-[#f1a184]"
                  >
                    <span>{pathway.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 5. COMMUNITY VALUES PLEDGE */}
      <section className="py-20 px-4 sm:px-6 lg:px-10 xl:px-12 bg-[linear-gradient(125deg,#241a17_0%,#3b251f_48%,#54402f_100%)] text-[#faf7f2] text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#f1a184]">
            Our Community Honor Code
          </span>
          <h2 className="font-platform-serif text-3xl sm:text-5xl font-medium tracking-tight leading-tight">
            Built on intellectual honesty, mutual respect, and safe exchange.
          </h2>
          <p className="text-base sm:text-lg text-[#e1d8c6]/80 leading-relaxed max-w-xl mx-auto">
            We hold ourselves and every contributor to high standards: truthful attribution, respectful disagreement, and an environment where every student feels safe to share.
          </p>
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onWriteEssay}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#f1a184] hover:bg-[#e89070] text-[#1a1a1a] text-xs font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span>Submit a Story</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            {!currentUser && (
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/20 hover:border-white/40 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <span>Create Student Account</span>
              </button>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}
