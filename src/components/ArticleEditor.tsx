import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Article, CATEGORIES, COUNTRIES, UserProfile } from '../types';
import { firebaseService } from '../firebaseService';
import { calculateReadingTime, DEFAULT_WORDS_PER_MINUTE } from '../utils/readingTime';
import { 
  Upload, 
  Image as ImageIcon, 
  Save, 
  Plus, 
  Send, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  Tag, 
  Undo2, 
  Sparkles, 
  FileText, 
  ChevronDown, 
  Layers, 
  School, 
  Globe,
  RotateCcw,
  Check,
  Eye,
  PenLine,
  ArrowRight
} from 'lucide-react';

interface ArticleEditorProps {
  currentUser: UserProfile;
  editingArticle: Article | null;
  onClose: () => void;
  onSubmitSuccess: () => void;
}

const PRESET_COVERS = [
  { name: 'Abstract Fractal (Science)', url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80' },
  { name: 'Warm Library (Lit)', url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80' },
  { name: 'Emerald Forest (Nature)', url: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=800&q=80' },
  { name: 'Historic Atlas (Global)', url: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80' },
];

export default function ArticleEditor({ 
  currentUser, 
  editingArticle, 
  onClose, 
  onSubmitSuccess
}: ArticleEditorProps) {
  const [draftIdState, setDraftIdState] = useState<string>(
    editingArticle?.id || 'draft-' + Date.now()
  );

  const [title, setTitle] = useState(editingArticle?.title || '');
  const [summary, setSummary] = useState(editingArticle?.summary || '');
  const [content, setContent] = useState(editingArticle?.content || '');
  const [category, setCategory] = useState(
    editingArticle?.category || CATEGORIES[0]
  );
  const [type, setType] = useState<'blog' | 'essay' | 'article'>(
    editingArticle?.type || 'blog'
  );
  const [tagInput, setTagInput] = useState(
    editingArticle?.tags ? editingArticle.tags.join(', ') : ''
  );
  const [coverImage, setCoverImage] = useState(editingArticle?.coverImage || PRESET_COVERS[0].url);
  const [showUrlInput, setShowUrlInput] = useState(false);

  // Author & attribution fields
  const [schoolAffiliation, setSchoolAffiliation] = useState(currentUser.school || '');
  const [authorCountry, setAuthorCountry] = useState(currentUser.country || 'United States');

  // Editor mode tab: 'write' | 'preview'
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Honor Checklist
  const [pledgeOriginal, setPledgeOriginal] = useState(false);
  const [pledgeGuidelines, setPledgeGuidelines] = useState(false);
  const [pledgeCite, setPledgeCite] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'saving'>('idle');

  // Notifications
  const [editorNotification, setEditorNotification] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  const showEditorNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setEditorNotification({ message, type });
    setTimeout(() => {
      setEditorNotification(prev => prev?.message === message ? null : prev);
    }, 6000);
  };

  // Real-time Reading Time & Word Count calculation
  const readingStats = useMemo(() => {
    return calculateReadingTime(content, DEFAULT_WORDS_PER_MINUTE);
  }, [content]);

  const getWordCount = () => readingStats.wordCount;
  const getReadingTime = () => readingStats.minutes;

  const compressAndSetImage = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, WEBP, etc.)');
      return;
    }
    
    setUploadError(null);
    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 600;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          try {
            const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
            setCoverImage(dataUrl);
          } catch (err) {
            console.error("Canvas toDataURL failed, using original size", err);
            setCoverImage(e.target?.result as string);
          }
        } else {
          setCoverImage(e.target?.result as string);
        }
        setIsUploading(false);
      };
      img.onerror = () => {
        setUploadError('Failed to load image file. It might be corrupted.');
        setIsUploading(false);
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      setUploadError('Failed to read image file.');
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      compressAndSetImage(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      compressAndSetImage(e.target.files[0]);
    }
  };

  // Autosave setup
  useEffect(() => {
    const interval = setInterval(() => {
      handleAutosave();
    }, 20000);
    return () => clearInterval(interval);
  }, [title, summary, content, category, tagInput, coverImage, draftIdState, type]);

  const handleAutosave = async () => {
    try {
      if (!title.trim() && !content.trim()) return;
      setSaveStatus('saving');
      
      const actualDraftId = editingArticle?.id || draftIdState;
      const draftData: Article = {
        id: actualDraftId,
        title: title || 'Untitled Draft',
        summary: summary || 'No summary yet.',
        content: content || '',
        category,
        tags: parseTags(),
        authorId: currentUser.uid,
        authorName: currentUser.displayName,
        authorSchool: schoolAffiliation || currentUser.school || '',
        authorCountry: authorCountry || currentUser.country || '',
        status: 'Draft',
        type,
        coverImage,
        reactions: editingArticle?.reactions || { great: 0, like: 0, heart: 0, wow: 0 },
        createdAt: editingArticle?.createdAt || Date.now(),
        readingTime: getReadingTime(),
        wordCount: getWordCount(),
        commentsCount: editingArticle?.commentsCount || 0
      };

      try {
        localStorage.setItem(`impactED_draft_${currentUser.uid}`, JSON.stringify(draftData));
      } catch (lsErr) {
        console.warn("localStorage is blocked or unavailable:", lsErr);
      }
      
      setTimeout(() => {
        setSaveStatus('saved');
      }, 1000);
    } catch (err) {
      console.error("Autosave failed:", err);
    }
  };

  const loadSavedDraft = () => {
    try {
      const saved = localStorage.getItem(`impactED_draft_${currentUser.uid}`);
      if (saved) {
        const draft = JSON.parse(saved) as Article;
        setTitle(draft.title || '');
        setSummary(draft.summary || '');
        setContent(draft.content || '');
        setCategory(draft.category || CATEGORIES[0]);
        setType(draft.type || 'blog');
        setTagInput(draft.tags ? draft.tags.join(', ') : '');
        setCoverImage(draft.coverImage || PRESET_COVERS[0].url);
        if (draft.id) setDraftIdState(draft.id);
        if (draft.authorSchool) setSchoolAffiliation(draft.authorSchool);
        if (draft.authorCountry) setAuthorCountry(draft.authorCountry);
        showEditorNotification("Your autosaved draft has been successfully restored!", "success");
      } else {
        showEditorNotification("No draft was found in local storage.", "info");
      }
    } catch (e) {
      console.warn("Failed to load saved draft:", e);
      showEditorNotification("Local storage is blocked or unavailable in this browser environment.", "error");
    }
  };

  const parseTags = (): string[] => {
    return (tagInput || '')
      .split(',')
      .map(t => t.trim().replace('#', ''))
      .filter(t => t.length > 0)
      .slice(0, 4);
  };

  const handleManualSaveDraft = async () => {
    if (!title.trim() && !content.trim()) {
      showEditorNotification("Please enter a Title or Content before saving your draft.", "error");
      return;
    }

    setSaving(true);
    setSaveStatus('saving');

    const actualDraftId = editingArticle?.id || draftIdState;
    const draftData: Article = {
      id: actualDraftId,
      title: title.trim() || 'Untitled Draft',
      summary: summary.trim() || 'No summary yet.',
      content: content.trim() || '',
      category,
      tags: parseTags(),
      authorId: currentUser.uid,
      authorName: currentUser.displayName,
      authorSchool: schoolAffiliation || currentUser.school || '',
      authorCountry: authorCountry || currentUser.country || '',
      status: 'Draft',
      type,
      coverImage,
      reactions: editingArticle?.reactions || { great: 0, like: 0, heart: 0, wow: 0 },
      createdAt: editingArticle?.createdAt || Date.now(),
      readingTime: getReadingTime(),
      wordCount: getWordCount(),
      commentsCount: editingArticle?.commentsCount || 0
    };

    try {
      try {
        localStorage.setItem(`impactED_draft_${currentUser.uid}`, JSON.stringify(draftData));
      } catch (lsErr) {
        console.warn("localStorage is blocked or unavailable:", lsErr);
      }

      await firebaseService.saveArticle(draftData);
      setSaveStatus('saved');
      showEditorNotification(`Your draft "${draftData.title}" has been saved.`, "success");
      onSubmitSuccess();
    } catch (err) {
      console.error("Failed to save draft to database:", err);
      showEditorNotification("Failed to save draft to database. Please check your connection.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      showEditorNotification("Please provide a Title and write your Story before submitting.", "error");
      return;
    }

    if (!pledgeOriginal || !pledgeGuidelines || !pledgeCite) {
      showEditorNotification("Please confirm all three Honor Pledge items before submitting.", "error");
      return;
    }

    setSaving(true);

    const articleId = editingArticle?.id || draftIdState;
    const fallbackSummary = content.replace(/^[#*`>\s-]+/gm, '').trim().slice(0, 220);
    const finalArticle: Article = {
      id: articleId,
      title: title.trim(),
      summary: summary.trim() || fallbackSummary || 'Student editorial submission.',
      content: content.trim(),
      category,
      tags: parseTags(),
      authorId: currentUser.uid,
      authorName: currentUser.displayName,
      authorSchool: schoolAffiliation || currentUser.school || '',
      authorCountry: authorCountry || currentUser.country || '',
      status: 'Submitted',
      type,
      coverImage,
      reactions: editingArticle?.reactions || { great: 0, like: 0, heart: 0, wow: 0 },
      createdAt: editingArticle?.createdAt || Date.now(),
      readingTime: getReadingTime(),
      wordCount: getWordCount(),
      commentsCount: editingArticle?.commentsCount || 0
    };

    try {
      await firebaseService.saveArticle(finalArticle);
      try {
        localStorage.removeItem(`impactED_draft_${currentUser.uid}`);
      } catch (lsErr) {
        // ignore
      }
      showEditorNotification("Your piece has been submitted for peer review and editorial moderation.", "success");
      onSubmitSuccess();
    } catch (err) {
      console.error(err);
      showEditorNotification("Failed to submit piece. Please check your connection.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto font-platform-sans text-[#2b241c] dark:text-[#f4ede2] pb-16">
      
      {/* 1. WELCOMING EDITORIAL INTRO HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#e1d8c6] dark:border-[#3b332b]">
        <div className="space-y-2">
          <span className="font-platform-sans text-[11px] font-bold uppercase tracking-[0.2em] text-[#a03818] dark:text-[#f1a184] flex items-center gap-2">
            <PenLine className="w-3.5 h-3.5" />
            <span>{editingArticle ? 'Revising Your Work' : 'Student Writing Studio'}</span>
          </span>
          <h1 className="font-platform-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight leading-tight">
            {editingArticle ? 'Update your story.' : 'Write something that matters to you.'}
          </h1>
          <p className="text-sm text-[#716659] dark:text-[#c7bbaa] max-w-2xl leading-relaxed">
            You don't have to be an experienced journalist. Share an experience, an argument, or an honest reflection. Your words will be reviewed with care by student peers.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Mode Switcher: Write vs Preview */}
          <div className="inline-flex rounded-full p-1 bg-[#f6f1e7] dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b]">
            <button
              type="button"
              onClick={() => setEditorMode('write')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                editorMode === 'write'
                  ? 'bg-[#2b241c] text-white dark:bg-[#f4ede2] dark:text-[#1a1a1a] shadow-xs'
                  : 'text-[#716659] dark:text-[#c7bbaa] hover:text-[#2b241c] dark:hover:text-[#f4ede2]'
              }`}
            >
              Write
            </button>
            <button
              type="button"
              onClick={() => setEditorMode('preview')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                editorMode === 'preview'
                  ? 'bg-[#2b241c] text-white dark:bg-[#f4ede2] dark:text-[#1a1a1a] shadow-xs'
                  : 'text-[#716659] dark:text-[#c7bbaa] hover:text-[#2b241c] dark:hover:text-[#f4ede2]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-full border border-[#e1d8c6] dark:border-[#3b332b] bg-white dark:bg-[#211d18] text-[#716659] dark:text-[#c7bbaa] hover:text-[#2b241c] dark:hover:text-[#f4ede2] transition-colors cursor-pointer"
            title="Return to library"
          >
            <Undo2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Editor Notification Banner */}
      <AnimatePresence>
        {editorNotification && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 border rounded-2xl flex items-center justify-between gap-3 text-sm mb-6 shadow-xs ${
              editorNotification.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200'
                : editorNotification.type === 'success'
                ? 'bg-[#edf2e8] border-[#d8dfce] text-[#2c3d1f] dark:bg-[#293321] dark:border-[#414c38] dark:text-[#dfe9d7]'
                : 'bg-[#faf7f2] border-[#e1d8c6] text-[#2b241c] dark:bg-[#211d18] dark:border-[#3b332b] dark:text-[#f4ede2]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {editorNotification.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#576449] shrink-0" />
              ) : editorNotification.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#a03818] shrink-0" />
              )}
              <span className="font-medium">{editorNotification.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setEditorNotification(null)}
              className="text-[#8b7b68] hover:text-[#2b241c] dark:hover:text-[#f4ede2] font-medium px-1 text-sm cursor-pointer"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. LIVE PREVIEW MODE */}
      {editorMode === 'preview' ? (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-[#faf7f2] dark:bg-[#1c1814] border border-[#e1d8c6] dark:border-[#3b332b] rounded-3xl p-6 sm:p-10 max-w-4xl mx-auto shadow-sm">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#a03818] dark:text-[#f1a184] font-bold">
              Publication Preview
            </span>
            
            {/* Title preview */}
            <h1 className="font-platform-serif text-3xl sm:text-5xl font-medium tracking-tight mt-4 mb-4 text-[#2b241c] dark:text-[#f4ede2] leading-tight">
              {title || 'Your Story Title Will Appear Here'}
            </h1>

            {/* Author Byline preview */}
            <div className="flex items-center gap-3 py-4 border-y border-[#e1d8c6] dark:border-[#3b332b] my-6">
              <div className="w-10 h-10 rounded-full bg-[#edf2e8] dark:bg-[#293321] text-[#576449] dark:text-[#b6c8a4] flex items-center justify-center font-platform-serif font-bold text-base">
                {currentUser.displayName.charAt(0)}
              </div>
              <div>
                <p className="text-xs font-bold text-[#2b241c] dark:text-[#f4ede2]">
                  {currentUser.displayName}
                </p>
                <p className="text-[11px] text-[#8b7b68] dark:text-[#b6a894]">
                  {schoolAffiliation || 'Your School'} • {authorCountry} • {readingStats.displayString}
                </p>
              </div>
            </div>

            {/* Cover image preview */}
            {coverImage && (
              <div className="aspect-[16/9] rounded-2xl overflow-hidden mb-8 border border-[#e1d8c6] dark:border-[#3b332b]">
                <img src={coverImage} alt="Story Cover" className="w-full h-full object-cover" />
              </div>
            )}

            {/* Summary preview */}
            {summary && (
              <blockquote className="border-l-4 border-[#a03818] pl-5 py-2 my-6 font-platform-serif italic text-lg text-[#716659] dark:text-[#c7bbaa]">
                {summary}
              </blockquote>
            )}

            {/* Content body preview */}
            <div className="prose max-w-none text-base sm:text-lg leading-relaxed text-[#2b241c] dark:text-[#f4ede2] font-platform-serif whitespace-pre-wrap">
              {content || 'Start typing in the Write tab to see your story rendered here in editorial typography...'}
            </div>

            <div className="pt-8 mt-12 border-t border-[#e1d8c6] dark:border-[#3b332b] flex justify-end">
              <button
                type="button"
                onClick={() => setEditorMode('write')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2b241c] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#a03818] transition-colors cursor-pointer dark:bg-[#f4ede2] dark:text-[#1a1a1a]"
              >
                <span>Return to Writing</span>
                <PenLine className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (

        /* 3. WRITING CANVAS & STORY DETAILS */
        <form onSubmit={handlePublishSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* MAIN CANVAS (Col span 7 on large) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Card 1: Writing Environment */}
              <div className="bg-[#faf7f2] dark:bg-[#1c1814] rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] p-6 sm:p-8 space-y-5 shadow-xs">
                
                {/* Title Input */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#716659] dark:text-[#c7bbaa] mb-2 font-platform-sans">
                    Title of your story <span className="text-[#a03818]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Give your piece a thoughtful, specific title..."
                    className="font-platform-serif w-full bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] rounded-2xl px-5 py-3.5 text-xl sm:text-2xl font-semibold text-[#2b241c] dark:text-[#f4ede2] placeholder:text-[#a99e89] dark:placeholder:text-[#807565] focus:outline-none focus:ring-2 focus:ring-[#a03818]/25 transition-all"
                  />
                </div>

                {/* Subtitle / Abstract Input */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#716659] dark:text-[#c7bbaa] mb-2 font-platform-sans">
                    Introductory abstract or question <span className="text-stone-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="One or two sentences summarizing the premise of your piece..."
                    className="font-platform-sans w-full bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#2b241c] dark:text-[#f4ede2] placeholder:text-[#a99e89] dark:placeholder:text-[#807565] focus:outline-none focus:ring-2 focus:ring-[#a03818]/25 transition-all"
                  />
                </div>

                {/* Main Content Area */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#716659] dark:text-[#c7bbaa] font-platform-sans">
                      Your story content <span className="text-[#a03818]">*</span>
                    </label>
                    <div className="flex items-center gap-2.5 text-xs">
                      {/* Live Reading Time Pill */}
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] text-[11px] font-medium text-[#716659] dark:text-[#c7bbaa]">
                        <Clock className="w-3 h-3 text-[#a03818] dark:text-[#f1a184]" />
                        <span>{readingStats.displayString}</span>
                        <span>•</span>
                        <span className="font-bold text-[#2b241c] dark:text-[#f4ede2]">{readingStats.wordCount.toLocaleString()} words</span>
                      </span>

                      {saveStatus === 'saved' && (
                        <span className="inline-flex items-center gap-1 text-[#576449] dark:text-[#b6c8a4] text-xs font-bold">
                          <Check className="w-3 h-3" /> Autosaved
                        </span>
                      )}
                      {saveStatus === 'saving' && (
                        <span className="text-stone-400 text-xs">Saving…</span>
                      )}
                    </div>
                  </div>

                  <textarea
                    required
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write freely. Use # for main sections, ## for subheadings, > for quotes, and **bold** for emphasis. There are no rigid rules — just something worth saying."
                    rows={16}
                    className="font-platform-sans w-full bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] rounded-2xl p-5 text-sm sm:text-base leading-relaxed text-[#2b241c] dark:text-[#f4ede2] placeholder:text-[#a99e89] dark:placeholder:text-[#807565] focus:outline-none focus:ring-2 focus:ring-[#a03818]/25 transition-all resize-y min-h-[360px]"
                  />
                  <p className="text-[11px] text-[#8b7b68] dark:text-[#b6a894] mt-2">
                    Markdown formatting is supported. Click the "Preview" button above anytime to see how your published piece will look.
                  </p>
                </div>

              </div>

              {/* Card 2: Cover Image */}
              <div className="bg-[#faf7f2] dark:bg-[#1c1814] rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] p-6 sm:p-8 space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-platform-serif text-lg font-medium text-[#2b241c] dark:text-[#f4ede2]">
                    Cover Image
                  </h3>
                  <span className="text-xs text-[#8b7b68] dark:text-[#b6a894]">Visual atmosphere</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                  {/* Upload Box */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('story-cover-upload')?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[160px] ${
                      isDragging
                        ? 'border-[#a03818] bg-[#fceee9] dark:bg-[#49291e]/40'
                        : 'border-[#e1d8c6] dark:border-[#3b332b] bg-white dark:bg-[#211d18] hover:border-[#a03818] dark:hover:border-[#f1a184]'
                    }`}
                  >
                    <input
                      id="story-cover-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleFileInputChange}
                      className="hidden"
                    />
                    
                    {isUploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-6 h-6 border-2 border-[#a03818] border-t-transparent rounded-full animate-spin" />
                        <span className="text-xs text-[#716659] dark:text-[#c7bbaa]">Optimizing image...</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-[#fceee9] dark:bg-[#49291e] text-[#a03818] dark:text-[#f1a184] flex items-center justify-center shadow-2xs">
                          <Upload className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-bold text-[#2b241c] dark:text-[#f4ede2]">
                          Upload Custom Cover
                        </span>
                        <span className="text-[10px] text-[#8b7b68] dark:text-[#b6a894]">
                          PNG, JPG, or WEBP (drag & drop)
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Active Preview */}
                  <div className="rounded-2xl border border-[#e1d8c6] dark:border-[#3b332b] bg-stone-100 dark:bg-stone-900 overflow-hidden relative group min-h-[160px]">
                    <img 
                      src={coverImage} 
                      alt="Cover Preview" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2.5 flex items-center justify-between text-white text-[10px]">
                      <span className="font-bold">Active Story Image</span>
                      <button
                        type="button"
                        onClick={() => setShowUrlInput(!showUrlInput)}
                        className="bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded cursor-pointer transition-colors"
                      >
                        {showUrlInput ? 'Hide URL' : 'Custom URL'}
                      </button>
                    </div>
                  </div>
                </div>

                {uploadError && (
                  <p className="text-xs text-rose-600 font-medium flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{uploadError}</span>
                  </p>
                )}

                {showUrlInput && (
                  <div className="pt-2">
                    <input
                      type="url"
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] rounded-xl px-3.5 py-2 text-xs text-[#2b241c] dark:text-[#f4ede2] focus:outline-none focus:ring-2 focus:ring-[#a03818]/25"
                    />
                  </div>
                )}

                {/* Preset Chips */}
                <div className="pt-3 border-t border-[#e1d8c6] dark:border-[#3b332b]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b7b68] dark:text-[#b6a894] block mb-2">
                    Or select an editorial preset:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {PRESET_COVERS.map(preset => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          setCoverImage(preset.url);
                          setUploadError(null);
                        }}
                        className={`relative aspect-[16/10] rounded-xl overflow-hidden border transition-all text-left cursor-pointer ${
                          coverImage === preset.url 
                            ? 'ring-2 ring-[#a03818] border-[#a03818] shadow-xs' 
                            : 'border-[#e1d8c6] dark:border-[#3b332b] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 left-1.5 right-1.5 text-[9px] font-bold text-white truncate drop-shadow-sm">
                          {preset.name.split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* SIDEBAR / STORY METADATA (Col span 5 on large) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Card 1: Subject Category & Format */}
              <div className="bg-[#faf7f2] dark:bg-[#1c1814] rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] p-6 space-y-5 shadow-xs">
                <h3 className="font-platform-serif text-lg font-medium text-[#2b241c] dark:text-[#f4ede2]">
                  Category & Classification
                </h3>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#716659] dark:text-[#c7bbaa] mb-2 font-platform-sans">
                    Academic Subject <span className="text-[#a03818]">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#2b241c] dark:text-[#f4ede2] focus:outline-none focus:ring-2 focus:ring-[#a03818]/25 appearance-none cursor-pointer pr-10 font-medium"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat} className="dark:bg-[#211d18]">{cat}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#716659] dark:text-[#c7bbaa] mb-2 font-platform-sans">
                    Piece Format
                  </label>
                  <div className="relative">
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as any)}
                      className="w-full bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#2b241c] dark:text-[#f4ede2] focus:outline-none focus:ring-2 focus:ring-[#a03818]/25 appearance-none cursor-pointer pr-10 font-medium"
                    >
                      <option value="blog" className="dark:bg-[#211d18]">Student Reflection & Blog</option>
                      <option value="essay" className="dark:bg-[#211d18]">Academic Essay</option>
                      <option value="article" className="dark:bg-[#211d18]">In-Depth Investigative Article</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#716659] dark:text-[#c7bbaa] mb-2 font-platform-sans">
                    Tags & Keywords <span className="text-stone-400 font-normal">(Comma-separated)</span>
                  </label>
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Education, Technology, Nepal, Climate"
                    className="w-full bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#2b241c] dark:text-[#f4ede2] focus:outline-none focus:ring-2 focus:ring-[#a03818]/25"
                  />
                </div>
              </div>

              {/* Card 2: Author Context */}
              <div className="bg-[#faf7f2] dark:bg-[#1c1814] rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] p-6 space-y-4 shadow-xs">
                <h3 className="font-platform-serif text-lg font-medium text-[#2b241c] dark:text-[#f4ede2]">
                  Author Affiliation
                </h3>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#716659] dark:text-[#c7bbaa] mb-1.5 font-platform-sans">
                    School / University Affiliation
                  </label>
                  <input
                    type="text"
                    value={schoolAffiliation}
                    onChange={(e) => setSchoolAffiliation(e.target.value)}
                    placeholder="e.g. Kathmandu High School / Oxford"
                    className="w-full bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] rounded-xl px-4 py-2.5 text-xs text-[#2b241c] dark:text-[#f4ede2] focus:outline-none focus:ring-2 focus:ring-[#a03818]/25 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#716659] dark:text-[#c7bbaa] mb-1.5 font-platform-sans">
                    Country / Region
                  </label>
                  <input
                    type="text"
                    value={authorCountry}
                    onChange={(e) => setAuthorCountry(e.target.value)}
                    placeholder="e.g. Nepal, United States, India"
                    className="w-full bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] rounded-xl px-4 py-2.5 text-xs text-[#2b241c] dark:text-[#f4ede2] focus:outline-none focus:ring-2 focus:ring-[#a03818]/25 font-medium"
                  />
                </div>
              </div>

              {/* Card 3: Honor Pledge & Guidelines */}
              <div className="rounded-3xl border border-[#d8dfce] dark:border-[#3b332b] bg-[#edf2e8]/60 dark:bg-[#211d18] p-6 space-y-3.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#576449] dark:text-[#b6c8a4] shrink-0" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#2b241c] dark:text-[#f4ede2]">
                    Community Authorship Pledge
                  </h4>
                </div>

                <div className="space-y-3 pt-1">
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#716659] dark:text-[#c7bbaa] leading-relaxed">
                    <input
                      type="checkbox"
                      checked={pledgeOriginal}
                      onChange={(e) => setPledgeOriginal(e.target.checked)}
                      className="mt-0.5 rounded border-[#e1d8c6] text-[#a03818] focus:ring-[#a03818] w-4 h-4"
                    />
                    <span>This piece represents my authentic student work and original thinking.</span>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#716659] dark:text-[#c7bbaa] leading-relaxed">
                    <input
                      type="checkbox"
                      checked={pledgeCite}
                      onChange={(e) => setPledgeCite(e.target.checked)}
                      className="mt-0.5 rounded border-[#e1d8c6] text-[#a03818] focus:ring-[#a03818] w-4 h-4"
                    />
                    <span>Any data, quotations, or external claims have been properly attributed.</span>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#716659] dark:text-[#c7bbaa] leading-relaxed">
                    <input
                      type="checkbox"
                      checked={pledgeGuidelines}
                      onChange={(e) => setPledgeGuidelines(e.target.checked)}
                      className="mt-0.5 rounded border-[#e1d8c6] text-[#a03818] focus:ring-[#a03818] w-4 h-4"
                    />
                    <span>I understand this submission will undergo human peer review prior to publication.</span>
                  </label>
                </div>
              </div>

            </div>

          </div>

          {/* 4. BOTTOM ACTION STRIP */}
          <div className="mt-10 pt-6 border-t border-[#e1d8c6] dark:border-[#3b332b] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleManualSaveDraft}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#e1d8c6] dark:border-[#3b332b] bg-white dark:bg-[#211d18] text-xs font-bold uppercase tracking-wider text-[#2b241c] dark:text-[#f4ede2] hover:bg-[#faf7f2] dark:hover:bg-[#29221b] transition-colors cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5 text-[#8b7b68]" />
                <span>Save Draft</span>
              </button>

              {!editingArticle && (
                <button
                  type="button"
                  onClick={loadSavedDraft}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-[#716659] dark:text-[#c7bbaa] hover:text-[#2b241c] dark:hover:text-[#f4ede2] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Autosave</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditorMode('preview')}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full border border-[#e1d8c6] dark:border-[#3b332b] bg-white dark:bg-[#211d18] text-xs font-bold uppercase tracking-wider text-[#2b241c] dark:text-[#f4ede2] hover:border-[#a03818] transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Live Preview</span>
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#a03818] hover:bg-[#852c11] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all active:scale-95 cursor-pointer disabled:opacity-50 dark:bg-[#f1a184] dark:text-[#1a1a1a] dark:hover:bg-[#e89070]"
              >
                <span>{saving ? 'Submitting…' : editingArticle ? 'Update Publication' : 'Submit for Review'}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

        </form>
      )}

    </div>
  );
}
