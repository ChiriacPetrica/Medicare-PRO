import { MedicalRecord } from "../services/user";
import { api } from "../lib/api";

export const medicalRecordService = {
  async getPatientMedicalRecord(patientId: string): Promise<MedicalRecord> {
    const response = await api.get<MedicalRecord>(
      `/medical-records/${patientId}`
    );
    return response.data;
  },

  async updateMedicalRecord(
    patientId: string,
    data: Partial<MedicalRecord>
  ): Promise<MedicalRecord> {
    const response = await api.put<MedicalRecord>(
      `/medical-records/${patientId}`,
      data
    );
    return response.data;
  },

  async getMedicalRecordForAppointment(
    appointmentId: string
  ): Promise<MedicalRecord> {
    const response = await api.get<MedicalRecord>(
      `/appointments/${appointmentId}/medical-record`
    );
    return response.data;
  },
};
