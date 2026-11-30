import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Article, UserProfile, CATEGORIES, getStudentStats, calculateStreak } from '../types';
import { 
  BookOpen, 
  BookOpenCheck,
  Award,
  TrendingUp,
  Clock,
  Sparkles,
  CheckCircle,
  FileText,
  Bookmark,
  Trash2,
  Clock3,
  Calendar,
  Layers,
  Activity,
  PlusCircle,
  ThumbsUp,
  MessageSquare,
  ChevronRight,
  ArrowUpRight,
  RotateCcw,
  PenLine,
  Compass,
  AlertCircle
} from 'lucide-react';
import ArticleCard from './ArticleCard';

interface AcademicDashboardProps {
  currentUser: UserProfile;
  articles: Article[];
  onSelectArticle: (id: string) => void;
  onEditDraft: (art: Article) => void;
  onDeleteArticle: (id: string) => void;
  onRestoreArticle?: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onWriteEssay: () => void;
}

export default function AcademicDashboard({
  currentUser,
  articles,
  onSelectArticle,
  onEditDraft,
  onDeleteArticle,
  onRestoreArticle,
  onToggleBookmark,
  onWriteEssay
}: AcademicDashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'submissions' | 'published' | 'bookmarks' | 'deleted'>('dashboard');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  const studentArticles = articles.filter(a => a.authorId === currentUser.uid);
  const publishedArticles = studentArticles.filter(a => a.status === 'Published');
  const pendingArticles = studentArticles.filter(a => a.status === 'Submitted' || a.status === 'In Review');
  const draftsArticles = studentArticles.filter(a => a.status === 'Draft' || a.status === 'Revision Requested');
  const deletedArticles = studentArticles.filter(a => a.status === 'Deleted');

  useEffect(() => {
    if (activeTab === 'submissions' && studentArticles.length > 0 && !selectedArticle) {
      const preferred = studentArticles.find(a => a.status === 'Revision Requested' || a.status === 'Submitted' || a.status === 'In Review') || studentArticles[0];
      setSelectedArticle(preferred);
    }
  }, [activeTab]);

  // Timeline calculation of student's own writing
  const getPublicationsByDay = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts: { [key: string]: number } = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    
    studentArticles.forEach(art => {
      if (art.createdAt) {
        const date = new Date(art.createdAt);
        const dayName = days[date.getDay()];
        counts[dayName] = (counts[dayName] || 0) + 1;
      }
    });

    const baseCounts: { [key: string]: number } = { Sun: 0, Mon: 1, Tue: 0, Wed: 1, Thu: 0, Fri: 1, Sat: 0 };
    
    return days.map(day => {
      const realVal = counts[day];
      const displayVal = studentArticles.length > 0 ? realVal : baseCounts[day];
      return {
        day,
        count: displayVal,
        isReal: realVal > 0
      };
    });
  };

  const readingStreak = React.useMemo(() => {
    const userId = currentUser ? currentUser.uid : 'guest';
    const saved = localStorage.getItem(`impactED_read_dates_${userId}`);
    if (saved) {
      try {
        const dates = JSON.parse(saved);
        const streakInfo = calculateStreak(dates);
        return streakInfo.currentStreak;
      } catch (e) {
        return 0;
      }
    }
    return 0;
  }, [currentUser]);

  const totalWords = studentArticles.reduce((sum, a) => sum + (a.wordCount || 0), 0);
  const avgReadingTime = studentArticles.length > 0 
    ? Math.round(studentArticles.reduce((sum, a) => sum + (a.readingTime || 0), 0) / studentArticles.length)
    : 0;

  const totalReactionsReceived = studentArticles.reduce((sum, a) => {
    const reacts = a.reactions || {};
    return sum + (Object.values(reacts) as number[]).reduce((s, val) => s + (val || 0), 0);
  }, 0);

  const bookmarksList = articles.filter(art => currentUser.bookmarks?.includes(art.id));

  const stats = getStudentStats(currentUser.uid, currentUser.role, articles);

  return (
    <div className="w-full max-w-6xl mx-auto font-platform-sans text-[#2b241c] dark:text-[#f4ede2] pb-16">
      
      {/* 1. DASHBOARD EDITORIAL HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pb-6 mb-8 border-b border-[#e1d8c6] dark:border-[#3b332b]">
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a03818] dark:text-[#f1a184] flex items-center gap-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Student Scholar Studio</span>
          </span>
          <h1 className="font-platform-serif text-3xl sm:text-5xl font-medium tracking-tight">
            Welcome back, {currentUser.displayName}.
          </h1>
          <p className="text-sm text-[#716659] dark:text-[#c7bbaa]">
            {currentUser.school} • {currentUser.country || 'Global Scholar'} • Student Contributor
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onWriteEssay}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#a03818] hover:bg-[#852c11] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm active:scale-95 cursor-pointer dark:bg-[#f1a184] dark:text-[#1a1a1a]"
          >
            <PenLine className="w-3.5 h-3.5" />
            <span>Write New Story</span>
          </button>
        </div>
      </div>

      {/* 2. TAB NAVIGATION */}
      <div className="flex border-b border-[#e1d8c6] dark:border-[#3b332b] gap-2 mb-8 overflow-x-auto select-none scrollbar-none pb-px">
        {[
          { id: 'dashboard', label: 'Studio Overview', icon: Activity, count: null },
          { id: 'submissions', label: 'My Submissions', icon: Layers, count: studentArticles.filter(a => a.status !== 'Deleted').length },
          { id: 'published', label: 'Published Works', icon: FileText, count: publishedArticles.length },
          { id: 'bookmarks', label: 'Reading List', icon: Bookmark, count: bookmarksList.length },
          { id: 'deleted', label: 'Trash', icon: Trash2, count: deletedArticles.length },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as any); setSelectedArticle(null); }}
              className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                isActive
                  ? 'border-[#a03818] text-[#a03818] dark:border-[#f1a184] dark:text-[#f1a184]'
                  : 'border-transparent text-[#716659] dark:text-[#c7bbaa] hover:text-[#2b241c] dark:hover:text-[#f4ede2]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#f6f1e7] dark:bg-[#211d18]">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: STUDIO OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8 animate-fade-in">
          
          {/* STATS TILES */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            <div className="rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#1c1814] p-6 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b7b68] dark:text-[#b6a894] block">
                Total Manuscripts
              </span>
              <p className="font-platform-serif text-4xl font-semibold text-[#2b241c] dark:text-[#f4ede2] mt-3">
                {studentArticles.length}
              </p>
              <span className="text-xs text-[#716659] dark:text-[#c7bbaa] mt-2 block font-medium">
                {draftsArticles.length} drafts, {pendingArticles.length} in review
              </span>
            </div>

            <div className="rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#1c1814] p-6 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b7b68] dark:text-[#b6a894] block">
                Published in Archive
              </span>
              <p className="font-platform-serif text-4xl font-semibold text-[#a03818] dark:text-[#f1a184] mt-3">
                {publishedArticles.length}
              </p>
              <span className="text-xs text-[#716659] dark:text-[#c7bbaa] mt-2 block font-medium">
                Accessible to global readers
              </span>
            </div>

            <div className="rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#1c1814] p-6 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b7b68] dark:text-[#b6a894] block">
                Grade Stamps Received
              </span>
              <p className="font-platform-serif text-4xl font-semibold text-[#576449] dark:text-[#b6c8a4] mt-3">
                ⭐ {stats.stampsCount}
              </p>
              <span className="text-xs text-[#716659] dark:text-[#c7bbaa] mt-2 block font-medium">
                From student peer reviewers
              </span>
            </div>

            <div className="rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#1c1814] p-6 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b7b68] dark:text-[#b6a894] block">
                Reading Streak
              </span>
              <p className="font-platform-serif text-4xl font-semibold text-[#2b241c] dark:text-[#f4ede2] mt-3">
                🔥 {readingStreak} <span className="text-xl font-normal">days</span>
              </p>
              <span className="text-xs text-[#716659] dark:text-[#c7bbaa] mt-2 block font-medium">
                Daily reading consistency
              </span>
            </div>

          </div>

          {/* WRITING FREQUENCY & TELEMETRY */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            <div className="lg:col-span-7 rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#1c1814] p-7 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#e1d8c6] dark:border-[#3b332b] pb-3">
                <h3 className="font-platform-serif text-xl font-medium text-[#2b241c] dark:text-[#f4ede2]">
                  Manuscript Composition Frequency
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#a03818] dark:text-[#f1a184]">
                  Activity
                </span>
              </div>

              <div className="h-44 w-full flex items-end justify-between gap-3 pt-4 px-2">
                {getPublicationsByDay().map((item) => (
                  <div key={item.day} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full bg-[#f6f1e7] dark:bg-[#211d18] rounded-xl flex items-end justify-center p-1 h-32">
                      <div 
                        className={`w-full rounded-lg transition-all duration-500 ${
                          item.count > 0 
                            ? 'bg-[#a03818] dark:bg-[#f1a184]' 
                            : 'bg-stone-200 dark:bg-stone-800'
                        }`}
                        style={{ height: `${Math.min(100, Math.max(12, item.count * 30))}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono uppercase font-bold text-[#8b7b68] dark:text-[#b6a894]">
                      {item.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#1c1814] p-7 shadow-xs space-y-4">
              <h3 className="font-platform-serif text-xl font-medium text-[#2b241c] dark:text-[#f4ede2] border-b border-[#e1d8c6] dark:border-[#3b332b] pb-3">
                Scholar Milestones
              </h3>

              <div className="space-y-3">
                {[
                  { name: 'Prolific Scribe', desc: 'Authored 1,000+ words', unlocked: totalWords >= 1000, icon: '✍️' },
                  { name: 'Archive Pioneer', desc: 'Published first piece', unlocked: publishedArticles.length > 0, icon: '📜' },
                  { name: 'Streak Keeper', desc: '3+ consecutive days reading', unlocked: readingStreak >= 3, icon: '🔥' },
                  { name: 'Peer Reviewed', desc: 'Earned grade stamp reactions', unlocked: stats.stampsCount > 0, icon: '⭐' },
                ].map((badge) => (
                  <div 
                    key={badge.name}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                      badge.unlocked 
                        ? 'bg-white dark:bg-[#211d18] border-[#e1d8c6] dark:border-[#3b332b]' 
                        : 'opacity-40 border-dashed border-stone-300 dark:border-stone-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{badge.icon}</span>
                      <div>
                        <p className="text-xs font-bold text-[#2b241c] dark:text-[#f4ede2]">{badge.name}</p>
                        <p className="text-[10px] text-[#8b7b68] dark:text-[#b6a894]">{badge.desc}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#576449] dark:text-[#b6c8a4]">
                      {badge.unlocked ? 'Unlocked ✓' : 'In Progress'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 2: MY SUBMISSIONS QUEUE */}
      {activeTab === 'submissions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
          
          {/* Submissions List */}
          <div className="lg:col-span-5 space-y-3 max-h-[560px] overflow-y-auto pr-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8b7b68] dark:text-[#b6a894] mb-3">
              Your Pieces ({studentArticles.filter(a => a.status !== 'Deleted').length})
            </h3>

            {studentArticles.filter(a => a.status !== 'Deleted').length > 0 ? (
              studentArticles.filter(a => a.status !== 'Deleted').map((art) => (
                <button
                  key={art.id}
                  onClick={() => setSelectedArticle(art)}
                  className={`w-full p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                    selectedArticle?.id === art.id 
                      ? 'bg-white dark:bg-[#211d18] border-[#a03818] dark:border-[#f1a184] shadow-sm ring-1 ring-[#a03818]/20' 
                      : 'bg-[#faf7f2] dark:bg-[#1c1814] border-[#e1d8c6] dark:border-[#3b332b] hover:border-[#a03818]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-[9px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full ${
                      art.status === 'Draft' ? 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300' :
                      art.status === 'Submitted' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200' :
                      art.status === 'In Review' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200' :
                      art.status === 'Published' ? 'bg-[#edf2e8] text-[#576449] dark:bg-[#293321] dark:text-[#b6c8a4]' :
                      'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                    }`}>
                      {art.status}
                    </span>
                    <span className="text-[10px] text-[#8b7b68] dark:text-[#b6a894] font-mono">
                      {art.readingTime} min
                    </span>
                  </div>
                  
                  <h4 className="font-platform-serif font-semibold text-sm line-clamp-2 leading-snug text-[#2b241c] dark:text-[#f4ede2]">
                    {art.title}
                  </h4>
                  
                  <span className="text-[10px] text-[#716659] dark:text-[#c7bbaa] mt-2 block">
                    {art.category}
                  </span>
                </button>
              ))
            ) : (
              <div className="text-center py-12 text-[#8b7b68] dark:text-[#b6a894] text-xs">
                No pieces created yet. Click "Write New Story" above to start!
              </div>
            )}
          </div>

          {/* Submission Details Inspector */}
          <div className="lg:col-span-7">
            {selectedArticle ? (
              <div className="rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#1c1814] p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e1d8c6] dark:border-[#3b332b] pb-4">
                  <div>
                    <span className="text-[10px] text-[#a03818] dark:text-[#f1a184] font-bold uppercase tracking-wider block">
                      Manuscript Overview
                    </span>
                    <h3 className="font-platform-serif text-xl sm:text-2xl font-medium mt-1">
                      {selectedArticle.title}
                    </h3>
                  </div>

                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b]">
                    {selectedArticle.status}
                  </span>
                </div>

                {selectedArticle.status === 'Revision Requested' && selectedArticle.rejectionReason && (
                  <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs space-y-2">
                    <p className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" />
                      <span>Editorial Feedback from Moderator</span>
                    </p>
                    <p className="italic text-stone-700 dark:text-stone-300 bg-white/70 dark:bg-black/20 p-3 rounded-xl border border-amber-200/50">
                      "{selectedArticle.rejectionReason}"
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3 bg-white dark:bg-[#211d18] p-4 rounded-2xl border border-[#e1d8c6] dark:border-[#3b332b] text-xs">
                  <div>
                    <span className="text-[#8b7b68] dark:text-[#b6a894] block">Subject</span>
                    <strong className="font-bold">{selectedArticle.category}</strong>
                  </div>
                  <div>
                    <span className="text-[#8b7b68] dark:text-[#b6a894] block">Word Count</span>
                    <strong className="font-bold">{selectedArticle.wordCount} words</strong>
                  </div>
                  <div>
                    <span className="text-[#8b7b68] dark:text-[#b6a894] block">Reading Time</span>
                    <strong className="font-bold">{selectedArticle.readingTime} min</strong>
                  </div>
                </div>

                {selectedArticle.summary && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8b7b68] dark:text-[#b6a894]">
                      Summary
                    </span>
                    <p className="text-xs sm:text-sm text-[#716659] dark:text-[#c7bbaa] italic leading-relaxed">
                      "{selectedArticle.summary}"
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#e1d8c6] dark:border-[#3b332b]">
                  <button
                    onClick={() => onDeleteArticle(selectedArticle.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-600 hover:text-rose-700 p-2 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Piece</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {selectedArticle.status === 'Published' ? (
                      <button
                        onClick={() => onSelectArticle(selectedArticle.id)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2b241c] hover:bg-[#a03818] text-white text-xs font-bold uppercase tracking-wider cursor-pointer dark:bg-[#f4ede2] dark:text-[#1a1a1a]"
                      >
                        <span>Open Reader</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => onEditDraft(selectedArticle)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#a03818] hover:bg-[#852c11] text-white text-xs font-bold uppercase tracking-wider cursor-pointer dark:bg-[#f1a184] dark:text-[#1a1a1a]"
                      >
                        <PenLine className="w-3.5 h-3.5" />
                        <span>Edit Manuscript</span>
                      </button>
                    )}
                  </div>
                </div>

              </div>
            ) : (
              <div className="text-center py-20 border border-dashed border-[#e1d8c6] dark:border-[#3b332b] rounded-3xl p-8 text-xs text-[#8b7b68] dark:text-[#b6a894]">
                Select a manuscript on the left to inspect its details, editorial status, or revise content.
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 3: PUBLISHED WORKS */}
      {activeTab === 'published' && (
        <div className="space-y-6 animate-fade-in">
          {publishedArticles.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedArticles.map((art) => (
                <div key={art.id}>
                  <ArticleCard
                    article={art}
                    onSelect={onSelectArticle}
                    articles={articles}
                    currentUser={currentUser}
                    onToggleBookmark={onToggleBookmark}
                    isBookmarked={currentUser?.bookmarks?.includes(art.id) || false}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-[#faf7f2] dark:bg-[#1c1814] rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] p-8 max-w-lg mx-auto space-y-3">
              <span className="text-3xl">📜</span>
              <h3 className="font-platform-serif text-2xl font-medium">No published stories yet</h3>
              <p className="text-xs text-[#716659] dark:text-[#c7bbaa]">
                Submissions that pass peer review and moderation will appear here for global readers.
              </p>
              <button
                onClick={onWriteEssay}
                className="mt-3 px-5 py-2.5 rounded-full bg-[#a03818] text-white text-xs font-bold uppercase tracking-wider dark:bg-[#f1a184] dark:text-[#1a1a1a]"
              >
                Write Your First Story
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: READING LIST (Bookmarks) */}
      {activeTab === 'bookmarks' && (
        <div className="space-y-6 animate-fade-in">
          {bookmarksList.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {bookmarksList.map((art) => (
                <div key={art.id}>
                  <ArticleCard
                    article={art}
                    onSelect={onSelectArticle}
                    articles={articles}
                    currentUser={currentUser}
                    onToggleBookmark={onToggleBookmark}
                    isBookmarked={true}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-[#faf7f2] dark:bg-[#1c1814] rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] p-8 max-w-lg mx-auto space-y-3">
              <span className="text-3xl">🔖</span>
              <h3 className="font-platform-serif text-2xl font-medium">Your reading list is empty</h3>
              <p className="text-xs text-[#716659] dark:text-[#c7bbaa]">
                Bookmark any story while browsing the library or reader to save it here for later reference.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: DELETED WORKS */}
      {activeTab === 'deleted' && (
        <div className="space-y-4 animate-fade-in">
          {deletedArticles.length > 0 ? (
            deletedArticles.map((art) => (
              <div 
                key={art.id}
                className="rounded-2xl border border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#1c1814] p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <h4 className="font-platform-serif font-bold text-base text-[#2b241c] dark:text-[#f4ede2]">
                    {art.title}
                  </h4>
                  <p className="text-xs text-[#8b7b68] dark:text-[#b6a894] mt-0.5">
                    {art.category} • {art.wordCount} words
                  </p>
                </div>
                {onRestoreArticle && (
                  <button
                    onClick={() => onRestoreArticle(art.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#e1d8c6] dark:border-[#3b332b] bg-white dark:bg-[#211d18] text-xs font-bold uppercase tracking-wider text-[#576449] dark:text-[#b6c8a4] hover:bg-[#edf2e8] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore</span>
                  </button>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-16 text-xs text-[#8b7b68] dark:text-[#b6a894]">
              No deleted manuscripts in trash.
            </div>
          )}
        </div>
      )}

    </div>
  );
}
