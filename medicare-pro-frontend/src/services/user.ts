import { api } from "../lib/api";
import { authService, User } from "./auth";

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

export const userService = {
  async getUserById(userId: string): Promise<User> {
    const response = await api.get<User>(`/user/${userId}`);
    return response.data;
  },

  async getProfile() {
    const response = await api.get("/user/profile");
    return response.data;
  },

  async updateProfile(data: Partial<any>) {
    const response = await api.put("/user/profile", data);
    return response.data;
  },

  async getMedicalRecord() {
    try {
      const response = await api.get("/user/medical-record");
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) return null;
      if (error.response?.status === 401) authService.logout();
      throw error;
    }
  },

  async createMedicalRecord(data: Partial<MedicalRecord>) {
    const response = await api.post("/user/medical-record", data);
    return response.data;
  },

  async updateMedicalRecord(data: Partial<MedicalRecord>) {
    const response = await api.put("/user/medical-record", data);
    return response.data;
  },

  async uploadMedicalRecordPDF(file: File) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post("/user/medical-record/pdf", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  async getAllPatients() {
    const response = await api.get("/user/patients");
    return response.data;
  },

  async downloadMedicalRecordPDF() {
    try {
      const response = await api.get("/user/medical-record/pdf", {
        responseType: "blob",
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error("Nu exista fisa medicala pentru a fi descarcata");
      }
      throw error;
    }
  },
};
