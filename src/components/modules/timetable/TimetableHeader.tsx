import React from "react";
import { Calendar, LayoutGrid, Wand2, Plus, Download, Clock } from "lucide-react";
import { Button } from "../../ui/Button";

interface TimetableHeaderProps {
  user: any;
  viewMode: "weekly" | "dayGrid";
  setViewMode: (val: "weekly" | "dayGrid") => void;
  activeGridDay: string;
  setActiveGridDay: (val: string) => void;
  setSelectedDay: (val: string) => void;
  getCurrentDayOfWeek: () => string;
  setShowGenModal: (val: boolean) => void;
  openAddModal: () => void;
  onOpenDownloadModal: () => void;
}

const formatDayName = (day: string) =>
  day ? day.charAt(0).toUpperCase() + day.slice(1).toLowerCase() : "";

export const TimetableHeader: React.FC<TimetableHeaderProps> = ({
  user,
  viewMode,
  setViewMode,
  activeGridDay,
  setActiveGridDay,
  setSelectedDay,
  getCurrentDayOfWeek,
  setShowGenModal,
  openAddModal,
  onOpenDownloadModal,
}) => {
  const role = (user?.role || "").toLowerCase();
  const isAdmin = role === "admin";
  const isStudent = role === "student";
  const todayDay = getCurrentDayOfWeek();
  const isViewingTodayInGrid =
    viewMode === "dayGrid" && (activeGridDay || todayDay).toLowerCase() === todayDay.toLowerCase();

  const handleJumpToToday = () => {
    setViewMode("dayGrid");
    setActiveGridDay(todayDay);
    setSelectedDay(todayDay);
  };

  return (
    <div className="bg-gradient-to-r from-primary/10 via-card/90 to-card/85 backdrop-blur-md p-3 sm:px-4 sm:py-3 rounded-2xl border border-border/70 shadow-sm flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-2.5">
      {/* Title Row (+ Mobile Today Quick Jump) */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2.5 text-left min-w-0">
          <div className="rounded-xl bg-primary p-2 text-primary-foreground shadow-xs shrink-0">
            <Calendar className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold text-foreground tracking-tight leading-tight truncate">
              School Timetable
            </h1>
            <p className="text-[11px] text-muted-foreground truncate">
              {role === "student"
                ? "Daily classes & weekly schedule"
                : role === "teacher"
                  ? "Your teaching periods & classes"
                  : "Organize, generate, and download schedules"}
            </p>
          </div>
        </div>

        {/* Mobile-only compact Today jump pill */}
        {/* {!isViewingTodayInGrid && (
          <button
            type="button"
            onClick={handleJumpToToday}
            title={`Switch to ${formatDayName(todayDay)}'s schedule`}
            className="sm:hidden h-8 px-2.5 rounded-xl bg-primary/10 text-primary hover:bg-primary/15 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
          >
            <Clock className="h-3 w-3" />
            <span>Today</span>
          </button>
        )} */}
      </div>

      {/* Controls: 50/50 switcher + clean button grid on mobile, single compact bar on desktop */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 xl:justify-end">

        {/* Action Buttons */}
        <div
          className={`grid ${isAdmin ? "grid-cols-3" : "grid-cols-1"
            } sm:flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto`}
        >


          {isAdmin && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowGenModal(true)}
                title="Automatically generate a clash-free timetable"
                className="rounded-xl border-border bg-background/85 text-foreground hover:border-primary/40 hover:text-primary hover:bg-primary/5 gap-1.5 font-semibold h-9 sm:h-8 text-xs sm:text-[11px] px-2.5 sm:px-3 shadow-xs justify-center"
              >
                <Wand2 className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="truncate">Generate</span>
              </Button>
              <Button
                type="button"
                onClick={() => openAddModal()}
                title="Add a new class period manually"
                className="rounded-xl gap-1 h-9 sm:h-8 text-xs sm:text-[11px] px-2.5 sm:px-3 font-bold shadow-xs justify-center"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Add Slot</span>
              </Button>
            </>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={onOpenDownloadModal}
            title="Download timetable as PDF or CSV with filters"
            className="rounded-xl border-primary/35 bg-background/85 text-primary hover:bg-primary/10 gap-1.5 font-semibold h-9 sm:h-8 text-xs sm:text-[11px] px-2.5 sm:px-3 shadow-xs justify-center"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Download</span>
          </Button>
        </div>
        {/* View Switcher - Hidden on student login */}
        {!isStudent && (
          <div className="bg-background/85 p-0.5 rounded-xl border border-border/70 grid grid-cols-2 sm:inline-flex items-center gap-0.5 shadow-xs w-full sm:w-auto">
            <button
              type="button"
              aria-pressed={viewMode === "weekly"}
              onClick={() => {
                setViewMode("weekly");
                setSelectedDay("");
              }}
              className={`justify-center px-3 py-1.5 rounded-lg text-xs sm:text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer min-h-[32px] ${viewMode === "weekly"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span>Weekly</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "dayGrid"}
              onClick={() => {
                setViewMode("dayGrid");
                if (!activeGridDay) setActiveGridDay(todayDay);
              }}
              className={`justify-center px-3 py-1.5 rounded-lg text-xs sm:text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer min-h-[32px] ${viewMode === "dayGrid"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
              <span>Daily Grid</span>
            </button>
          </div>
        )}

        {/* Desktop Today Quick Jump */}
        {/* {!isViewingTodayInGrid && (
          <button
            type="button"
            onClick={handleJumpToToday}
            title={`Switch to ${formatDayName(todayDay)}'s schedule`}
            className="hidden sm:inline-flex h-8 px-2.5 rounded-xl bg-primary/10 text-primary hover:bg-primary/15 text-[11px] font-semibold items-center gap-1 transition-colors cursor-pointer shrink-0"
          >
            <Clock className="h-3 w-3" />
            <span>Today ({formatDayName(todayDay).slice(0, 3)})</span>
          </button>
        )} */}


      </div>
    </div>
  );
};
