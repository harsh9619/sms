import React, { useEffect, useMemo, useState } from "react";
import {
  Download,
  X,
  FileText,
  FileSpreadsheet,
  GraduationCap,
  Layers,
  Users,
  BookOpen,
  Calendar,
  Coffee,
  Search,
  RotateCcw,
  LayoutGrid,
  List,
  AlertTriangle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Input";
import timetableService, { type DownloadTimetableParams } from "../../../Services/timetable.service";
import type { ClassInfo, Teacher, TimetableSlot } from "../../../types";

interface DownloadTimetableModalProps {
  showDownloadModal: boolean;
  setShowDownloadModal: (val: boolean) => void;
  user: any;
  classes: ClassInfo[];
  masterClassOptions: Array<{ id: string; name: string }>;
  teachers: Teacher[];
  subjectsOptions: Array<{ id: string; name: string }>;
  DAYS_OF_WEEK: string[];
  breakConfig: { enabled: boolean; startTime: string; endTime: string; title: string };
  currentPageFilters: {
    classId: string;
    division: string;
    teacherId: string;
    day: string;
    search: string;
  };
  studentClassId: string;
  reduxTimetable: TimetableSlot[];
  onDownload: (params: DownloadTimetableParams) => Promise<void>;
  downloading: boolean;
  downloadError: string | null;
}

export const DownloadTimetableModal: React.FC<DownloadTimetableModalProps> = ({
  showDownloadModal,
  setShowDownloadModal,
  user,
  classes,
  masterClassOptions,
  teachers,
  subjectsOptions,
  DAYS_OF_WEEK,
  breakConfig,
  currentPageFilters,
  studentClassId,
  reduxTimetable,
  onDownload,
  downloading,
  downloadError,
}) => {
  const role = (user?.role || "").toLowerCase();
  const isStudent = role === "student";
  const isTeacher = role === "teacher";

  const [format, setFormat] = useState<"pdf" | "csv">("pdf");
  const [layout, setLayout] = useState<"weekly" | "list">("weekly");
  const [classId, setClassId] = useState<string>("");
  const [division, setDivision] = useState<string>("");
  const [teacherId, setTeacherId] = useState<string>("");
  const [subjectId, setSubjectId] = useState<string>("");
  const [selectedDays, setSelectedDays] = useState<string[]>([...DAYS_OF_WEEK]);
  const [search, setSearch] = useState<string>("");
  const [includeBreak, setIncludeBreak] = useState<boolean>(breakConfig.enabled);
  const [serverSlots, setServerSlots] = useState<TimetableSlot[] | null>(null);
  const [checkingMatches, setCheckingMatches] = useState(false);

  // Sync modal defaults from the current page filters whenever opened
  useEffect(() => {
    if (!showDownloadModal) return;
    setFormat("pdf");
    setLayout("weekly");
    setClassId(isStudent ? studentClassId || "" : currentPageFilters.classId || "");
    setDivision(isStudent ? "" : currentPageFilters.division || "");
    setTeacherId(isStudent ? "" : currentPageFilters.teacherId || "");
    setSubjectId("");
    setSelectedDays(
      currentPageFilters.day ? [currentPageFilters.day.toLowerCase()] : [...DAYS_OF_WEEK]
    );
    setSearch(currentPageFilters.search || "");
    setIncludeBreak(breakConfig.enabled);
    setServerSlots(null);
  }, [showDownloadModal]);

  const divisionOptions = useMemo(() => {
    if (!classId) return [];
    const matchedClass = classes.find(
      (c) => String(c.classMasterId) === String(classId) || String(c.id) === String(classId)
    );
    return matchedClass?.divisions || [];
  }, [classes, classId]);

  const isBroaderThanLoadedPage = useMemo(() => {
    if (currentPageFilters.classId && classId !== currentPageFilters.classId) return true;
    if (currentPageFilters.division && division !== currentPageFilters.division) return true;
    if (currentPageFilters.teacherId && teacherId !== currentPageFilters.teacherId) return true;
    if (
      currentPageFilters.day &&
      (selectedDays.length !== 1 || selectedDays[0] !== currentPageFilters.day.toLowerCase())
    ) {
      return true;
    }
    return false;
  }, [currentPageFilters, classId, division, teacherId, selectedDays]);

  // Fetch server slots when modal filters broaden beyond the currently loaded page data
  useEffect(() => {
    if (!showDownloadModal || !isBroaderThanLoadedPage) {
      setServerSlots(null);
      setCheckingMatches(false);
      return;
    }

    let cancelled = false;
    setCheckingMatches(true);

    timetableService
      .getTimetables({
        classId: !isStudent && classId ? classId : undefined,
        division: !isStudent && division ? division : undefined,
        teacherId: !isStudent && teacherId ? teacherId : undefined,
      })
      .then((res) => {
        if (!cancelled) {
          setServerSlots(Array.isArray(res) ? res : []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setServerSlots(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCheckingMatches(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [showDownloadModal, isBroaderThanLoadedPage, isStudent, classId, division, teacherId]);

  const estimatedMatches = useMemo(() => {
    if (isBroaderThanLoadedPage) {
      if (checkingMatches || serverSlots === null) return null;
    }
    const sourceSlots = isBroaderThanLoadedPage && serverSlots !== null ? serverSlots : reduxTimetable;

    return sourceSlots.filter((slot) => {
      if (
        classId &&
        String(slot.classMasterId || slot.classId) !== String(classId) &&
        String(slot.classId) !== String(classId)
      ) {
        return false;
      }
      if (
        division &&
        String(slot.divisionMasterId || slot.divisionId || "") !== String(division) &&
        String(slot.section || "").toLowerCase() !== String(division).toLowerCase()
      ) {
        return false;
      }
      if (teacherId && String(slot.teacherId || "") !== String(teacherId)) {
        return false;
      }
      if (subjectId && String(slot.subjectId || "") !== String(subjectId)) {
        return false;
      }
      if (
        selectedDays.length > 0 &&
        !selectedDays.includes((slot.dayOfWeek || "").toLowerCase())
      ) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const hit =
          (slot.subjectName || "").toLowerCase().includes(q) ||
          (slot.teacherName || "").toLowerCase().includes(q) ||
          (slot.className || "").toLowerCase().includes(q) ||
          (slot.classroom || "").toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    }).length;
  }, [
    isBroaderThanLoadedPage,
    checkingMatches,
    serverSlots,
    reduxTimetable,
    classId,
    division,
    teacherId,
    subjectId,
    selectedDays,
    search,
  ]);

  const hasNoMatches = estimatedMatches === 0;

  if (!showDownloadModal) return null;

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleResetModalFilters = () => {
    setClassId(isStudent ? studentClassId || "" : "");
    setDivision("");
    setTeacherId(isTeacher ? currentPageFilters.teacherId || "" : "");
    setSubjectId("");
    setSelectedDays([...DAYS_OF_WEEK]);
    setSearch("");
    setIncludeBreak(breakConfig.enabled);
  };

  const handleSubmit = async () => {
    if (hasNoMatches) return;
    const activeDays = selectedDays.length > 0 ? selectedDays : [...DAYS_OF_WEEK];
    await onDownload({
      format,
      layout: format === "pdf" ? layout : "list",
      classId: !isStudent && classId ? classId : undefined,
      division: !isStudent && division ? division : undefined,
      teacherId: !isStudent && teacherId ? teacherId : undefined,
      subjectId: subjectId || undefined,
      days: activeDays,
      search: search.trim() || undefined,
      includeBreak,
      breakTitle: breakConfig.title,
      breakStartTime: breakConfig.startTime,
      breakEndTime: breakConfig.endTime,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in p-4"
      onClick={() => !downloading && setShowDownloadModal(false)}
    >
      <div
        className="bg-card/95 border border-border/80 rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden animate-scale-in backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-border/60 flex items-center justify-between bg-gradient-to-r from-primary/10 via-primary/5 to-transparent">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-primary/15 border border-primary/30 text-primary shadow-xs">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-foreground tracking-tight">
                Download Timetable
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Filter schedule criteria and export as PDF or CSV
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={downloading}
            onClick={() => setShowDownloadModal(false)}
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4 text-left max-h-[72vh] overflow-y-auto scrollbar-none">
          {downloadError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-xl font-semibold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{downloadError}</span>
            </div>
          )}

          {/* Export Format & Layout */}
          {/* <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Export Format</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormat("pdf")}
                  className={`flex items-center justify-center gap-1.5 h-10 rounded-xl border text-xs font-bold transition-all ${format === "pdf"
                      ? "bg-primary text-primary-foreground border-primary shadow-xs"
                      : "bg-background/70 border-border/80 text-muted-foreground hover:text-foreground"
                    }`}
                >
                  <FileText className="h-3.5 w-3.5" /> PDF
                </button>
                <button
                  type="button"
                  onClick={() => setFormat("csv")}
                  className={`flex items-center justify-center gap-1.5 h-10 rounded-xl border text-xs font-bold transition-all ${format === "csv"
                      ? "bg-primary text-primary-foreground border-primary shadow-xs"
                      : "bg-background/70 border-border/80 text-muted-foreground hover:text-foreground"
                    }`}
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" /> CSV
                </button>
              </div>
            </div>

            {format === "pdf" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">PDF Layout</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLayout("weekly")}
                    className={`flex items-center justify-center gap-1.5 h-10 rounded-xl border text-xs font-bold transition-all ${layout === "weekly"
                        ? "bg-primary/15 text-primary border-primary/50"
                        : "bg-background/70 border-border/80 text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" /> Weekly Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayout("list")}
                    className={`flex items-center justify-center gap-1.5 h-10 rounded-xl border text-xs font-bold transition-all ${layout === "list"
                        ? "bg-primary/15 text-primary border-primary/50"
                        : "bg-background/70 border-border/80 text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    <List className="h-3.5 w-3.5" /> List Table
                  </button>
                </div>
              </div>
            )}
          </div>*/}

          {/* Class, Division, Teacher, Subject Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {!isStudent && (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5 text-primary" /> Class
                  </label>
                  <select
                    value={classId}
                    onChange={(e) => {
                      setClassId(e.target.value);
                      setDivision("");
                    }}
                    className="w-full h-10 rounded-xl border border-input bg-background/80 px-3 text-xs font-medium text-foreground focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-xs"
                  >
                    <option value="">All Classes</option>
                    {masterClassOptions.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-primary" /> Division
                  </label>
                  <select
                    value={division}
                    disabled={!classId}
                    onChange={(e) => setDivision(e.target.value)}
                    className="w-full h-10 rounded-xl border border-input bg-background/80 px-3 text-xs font-medium text-foreground focus:ring-2 focus:ring-primary/20 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                  >
                    <option value="">All Divisions</option>
                    {divisionOptions.map((div) => (
                      <option key={div.id || div.name} value={div.id || div.name}>
                        {div.name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {!isStudent && !isTeacher && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-primary" /> Teacher
                </label>
                <select
                  value={teacherId}
                  onChange={(e) => setTeacherId(e.target.value)}
                  className="w-full h-10 rounded-xl border border-input bg-background/80 px-3 text-xs font-medium text-foreground focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-xs"
                >
                  <option value="">All Teachers</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-primary" /> Subject
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full h-10 rounded-xl border border-input bg-background/80 px-3 text-xs font-medium text-foreground focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-xs"
              >
                <option value="">All Subjects</option>
                {subjectsOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Keyword Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5 text-primary" /> Keyword Filter (Optional)
            </label>
            <div className="relative">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by subject, teacher, class or room..."
                className="h-10 text-xs pl-8 rounded-xl bg-background/80"
              />
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-3 pointer-events-none" />
            </div>
          </div>

          {/* Operating Days Multi-Select */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-primary" /> Days to Include
              </label>
              <div className="flex items-center gap-2 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setSelectedDays([...DAYS_OF_WEEK])}
                  className="text-primary hover:underline"
                >
                  Select All
                </button>
                <span className="text-border">|</span>
                <button
                  type="button"
                  onClick={() => setSelectedDays([])}
                  className="text-muted-foreground hover:text-foreground hover:underline"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {DAYS_OF_WEEK.map((day) => {
                const active = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-2 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider border transition-all ${active
                      ? "bg-primary text-primary-foreground border-primary shadow-xs"
                      : "bg-background/60 hover:bg-muted border-border/80 text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                );
              })}
            </div>
            {selectedDays.length === 0 && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                No specific days selected — all operating days (Mon–Sat) will be exported.
              </p>
            )}
          </div>

          {/* Break Row Option */}
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeBreak}
                onChange={(e) => setIncludeBreak(e.target.checked)}
                className="rounded-md text-amber-600 focus:ring-amber-500/30 h-4 w-4 border-input"
              />
              <span className="text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Coffee className="h-3.5 w-3.5" />
                Include Recess Break ({breakConfig.startTime} - {breakConfig.endTime})
              </span>
            </label>
          </div>

          {/* Export Scope & Availability Message */}
          {checkingMatches ? (
            <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/60 flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2 font-medium">
                <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
                Checking available timetable slots...
              </span>
            </div>
          ) : hasNoMatches ? (
            <div className="p-3.5 rounded-2xl bg-destructive/10 border border-destructive/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-destructive/15 text-destructive shrink-0 mt-0.5">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-destructive">
                    No Active Timetable Found
                  </h4>
                  <p className="text-[11px] text-destructive/85 font-medium mt-0.5 leading-relaxed">
                    There is no active timetable for the selected filter. Adjust or reset filters to download.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetModalFilters}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-destructive/15 hover:bg-destructive/20 text-destructive text-xs font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
              </button>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                {estimatedMatches !== null ? (
                  <span>
                    Ready to download • <strong>{estimatedMatches}</strong> active slot
                    {estimatedMatches === 1 ? "" : "s"} matched
                  </span>
                ) : (
                  <span>Filters will be queried directly from the server.</span>
                )}
              </span>
              <button
                type="button"
                onClick={handleResetModalFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800/80 dark:text-emerald-300/80 hover:text-primary transition-colors shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 sm:p-6 border-t border-border/60 bg-muted/20 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            disabled={downloading}
            onClick={() => setShowDownloadModal(false)}
            className="h-10 px-4 text-xs font-semibold"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={downloading || checkingMatches || hasNoMatches}
            title={hasNoMatches ? "No active timetable for the selected filter" : undefined}
            onClick={handleSubmit}
            className="h-10 px-5 text-xs font-bold gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
              {downloading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating {format.toUpperCase()}...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Download {format.toUpperCase()}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
      );
};
