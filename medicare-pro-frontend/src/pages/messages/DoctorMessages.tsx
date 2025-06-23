import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { userService } from "../../services/user";
import { User } from "@/src/services/auth";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { Badge } from "../../components/ui/badge";
import { motion } from "framer-motion"; // 💡 adăugat

export default function DoctorMessages() {
  const [patients, setPatients] = useState<User[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const data = await userService.getAllPatients();
        setPatients(data);
      } catch (err) {
        console.error("Error fetching patients:", err);
      }
    };
    fetchPatients();
  }, []);

  return (
    <motion.div
      className="p-6 max-w-6xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-bold mb-6 text-white">Pacienți activi</h2>
      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {patients.map((patient) => (
          <div
            key={patient._id}
            onClick={() => navigate(`/chat/${patient._id}`)}
            className="flex items-center p-4 rounded-xl bg-muted border hover:bg-muted/60 transition cursor-pointer shadow-md gap-4"
          >
            <Avatar className="h-12 w-12 border-1">
              <AvatarImage src={patient.avatar} />
              <AvatarFallback>
                {patient.firstName[0]}
                {patient.lastName[0]}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-white">
                  {patient.firstName} {patient.lastName}
                </div>
                <Badge variant="outline" className="text-xs px-2">
                  {patient.sex === "male" ? "Masculin" : "Feminin"}
                </Badge>
              </div>
              <div className="text-sm text-gray-400 truncate">
                {patient.email}
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
