import httpService from "Services/http.service";
import type { TimetableSlot } from "../types";

export interface DownloadTimetableParams {
  format: "pdf" | "csv";
  layout?: "weekly" | "list";
  classId?: string;
  division?: string;
  teacherId?: string;
  subjectId?: string;
  days?: string[];
  search?: string;
  includeBreak?: boolean;
  breakTitle?: string;
  breakStartTime?: string;
  breakEndTime?: string;
}

export const timetableService = {
  getTimetables: async (params?: {
    classId?: string;
    teacherId?: string;
    divisionId?: string;
    division?: string;
    dayOfWeek?: string;
  }): Promise<TimetableSlot[]> => {
    const queryParams = new URLSearchParams();
    if (params?.classId) queryParams.append("classId", params.classId);
    if (params?.teacherId) queryParams.append("teacherId", params.teacherId);
    if (params?.divisionId) queryParams.append("divisionId", params.divisionId);
    if (params?.division) queryParams.append("division", params.division);
    if (params?.dayOfWeek) queryParams.append("dayOfWeek", params.dayOfWeek);
    const queryStr = queryParams.toString() ? `?${queryParams.toString()}` : "";
    return httpService.get<TimetableSlot[]>(`/api/timetables${queryStr}`);
  },

  createTimetable: async (t: any): Promise<TimetableSlot> => {
    return httpService.post<TimetableSlot>("/api/timetables", t);
  },

  updateTimetable: async (id: string, t: any): Promise<TimetableSlot> => {
    return httpService.put<TimetableSlot>(`/api/timetables/${id}`, t);
  },

  deleteTimetable: async (id: string): Promise<any> => {
    return httpService.delete(`/api/timetables/${id}`);
  },

  generateTimetable: async (config: {
    classId?: string;
    daysOfWeek?: string[];
    startTime?: string;
    endTime?: string;
    periodDuration?: number;
    breakStartTime?: string;
    breakEndTime?: string;
    clearExisting?: boolean;
  }): Promise<{
    message: string;
    generatedSlotsCount: number;
    classesCount: number;
    periodsPerDay: number;
    daysCount: number;
    warnings: string[];
    timetables: TimetableSlot[];
  }> => {
    return httpService.post("/api/timetables/generate", config);
  },

  downloadTimetable: async (params: DownloadTimetableParams): Promise<void> => {
    const queryParams: Record<string, string> = {
      format: params.format,
      layout: params.layout || "weekly",
      includeBreak: params.includeBreak === false ? "false" : "true",
    };

    if (params.classId) queryParams.classId = params.classId;
    if (params.division) queryParams.division = params.division;
    if (params.teacherId) queryParams.teacherId = params.teacherId;
    if (params.subjectId) queryParams.subjectId = params.subjectId;
    if (params.days && params.days.length > 0) queryParams.days = params.days.join(",");
    if (params.search?.trim()) queryParams.search = params.search.trim();
    if (params.breakTitle) queryParams.breakTitle = params.breakTitle;
    if (params.breakStartTime) queryParams.breakStartTime = params.breakStartTime;
    if (params.breakEndTime) queryParams.breakEndTime = params.breakEndTime;

    const { blob, filename } = await httpService.getBlob("/api/timetables/download", {
      params: queryParams,
    });

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || `timetable.${params.format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },
};

export default timetableService;
