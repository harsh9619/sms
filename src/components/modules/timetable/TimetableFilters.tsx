import React, { useState } from "react";
import {
  Coffee,
  RotateCcw,
  Search,
  Users,
  GraduationCap,
  Layers,
  Calendar,
  X,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Input } from "../../ui/Input";
import type { ClassInfo, Teacher } from "../../../types";

interface TimetableFiltersProps {
  user: any;
  classes: ClassInfo[];
  teachers: Teacher[];
  selectedClassId: string;
  setSelectedClassId: (val: string) => void;
  selectedTeacherId: string;
  setSelectedTeacherId: (val: string) => void;
  selectedDivision: string;
  setSelectedDivision: (val: string) => void;
  selectedDay: string;
  setSelectedDay: (val: string) => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  DAYS_OF_WEEK: string[];
  breakConfig: { enabled: boolean; startTime: string; endTime: string; title: string };
  setBreakConfig: (cfg: any) => void;
  showBreakControls: boolean;
  setShowBreakControls: (val: boolean) => void;
  hasActiveFilters: boolean;
  handleResetFilters: () => void;
  handleDayFilterChange: (dayVal: string) => void;
  masterClassOptions: Array<{ id: string; name: string }>;
}

export const TimetableFilters: React.FC<TimetableFiltersProps> = ({
  user,
  classes,
  teachers,
  selectedClassId,
  setSelectedClassId,
  selectedTeacherId,
  setSelectedTeacherId,
  selectedDivision,
  setSelectedDivision,
  selectedDay,
  setSelectedDay,
  searchQuery,
  setSearchQuery,
  DAYS_OF_WEEK,
  breakConfig,
  setBreakConfig,
  showBreakControls,
  setShowBreakControls,
  hasActiveFilters,
  handleResetFilters,
  handleDayFilterChange,
  masterClassOptions,
}) => {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Hide entire filter section for student login
  if (user?.role === "student") {
    return null;
  }

  const isTeacher = user?.role === "teacher";

  const activeDropdownCount = [
    selectedClassId,
    !isTeacher ? selectedTeacherId : "",
    selectedDivision,
    selectedDay,
  ].filter(Boolean).length;

  const selectedClassName =
    masterClassOptions.find((c) => String(c.id) === String(selectedClassId))?.name || selectedClassId;
  const selectedTeacherName =
    teachers.find((t) => String(t.id) === String(selectedTeacherId))?.name || selectedTeacherId;
  const selectedDivisionName =
    classes
      .flatMap((c) => c.divisions || [])
      .find((d) => String(d.id) === String(selectedDivision))?.name || selectedDivision;

  return (
    <div className="bg-card/85 border border-border/70 rounded-2xl p-2.5 sm:p-3 shadow-xs space-y-2">
      {/* Mobile Compact Header Bar (Search + Filters Drawer Toggle + Break) */}
      <div className="flex md:hidden items-center gap-2">
        {!isTeacher ? (
          <div className="relative flex-1 min-w-0">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-2.5 pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject, teacher..."
              className="h-9 text-xs pl-8 pr-7 bg-background/90 rounded-xl border border-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
                title="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ) : (
          <span className="text-xs font-bold text-foreground flex-1 text-left pl-1">
            Filter Schedule
          </span>
        )}

        <button
          type="button"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className={`h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${mobileFiltersOpen || activeDropdownCount > 0
            ? "bg-primary/10 border-primary/35 text-primary"
            : "bg-background/90 border-input text-foreground"
            }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Filters</span>
          {activeDropdownCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold leading-none">
              {activeDropdownCount}
            </span>
          )}
          {mobileFiltersOpen ? (
            <ChevronUp className="h-3.5 w-3.5 opacity-70" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 opacity-70" />
          )}
        </button>

        {(hasActiveFilters || searchQuery) && (
          <button
            type="button"
            onClick={handleResetFilters}
            title="Reset all filters"
            className="h-9 w-9 rounded-xl border border-destructive/25 bg-destructive/5 text-destructive inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Responsive Filter Controls (collapsible 2-col grid on mobile, single flex row on md+) */}
      <div
        className={`${
          mobileFiltersOpen ? "grid" : "hidden md:flex"
        } grid-cols-2 md:flex md:items-center gap-2`}
      >
        {/* Desktop Quick Search */}
        {!isTeacher && (
          <div className="relative hidden md:block md:flex-[1.4] md:min-w-[160px]">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-2.5 pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject, teacher, class..."
              className="h-9 text-xs pl-8 pr-7 bg-background/90 rounded-xl border border-input focus:ring-2 focus:ring-primary/30"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
                title="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Teacher Filter */}
        {!isTeacher && (
          <div className="relative md:flex-1 md:min-w-[125px]">
            <Users className="h-3.5 w-3.5 text-primary/70 absolute left-2.5 top-2.5 pointer-events-none" />
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              aria-label="Filter by teacher"
              className="w-full h-9 rounded-xl border border-input bg-background/90 pl-8 pr-2 text-xs focus:ring-2 focus:ring-primary/30 outline-none font-medium text-foreground transition-all cursor-pointer"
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

        {/* Class Filter */}
        <div className="relative md:flex-1 md:min-w-[110px]">
          <GraduationCap className="h-3.5 w-3.5 text-primary/70 absolute left-2.5 top-2.5 pointer-events-none" />
          <select
            value={selectedClassId}
            onChange={(e) => {
              setSelectedClassId(e.target.value);
              setSelectedDivision("");
            }}
            aria-label="Filter by class"
            className="w-full h-9 rounded-xl border border-input bg-background/90 pl-8 pr-2 text-xs focus:ring-2 focus:ring-primary/30 outline-none font-medium text-foreground transition-all cursor-pointer"
          >
            <option value="">All Classes</option>
            {masterClassOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Division Filter */}
        <div className="relative md:flex-1 md:min-w-[105px]">
          <Layers className="h-3.5 w-3.5 text-primary/70 absolute left-2.5 top-2.5 pointer-events-none" />
          <select
            value={selectedDivision}
            disabled={!selectedClassId}
            aria-label="Filter by division"
            title={!selectedClassId ? "Select a class first to filter by division" : undefined}
            onChange={(e) => setSelectedDivision(e.target.value)}
            className="w-full h-9 rounded-xl border border-input bg-background/90 pl-8 pr-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <option value="">{selectedClassId ? "All Divisions" : "Division"}</option>
            {classes
              .find(
                (e) =>
                  String(e.classMasterId) === String(selectedClassId) ||
                  String(e.id) === String(selectedClassId)
              )
              ?.divisions?.map((div) => (
                <option key={div.id || div.name} value={div.id || div.name}>
                  {div.name}
                </option>
              ))}
          </select>
        </div>

        {/* Day Filter */}
        <div className="relative md:flex-1 md:min-w-[105px]">
          <Calendar className="h-3.5 w-3.5 text-primary/70 absolute left-2.5 top-2.5 pointer-events-none" />
          <select
            value={selectedDay}
            onChange={(e) => handleDayFilterChange(e.target.value)}
            aria-label="Filter by day"
            className="w-full h-9 rounded-xl border border-input bg-background/90 pl-8 pr-2 text-xs focus:ring-2 focus:ring-primary/30 outline-none font-medium text-foreground transition-all cursor-pointer"
          >
            <option value="">All Days</option>
            {DAYS_OF_WEEK.map((d) => (
              <option key={d} value={d}>
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Reset Button inline in the same row */}
        {(hasActiveFilters || searchQuery) && (
          <button
            type="button"
            onClick={handleResetFilters}
            title="Reset all active filters"
            className="hidden md:inline-flex h-9 items-center gap-1 text-[11px] font-semibold text-destructive/80 hover:text-destructive bg-destructive/5 hover:bg-destructive/10 px-2.5 rounded-xl border border-destructive/20 transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Collapsible Break Time Controls */}
      {showBreakControls && (
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 animate-fade-in grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              Break Title
            </label>
            <Input
              value={breakConfig.title}
              onChange={(e) => setBreakConfig({ ...breakConfig, title: e.target.value })}
              placeholder="e.g. Lunch Break"
              className="h-8 text-xs bg-background rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 sm:contents gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                Start Time
              </label>
              <Input
                type="time"
                value={breakConfig.startTime}
                onChange={(e) => setBreakConfig({ ...breakConfig, startTime: e.target.value })}
                className="h-8 text-xs bg-background rounded-lg"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                End Time
              </label>
              <Input
                type="time"
                value={breakConfig.endTime}
                onChange={(e) => setBreakConfig({ ...breakConfig, endTime: e.target.value })}
                className="h-8 text-xs bg-background rounded-lg"
              />
            </div>
          </div>
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2 cursor-pointer text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              <input
                type="checkbox"
                checked={breakConfig.enabled}
                onChange={(e) => setBreakConfig({ ...breakConfig, enabled: e.target.checked })}
                className="rounded text-amber-600 focus:ring-amber-500 h-3.5 w-3.5"
              />
              <span>Show Break Row</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
