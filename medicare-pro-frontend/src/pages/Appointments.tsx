import React from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import DoctorList from "../components/medical/DoctorList";
import AppointmentList from "../components/medical/AppointmentList";
import DoctorAppointmentList from "../components/medical/DoctorAppointmentList";
import { Calendar, List } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Appointments: React.FC = () => {
  const { user } = useAuth();
  const isDoctor = user?.role === "doctor";

  return (
    <div className="container mx-auto px-4 py-8 h-screen overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">
            {isDoctor ? "Programări" : "Programări medicale"}
          </h1>
          <p className="text-muted-foreground mt-2">
            {isDoctor
              ? "Gestionează programările pacienților"
              : "Vezi programările tale sau programează o nouă consultație"}
          </p>
        </div>

        {isDoctor ? (
          <DoctorAppointmentList />
        ) : (
          <Tabs defaultValue="book" className="space-y-4">
            <TabsList>
              <TabsTrigger value="book" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Programează
              </TabsTrigger>
              <TabsTrigger value="list" className="flex items-center gap-2">
                <List className="h-4 w-4" />
                Programările mele
              </TabsTrigger>
            </TabsList>

            <TabsContent value="book">
              <DoctorList />
            </TabsContent>

            <TabsContent value="list">
              <AppointmentList />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
};

export default Appointments;
