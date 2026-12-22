import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Play, CheckCircle2, Lock, FileText, BrainCircuit, ArrowLeft, BookOpen, Clapperboard } from 'lucide-react';
import { courseService } from '../../services/courseService';
import { useStudent } from '../../context/StudentContext';
import { onSocketReady } from '../../services/socket';
import NexusQuestGame from '../../components/student/NexusQuestGame';
import LessonVideoPlayer from '../../components/student/LessonVideoPlayer';

/**
 * The course slug used to be hard-coded here, and the route had no parameter -
 * so this page could only ever show PRARAMBH. Once GARUD and YODDHA have
 * content, a student who becomes eligible for one has to be able to open it.
 *
 * The legacy /student/parambh route still works and falls back to this default,
 * so nothing that already links to it breaks.
 */
const DEFAULT_COURSE_SLUG = 'prarambh';

export default function ParambhCoursePage() {
  const { refreshData } = useStudent();
  const { slug } = useParams();
  const courseSlug = slug || DEFAULT_COURSE_SLUG;

  const [courseContent, setCourseContent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  // Separate from `error`: that one means "the course itself failed to load"
  // and switches the whole page to the purchase-prompt screen below. A
  // failed mark-complete attempt (most often LESSON_LOCKED, now that locks
  // are really computed rather than a static flag nobody could hit) is an
  // action failing, not the course failing to load - it should not blank
  // out a course the student is already looking at.
  const [actionError, setActionError] = useState('');
  const [activeModuleId, setActiveModuleId] = useState(null);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [isMarking, setIsMarking] = useState(false);
  // A module's introduction video is shown in the player's place while chosen.
  // It is not a lesson: no completion, no XP.
  const [introModuleId, setIntroModuleId] = useState(null);

  const lastFetchedAt = useRef(0);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await courseService.getEnrolledCourseContent(courseSlug);
      lastFetchedAt.current = Date.now();
      setCourseContent(data);
      const currentModule = data.modules.find((m) => m.lessons.some((l) => l.isCurrent)) || data.modules[0];
      const currentLesson = currentModule?.lessons.find((l) => l.isCurrent) || currentModule?.lessons[0];
      setActiveModuleId(currentModule?.moduleId || null);
      setActiveLessonId(currentLesson?.lessonId || null);
    } catch (err) {
      setError(err.message || 'You need to purchase this course before accessing its content.');
    } finally {
      setIsLoading(false);
    }
  }, [courseSlug]);

  useEffect(() => {
    load();
  }, [load]);

  /**
   * Picks up content an administrator or teacher changed - a lesson video
   * added, swapped, published or removed - without a spinner and without
   * moving the student off the lesson they are on. A failure here keeps what
   * is already on screen; it is a refresh, not a load.
   */
  const refreshQuietly = useCallback(async () => {
    try {
      const data = await courseService.getEnrolledCourseContent(courseSlug);
      lastFetchedAt.current = Date.now();
      setCourseContent(data);
    } catch {
      // Keep the current view.
    }
  }, [courseSlug]);

  // Pushed: the server tells this course's room when its content changes - a
  // teacher or an administrator uploading, replacing, publishing or removing a
  // module video. The notice carries no content; the page re-reads through the
  // course API, which decides what this student may see. A reconnect re-reads
  // too, catching anything sent while the connection was down. Listeners are
  // attached to whichever socket the session has, even one created after this
  // page mounted.
  useEffect(() => {
    let current = null;
    const onUpdate = (payload) => {
      if (!payload?.slug || payload.slug === courseContent?.slug || payload.slug === courseSlug) refreshQuietly();
    };
    const onReconnect = () => refreshQuietly();
    const detach = () => {
      current?.off('course:content_updated', onUpdate);
      current?.io?.off?.('reconnect', onReconnect);
    };
    const unsubscribe = onSocketReady((socket) => {
      detach();
      current = socket;
      socket.on('course:content_updated', onUpdate);
      socket.io?.on?.('reconnect', onReconnect);
    });
    return () => {
      unsubscribe();
      detach();
    };
  }, [refreshQuietly, courseSlug, courseContent?.slug]);

  // Pulled: an event missed while the tab was asleep or offline is caught when
  // the student comes back to it.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastFetchedAt.current > 30_000) refreshQuietly();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [refreshQuietly]);

  const modules = courseContent?.modules || [];
  const activeModule = modules.find((m) => m.moduleId === activeModuleId) || modules[0];
  const activeLesson = activeModule?.lessons?.find((l) => l.lessonId === activeLessonId) || activeModule?.lessons?.[0];
  // Falls back to the lesson view by itself if the module video is removed meanwhile.
  const introModule = introModuleId ? modules.find((m) => m.moduleId === introModuleId && m.video && !m.isLocked) || null : null;
  const videoKey = (scope, v) => `${scope}:${v.provider}:${v.videoId || v.externalVideoId || v.uploadedAt || v.fileSize || ''}`;

  const handleMarkComplete = async () => {
    // The button is hidden whenever the lesson is locked (see the locked-state
    // card below), but guarded here too: `activeLessonId` can change out from
    // under an in-flight click if a realtime update lands first.
    if (!activeLesson || activeLesson.completed || activeLesson.isLocked) return;
    setIsMarking(true);
    setActionError('');
    try {
      await courseService.markLessonComplete(activeLesson.lessonId);
      await load();
      refreshData();
    } catch (err) {
      setActionError(err.message || 'Could not mark this lesson complete.');
    } finally {
      setIsMarking(false);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full min-h-screen bg-[#EDEAE0] flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-[#22355E]/20 border-t-[#22355E] rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !courseContent) {
    return (
      <div className="w-full min-h-screen bg-[#EDEAE0] flex items-center justify-center p-4">
        <div className="max-w-sm text-center space-y-3 bg-[#FAF9F4] border border-[#DFDACB] rounded-2xl p-6">
          <p className="font-heading font-bold text-[#22355E]">Course content unavailable</p>
          <p className="text-xs text-[#2B2B28]/70">{error}</p>
          <Link to={`/courses/${courseSlug}`} className="inline-block px-5 py-2.5 bg-[#AB5236] text-white font-heading font-bold text-xs rounded-xl">
            View Course & Purchase
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-[#EDEAE0] p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Breadcrumb & Return to Dashboard */}
        <div className="flex items-center justify-between">
          <Link
            to="/student/dashboard"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#22355E] hover:text-[#AB5236] transition-colors p-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Student Dashboard</span>
          </Link>

          <span className="text-xs font-semibold font-data text-[#5C7A5E] bg-[#5C7A5E]/10 px-2.5 py-1 rounded-md">
            Progress: {courseContent.progress}%
          </span>
        </div>

        {/* Hero Course Banner & Info */}
        <div className="bg-[#FAF9F4] border border-[#DFDACB] rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-bold font-data rounded bg-[#AB5236] text-white uppercase">
                  Foundation Course
                </span>
                <span className="text-xs font-serif italic text-[#C99A2E]">
                  || विद्या ददाति विनयं ||
                </span>
              </div>
              <h1 className="font-display font-extrabold text-xl sm:text-2xl lg:text-3xl text-[#22355E] tracking-tight">
                {courseContent.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#2B2B28]/80 max-w-2xl">
                {courseContent.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/student/parambh/quizzes/mindset"
                className="px-4 py-2 bg-[#22355E] hover:bg-[#1a2949] text-white font-heading font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 min-h-[44px]"
              >
                <BrainCircuit className="w-4 h-4 text-[#C99A2E]" />
                <span>Take Mindset Quiz</span>
              </Link>
            </div>
          </div>
        </div>

        {(courseContent.slug || courseSlug) === 'prarambh' && (
          <Link to="/student/parambh/awakening" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#182d48] border border-[#C99A2E] p-5 text-white">
            <div><p className="text-xs font-bold text-[#E8BE66]">MODULE 0 · INTRODUCTORY QUEST</p><h2 className="text-xl font-bold mt-1">The Awakening Quest</h2><p className="text-sm text-slate-200 mt-1">40 challenges · 6 realms · 100 completion XP</p></div>
            <span className="rounded-xl px-4 py-3 bg-[#E8BE66] font-bold text-[#182d48]">Play / Resume</span>
          </Link>
        )}
        {/* Split Learning Environment: Video Player (Left) + Module Syllabus (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: Video Player & Lesson Content (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {activeModule?.isLocked ? (
              <div className="rounded-2xl border border-[#DFDACB] p-8 bg-[#FAF9F4]"><Lock className="w-8 h-8 mb-2" /><h2 className="font-bold">{activeModule.title} is locked</h2><p>{activeModule.lockReason}</p></div>
            ) : introModule ? (
              <>
                <LessonVideoPlayer
                  key={videoKey(`module:${introModule.moduleId}`, introModule.video)}
                  video={introModule.video}
                  lessonTitle={introModule.title}
                  showDescription={false}
                  onExpired={refreshQuietly}
                />
                <div className="bg-[#FAF9F4] border border-[#DFDACB] rounded-2xl p-5 shadow-xs space-y-2">
                  <span className="text-xs font-bold text-[#AB5236] uppercase tracking-wider font-data">Module video</span>
                  <h2 className="font-heading font-bold text-base sm:text-lg text-[#22355E]">{introModule.title}</h2>
                  {introModule.video.description && (
                    <p className="text-sm text-[#2B2B28]/70 leading-relaxed whitespace-pre-line">{introModule.video.description}</p>
                  )}
                  <div className="pt-3 border-t border-[#DFDACB]">
                    <button
                      type="button"
                      onClick={() => {
                        setIntroModuleId(null);
                        setActiveLessonId(introModule.lessons?.[0]?.lessonId || null);
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-bold bg-[#22355E] hover:bg-[#1a2949] text-white min-h-[40px]"
                    >
                      Start the first lesson
                    </button>
                  </div>
                </div>
              </>
            ) : activeLesson?.isLocked ? (
              /* Computed by courseGating.service.js (student backend), not just
                 the static isLocked flag - module gate, previous-lesson gate or
                 a manual lock, each with its own real reason. `activeLesson`
                 can legitimately be locked (the student's last-viewed lesson
                 before a course turned gating on, or a sidebar click just to
                 see why something is locked - see the lesson list below,
                 which now lets a locked lesson be selected instead of only
                 disabling it). */
              <div className="bg-[#FAF9F4] border border-[#DFDACB] rounded-2xl p-8 shadow-xs text-center space-y-3">
                <Lock className="w-9 h-9 mx-auto text-[#2B2B28]/30" />
                <h2 className="font-heading font-bold text-base sm:text-lg text-[#22355E]">{activeLesson.title} is locked</h2>
                <p className="text-sm text-[#2B2B28]/70 max-w-md mx-auto leading-relaxed">
                  {activeLesson.lockReason || 'Complete the required work first to unlock this lesson.'}
                </p>
              </div>
            ) : (
            <>
            {/* What plays for the selected lesson, in order: the lesson's own
                published video; a legacy file the lesson itself still names
                (never PRARAMBH's retired fixed video - the server no longer
                sends it); otherwise the module's video, which every lesson of
                the module shares; otherwise a plain message. There is no
                course-wide fallback: that is how one fixed video used to appear
                on every lesson. A draft, or an upload still being processed,
                never reaches this page. */}
            {activeLesson?.video ? (
              <LessonVideoPlayer key={videoKey(activeLesson.lessonId, activeLesson.video)} video={activeLesson.video} lessonTitle={activeLesson.title} onExpired={refreshQuietly} />
            ) : activeLesson?.videoUrl ? (
              <div className="bg-black rounded-2xl overflow-hidden shadow-lg aspect-video relative border border-[#DFDACB] flex items-center justify-center">
                <video key={activeLesson.lessonId} src={activeLesson.videoUrl} poster={courseContent.bannerImage} controls playsInline preload="metadata" className="w-full h-full object-cover">
                  Your browser does not support the video tag.
                </video>
              </div>
            ) : activeModule?.video ? (
              <div className="space-y-1.5" data-testid="module-video">
                <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#AB5236] font-data">Module video · {activeModule.title}</p>
                <LessonVideoPlayer key={videoKey(`module:${activeModule.moduleId}`, activeModule.video)} video={activeModule.video} lessonTitle={activeModule.title} onExpired={refreshQuietly} />
              </div>
            ) : (
              <div className="rounded-2xl border border-[#DFDACB] bg-[#FAF9F4] p-7 text-center text-sm text-[#6E6A64]" data-testid="no-module-video">
                No video has been uploaded for this module yet. Please check back later.
              </div>
            )}

            {/* Current Lesson Metadata Card */}
            <div className="bg-[#FAF9F4] border border-[#DFDACB] rounded-2xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#AB5236] uppercase tracking-wider font-data">
                  {activeModule?.title}
                </span>
                <span className="text-xs font-data text-[#2B2B28]/60">
                  Duration: {activeLesson?.duration || '—'}
                </span>
              </div>

              <h2 className="font-heading font-bold text-base sm:text-lg text-[#22355E]">
                {activeLesson?.title}
              </h2>

              {activeLesson?.summary && (
                <p className="text-sm text-[#2B2B28]/70 leading-relaxed">{activeLesson.summary}</p>
              )}

              {activeLesson?.content && (
                /* Paragraphs are split on blank lines rather than rendered as
                   HTML: the material is authored as plain text, and rendering
                   it as markup would mean trusting content the page does not
                   control. */
                <div className="pt-3 border-t border-[#DFDACB] space-y-3">
                  {activeLesson.content.split('\n\n').map((para, i) => (
                    <p key={i} className="text-sm text-[#2B2B28] leading-relaxed whitespace-pre-line">
                      {para}
                    </p>
                  ))}
                </div>
              )}

              {actionError && (
                <div role="alert" className="p-3 rounded-lg bg-[#C1352B]/10 border border-[#C1352B]/30 text-[#9A2820] text-xs">
                  {actionError}
                </div>
              )}

              <div className="pt-3 border-t border-[#DFDACB] flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleMarkComplete}
                  disabled={isMarking || activeLesson?.completed}
                  className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors min-h-[40px] ${
                    activeLesson?.completed
                      ? 'bg-[#5C7A5E]/15 text-[#5C7A5E] cursor-default'
                      : 'bg-[#AB5236] hover:bg-[#92422a] text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{activeLesson?.completed ? 'Lesson Completed' : isMarking ? 'Saving…' : 'Mark Lesson Complete (+10 XP)'}</span>
                </button>

                <Link
                  to="/student/parambh/tasks/orientation-reflection"
                  className="px-3 py-1.5 bg-[#F2EFE6] hover:bg-[#EDEAE0] border border-[#DFDACB] text-[#22355E] rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-[#AB5236]" />
                  <span>Open Task: Orientation Reflection</span>
                </Link>

                <Link
                  to="/student/notes"
                  className="px-3 py-1.5 bg-[#F2EFE6] hover:bg-[#EDEAE0] border border-[#DFDACB] text-[#22355E] rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#22355E]" />
                  <span>Take Notes</span>
                </Link>
              </div>
            </div>
            </>
            )}
            {activeModule?.quest && !activeModule.isLocked && <NexusQuestGame
              key={courseSlug + ':' + activeModule.moduleId}
              slug={courseContent.slug || courseSlug} moduleId={activeModule.moduleId}
              completedCount={activeModule.lessons.filter(l => l.completed).length}
              onPassed={() => { refreshQuietly(); refreshData(); }} />}
          </div>

          {/* RIGHT: Module & Lesson Syllabus Accordion (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="font-heading font-bold text-sm text-[#22355E] px-1">
              Course Modules Syllabus
            </h3>

            <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
              {modules.map((mod) => {
                const isActiveModule = mod.moduleId === activeModuleId;
                return (
                  <div
                    key={mod.moduleId}
                    className="bg-[#FAF9F4] border border-[#DFDACB] rounded-2xl overflow-hidden shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() => { setActiveModuleId(mod.moduleId); setIntroModuleId(null); setActiveLessonId(mod.lessons[0]?.lessonId || null); }}
                      className="w-full flex items-center justify-between p-3.5 text-left bg-[#F2EFE6] hover:bg-[#EDEAE0] transition-colors border-b border-[#DFDACB]/60 student-focus"
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        {mod.isLocked && (
                          <Lock className="w-3 h-3 shrink-0 text-[#2B2B28]/40" aria-label="Locked" />
                        )}
                        <span className="font-heading font-bold text-xs text-[#22355E] truncate">
                          {mod.title}
                        </span>
                      </span>
                      <span className="text-[10px] font-data text-[#2B2B28]/60 shrink-0">
                        {mod.lessons.length} lessons
                      </span>
                    </button>

                    {/* The module gate's own reason (courseGating.service.js) -
                        shown once here rather than repeated on every lesson
                        inside it, since a module-locked lesson's own reason is
                        exactly this same sentence. */}
                    {isActiveModule && mod.isLocked && mod.lockReason && (
                      <p className="px-3.5 py-2 text-[11px] text-[#2B2B28]/70 bg-[#EDEAE0]/60 border-b border-[#DFDACB]/60">
                        {mod.lockReason}
                      </p>
                    )}

                    {isActiveModule && (
                      <div className="p-2 space-y-1 divide-y divide-[#DFDACB]/40">
                        {mod.video && (
                          <button
                            type="button"
                            onClick={() => setIntroModuleId(mod.moduleId)}
                            className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left transition-all min-h-[44px] student-focus ${
                              introModuleId === mod.moduleId ? 'bg-[#22355E] text-white shadow-xs' : 'hover:bg-[#EDEAE0] text-[#2B2B28]'
                            }`}
                          >
                            <Clapperboard className={`w-4 h-4 shrink-0 ${introModuleId === mod.moduleId ? 'text-[#C99A2E]' : 'text-[#AB5236]'}`} />
                            <span className="text-xs font-semibold truncate">Module video</span>
                          </button>
                        )}
                        {mod.lessons.map((lesson) => {
                          const isCurrent = !introModule && lesson.lessonId === activeLessonId;
                          return (
                            <button
                              key={lesson.lessonId}
                              type="button"
                              onClick={() => {
                                // Selectable even locked: a disabled dead button
                                // told a student nothing. Selecting it shows the
                                // real reason in the main pane instead (see the
                                // locked-state card above) rather than just
                                // refusing the click.
                                setIntroModuleId(null);
                                setActiveLessonId(lesson.lessonId);
                              }}
                              title={lesson.isLocked ? lesson.lockReason || 'Locked' : undefined}
                              className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all min-h-[44px] student-focus ${
                                isCurrent
                                  ? 'bg-[#22355E] text-white shadow-xs'
                                  : lesson.isLocked
                                  ? 'opacity-60 bg-transparent text-[#2B2B28]/50 hover:bg-[#EDEAE0]/60'
                                  : 'hover:bg-[#EDEAE0] text-[#2B2B28]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                {lesson.completed ? (
                                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${isCurrent ? 'text-[#C99A2E]' : 'text-[#5C7A5E]'}`} />
                                ) : lesson.isLocked ? (
                                  <Lock className="w-3.5 h-3.5 shrink-0 text-[#2B2B28]/40" />
                                ) : (
                                  <Play className={`w-3.5 h-3.5 shrink-0 ${isCurrent ? 'text-[#C99A2E] fill-[#C99A2E]' : 'text-[#AB5236]'}`} />
                                )}
                                <span className="text-xs font-medium truncate">{lesson.title}</span>
                              </div>
                              <span className={`text-[10px] font-data shrink-0 ${isCurrent ? 'text-white/80' : 'text-[#2B2B28]/60'}`}>
                                {lesson.duration}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


