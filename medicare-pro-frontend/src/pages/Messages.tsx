import { useAuth } from "../context/AuthContext";
import DoctorMessages from "./messages/DoctorMessages";
import PatientMessages from "./messages/PatientMessages";

const Messages = () => {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return user.role === "patient" ? <PatientMessages /> : <DoctorMessages />;
};

export default Messages;
