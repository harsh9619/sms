class HttpService {
  private getHeaders(optionsHeaders: Record<string, string> = {}): Record<string, string> {
    const token = localStorage.getItem("sms_token");
    const academicYear = localStorage.getItem("sms_active_academic_year");
    const academicYearId = localStorage.getItem("sms_academic_year_id");

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(academicYearId ? { "X-Academic-Year-Id": academicYearId, "academicyearid": academicYearId } : {}),
      ...optionsHeaders,
    };
    return headers;
  }

  private formatUrl(url: string): string {
    const schoolId = localStorage.getItem("sms_active_school_id");
    let finalUrl = url;
    if (schoolId && finalUrl.startsWith("/api/") && !finalUrl.startsWith("/api/schools")
      && !finalUrl.startsWith("/api/master-themes") && !finalUrl.startsWith("/api/castes")
      && !finalUrl.startsWith("/api/ocr") && !finalUrl.startsWith("/api/payment-gateway")) {
      if (!/^\/api\/\d+(\/|$)/.test(finalUrl)) {
        finalUrl = finalUrl.replace(/^\/api\//, `/api/${schoolId}/`);
      }
    }
    return finalUrl;
  }

  async get<T = any>(url: string, options: any = {}): Promise<T> {
    let finalUrl = this.formatUrl(url);

    // If options object contains a `params` field, serialize to query string
    let headers: Record<string, string> = {};
    if (options && typeof options === "object") {
      if ("params" in options && options.params && typeof options.params === "object") {
        const query = new URLSearchParams();
        Object.entries(options.params).forEach(([key, val]) => {
          if (val !== undefined && val !== null && val !== "") {
            query.append(key, String(val));
          }
        });
        const queryString = query.toString();
        if (queryString) {
          finalUrl += (finalUrl.includes("?") ? "&" : "?") + queryString;
        }
        headers = options.headers || {};
      } else {
        headers = options;
      }
    }

    const res = await fetch(finalUrl, {
      method: "GET",
      headers: this.getHeaders(headers),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${res.status}`);
    }
    return res.json();
  }

  async getBlob(
    url: string,
    options: { params?: Record<string, any>; headers?: Record<string, string> } = {}
  ): Promise<{ blob: Blob; filename?: string }> {
    let finalUrl = this.formatUrl(url);

    if (options.params && typeof options.params === "object") {
      const query = new URLSearchParams();
      Object.entries(options.params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
          query.append(key, String(val));
        }
      });
      const queryString = query.toString();
      if (queryString) {
        finalUrl += (finalUrl.includes("?") ? "&" : "?") + queryString;
      }
    }

    const headers = this.getHeaders(options.headers || {});
    delete headers["Content-Type"];

    const res = await fetch(finalUrl, {
      method: "GET",
      headers,
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || errorData.error || `HTTP error ${res.status}`);
    }

    const disposition = res.headers.get("Content-Disposition") || "";
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename = match?.[1];
    const blob = await res.blob();
    return { blob, filename };
  }

  async post<T = any>(url: string, body?: any, headers: Record<string, string> = {}): Promise<T> {
    const isFormData = body instanceof FormData;
    const reqHeaders = this.getHeaders(headers);
    if (isFormData) {
      delete reqHeaders["Content-Type"];
    }

    const res = await fetch(this.formatUrl(url), {
      method: "POST",
      headers: reqHeaders,
      body: isFormData ? body : JSON.stringify(body),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${res.status}`);
    }
    return res.json();
  }

  async put<T = any>(url: string, body?: any, headers: Record<string, string> = {}): Promise<T> {
    const isFormData = body instanceof FormData;
    const reqHeaders = this.getHeaders(headers);
    if (isFormData) {
      delete reqHeaders["Content-Type"];
    }

    const res = await fetch(this.formatUrl(url), {
      method: "PUT",
      headers: reqHeaders,
      body: isFormData ? body : JSON.stringify(body),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${res.status}`);
    }
    return res.json();
  }

  async delete<T = any>(url: string, headers: Record<string, string> = {}): Promise<T> {
    const res = await fetch(this.formatUrl(url), {
      method: "DELETE",
      headers: this.getHeaders(headers),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${res.status}`);
    }
    return res.json();
  }
}

const httpService = new HttpService();
export default httpService;
