import React from 'react';
import { motion } from 'motion/react';
import { 
  ArrowRight, 
  ArrowUpRight, 
  BookOpen, 
  Globe2, 
  HeartHandshake, 
  PenLine, 
  ShieldCheck, 
  Sparkles,
  Award,
  Users,
  Compass,
  CheckCircle2,
  Mail
} from 'lucide-react';
import { UserProfile } from '../types';
import HangingTeamCards from './HangingTeamCards';

interface AboutPageProps {
  onWriteEssay: () => void;
  onExploreStories: () => void;
  adminProfiles?: UserProfile[];
}

export default function AboutPage({
  onWriteEssay,
  onExploreStories,
  adminProfiles = []
}: AboutPageProps) {
  return (
    <div className="min-h-screen bg-[#fdfcf0] dark:bg-[#141210] text-[#1a1a1a] dark:text-[#eee9df] selection:bg-[#fcdcb6] selection:text-[#3d2517] transition-colors duration-250 font-platform-sans">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#191613] pt-14 pb-16 sm:pt-20 sm:pb-24 px-4 sm:px-6 lg:px-10 xl:px-12">
        {/* Subtle geometric line graphics */}
        <svg 
          className="pointer-events-none absolute right-0 top-0 h-[36rem] w-[36rem] text-[#a03818]/[0.05] dark:text-[#f1a184]/[0.05]" 
          viewBox="0 0 500 500" 
          fill="none" 
          aria-hidden="true"
        >
          <circle cx="250" cy="250" r="140" stroke="currentColor" strokeWidth="1" />
          <circle cx="250" cy="250" r="210" stroke="currentColor" strokeWidth="1" strokeDasharray="3 7" />
          <path d="M90 320c60-100 130-150 210-146 54 3 88 35 86 77-2 51-52 82-96 58-38-21-40-64-14-85 22-17 54-12 68 9" stroke="currentColor" strokeWidth="1.5" />
        </svg>

        <div className="max-w-5xl mx-auto relative z-10 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-[#a03818] bg-[#fceee9] dark:bg-[#49291e]/60 dark:text-[#f1a184] mb-6">
            <Compass className="w-3.5 h-3.5" />
            <span>Our Origin & Purpose</span>
          </div>

          <h1 className="font-platform-serif text-4xl sm:text-6xl lg:text-7xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2] leading-[1.04]">
            Turning lived student experiences into <br className="hidden sm:inline" />
            <span className="italic font-normal text-[#a03818] dark:text-[#f1a184]">meaningful education reform.</span>
          </h1>

          <p className="mt-6 max-w-3xl text-base sm:text-lg lg:text-xl text-[#716659] dark:text-[#c7bbaa] leading-relaxed">
            impactED is a youth-led global education initiative. We believe that authentic, unfiltered stories from students around the world are the single most overlooked resource in improving how the world learns.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center sm:justify-start gap-4">
            <button
              onClick={onExploreStories}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2b241c] hover:bg-[#a03818] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-sm cursor-pointer dark:bg-[#f4ede2] dark:text-[#1a1a1a] dark:hover:bg-[#f1a184]"
            >
              <span>Explore Student Stories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onWriteEssay}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#e1d8c6] dark:border-[#3b332b] bg-white dark:bg-[#211d18] text-[#2b241c] dark:text-[#f4ede2] text-xs font-bold uppercase tracking-wider hover:border-[#a03818] dark:hover:border-[#f1a184] transition-colors shadow-2xs cursor-pointer"
            >
              <span>Share Your Perspective</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. THE STORY / WHY WE EXIST (Editorial Longform Composition) */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 xl:px-12 border-b border-[#e1d8c6] dark:border-[#3b332b]">
        <div className="max-w-5xl mx-auto">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            
            {/* Left Column: Context & Editorial Callout */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a03818] dark:text-[#f1a184]">
                The Premise
              </span>
              <h2 className="font-platform-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2] leading-tight">
                Those who sit in classrooms know what is broken.
              </h2>
              <div className="p-6 rounded-3xl bg-[#f6f1e7] dark:bg-[#1c1814] border border-[#e1d8c6] dark:border-[#3b332b] space-y-3">
                <blockquote className="font-platform-serif text-lg italic text-[#2b241c] dark:text-[#f4ede2] leading-snug">
                  “Educational policy is often designed hundreds of miles away from the students who endure its consequences. impactED exists to bridge that distance.”
                </blockquote>
                <p className="text-xs text-[#8b7b68] dark:text-[#b6a894] font-medium font-platform-sans">
                  — impactED Founding Principle
                </p>
              </div>
            </div>

            {/* Right Column: Narrative paragraphs */}
            <div className="lg:col-span-7 space-y-6 text-[#716659] dark:text-[#c7bbaa] text-base sm:text-lg leading-relaxed">
              <p>
                Every day, millions of students encounter curriculums that feel disconnected from reality, examination pressures that stifle curiosity, and systemic disparities dictated solely by the postal code they were born in.
              </p>
              <p>
                Yet when discussions about educational reform take place in conferences, government boards, and academic journals, student voices are treated as passive statistics rather than thoughtful contributors.
              </p>
              <p>
                <strong className="text-[#2b241c] dark:text-[#f4ede2] font-semibold">impactED was built to flip that script.</strong> Founded by high school graduates and undergraduates from Nepal and around the world, we created a publishing home where student reflection meets academic rigor.
              </p>
              <p>
                Here, students don’t write for a teacher’s grade rubric or an algorithm’s engagement loop. They write to diagnose problems, articulate ideas, celebrate teachers who changed their lives, and connect with peers facing the exact same questions on other sides of the planet.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 3. FOUR CORE PILLARS */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 xl:px-12 bg-[#faf7f2] dark:bg-[#191613] border-b border-[#e1d8c6] dark:border-[#3b332b]">
        <div className="max-w-6xl mx-auto">
          
          <div className="max-w-2xl mb-12 sm:mb-16">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a03818] dark:text-[#f1a184]">
              What Guides Us
            </span>
            <h2 className="font-platform-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2] mt-2 leading-tight">
              Four principles that shape every story we publish.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                number: '01',
                title: 'Authentic Student Voice',
                description: 'We do not ask students to sound like professional lobbyists or tenured professors. We champion honesty, firsthand observations, and writing that reflects genuine lived experience.',
                icon: PenLine
              },
              {
                number: '02',
                title: 'Academic Attribution & Integrity',
                description: 'Passion without accuracy is noise. We encourage students to cite their sources, back assertions with research, and uphold an honorable commitment against plagiarism.',
                icon: BookOpen
              },
              {
                number: '03',
                title: 'Human-Led Moderation',
                description: 'Every submitted piece is reviewed by real student editors and moderator peers. Constructive feedback is given before publication to help authors refine their arguments.',
                icon: ShieldCheck
              },
              {
                number: '04',
                title: 'Author Ownership',
                description: 'Students retain complete copyright over their work. Publication on impactED grants an educational open-access license so other learners can read, cite, and be inspired.',
                icon: HeartHandshake
              }
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div 
                  key={pillar.number}
                  className="rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] bg-white dark:bg-[#1c1814] p-7 sm:p-8 flex flex-col justify-between shadow-xs transition-transform hover:-translate-y-1 duration-300"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="font-platform-serif text-3xl font-medium text-[#a03818] dark:text-[#f1a184]">
                        {pillar.number}
                      </span>
                      <span className="w-10 h-10 rounded-xl bg-[#fceee9] dark:bg-[#49291e] text-[#a03818] dark:text-[#f1a184] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </span>
                    </div>
                    <h3 className="font-platform-serif text-2xl font-semibold text-[#2b241c] dark:text-[#f4ede2] mb-3">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#716659] dark:text-[#c7bbaa]">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 4. THE EDITORIAL JOURNEY (From thought to published piece) */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 xl:px-12 border-b border-[#e1d8c6] dark:border-[#3b332b]">
        <div className="max-w-5xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a03818] dark:text-[#f1a184]">
              The Publishing Lifecycle
            </span>
            <h2 className="font-platform-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2] mt-2">
              How a story finds its way here.
            </h2>
          </div>

          <div className="relative border-l-2 border-[#e1d8c6] dark:border-[#3b332b] ml-4 sm:ml-8 pl-6 sm:pl-10 space-y-12">
            
            <div className="relative">
              <span className="absolute -left-[31px] sm:-left-[47px] top-1.5 w-5 h-5 rounded-full border-4 border-[#fdfcf0] dark:border-[#141210] bg-[#a03818] dark:bg-[#f1a184]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#a03818] dark:text-[#f1a184]">Step 1 · Drafting</span>
              <h3 className="font-platform-serif text-xl sm:text-2xl font-semibold text-[#2b241c] dark:text-[#f4ede2] mt-1">
                You write in our student-centered editor
              </h3>
              <p className="text-sm text-[#716659] dark:text-[#c7bbaa] mt-2 max-w-2xl leading-relaxed">
                Whether you use our Guided Writing prompts or open a blank page, you draft in an uncluttered writing space. Autosave ensures you never lose a sentence, and your work remains private.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] sm:-left-[47px] top-1.5 w-5 h-5 rounded-full border-4 border-[#fdfcf0] dark:border-[#141210] bg-[#576449] dark:bg-[#b6c8a4]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#576449] dark:text-[#b6c8a4]">Step 2 · Peer Review</span>
              <h3 className="font-platform-serif text-xl sm:text-2xl font-semibold text-[#2b241c] dark:text-[#f4ede2] mt-1">
                Constructive feedback from student moderators
              </h3>
              <p className="text-sm text-[#716659] dark:text-[#c7bbaa] mt-2 max-w-2xl leading-relaxed">
                Submissions enter our moderation desk. We verify adherence to community safety, citation integrity, and originality. If suggestions exist, we request a revision with friendly notes.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] sm:-left-[47px] top-1.5 w-5 h-5 rounded-full border-4 border-[#fdfcf0] dark:border-[#141210] bg-[#2b241c] dark:bg-[#f4ede2]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#2b241c] dark:text-[#f4ede2]">Step 3 · Publication</span>
              <h3 className="font-platform-serif text-xl sm:text-2xl font-semibold text-[#2b241c] dark:text-[#f4ede2] mt-1">
                Published to a global audience
              </h3>
              <p className="text-sm text-[#716659] dark:text-[#c7bbaa] mt-2 max-w-2xl leading-relaxed">
                Your piece becomes part of the public archive. Peers around the world can read, leave reaction grade stamps, share respectful commentary, and cite your perspective in their own work.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 5. MEET OUR FOUNDING TEAM */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 xl:px-12 bg-[#faf7f2] dark:bg-[#191613] border-b border-[#e1d8c6] dark:border-[#3b332b]">
        <div className="max-w-6xl mx-auto">
          
          <div className="max-w-2xl mb-10">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a03818] dark:text-[#f1a184]">
              Leadership & Editorial Board
            </span>
            <h2 className="font-platform-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2] mt-2">
              The people behind impactED.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#716659] dark:text-[#c7bbaa] leading-relaxed">
              We are students ourselves. We manage the platform, curate submissions, and work toward connecting student writers across borders.
            </p>
          </div>

          <HangingTeamCards adminProfiles={adminProfiles} />

        </div>
      </section>

      {/* 6. CALL TO ACTION STRIP */}
      <section className="py-20 px-4 sm:px-6 lg:px-10 xl:px-12 bg-[linear-gradient(125deg,#241a17_0%,#3b251f_48%,#54402f_100%)] text-[#faf7f2] text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#f1a184]">
            An open door for every learner
          </span>
          <h2 className="font-platform-serif text-3xl sm:text-5xl font-medium tracking-tight leading-tight">
            You have something worth writing down.
          </h2>
          <p className="text-base sm:text-lg text-[#e1d8c6]/80 leading-relaxed max-w-xl mx-auto">
            You don't need publishing credentials. If you have an experience, an argument, or a question about education, your words belong here.
          </p>
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onWriteEssay}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#f1a184] hover:bg-[#e89070] text-[#1a1a1a] text-xs font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span>Start Writing Today</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <a
              href="mailto:hello@impactedglobal.xyz"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/20 hover:border-white/40 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contact Editorial Board</span>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
