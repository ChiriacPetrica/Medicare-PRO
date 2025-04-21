import axios from "axios";
import { authService } from "./auth";
import { api } from "./auth";

export interface MedicalRecord {
  _id: string;
  userId: string;
  bloodType: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  age: number;
  weight: number;
  height: number;
  allergies: string[];
  chronicConditions: string[];
  surgeries: string[];
  medications: string[];
  observations: string;
  lastUpdated: Date | string;
}

export interface UserProfile {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  age: number;
  cnp: string;
  sex: "male" | "female";
  avatar: string;
}

export const userService = {
  async getProfile(): Promise<UserProfile> {
    const response = await api.get<UserProfile>("/user/profile");
    return response.data;
  },

  async updateProfile(data: Partial<UserProfile>): Promise<UserProfile> {
    const response = await api.put<UserProfile>("/user/profile", data);
    return response.data;
  },

  async getMedicalRecord(): Promise<MedicalRecord | null> {
    try {
      const response = await api.get<MedicalRecord>("/user/medical-record");
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          return null;
        }
        if (error.response?.status === 401) {
          authService.logout();
        }
      }
      throw error;
    }
  },

  async createMedicalRecord(
    data: Partial<MedicalRecord>
  ): Promise<MedicalRecord> {
    try {
      const token = authService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await api.post<MedicalRecord>(
        "/user/medical-record",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error creating medical record:", error);
      if (axios.isAxiosError(error)) {
        console.error("Axios error details:", {
          status: error.response?.status,
          data: error.response?.data,
          headers: error.response?.headers,
        });
      }
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        authService.logout();
      }
      throw error;
    }
  },

  async updateMedicalRecord(
    data: Partial<MedicalRecord>
  ): Promise<MedicalRecord> {
    try {
      const response = await api.put<MedicalRecord>(
        "/user/medical-record",
        data
      );
      return response.data;
    } catch (error) {
      console.error("Error updating medical record:", error);
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        authService.logout();
      }
      throw error;
    }
  },

  async uploadMedicalRecordPDF(file: File): Promise<{ fileId: string }> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post<{ fileId: string }>(
      "/user/medical-record/pdf",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  },

  async downloadMedicalRecordPDF(): Promise<Blob> {
    try {
      const response = await api.get("/user/medical-record/pdf", {
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      console.error("Error downloading PDF:", error);
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new Error("Nu exista fisa medicala pentru a fi descarcata");
      }
      throw error;
    }
  },
};
