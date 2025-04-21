import { api } from "./auth";
import { UserProfile } from "./user";

export interface AppointmentSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface Medication {
  name: string;
  dosage: string;
  instructions: string;
}

export interface Appointment {
  _id: string;
  doctorId: UserProfile;
  userId: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  startTime: string;
  endTime: string;
  status: "confirmată" | "finalizată" | "anulată";
  medication?: Medication;
}

export const appointmentService = {
  async getDoctors(): Promise<UserProfile[]> {
    const response = await api.get<UserProfile[]>("/appointments/doctors");
    return response.data;
  },

  async getAvailableSlots(
    doctorId: string,
    date: string
  ): Promise<AppointmentSlot[]> {
    const response = await api.get<AppointmentSlot[]>(
      `/appointments/doctors/${doctorId}/slots`,
      {
        params: { date },
      }
    );
    return response.data;
  },

  async createAppointment(data: {
    doctorId: string;
    startTime: string;
    endTime: string;
  }): Promise<Appointment> {
    const response = await api.post<Appointment>("/appointments", data);
    return response.data;
  },

  async getPatientAppointments(): Promise<Appointment[]> {
    const response = await api.get<Appointment[]>(
      "/appointments/patient/appointments"
    );
    return response.data;
  },

  async getDoctorAppointments(): Promise<Appointment[]> {
    const response = await api.get<Appointment[]>("/appointments/doctor");
    return response.data;
  },

  async updateAppointmentStatus(
    appointmentId: string,
    action: "accept" | "reject"
  ): Promise<Appointment> {
    const response = await api.patch<Appointment>(
      `/appointments/${appointmentId}/status`,
      { action }
    );
    return response.data;
  },
};
