import { api } from "../lib/api";

export interface DashboardData {
  appointments: {
    today: number;
    total: number;
    byDay: Array<{ name: string; appointments: number }>;
  };
  patients: {
    total: number;
    demographics: Array<{ name: string; value: number }>;
  };
  conditions: Array<{ name: string; value: number }>;
  prescriptions: Array<{ month: string; prescriptions: number }>;
}

// Mock data for development
const mockDashboardData: DashboardData = {
  appointments: {
    today: 4,
    total: 10,
    byDay: [
      { name: "Monday", appointments: 2 },
      { name: "Tuesday", appointments: 3 },
      { name: "Wednesday", appointments: 1 },
      { name: "Thursday", appointments: 2 },
      { name: "Friday", appointments: 3 },
    ],
  },
  patients: {
    total: 4,
    demographics: [
      { name: "18-30", value: 3 },
      { name: "31-45", value: 1 },
      { name: "46-60", value: 1 },
      { name: "60+", value: 0 },
    ],
  },
  conditions: [
    { name: "Hypertension", value: 1 },
    { name: "Diabetes", value: 1 },
    { name: "Flu", value: 1 },
    { name: "Other", value: 1 },
  ],
  prescriptions: [
    { month: "Jan", prescriptions: 1 },
    { month: "Feb", prescriptions: 1 },
    { month: "Mar", prescriptions: 2 },
    { month: "Apr", prescriptions: 1 },
    { month: "May", prescriptions: 4 },
    { month: "Jun", prescriptions: 1 },
  ],
};

export const getDashboardData = async (): Promise<DashboardData> => {
  try {
    // Try to fetch from API
    const response = await api.get(`/doctor/dashboard/stats`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    console.log("Using mock data instead");
    return mockDashboardData;
  }
};
