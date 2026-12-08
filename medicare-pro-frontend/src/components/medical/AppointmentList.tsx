import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../../components/ui/badge";
import { appointmentService, Appointment } from "../../services/appointment";
import { format } from "date-fns";
import { enGB } from "date-fns/locale";
import { Calendar, Clock, Pill, X, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { errorToast, successToast } from "../ui/custom-toast";
import StripePaymentModal from "../payments/StripePaymentModal";

const AppointmentList: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    string | null
  >(null);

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

  useEffect(() => {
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
            ? { ...appt, status: "cancelled" }
            : appt
        )
      );
      successToast("The appointment was cancelled");
    } catch (error) {
      console.error("Error canceling appointment:", error);
      errorToast("Error cancelling the appointment");
    } finally {
      setCancelDialogOpen(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return (
          <Badge variant="default">
            <CheckCircle className="w-4 h-4 mr-1" /> Confirmed
          </Badge>
        );
      case "completed":
        return (
          <Badge variant="success">
            <CheckCircle className="w-4 h-4 mr-1" /> Completed
          </Badge>
        );
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>;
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
          You have no appointments yet.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {appointments.map((appointment, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card
            key={appointment._id}
            className={`h-full flex flex-col justify-between transition-shadow duration-200 hover:shadow-md p-6 ${
              appointment.status === "cancelled"
                ? "border-destructive"
                : appointment.isPaid
                ? "border-green-600"
                : "border-accent/20 hover:border-primary/50"
            }`}
          >
            <CardHeader>
              <div className="flex flex-col gap-1">
                <CardTitle className="text-lg text-foreground">
                  Appointment with Dr. {appointment.doctorId.firstName}{" "}
                  {appointment.doctorId.lastName}
                </CardTitle>
                <div className="flex gap-2 mt-1">
                  {getStatusBadge(appointment.status)}
                  {appointment.isPaid && (
                    <Badge
                      variant="success"
                      className="flex items-center gap-1"
                    >
                      <CheckCircle className="w-4 h-4" /> Paid
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {format(new Date(appointment.startTime), "EEEE, d MMMM yyyy", {
                  locale: enGB,
                })}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {format(new Date(appointment.startTime), "HH:mm")} -{" "}
                {format(new Date(appointment.endTime), "HH:mm")}
              </div>

              <div className="mt-auto pt-4 border-t space-y-2">
                {appointment.status === "completed" && (
                  <>
                    <div className="flex items-center gap-2 text-sm font-medium text-primary">
                      <Pill className="h-4 w-4" />
                      Prescribed medication
                    </div>

                    {appointment.medication?.name?.trim() ? (
                      <div className="pl-6 text-sm space-y-1">
                        <p>
                          <span className="font-medium">Medication:</span>{" "}
                          {appointment.medication.name}
                        </p>
                        <p>
                          <span className="font-medium">Dosage:</span>{" "}
                          {appointment.medication.dosage}
                        </p>
                        <p>
                          <span className="font-medium">Instructions:</span>{" "}
                          {appointment.medication.instructions}
                        </p>
                      </div>
                    ) : (
                      <div className="pl-6 text-sm space-y-1 text-muted-foreground italic">
                        <p>
                          No medication was prescribed for this
                          appointment.
                        </p>
                      </div>
                    )}
                  </>
                )}

                {appointment.status === "cancelled" && (
                  <>
                    <div className="flex items-center gap-2 text-sm font-medium text-destructive">
                      <X className="h-4 w-4" />
                      Appointment cancelled
                    </div>
                    <div className="pl-6 text-sm space-y-1 text-muted-foreground italic">
                      <p>
                        The appointment was cancelled by the patient or the doctor.
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t mt-4">
                {appointment.status === "completed" && !appointment.isPaid && (
                  <StripePaymentModal
                    appointmentId={appointment._id}
                    onPaid={fetchAppointments}
                  />
                )}
                {appointment.status === "confirmed" && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      setSelectedAppointmentId(appointment._id);
                      setCancelDialogOpen(true);
                    }}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}

      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm cancellation</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this appointment?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCancelDialogOpen(false)}
            >
              Go back
            </Button>
            <Button variant="destructive" onClick={handleCancel}>
              Confirm cancellation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AppointmentList;
