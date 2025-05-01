import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../../components/ui/badge";
import { appointmentService } from "../../services/appointment";
import { format } from "date-fns";
import { ro } from "date-fns/locale";
import { Calendar, Clock, Pill, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Appointment } from "../../services/appointment";
import { errorToast, successToast } from "../ui/custom-toast";

const AppointmentList: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    string | null
  >(null);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const data = await appointmentService.getPatientAppointments();
        setAppointments(data);
      } catch (error) {
        console.error("Error fetching appointments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const handleCancel = async () => {
    if (!selectedAppointmentId) return;
    try {
      await appointmentService.updateAppointmentStatus(
        selectedAppointmentId,
        "cancel"
      );
      setAppointments((prev) =>
        prev.map((appt) =>
          appt._id === selectedAppointmentId
            ? { ...appt, status: "anulată" }
            : appt
        )
      );
      successToast("Programarea a fost anulată");
    } catch (error) {
      console.error("Error canceling appointment:", error);
      errorToast("Eroare la anularea programării");
    } finally {
      setCancelDialogOpen(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmată":
        return <Badge variant="default">Confirmată</Badge>;
      case "finalizată":
        return <Badge variant="success">Finalizată</Badge>;
      case "anulată":
        return <Badge variant="destructive">Anulată</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">
          Nu ai nicio programare înregistrată.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {appointments.map((appointment) => (
        <Card
          key={appointment._id}
          className="hover:shadow-md transition-shadow duration-200 border-accent/20 hover:border-primary/50"
        >
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg">
                Programare cu Dr. {appointment.doctorId.firstName}{" "}
                {appointment.doctorId.lastName}
              </CardTitle>
              {getStatusBadge(appointment.status)}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>
                  {format(
                    new Date(appointment.startTime),
                    "EEEE, d MMMM yyyy",
                    { locale: ro }
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>
                  {format(new Date(appointment.startTime), "HH:mm")} -{" "}
                  {format(new Date(appointment.endTime), "HH:mm")}
                </span>
              </div>

              {appointment.status === "confirmată" && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setSelectedAppointmentId(appointment._id);
                    setCancelDialogOpen(true);
                  }}
                >
                  <X className="h-4 w-4 mr-2" />
                  Anulează
                </Button>
              )}

              {appointment.status === "finalizată" &&
                appointment.medication && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center gap-2 text-sm font-medium mb-2">
                      <Pill className="h-4 w-4 text-primary" />
                      <span>Medicație prescrisă</span>
                    </div>
                    <div className="pl-6 space-y-1">
                      <p className="text-sm">
                        <span className="font-medium">Medicament:</span>{" "}
                        {appointment.medication.name}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Doza:</span>{" "}
                        {appointment.medication.dosage}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Instrucțiuni:</span>{" "}
                        {appointment.medication.instructions}
                      </p>
                    </div>
                  </div>
                )}
            </div>
          </CardContent>
        </Card>
      ))}

      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmă anularea</DialogTitle>
            <DialogDescription>
              Ești sigur că vrei să anulezi această programare?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCancelDialogOpen(false)}
            >
              Renunță
            </Button>
            <Button variant="destructive" onClick={handleCancel}>
              Confirmă anularea
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AppointmentList;
