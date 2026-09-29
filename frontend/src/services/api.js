const getApiBase = () => {
  if (typeof window === "undefined") return "http://127.0.0.1:8000";
  // If running in development via Vite proxy, use relative root
  if (window.location.port === "5173" || window.location.port === "3000") {
    return "";
  }
  // Otherwise default to port 8000 on current hostname
  const host = window.location.hostname || "127.0.0.1";
  return `http://${host}:8000`;
};

async function request(endpoint, options = {}) {
  const base = getApiBase();
  const primaryUrl = `${base}${endpoint}`;
  const config = {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(primaryUrl, config);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP Error ${response.status}: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    // If relative request failed and base was empty, attempt direct fallback to http://127.0.0.1:8000
    if (base === "" && typeof window !== "undefined") {
      try {
        const fallbackUrl = `http://127.0.0.1:8000${endpoint}`;
        const fallbackResponse = await fetch(fallbackUrl, config);
        if (!fallbackResponse.ok) {
          const errData = await fallbackResponse.json().catch(() => ({}));
          throw new Error(errData.detail || `HTTP Error ${fallbackResponse.status}: ${fallbackResponse.statusText}`);
        }
        return await fallbackResponse.json();
      } catch (fallbackError) {
        console.error(`API Error on fallback ${endpoint}:`, fallbackError);
        throw fallbackError;
      }
    }
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
}


export const api = {
  // Auth
  login: (credentials) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  getCurrentOfficer: () => request("/auth/me"),

  updateProfile: (payload) =>
    request("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  changePassword: (payload) =>
    request("/auth/change-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Customer Database Auto-Fill
  lookupCustomer: (accountNumber, ifscCode) =>
    request(`/customers/search?account_number=${encodeURIComponent(accountNumber)}&ifsc_code=${encodeURIComponent(ifscCode)}`),

  getSampleCustomers: () => request("/customers/samples"),

  // Demo Profiles & Applications
  getDemoProfiles: () => request("/applications/demo/profiles"),

  createApplication: (payload) =>
    request("/applications", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateApplication: (id, payload) =>
    request(`/applications/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  listApplications: (search = "", status = "") => {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (status) params.append("status", status);
    const queryString = params.toString() ? `?${params.toString()}` : "";
    return request(`/applications${queryString}`);
  },

  getApplicationDetail: (id) => request(`/applications/${id}`),

  // Verification
  getDemoDocuments: () => request("/applications/verification/demo-documents"),

  verifyDocument: (id, payload) =>
    request(`/applications/${id}/verification`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // ML Assessments
  predictRisk: (id) =>
    request(`/applications/${id}/predict`, {
      method: "POST",
    }),

  getExplanation: (id) => request(`/applications/${id}/explanation`),

  getAnomaly: (id) => request(`/applications/${id}/anomaly`),

  getFairness: (id) => request(`/applications/${id}/fairness`),

  getCalibration: (id) => request(`/applications/${id}/calibration`),

  getStability: (id) => request(`/applications/${id}/stability`),

  runScenario: (id, payload) =>
    request(`/applications/${id}/scenario`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  saveDecision: (id, payload) =>
    request(`/applications/${id}/decision`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getReport: (id) => request(`/applications/${id}/report`),

  getModelInsights: () => request("/ml/model-insights"),

  getEdaSummary: () => request("/ml/eda-summary"),

  getDataCleaningReport: () => request("/ml/data-cleaning-report"),
};

