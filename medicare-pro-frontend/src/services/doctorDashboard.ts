import axios from "axios";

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
    today: 8,
    total: 156,
    byDay: [
      { name: "Luni", appointments: 4 },
      { name: "Marți", appointments: 3 },
      { name: "Miercuri", appointments: 5 },
      { name: "Joi", appointments: 2 },
      { name: "Vineri", appointments: 6 },
      { name: "Sâmbătă", appointments: 1 },
      { name: "Duminică", appointments: 0 },
    ],
  },
  patients: {
    total: 24,
    demographics: [
      { name: "18-30", value: 25 },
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
    const response = await axios.get(
      `http://localhost:5000/api/doctor/dashboard/stats`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    console.log("Using mock data instead");
    // Return mock data if API is not available
    return mockDashboardData;
  }
};
