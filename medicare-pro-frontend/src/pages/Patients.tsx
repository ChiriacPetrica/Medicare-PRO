import { useEffect, useState } from "react";
import { userService } from "../services/user";
import { useNavigate } from "react-router";

import { User } from "../services/auth";

const Patients = () => {
  const [patients, setPatients] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPatients = async () => {
      setLoading(true);
      try {
        const data = await userService.getAllPatients();
        setPatients(data);
      } catch (err) {
        console.error("Error fetching patients:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 h-screen overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">
            Profiluri medicale
          </h1>
          <p className="text-muted-foreground mt-2">
            Editează și consultă fișele persoanelor care beneficiază de
            îngrijire.
          </p>
        </div>

        <div className="grid gap-6 text-center ">
          {patients.map((patient) => (
            <div
              key={patient._id}
              onClick={() => navigate(`${patient._id}`)}
              className="cursor-pointer transition-all hover:shadow-lg rounded-xl border bg-card p-4 space-y-4"
            >
              <h3 className="text-lg font-semibold">
                {patient.firstName} {patient.lastName}
              </h3>
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Email:</span>{" "}
                {patient.email}
              </p>
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">CNP:</span>{" "}
                {patient.cnp}
              </p>
              <p className="mt-2 text-sm text-foreground/50">
                Atinge pentru mai multe detalii
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Patients;
