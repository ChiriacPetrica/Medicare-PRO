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
    today: 4,
    total: 10,
    byDay: [
      { name: "Luni", programari: 2 },
      { name: "Marți", programari: 3 },
      { name: "Miercuri", programari: 1 },
      { name: "Joi", programari: 2 },
      { name: "Vineri", programari: 3 },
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
    { name: "Hipertensiune", value: 1 },
    { name: "Diabet", value: 1 },
    { name: "Gripă", value: 1 },
    { name: "Altele", value: 1 },
  ],
  prescriptions: [
    { month: "Ian", prescriptions: 1 },
    { month: "Feb", prescriptions: 1 },
    { month: "Mar", prescriptions: 2 },
    { month: "Apr", prescriptions: 1 },
    { month: "Mai", prescriptions: 4 },
    { month: "Iun", prescriptions: 1 },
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
