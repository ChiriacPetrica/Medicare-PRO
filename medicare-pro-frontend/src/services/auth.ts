// auth.ts
import { api } from "../lib/api";

export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "patient" | "doctor";
  cnp: string;
  sex: "male" | "female";
  avatar: string;
  createdAt: string;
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
    const response = await api.post<AuthResponse>("/auth/login", credentials);
    const token = response.data.token?.trim();
    if (token) {
      localStorage.setItem("token", token);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
    return response.data;
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
      "/auth/register",
      credentials
    );
    const token = response.data.token?.trim();
    if (token) {
      localStorage.setItem("token", token);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
    return response.data;
  },

  async getCurrentUser(): Promise<User> {
    const response = await api.get<User>("/user/profile");
    return response.data;
  },

  logout(): void {
    localStorage.removeItem("token");
    delete api.defaults.headers.common["Authorization"];
  },

  getToken(): string | null {
    return localStorage.getItem("token")?.trim() || null;
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
