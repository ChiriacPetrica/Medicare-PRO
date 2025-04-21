import { useAuth } from "../context/AuthContext";
import PatientDashboard from "../pages/dashboard/PatientDashboard";
import DoctorDashboard from "../pages/dashboard/DoctorDashboard";

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return user.role === "patient" ? <PatientDashboard /> : <DoctorDashboard />;
};

export default Dashboard;
