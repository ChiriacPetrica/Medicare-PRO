import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { appointmentService } from "../../services/appointment";
import { User } from "@/src/services/auth";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { Badge } from "../../components/ui/badge";
import { motion } from "framer-motion";

export default function PatientMessages() {
  const [doctors, setDoctors] = useState<User[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const doctorsList = await appointmentService.getDoctors();
        setDoctors(doctorsList);
      } catch (error) {
        console.error("Error fetching doctors:", error);
      }
    };
    fetchDoctors();
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-white">Doctori activi</h2>
      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {doctors.map((doc, index) => (
          <motion.div
            key={doc._id}
            onClick={() => navigate(`/chat/${doc._id}`)}
            className="flex items-center p-4 rounded-xl bg-muted border hover:bg-muted/60 transition cursor-pointer shadow-md gap-4"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Avatar className="h-12 w-12">
              <AvatarImage src={doc.avatar} />
              <AvatarFallback>
                {doc.firstName[0]}
                {doc.lastName[0]}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-white">
                  {doc.firstName} {doc.lastName}
                </div>
                <Badge variant="outline" className="text-xs px-2">
                  {doc.sex === "male" ? "Masculin" : "Feminin"}
                </Badge>
              </div>
              <div className="text-sm text-gray-400 truncate">{doc.email}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
