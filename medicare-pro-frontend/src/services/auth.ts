import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Create axios instance with default config
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "patient" | "doctor";
  age: number;
  cnp: string;
  sex: "male" | "female";
  avatar: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  firstName: string;
  lastName: string;
  age: number;
  cnp: string;
  sex: "male" | "female";
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>("/auth/login", credentials);
      if (response.data.token) {
        const token = response.data.token.trim();
        localStorage.setItem("token", token);
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      } else {
        console.warn("No token received in login response");
      }
      return response.data;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>(
        "/auth/register",
        credentials
      );
      if (response.data.token) {
        const token = response.data.token.trim();
        localStorage.setItem("token", token);
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        console.log("Registration successful, token stored");
      }
      return response.data;
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    }
  },

  async getCurrentUser(): Promise<User> {
    try {
      const response = await api.get<User>("/user/profile");
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        this.logout();
      }
      throw error;
    }
  },

  logout(): void {
    localStorage.removeItem("token");
    delete api.defaults.headers.common["Authorization"];
  },

  getToken(): string | null {
    const token = localStorage.getItem("token");
    if (!token) {
      // console.warn("No authentication token found in localStorage");
      return null;
    }
    const trimmedToken = token.trim();
    if (trimmedToken !== token) {
      // console.warn("Token had whitespace, trimming it");
      localStorage.setItem("token", trimmedToken);
    }
    return trimmedToken;
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
