import { api } from "../lib/api";
import { User } from "./auth";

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
  doctorId: User;
  userId: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  startTime: string;
  endTime: string;
  status: "confirmată" | "finalizată" | "anulată";
  medication?: Medication;
  isPaid: boolean;
  paidAt: Date | null;
  paymentIntentId: string | null;
  amount: number;
}

export const appointmentService = {
  async getDoctors(): Promise<User[]> {
    const response = await api.get<User[]>("/appointments/doctors");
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
    id: string,
    action: "cancel" | "finalize",
    medication?: Medication
  ) {
    const response = await api.patch(`/appointments/${id}/status`, {
      action,
      ...(medication && { medication }),
    });
    return response.data;
  },
};
