import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Globe, 
  Star, 
  ThumbsUp, 
  Heart, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Minimize2, 
  Type, 
  Sliders, 
  Eye, 
  EyeOff, 
  BookOpen, 
  HelpCircle,
  Play,
  Pause,
  CloudRain,
  Compass,
  Coffee,
  Activity,
  Flame,
  Bookmark,
  Check,
  Headphones,
  Square,
  Printer,
  Download,
  Share2,
  ArrowRight,
  ArrowUpRight,
  UserCheck,
  Calendar
} from 'lucide-react';
import { Article, UserProfile, ReactionType, getStudentStats } from '../types';
import CommentSection from './CommentSection';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import TextToSpeechPlayer from './TextToSpeechPlayer';
import { downloadArticleAsPdf, printArticleAsPdf } from '../utils/pdfExport';
import DictionaryTooltip from './DictionaryTooltip';
import ReadingRibbon from './ReadingRibbon';
import DictionaryModal from './DictionaryModal';
import ArticleCard from './ArticleCard';

interface Annotation {
  id: string;
  articleId: string;
  text: string;
  type: 'highlight' | 'underline' | 'curly-underline' | 'italic' | 'text-color';
  color?: string;
}

function renderTextWithAnnotations(
  text: string, 
  articleId: string, 
  annotations: Annotation[],
  onInspectHighlight?: (text: string, rect: DOMRect) => void
) {
  const articleAnnotations = annotations.filter(ann => ann.articleId === articleId && text.includes(ann.text));
  if (articleAnnotations.length === 0) {
    return text;
  }

  const uniqueTexts = Array.from(new Set(articleAnnotations.map(a => a.text)));
  uniqueTexts.sort((a, b) => b.length - a.length);

  let segments: Array<{ text: string; matchedText?: string }> = [{ text }];

  for (const term of uniqueTexts) {
    const nextSegments: typeof segments = [];
    for (const seg of segments) {
      if (seg.matchedText) {
        nextSegments.push(seg);
        continue;
      }

      let currentIndex = 0;
      const termLen = term.length;

      while (true) {
        const index = seg.text.indexOf(term, currentIndex);
        if (index === -1) {
          nextSegments.push({ text: seg.text.slice(currentIndex) });
          break;
        }

        if (index > currentIndex) {
          nextSegments.push({ text: seg.text.slice(currentIndex, index) });
        }

        nextSegments.push({ text: term, matchedText: term });
        currentIndex = index + termLen;
      }
    }
    segments = nextSegments.filter(s => s.text.length > 0);
  }

  return segments.map((seg, idx) => {
    if (!seg.matchedText) {
      return seg.text;
    }

    const activeAnns = articleAnnotations.filter(ann => ann.text === seg.matchedText);

    let className = 'px-0.5 rounded-sm ';
    let styleTitle = '';

    const hasHighlight = activeAnns.some(ann => ann.type === 'highlight');
    const hasUnderline = activeAnns.some(ann => ann.type === 'underline');
    const hasCurlyUnderline = activeAnns.some(ann => ann.type === 'curly-underline');
    const hasItalic = activeAnns.some(ann => ann.type === 'italic');
    const textColorAnn = activeAnns.find(ann => ann.type === 'text-color');

    if (hasHighlight) {
      const highlightAnn = activeAnns.find(ann => ann.type === 'highlight');
      const color = highlightAnn?.color || 'yellow';
      const colorStyles: { [key: string]: string } = {
        yellow: 'bg-yellow-200/85 text-stone-900 dark:bg-yellow-500/30 dark:text-yellow-100 border-b border-yellow-300/30',
        green: 'bg-green-200/85 text-stone-900 dark:bg-green-500/30 dark:text-green-100 border-b border-green-300/30',
        blue: 'bg-blue-200/85 text-stone-900 dark:bg-blue-500/30 dark:text-blue-100 border-b border-blue-300/30',
        pink: 'bg-pink-200/85 text-stone-900 dark:bg-pink-500/30 dark:text-pink-100 border-b border-pink-300/30',
        purple: 'bg-purple-200/85 text-stone-900 dark:bg-purple-500/30 dark:text-purple-100 border-b border-purple-300/30',
        orange: 'bg-orange-200/85 text-stone-900 dark:bg-orange-500/30 dark:text-orange-100 border-b border-orange-300/30',
      };
      className += (colorStyles[color] || colorStyles.yellow) + ' ';
      styleTitle += `Highlight: ${color}. `;
    }

    if (hasUnderline) {
      className += 'underline decoration-2 decoration-emerald-600/80 underline-offset-4 font-semibold ';
      styleTitle += 'Underlined. ';
    }

    if (hasCurlyUnderline) {
      className += 'underline decoration-wavy decoration-2 decoration-amber-600/90 underline-offset-4 font-semibold ';
      styleTitle += 'Curly Underlined. ';
    }

    if (hasItalic) {
      className += 'italic ';
      styleTitle += 'Italicized. ';
    }

    if (textColorAnn) {
      if (textColorAnn.color === 'black') {
        className += 'text-stone-950 font-bold dark:text-stone-950 bg-white/90 px-0.5 rounded ';
        styleTitle += 'Text color: Black. ';
      } else if (textColorAnn.color === 'white') {
        className += 'text-white font-bold bg-stone-900/95 dark:bg-stone-900/95 px-1 rounded ';
        styleTitle += 'Text color: White. ';
      }
    }

    return (
      <span 
        key={idx} 
        className={`${className.trim()} ${onInspectHighlight ? 'cursor-pointer hover:opacity-85 transition-opacity' : ''}`} 
        title={`${styleTitle.trim()} (Click to inspect dictionary definition)`}
        onClick={(e) => {
          if (onInspectHighlight) {
            e.stopPropagation();
            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
            onInspectHighlight(seg.text, rect);
          }
        }}
      >
        {seg.text}
      </span>
    );
  });
}

interface AcademicReaderProps {
  activeArticle: Article;
  articles: Article[];
  currentUser: UserProfile | null;
  onBack: () => void;
  onReact: (articleId: string, type: ReactionType) => void;
  onOpenAuth: () => void;
  animatingReaction: { [key: string]: string | null };
  onToggleBookmark?: (articleId: string) => void;
  onFinishReading?: (articleId: string) => void;
  onSelectArticle?: (id: string) => void;
}

type ReaderTheme = 'alabaster' | 'warm-paper' | 'sepia' | 'midnight';
type ReaderFont = 'serif' | 'sans' | 'mono';
type ReaderSize = 'sm' | 'md' | 'lg' | 'xl';
type SoundscapeType = 'none' | 'rain' | 'drone' | 'coffee' | 'wind';

export default function AcademicReader({
  activeArticle,
  articles,
  currentUser,
  onBack,
  onReact,
  onOpenAuth,
  animatingReaction,
  onToggleBookmark,
  onFinishReading,
  onSelectArticle = () => {}
}: AcademicReaderProps) {
  const isBookmarked = useMemo(() => {
    return currentUser?.bookmarks?.includes(activeArticle.id) || false;
  }, [currentUser?.bookmarks, activeArticle.id]);

  const [hasCompleted, setHasCompleted] = useState(false);

  useEffect(() => {
    setHasCompleted(false);
    setScrollProgress(0);

    const resetToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      setIsPastHeader(false);
      if (articleContentRef.current) {
        articleContentRef.current.scrollTop = 0;
      }
    };

    resetToTop();
    const rafId = requestAnimationFrame(resetToTop);
    const timeoutId = setTimeout(resetToTop, 25);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
    };
  }, [activeArticle.id]);

  // Reader settings
  const [isMinimalist, setIsMinimalist] = useState(false);
  const [theme, setTheme] = useState<ReaderTheme>('warm-paper');
  const [font, setFont] = useState<ReaderFont>('serif');
  const [size, setSize] = useState<ReaderSize>('md');
  const [showMask, setShowMask] = useState(false);
  const [maskY, setMaskY] = useState(0);
  const [showSidebar, setShowSidebar] = useState(true);

  // Audio settings (Ambient Soundscape)
  const [activeSound, setActiveSound] = useState<SoundscapeType>('none');
  const [volume, setVolume] = useState(0.4);
  const [isPlaying, setIsPlaying] = useState(false);

  // Text-To-Speech
  const fullArticleSpokenText = useMemo(() => {
    const summaryPart = activeArticle.summary ? `Abstract. ${activeArticle.summary}.` : '';
    return `${activeArticle.title}. By author ${activeArticle.authorName}, from ${activeArticle.authorSchool}. ${summaryPart} ${activeArticle.content}`;
  }, [activeArticle]);

  const tts = useTextToSpeech();

  useEffect(() => {
    tts.stop();
  }, [activeArticle.id]);

  // PDF Export
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfExportSuccess, setPdfExportSuccess] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [pdfDownloadSuccess, setPdfDownloadSuccess] = useState(false);

  const handleDownloadPdf = async () => {
    if (isDownloadingPdf) return;
    try {
      setIsDownloadingPdf(true);
      await downloadArticleAsPdf(activeArticle);
      setPdfDownloadSuccess(true);
      setTimeout(() => setPdfDownloadSuccess(false), 3500);
    } catch (error) {
      console.error('Failed to download article as PDF:', error);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handlePrintPdf = async () => {
    if (isExportingPdf) return;
    try {
      setIsExportingPdf(true);
      await printArticleAsPdf(activeArticle);
      setPdfExportSuccess(true);
      setTimeout(() => setPdfExportSuccess(false), 3500);
    } catch (error) {
      console.error('Failed to print article as PDF:', error);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Scroll Progress & Reading Ribbon state
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isPastHeader, setIsPastHeader] = useState(false);
  const articleContentRef = useRef<HTMLDivElement>(null);
  const articleHeaderRef = useRef<HTMLDivElement>(null);
  const minimalistHeaderRef = useRef<HTMLDivElement>(null);

  // Dictionary modal
  const [isDictionaryModalOpen, setIsDictionaryModalOpen] = useState(false);

  // Annotation states
  const [annotations, setAnnotations] = useState<Annotation[]>(() => {
    try {
      const saved = localStorage.getItem(`greenboard-annotations-${activeArticle.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [selectionRange, setSelectionRange] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`greenboard-annotations-${activeArticle.id}`);
      setAnnotations(saved ? JSON.parse(saved) : []);
    } catch {
      setAnnotations([]);
    }
    setSelectionRange(null);
  }, [activeArticle.id]);

  useEffect(() => {
    try {
      localStorage.setItem(`greenboard-annotations-${activeArticle.id}`, JSON.stringify(annotations));
    } catch (err) {
      console.error("Failed to save annotations:", err);
    }
  }, [annotations, activeArticle.id]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const handleGlobalSelectionChange = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const selection = window.getSelection();
        if (!selection || selection.isCollapsed) {
          const activeEl = document.activeElement;
          if (!activeEl?.closest('.dictionary-tooltip-container')) {
            setSelectionRange(null);
          }
        }
      }, 180);
    };

    document.addEventListener('selectionchange', handleGlobalSelectionChange);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('selectionchange', handleGlobalSelectionChange);
    };
  }, []);

  const handleInspectHighlight = (text: string, rect: DOMRect) => {
    setSelectionRange({
      text,
      x: rect.left + rect.width / 2,
      y: rect.top,
    });
  };

  const handleTextSelection = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target && target.closest('.dictionary-tooltip-container')) {
      return;
    }

    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      return;
    }

    const selectedText = selection.toString().trim();
    if (selectedText.length === 0 || selectedText.length > 300) {
      setSelectionRange(null);
      return;
    }

    try {
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const rects = range.getClientRects();
        if (rects.length > 0) {
          const rect = rects[0];
          setSelectionRange({
            text: selectedText,
            x: rect.left + rect.width / 2,
            y: rect.top,
          });
        }
      }
    } catch (err) {
      console.error("Error getting selection bounds:", err);
    }
  };

  const handleAddAnnotation = (type: 'highlight' | 'underline' | 'curly-underline' | 'italic' | 'text-color', color?: string) => {
    if (!selectionRange) return;
    const text = selectionRange.text;

    setAnnotations(prev => {
      const filtered = prev.filter(ann => !(ann.text === text && ann.type === type));
      const newAnn: Annotation = {
        id: `${Date.now()}-${Math.random()}`,
        articleId: activeArticle.id,
        text,
        type,
        color,
      };
      return [...filtered, newAnn];
    });

    window.getSelection()?.removeAllRanges();
    setSelectionRange(null);
  };

  const handleClearAnnotation = () => {
    if (!selectionRange) return;
    const text = selectionRange.text;
    setAnnotations(prev => prev.filter(ann => ann.text !== text));
    window.getSelection()?.removeAllRanges();
    setSelectionRange(null);
  };

  // Web Audio Nodes
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const activeSourcesRef = useRef<any[]>([]);
  const lfoNodeRef = useRef<OscillatorNode | null>(null);

  // Minimalist scroll progress
  useEffect(() => {
    const handleScroll = () => {
      if (!articleContentRef.current) return;
      const element = articleContentRef.current;
      const totalHeight = element.scrollHeight - element.clientHeight;
      if (totalHeight <= 0) return;
      const progress = (element.scrollTop / totalHeight) * 100;
      setScrollProgress(Math.min(100, Math.max(0, progress)));

      if (minimalistHeaderRef.current) {
        const rect = minimalistHeaderRef.current.getBoundingClientRect();
        setIsPastHeader(rect.bottom <= 56);
      }

      if (progress >= 88 && !hasCompleted) {
        setHasCompleted(true);
        if (onFinishReading) {
          onFinishReading(activeArticle.id);
        }
      }
    };

    const container = articleContentRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
    }
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, [isMinimalist, hasCompleted, activeArticle.id, onFinishReading]);

  // Standard scroll progress
  useEffect(() => {
    const handleWindowScroll = () => {
      if (isMinimalist) return;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight <= 0) return;
      const progress = (window.scrollY / totalHeight) * 100;
      setScrollProgress(Math.min(100, Math.max(0, progress)));

      if (articleHeaderRef.current) {
        const rect = articleHeaderRef.current.getBoundingClientRect();
        setIsPastHeader(rect.bottom <= 56);
      }

      if (progress >= 88 && !hasCompleted) {
        setHasCompleted(true);
        if (onFinishReading) {
          onFinishReading(activeArticle.id);
        }
      }
    };

    handleWindowScroll();
    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleWindowScroll);
  }, [isMinimalist, hasCompleted, activeArticle.id, onFinishReading]);

  useEffect(() => {
    return () => {
      stopAllSounds();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    if (masterGainRef.current) {
      masterGainRef.current.gain.setValueAtTime(volume, audioCtxRef.current?.currentTime || 0);
    }
  }, [volume]);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(volume, ctx.currentTime);
      masterGain.connect(ctx.destination);
      masterGainRef.current = masterGain;
    }

    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const stopAllSounds = () => {
    activeSourcesRef.current.forEach(source => {
      try {
        source.stop();
      } catch (e) {}
    });
    activeSourcesRef.current = [];
    if (lfoNodeRef.current) {
      try {
        lfoNodeRef.current.stop();
      } catch (e) {}
      lfoNodeRef.current = null;
    }
  };

  const startSoundscape = (type: SoundscapeType) => {
    initAudio();
    stopAllSounds();

    const ctx = audioCtxRef.current!;
    const dest = masterGainRef.current!;

    if (type === 'none') {
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);

    if (type === 'rain') {
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 1200;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = 450;
      bandpass.Q.value = 1.2;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.85;

      whiteNoise.connect(lowpass);
      lowpass.connect(bandpass);
      bandpass.connect(rainGain);
      rainGain.connect(dest);

      whiteNoise.start();
      activeSourcesRef.current.push(whiteNoise);
    } else if (type === 'drone') {
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      const oscSub = ctx.createOscillator();

      oscL.type = 'sine';
      oscL.frequency.value = 110;

      oscR.type = 'sine';
      oscR.frequency.value = 114.5;

      oscSub.type = 'triangle';
      oscSub.frequency.value = 55;

      const subFilter = ctx.createBiquadFilter();
      subFilter.type = 'lowpass';
      subFilter.frequency.value = 70;

      const oscGain = ctx.createGain();
      oscGain.gain.value = 0.35;

      const subGain = ctx.createGain();
      subGain.gain.value = 0.2;

      oscL.connect(oscGain);
      oscR.connect(oscGain);
      oscSub.connect(subFilter).connect(subGain).connect(dest);
      oscGain.connect(dest);

      oscL.start();
      oscR.start();
      oscSub.start();

      activeSourcesRef.current.push(oscL, oscR, oscSub);
    } else if (type === 'coffee') {
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1000;
      filter.Q.value = 0.5;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.12;

      const oscs = [180, 240, 320, 410].map(freq => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        return osc;
      });

      const filterMurmur = ctx.createBiquadFilter();
      filterMurmur.type = 'lowpass';
      filterMurmur.frequency.value = 150;

      const murmurGain = ctx.createGain();
      murmurGain.gain.value = 0.45;

      oscs.forEach(osc => {
        osc.connect(filterMurmur);
        osc.start();
        activeSourcesRef.current.push(osc);
      });

      filterMurmur.connect(murmurGain).connect(dest);
      noise.connect(filter).connect(noiseGain).connect(dest);
      noise.start();
      activeSourcesRef.current.push(noise);
    } else if (type === 'wind') {
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = data[i];
      }

      const pinkNoise = ctx.createBufferSource();
      pinkNoise.buffer = buffer;
      pinkNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 350;
      filter.Q.value = 2.0;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.08;

      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 180;

      const windGain = ctx.createGain();
      windGain.gain.value = 0.8;

      lfo.connect(lfoGain).connect(filter.frequency);
      pinkNoise.connect(filter).connect(windGain).connect(dest);

      lfo.start();
      pinkNoise.start();

      activeSourcesRef.current.push(pinkNoise);
      lfoNodeRef.current = lfo;
    }
  };

  const handleTogglePlay = () => {
    if (activeSound === 'none') {
      handleSoundChange('rain');
    } else {
      if (isPlaying) {
        stopAllSounds();
        setIsPlaying(false);
      } else {
        startSoundscape(activeSound);
      }
    }
  };

  const handleSoundChange = (sound: SoundscapeType) => {
    setActiveSound(sound);
    if (sound === 'none') {
      stopAllSounds();
      setIsPlaying(false);
    } else {
      startSoundscape(sound);
    }
  };

  // Format Article Content Custom Markdown Helper
  const renderFormattedContent = (txt: string) => {
    let hasRenderedFirstParagraph = false;

    return txt.split('\n').map((para, idx) => {
      const trimmed = para.trim();
      if (!trimmed) return null;

      const isCurrentSpoken = Boolean(
        tts.isSpeaking &&
        tts.currentChunkText &&
        trimmed.length > 10 &&
        (trimmed.toLowerCase().includes(tts.currentChunkText.slice(0, 35).toLowerCase()) ||
         tts.currentChunkText.toLowerCase().includes(trimmed.slice(0, 35).toLowerCase()))
      );

      const spokenHighlightClasses = isCurrentSpoken 
        ? 'ring-2 ring-[#a03818]/40 bg-[#fceee9]/80 dark:bg-[#49291e]/40 border-l-4 border-[#a03818] pl-4 rounded-r transition-all duration-300' 
        : '';

      if (trimmed.startsWith('###')) {
        return (
          <h4 key={idx} className={`font-platform-serif font-semibold text-xl sm:text-2xl text-[#2b241c] dark:text-[#f4ede2] mt-10 mb-4 pb-1.5 leading-snug border-b border-[#e1d8c6]/50 dark:border-[#3b332b] ${spokenHighlightClasses}`}>
            {trimmed.replace('###', '').trim()}
          </h4>
        );
      }
      if (trimmed.startsWith('##')) {
        return (
          <h3 key={idx} className={`font-platform-serif font-semibold text-2xl sm:text-3xl text-[#2b241c] dark:text-[#f4ede2] mt-12 mb-5 pb-2 leading-tight border-b border-[#e1d8c6] dark:border-[#3b332b] ${spokenHighlightClasses}`}>
            {trimmed.replace('##', '').trim()}
          </h3>
        );
      }
      if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
        return (
          <li key={idx} className={`text-base sm:text-lg text-[#3d332a] dark:text-[#ded6c7] ml-6 list-disc pl-2 mb-3 leading-relaxed font-platform-sans ${spokenHighlightClasses}`}>
            {renderTextWithAnnotations(trimmed.substring(1).trim(), activeArticle.id, annotations, handleInspectHighlight)}
          </li>
        );
      }
      if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
        return (
          <p key={idx} className={`font-bold text-[#2b241c] dark:text-[#f4ede2] text-base sm:text-lg my-6 leading-relaxed font-platform-sans ${spokenHighlightClasses}`}>
            {renderTextWithAnnotations(trimmed.replace(/\*\*/g, '').trim(), activeArticle.id, annotations, handleInspectHighlight)}
          </p>
        );
      }
      if (trimmed.startsWith('>')) {
        return (
          <blockquote key={idx} className={`border-l-4 border-[#a03818] bg-[#f6f1e7] dark:bg-[#1c1814] px-6 py-5 my-8 rounded-r-2xl font-platform-serif italic text-lg sm:text-xl text-[#2b241c] dark:text-[#f4ede2] leading-relaxed shadow-2xs ${spokenHighlightClasses}`}>
            {renderTextWithAnnotations(trimmed.replace('>', '').trim(), activeArticle.id, annotations, handleInspectHighlight)}
          </blockquote>
        );
      }

      // Check if this is the first paragraph for an optional elegant drop cap
      const isFirst = !hasRenderedFirstParagraph;
      hasRenderedFirstParagraph = true;

      return (
        <p key={idx} className={`text-base sm:text-lg leading-[1.8] text-[#3d332a] dark:text-[#ded6c7] mb-7 font-platform-sans text-justify ${spokenHighlightClasses} ${isFirst ? 'first-letter:font-platform-serif first-letter:text-5xl first-letter:float-left first-letter:mr-3 first-letter:leading-none first-letter:font-bold first-letter:text-[#a03818] dark:first-letter:text-[#f1a184]' : ''}`}>
          {renderTextWithAnnotations(trimmed, activeArticle.id, annotations, handleInspectHighlight)}
        </p>
      );
    });
  };

  // Related articles (same category or from different student authors)
  const relatedArticles = useMemo(() => {
    return articles
      .filter(a => a.id !== activeArticle.id && a.status === 'Published')
      .slice(0, 3);
  }, [articles, activeArticle.id]);

  const themeClasses = {
    'alabaster': 'bg-[#FAF9F6] text-stone-900 border-stone-200',
    'warm-paper': 'bg-[#FDFBF7] text-[#2C2523] border-[#E8E2D9]',
    'sepia': 'bg-[#F4ECD8] text-[#433422] border-[#E4D5B7]',
    'midnight': 'bg-[#0E1111] text-[#E0E0E0] border-[#1F2424]'
  };

  const fontClasses = {
    'serif': 'font-platform-serif tracking-normal font-normal',
    'sans': 'font-platform-sans tracking-wide font-normal',
    'mono': 'font-mono tracking-tight font-medium'
  };

  const sizeClasses = {
    'sm': 'text-sm prose-sm',
    'md': 'text-base prose',
    'lg': 'text-lg prose-lg',
    'xl': 'text-xl prose-xl'
  };

  return (
    <div id="academic-study-workspace" className="min-h-screen bg-[#fdfcf0] dark:bg-[#141210] text-[#1a1a1a] dark:text-[#eee9df] selection:bg-[#fcdcb6] selection:text-[#3d2517] transition-colors duration-250 flex flex-col font-platform-sans">
      
      {/* 1. SCROLL PROGRESS BAR (active when ribbon is hidden) */}
      {!isPastHeader && (
        <div className="fixed top-0 left-0 right-0 h-1 bg-[#e1d8c6] dark:bg-[#3b332b] z-[100]">
          <div 
            className="h-full bg-[#a03818] dark:bg-[#f1a184] transition-all duration-75"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      )}

      {/* 2. SLENDER GLASSMORPHIC READING RIBBON */}
      <AnimatePresence>
        {isPastHeader && (
          <ReadingRibbon
            article={activeArticle}
            scrollProgress={scrollProgress}
            onBack={onBack}
            isDownloadingPdf={isDownloadingPdf}
            pdfDownloadSuccess={pdfDownloadSuccess}
            onDownloadPdf={handleDownloadPdf}
            isExportingPdf={isExportingPdf}
            pdfExportSuccess={pdfExportSuccess}
            onExportPdf={handleDownloadPdf}
            onPrintPdf={handlePrintPdf}
            onOpenDictionary={() => setIsDictionaryModalOpen(true)}
            tts={tts}
            fullSpokenText={fullArticleSpokenText}
            isBookmarked={isBookmarked}
            onToggleBookmark={() => {
              if (!currentUser) {
                onOpenAuth();
              } else {
                onToggleBookmark?.(activeArticle.id);
              }
            }}
            onScrollToTop={() => {
              if (isMinimalist && articleContentRef.current) {
                articleContentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onEnterFocusMode={!isMinimalist ? () => {
              setIsMinimalist(true);
              if (activeSound === 'none') {
                handleSoundChange('rain');
              }
            } : undefined}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {isMinimalist ? (
          
          /* ========================================================= */
          /* MINIMALIST DISTRACTION-FREE READ WINDOW                   */
          /* ========================================================= */
          <motion.div
            key="minimalist-deck"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-50 flex flex-col overflow-hidden transition-colors duration-300 ${themeClasses[theme]}`}
          >
            {/* MINIMALIST TOP BAR */}
            <div className="px-6 py-3 border-b border-inherit flex items-center justify-between select-none shrink-0 bg-inherit/90 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsMinimalist(false)}
                  className="p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-all cursor-pointer flex items-center gap-1.5 text-xs font-mono font-bold"
                >
                  <Minimize2 className="w-4 h-4" />
                  <span>Exit Focus</span>
                </button>
                <span className="opacity-30">|</span>
                <p className="text-xs font-mono font-bold uppercase truncate max-w-[200px] sm:max-w-xs opacity-80">
                  📖 {activeArticle.title}
                </p>
              </div>

              {/* QUICK STATUS INDICATOR */}
              <div className="flex items-center gap-3 sm:gap-4">
                {tts.isSupported && (
                  <div className="flex items-center gap-1 bg-black/5 dark:bg-white/10 px-2.5 py-1 rounded-full text-xs font-mono">
                    <button
                      type="button"
                      onClick={() => tts.togglePlayPause(fullArticleSpokenText)}
                      className={`p-1 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                        tts.isSpeaking && !tts.isPaused
                          ? 'text-emerald-600 font-bold'
                          : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
                      }`}
                    >
                      {tts.isSpeaking && !tts.isPaused ? (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-current text-emerald-600" />
                          <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400">
                            Reading {tts.progressPercentage}%
                          </span>
                        </>
                      ) : (
                        <>
                          <Headphones className="w-3.5 h-3.5 text-stone-500 dark:text-stone-300" />
                          <span className="text-[10px] uppercase font-bold">
                            {tts.isPaused ? 'Resume' : 'Listen'}
                          </span>
                        </>
                      )}
                    </button>

                    {tts.isSpeaking && (
                      <button
                        type="button"
                        onClick={tts.stop}
                        className="p-1 text-stone-400 hover:text-red-500 rounded cursor-pointer transition-colors"
                        title="Stop Speech"
                      >
                        <Square className="w-3 h-3 fill-current" />
                      </button>
                    )}
                  </div>
                )}

                <span className="hidden sm:inline font-mono text-[10px] uppercase font-extrabold tracking-widest opacity-60">
                  {Math.round(scrollProgress)}%
                </span>
                
                {currentUser && (
                  <button
                    onClick={() => onToggleBookmark?.(activeArticle.id)}
                    className={`p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-mono font-bold ${
                      isBookmarked ? 'text-amber-600' : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isDownloadingPdf}
                  className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-mono font-bold opacity-65 hover:opacity-100"
                  title="Download PDF"
                >
                  <Download className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setShowMask(!showMask)}
                  className={`p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer ${showMask ? 'text-amber-600' : 'opacity-60'}`}
                  title="Visual Focus Mask"
                >
                  {showMask ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* TWO COLUMN MINIMALIST WORKSPACE */}
            <div className="flex-1 flex overflow-hidden">
              <AnimatePresence initial={false}>
                {showSidebar && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 256, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="hidden lg:flex flex-col justify-between border-r border-inherit p-6 shrink-0 bg-black/[0.01] dark:bg-white/[0.01] overflow-y-auto whitespace-nowrap"
                  >
                    <div className="w-52 flex flex-col justify-between h-full space-y-6">
                      <div className="space-y-6">
                        <div className="flex items-start justify-between">
                          <div className="whitespace-normal">
                            <h3 className="font-mono text-[10px] uppercase font-bold tracking-widest text-stone-400 mb-1">Scholar Workbench</h3>
                            <p className="text-xs opacity-70">Focus sensory adjustments.</p>
                          </div>
                          <button
                            onClick={() => setShowSidebar(false)}
                            className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Font Selector */}
                        <div className="space-y-2">
                          <label className="font-mono text-[9px] uppercase font-bold tracking-wider text-stone-400">Library Font</label>
                          <div className="grid grid-cols-3 gap-1 bg-black/5 dark:bg-white/5 p-1 rounded">
                            {(['serif', 'sans', 'mono'] as ReaderFont[]).map(f => (
                              <button
                                key={f}
                                onClick={() => setFont(f)}
                                className={`py-1 text-[10px] font-mono rounded uppercase font-bold transition-all ${
                                  font === f ? 'bg-amber-600 text-white' : 'hover:bg-black/5 opacity-70'
                                }`}
                              >
                                {f}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Text Size */}
                        <div className="space-y-2">
                          <label className="font-mono text-[9px] uppercase font-bold tracking-wider text-stone-400">Scale</label>
                          <div className="grid grid-cols-4 gap-1 bg-black/5 dark:bg-white/5 p-1 rounded">
                            {(['sm', 'md', 'lg', 'xl'] as ReaderSize[]).map(s => (
                              <button
                                key={s}
                                onClick={() => setSize(s)}
                                className={`py-1 text-[10px] font-mono rounded uppercase font-bold transition-all ${
                                  size === s ? 'bg-amber-600 text-white' : 'hover:bg-black/5 opacity-70'
                                }`}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Theme */}
                        <div className="space-y-2">
                          <label className="font-mono text-[9px] uppercase font-bold tracking-wider text-stone-400">Canvas Hue</label>
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              { id: 'alabaster', name: 'Alabaster' },
                              { id: 'warm-paper', name: 'Book Paper' },
                              { id: 'sepia', name: 'Sepia Dust' },
                              { id: 'midnight', name: 'Midnight' }
                            ].map(sc => (
                              <button
                                key={sc.id}
                                onClick={() => setTheme(sc.id as ReaderTheme)}
                                className={`py-1.5 px-2 text-[10px] rounded border transition-all text-center font-semibold ${
                                  theme === sc.id
                                    ? 'border-amber-600 ring-2 ring-amber-500/20'
                                    : 'border-inherit opacity-70'
                                }`}
                              >
                                {sc.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Soundscapes */}
                        <div className="space-y-3 pt-4 border-t border-inherit">
                          <div className="flex items-center justify-between">
                            <label className="font-mono text-[9px] uppercase font-bold tracking-wider text-stone-400">Soundscape</label>
                            <button
                              onClick={handleTogglePlay}
                              className={`p-1 rounded-full transition-colors ${isPlaying ? 'text-emerald-600 bg-emerald-500/10' : 'text-stone-400'}`}
                            >
                              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                            </button>
                          </div>

                          <div className="space-y-1 text-xs">
                            {[
                              { id: 'rain', label: '☔ Rain', icon: CloudRain },
                              { id: 'drone', label: '🧘 Drone', icon: Compass },
                              { id: 'coffee', label: '☕ Cafe', icon: Coffee },
                              { id: 'none', label: '🔇 Silent', icon: VolumeX }
                            ].map(sc => {
                              const isCurrent = activeSound === sc.id;
                              return (
                                <button
                                  key={sc.id}
                                  onClick={() => handleSoundChange(sc.id as SoundscapeType)}
                                  className={`w-full p-2 rounded flex items-center justify-between text-left transition-all ${
                                    isCurrent ? 'bg-amber-600 text-white font-bold' : 'hover:bg-black/5 opacity-70'
                                  }`}
                                >
                                  <span>{sc.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                      </div>

                      <div className="border-t border-inherit pt-4">
                        <div className="flex items-center gap-2 text-[9px] font-mono uppercase font-bold tracking-widest opacity-60">
                          <Activity className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Focus Live</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* CENTRAL ESSAY CANVAS */}
              <div 
                ref={articleContentRef}
                className="flex-1 overflow-y-auto scroll-smooth py-12 px-6 sm:px-12 relative"
                onMouseUp={handleTextSelection}
                onMouseMove={(e) => {
                  if (showMask) {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setMaskY(e.clientY - rect.top);
                  }
                }}
              >
                {showMask && (
                  <div 
                    className="absolute inset-x-0 h-28 pointer-events-none transition-all duration-75 mix-blend-difference bg-stone-500/10 dark:bg-stone-100/10 border-y border-amber-500/30 shadow-lg z-10"
                    style={{ top: `${maskY - 56}px` }}
                  />
                )}

                <div className="max-w-2xl mx-auto space-y-8">
                  <div className="flex items-center justify-between text-xs font-mono font-bold tracking-widest uppercase opacity-70">
                    <span>{activeArticle.category}</span>
                    <span>{activeArticle.wordCount} words</span>
                  </div>

                  <div ref={minimalistHeaderRef} className="space-y-3">
                    <h1 className="font-platform-serif font-medium text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight">
                      {activeArticle.title}
                    </h1>
                    <p className="text-xs opacity-70 font-mono">
                      By {activeArticle.authorName} • {activeArticle.authorSchool}
                    </p>
                  </div>

                  <div className={`prose max-w-none text-justify pb-16 font-serif ${fontClasses[font]} ${sizeClasses[size]}`}>
                    {renderFormattedContent(activeArticle.content)}
                  </div>
                  
                  <div className="border-t border-inherit pt-8 pb-12 text-center space-y-4">
                    <p className="font-serif italic text-sm opacity-60">End of student publication.</p>
                    <button
                      type="button"
                      onClick={() => setIsMinimalist(false)}
                      className="px-6 py-2.5 bg-stone-800 hover:bg-stone-900 text-white font-sans text-xs uppercase font-bold tracking-widest cursor-pointer rounded-full transition-colors"
                    >
                      Exit Focus Reader
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </motion.div>
        ) : (
          
          /* ========================================================= */
          /* 3. REFINED EDITORIAL ARTICLE PAGE                         */
          /* ========================================================= */
          <motion.div
            key="editorial-article-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="flex-1 w-full pb-20"
          >
            {/* Top Slender Navigation Bar */}
            <div className="border-b border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2]/90 dark:bg-[#191613]/90 sticky top-[4.5rem] z-30 backdrop-blur-md">
              <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
                
                <button
                  onClick={onBack}
                  className="font-platform-sans inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#716659] dark:text-[#c7bbaa] hover:text-[#a03818] dark:hover:text-[#f1a184] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back to Stories</span>
                </button>

                <div className="flex items-center gap-2">
                  {/* Bookmark Button */}
                  <button
                    onClick={() => {
                      if (!currentUser) {
                        onOpenAuth();
                      } else {
                        onToggleBookmark?.(activeArticle.id);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      isBookmarked
                        ? 'bg-[#fceee9] dark:bg-[#49291e] text-[#a03818] dark:text-[#f1a184] border border-[#a03818]/30 font-bold'
                        : 'border border-[#e1d8c6] dark:border-[#3b332b] text-[#716659] dark:text-[#c7bbaa] hover:text-[#2b241c] dark:hover:text-[#f4ede2]'
                    }`}
                    title={isBookmarked ? "Saved to Reading List" : "Bookmark this story"}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                    <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Save'}</span>
                  </button>

                  {/* Dictionary Lookup */}
                  <button
                    onClick={() => setIsDictionaryModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#e1d8c6] dark:border-[#3b332b] text-xs font-semibold text-[#716659] dark:text-[#c7bbaa] hover:text-[#2b241c] dark:hover:text-[#f4ede2] transition-colors cursor-pointer"
                    title="Open dictionary lookup"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Dictionary</span>
                  </button>

                  {/* Download PDF */}
                  <button
                    onClick={handleDownloadPdf}
                    disabled={isDownloadingPdf}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#e1d8c6] dark:border-[#3b332b] text-xs font-semibold text-[#716659] dark:text-[#c7bbaa] hover:text-[#2b241c] dark:hover:text-[#f4ede2] transition-colors cursor-pointer disabled:opacity-50"
                    title="Export article as PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{pdfDownloadSuccess ? 'Downloaded!' : 'PDF'}</span>
                  </button>

                  {/* Enter Focus Reader */}
                  <button
                    onClick={() => {
                      setIsMinimalist(true);
                      if (activeSound === 'none') {
                        handleSoundChange('rain');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2b241c] hover:bg-[#a03818] text-white text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer dark:bg-[#f4ede2] dark:text-[#1a1a1a] dark:hover:bg-[#f1a184]"
                    title="Enter distraction-free focus reader"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Focus Mode</span>
                  </button>
                </div>

              </div>
            </div>

            {/* Main Editorial Article Container */}
            <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
              
              {/* EDITORIAL ARTICLE HEADER */}
              <header ref={articleHeaderRef} className="space-y-6 pb-8 border-b border-[#e1d8c6] dark:border-[#3b332b]">
                
                {/* Subject Kicker & Metadata */}
                <div className="flex flex-wrap items-center gap-3 text-xs font-platform-sans">
                  <span className="rounded-full px-3 py-1 bg-[#fceee9] dark:bg-[#49291e] text-[#a03818] dark:text-[#f1a184] font-bold uppercase tracking-[0.16em] text-[10px]">
                    {activeArticle.category}
                  </span>
                  <span className="text-stone-300 dark:text-stone-700">•</span>
                  <span className="text-[#8b7b68] dark:text-[#b6a894] font-mono text-xs">
                    {activeArticle.readingTime} min read ({activeArticle.wordCount} words)
                  </span>
                  <span className="text-stone-300 dark:text-stone-700">•</span>
                  <span className="inline-flex items-center gap-1 text-[#576449] dark:text-[#b6c8a4] font-bold uppercase text-[10px] tracking-wider">
                    <Globe className="w-3 h-3" />
                    {activeArticle.authorCountry}
                  </span>
                </div>

                {/* Article Headline */}
                <h1 className="font-platform-serif text-3xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2] leading-[1.08] [text-wrap:balance]">
                  {activeArticle.title}
                </h1>

                {/* Abstract / Summary */}
                {activeArticle.summary && (
                  <p className="font-platform-serif italic text-lg sm:text-xl lg:text-2xl text-[#716659] dark:text-[#c7bbaa] leading-relaxed">
                    {activeArticle.summary}
                  </p>
                )}

                {/* Author Byline Box */}
                <div className="pt-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-[#edf2e8] dark:bg-[#293321] text-[#576449] dark:text-[#b6c8a4] border border-[#d8dfce] dark:border-[#414c38] flex items-center justify-center font-platform-serif font-bold text-lg shrink-0">
                      {activeArticle.authorName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#2b241c] dark:text-[#f4ede2]">
                        {activeArticle.authorName}
                      </p>
                      <p className="text-xs text-[#8b7b68] dark:text-[#b6a894]">
                        {activeArticle.authorSchool}
                      </p>
                    </div>
                  </div>

                  <div className="text-right text-[11px] text-[#8b7b68] dark:text-[#b6a894] font-mono">
                    <span className="block">Student Publication</span>
                    <span className="font-bold text-[#576449] dark:text-[#b6c8a4]">Verified Piece</span>
                  </div>
                </div>

              </header>

              {/* COVER PHOTOGRAPHY */}
              {activeArticle.coverImage && (
                <div className="my-8 sm:my-10 space-y-2">
                  <div className="aspect-[16/9] sm:aspect-[21/10] rounded-3xl overflow-hidden border border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#191613] shadow-xs">
                    <img
                      src={activeArticle.coverImage}
                      alt={activeArticle.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <p className="text-[11px] text-[#8b7b68] dark:text-[#b6a894] text-center font-mono">
                    {activeArticle.category} — Photography via impactED Student Archive
                  </p>
                </div>
              )}

              {/* AUDIO & AMBIENCE COMPACT CONTROLS */}
              <div className="mb-8 p-4 rounded-2xl bg-[#faf7f2] dark:bg-[#1c1814] border border-[#e1d8c6] dark:border-[#3b332b] flex flex-wrap items-center justify-between gap-3 text-xs">
                
                {/* TTS Listen Button */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => tts.togglePlayPause(fullArticleSpokenText)}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2b241c] hover:bg-[#a03818] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer dark:bg-[#f4ede2] dark:text-[#1a1a1a] dark:hover:bg-[#f1a184]"
                  >
                    {tts.isSpeaking && !tts.isPaused ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-current" />
                        <span>Pause Audio ({tts.progressPercentage}%)</span>
                      </>
                    ) : (
                      <>
                        <Headphones className="w-3.5 h-3.5" />
                        <span>Listen to Article</span>
                      </>
                    )}
                  </button>

                  {tts.isSpeaking && (
                    <button
                      type="button"
                      onClick={tts.stop}
                      className="p-1.5 text-stone-400 hover:text-red-500 rounded-full transition-colors cursor-pointer"
                      title="Stop reading"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                    </button>
                  )}
                </div>

                {/* Ambient Soundscapes */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold text-[#8b7b68] dark:text-[#b6a894]">Ambience:</span>
                  <div className="inline-flex rounded-full bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] p-0.5">
                    {[
                      { id: 'none', label: 'Off' },
                      { id: 'rain', label: 'Rain' },
                      { id: 'drone', label: 'Drone' },
                      { id: 'coffee', label: 'Cafe' }
                    ].map(snd => (
                      <button
                        key={snd.id}
                        onClick={() => handleSoundChange(snd.id as SoundscapeType)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                          activeSound === snd.id
                            ? 'bg-[#a03818] text-white dark:bg-[#f1a184] dark:text-[#1a1a1a]'
                            : 'text-[#716659] dark:text-[#c7bbaa] hover:text-[#2b241c]'
                        }`}
                      >
                        {snd.label}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* ARTICLE ESSAY BODY */}
              <div 
                onMouseUp={handleTextSelection}
                className="py-6 border-b border-[#e1d8c6] dark:border-[#3b332b]"
              >
                {renderFormattedContent(activeArticle.content)}
              </div>

              {/* PEER REVIEW REACTION STAMPS */}
              <div className="py-10 border-b border-[#e1d8c6] dark:border-[#3b332b] space-y-4">
                <div className="text-center max-w-md mx-auto">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] font-bold text-[#a03818] dark:text-[#f1a184]">
                    Peer Review Grade Stamps
                  </span>
                  <h3 className="font-platform-serif text-2xl font-semibold text-[#2b241c] dark:text-[#f4ede2] mt-1">
                    Applaud this student's scholarship.
                  </h3>
                  <p className="text-xs text-[#716659] dark:text-[#c7bbaa] mt-1">
                    Leave a peer recognition stamp to acknowledge original research, clear writing, and intellectual honesty.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {(['great', 'like', 'heart', 'wow'] as ReactionType[]).map((type) => {
                    const count = activeArticle.reactions[type] || 0;
                    const isSelected = currentUser && activeArticle.userReactions?.[currentUser.uid] === type;
                    const isAnimating = animatingReaction[activeArticle.id] === type;

                    const details = {
                      great: { icon: Star, label: 'Great Paper ⭐' },
                      like: { icon: ThumbsUp, label: 'Helpful Argument 👍' },
                      heart: { icon: Heart, label: 'Inspiring Voice ❤️' },
                      wow: { icon: Sparkles, label: 'Mindblown 😮' }
                    }[type];

                    const Icon = details.icon;

                    return (
                      <motion.button
                        key={type}
                        onClick={() => onReact(activeArticle.id, type)}
                        whileTap={{ scale: 0.94 }}
                        animate={isAnimating ? { scale: [1, 1.25, 1] } : {}}
                        className={`px-4 py-2 rounded-full border text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#a03818] border-[#a03818] text-white shadow-sm dark:bg-[#f1a184] dark:border-[#f1a184] dark:text-[#1a1a1a]'
                            : 'bg-[#faf7f2] dark:bg-[#1c1814] border-[#e1d8c6] dark:border-[#3b332b] text-[#2b241c] dark:text-[#f4ede2] hover:border-[#a03818] dark:hover:border-[#f1a184]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{details.label}</span>
                        <span className="font-mono opacity-80 border-l pl-2 border-current/25">{count}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* AUTHOR PERSPECTIVE CARD */}
              <div className="my-10 p-7 sm:p-8 rounded-3xl bg-[#faf7f2] dark:bg-[#1c1814] border border-[#e1d8c6] dark:border-[#3b332b] space-y-4 shadow-2xs">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-[#edf2e8] dark:bg-[#293321] text-[#576449] dark:text-[#b6c8a4] border border-[#d8dfce] dark:border-[#414c38] flex items-center justify-center font-platform-serif font-bold text-2xl shrink-0">
                    {activeArticle.authorName.charAt(0)}
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#a03818] dark:text-[#f1a184] font-bold block">
                      About the Author
                    </span>
                    <h4 className="font-platform-serif text-xl sm:text-2xl font-bold text-[#2b241c] dark:text-[#f4ede2] mt-0.5">
                      {activeArticle.authorName}
                    </h4>
                    <p className="text-xs text-[#8b7b68] dark:text-[#b6a894] font-medium">
                      Student Scholar at {activeArticle.authorSchool} • {activeArticle.authorCountry}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-[#716659] dark:text-[#c7bbaa] leading-relaxed pt-1">
                  Published in the impactED student archive to foster open academic dialogue and global educational reform.
                </p>
              </div>

              {/* RELATED STORIES (Other perspectives worth exploring) */}
              {relatedArticles.length > 0 && (
                <div className="my-14 space-y-6">
                  <div className="flex items-center justify-between border-b border-[#e1d8c6] dark:border-[#3b332b] pb-3">
                    <h3 className="font-platform-serif text-2xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2]">
                      Other perspectives worth exploring
                    </h3>
                    <button
                      onClick={onBack}
                      className="text-xs font-bold uppercase tracking-wider text-[#a03818] dark:text-[#f1a184] hover:underline"
                    >
                      View all
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {relatedArticles.map((rel) => (
                      <div key={rel.id} className="h-full">
                        <ArticleCard
                          article={rel}
                          onSelect={onSelectArticle}
                          articles={articles}
                          currentUser={currentUser}
                          onToggleBookmark={onToggleBookmark}
                          isBookmarked={currentUser?.bookmarks?.includes(rel.id) || false}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* COMMENTS & DISCUSSION SECTION */}
              <div className="pt-8">
                <CommentSection 
                  articleId={activeArticle.id} 
                  currentUser={currentUser} 
                  onOpenAuth={onOpenAuth} 
                />
              </div>

            </article>

          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Dictionary & Annotation Tooltip */}
      <AnimatePresence>
        {selectionRange && (
          <DictionaryTooltip
            selectionRange={selectionRange}
            onClose={() => {
              setSelectionRange(null);
              window.getSelection()?.removeAllRanges();
            }}
            onAddAnnotation={handleAddAnnotation}
            onClearAnnotation={handleClearAnnotation}
            onListenPhrase={(text) => {
              tts.speakSnippet(text);
              setSelectionRange(null);
            }}
            isTtsSupported={tts.isSupported}
          />
        )}
      </AnimatePresence>

      {/* Scholastic Lexicon & Dictionary Modal */}
      <DictionaryModal
        isOpen={isDictionaryModalOpen}
        onClose={() => setIsDictionaryModalOpen(false)}
      />

    </div>
  );
}
