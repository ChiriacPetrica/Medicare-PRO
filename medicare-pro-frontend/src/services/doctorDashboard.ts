import { api } from "../lib/api";

export interface DashboardData {
  programari: {
    today: number;
    total: number;
    byDay: Array<{ name: string; programari: number }>;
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
  programari: {
    today: 8,
    total: 56,
    byDay: [
      { name: "Luni", programari: 4 },
      { name: "Marți", programari: 3 },
      { name: "Miercuri", programari: 5 },
      { name: "Joi", programari: 2 },
      { name: "Vineri", programari: 6 },
    ],
  },
  patients: {
    total: 42,
    demographics: [
      { name: "18-30", value: 20 },
      { name: "31-45", value: 35 },
      { name: "46-60", value: 20 },
      { name: "60+", value: 20 },
    ],
  },
  conditions: [
    { name: "Hipertensiune", value: 30 },
    { name: "Diabet", value: 25 },
    { name: "Gripă", value: 20 },
    { name: "Altele", value: 25 },
  ],
  prescriptions: [
    { month: "Ian", prescriptions: 45 },
    { month: "Feb", prescriptions: 52 },
    { month: "Mar", prescriptions: 48 },
    { month: "Apr", prescriptions: 61 },
    { month: "Mai", prescriptions: 55 },
    { month: "Iun", prescriptions: 58 },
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
