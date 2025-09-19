// src/services/api.ts
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api";

// Define a generic type for our API responses
type ApiResponse<T> = {
  data?: T;
  error?: string;
  status: number;
};

// Request interceptor
const beforeRequest = (endpoint: string, options: RequestInit) => {
  console.log(`[API] Starting request to ${endpoint}`);
  const token =
    typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  // Use the standard Headers class for type-safe manipulation.
  const headers = new Headers(options.headers);

  // Add the auth token if it exists
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // Conditionally set the Content-Type header.
  // Do NOT set Content-Type if the body is FormData, as the browser must set it.
  if (!(options.body instanceof FormData)) {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
  }

  return {
    ...options,
    headers, // Use the newly constructed Headers object
  };
};

// Response interceptor
const afterResponse = async <T>(
  response: Response
): Promise<ApiResponse<T>> => {
  console.log(`[API] Received response with status ${response.status}`);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({
      message: `Request failed with status ${response.status}`,
    }));

    return {
      error: errorData.message || errorData.error || "Unknown error occurred",
      status: response.status,
    };
  }

  // Handle cases with no content, like a 204 response from a DELETE
  if (response.status === 204) {
    return { data: undefined, status: response.status };
  }

  const data = await response.json().catch(() => ({}));
  return { data, status: response.status };
};

// Main API fetch function with TypeScript generics
async function fetchApi<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const interceptedOptions = beforeRequest(endpoint, options);
    const response = await fetch(
      `${API_BASE_URL}${endpoint}`,
      interceptedOptions
    );
    return await afterResponse<T>(response);
  } catch (error) {
    // THE FIX: Corrected the catch block syntax
    console.error(`[API] Request to ${endpoint} failed:`, error);

    return {
      error: error instanceof Error ? error.message : "Network error occurred",
      status: 0, // 0 indicates network error
    };
  }
}

// API endpoints with typed responses
export const EmployeeApi = {
  getAll: async (): Promise<ApiResponse<any[]>> => fetchApi("/employees"),

  getById: async (empId: string): Promise<ApiResponse<any>> =>
    fetchApi(`/employees/${empId}`),

  getWithRelations: async (empId: string): Promise<ApiResponse<any>> =>
    fetchApi(`/employees/${empId}/with-relations`),

  create: async (employee: any): Promise<ApiResponse<any>> =>
    fetchApi("/employees", {
      method: "POST",
      body: JSON.stringify(employee),
    }),

  update: async (
    empId: string,
    employee: any,
    isFormData = false
  ): Promise<ApiResponse<any>> => {
    const options: RequestInit = {
      method: "PUT",
      // Set the body based on whether it's form data or JSON
      body: isFormData ? (employee as FormData) : JSON.stringify(employee),
    };

    // No header manipulation is needed here anymore.
    // The `beforeRequest` interceptor handles it correctly.
    return fetchApi(`/employees/${empId}`, options);
  },

  delete: async (empId: string): Promise<ApiResponse<void>> =>
    fetchApi(`/employees/${empId}`, {
      method: "DELETE",
    }),
};

export const OptionsApi = {
  getAll: async (): Promise<ApiResponse<any>> => fetchApi("/employee-options"),
};

// Helper function to throw errors if response contains error
export const getDataOrThrow = <T>(response: ApiResponse<T>): T => {
  if (response.error) {
    throw new Error(response.error);
  }
  // Handle cases where data might legitimately be undefined (e.g., after a DELETE)
  if (response.data === undefined) {
    return {} as T;
  }
  return response.data;
};
