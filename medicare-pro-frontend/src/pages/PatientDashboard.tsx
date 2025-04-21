import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Calendar, Stethoscope, FileText } from "lucide-react";
import { appointmentService } from "../services/appointment";
import { errorToast } from "../components/ui/custom-toast";

const PatientDashboard: React.FC = () => {
  const [upcomingAppointments, setUpcomingAppointments] = useState(0);
  const [pastAppointments, setPastAppointments] = useState(0);

  const fetchAppointments = useCallback(async () => {
    try {
      const appointments = await appointmentService.getPatientAppointments();
      const now = new Date();

      // Filter upcoming appointments
      const upcoming = appointments.filter(
        (appointment) =>
          new Date(appointment.startTime) > now &&
          appointment.status === "confirmată"
      );

      setUpcomingAppointments(upcoming.length);

      // Filter past appointments
      const past = appointments.filter(
        (appointment) =>
          new Date(appointment.startTime) < now ||
          appointment.status === "finalizată" ||
          appointment.status === "anulată"
      );
      setPastAppointments(past.length);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      errorToast("Eroare la încărcarea programărilor");
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">
            Bun venit în panoul tău de control
          </h1>
          <p className="text-muted-foreground mt-2">
            Aici poți vedea un rezumat al activității tale medicale
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="hover:shadow-lg transition-all duration-200 border-accent/20 hover:border-primary/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Programări
              </CardTitle>
              <Calendar className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {upcomingAppointments}
              </div>
              <p className="text-xs text-muted-foreground">
                Programări viitoare
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-200 border-accent/20 hover:border-primary/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Istoric Medical
              </CardTitle>
              <FileText className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {pastAppointments}
              </div>
              <p className="text-xs text-muted-foreground">
                Consultații anterioare
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-200 border-accent/20 hover:border-primary/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Medicamente
              </CardTitle>
              <Stethoscope className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">5</div>
              <p className="text-xs text-muted-foreground">
                Medicamente active
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
