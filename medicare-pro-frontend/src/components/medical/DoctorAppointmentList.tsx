import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Appointment, appointmentService } from "../../services/appointment";
import { format } from "date-fns";
import { ro } from "date-fns/locale";
import { motion } from "framer-motion";
import { Calendar, Clock, FileText, CheckCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "../ui/dialog";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { useNavigate } from "react-router";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

const DoctorAppointmentList: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const [medicationInputs, setMedicationInputs] = useState<
    Record<string, { name: string; dosage: string; instructions: string }>
  >({});
  const [finalizeDialogOpen, setFinalizeDialogOpen] = useState(false);
  const [selectedFinalizeId, setSelectedFinalizeId] = useState<string | null>(
    null
  );
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const filteredAppointments = appointments.filter((a) => {
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    const matchPayment =
      paymentFilter === "all" ||
      (paymentFilter === "paid" && a.isPaid) ||
      (paymentFilter === "unpaid" && !a.isPaid);
    return matchStatus && matchPayment;
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const data = await appointmentService.getDoctorAppointments();
        setAppointments(data);
      } catch (error) {
        console.error("Error fetching appointments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const handleFinalize = async (appointmentId: string) => {
    const med = medicationInputs[appointmentId];
    try {
      await appointmentService.updateAppointmentStatus(
        appointmentId,
        "finalize",
        med
      );
      setAppointments((prev) =>
        prev.map((appt) =>
          appt._id === appointmentId
            ? { ...appt, status: "finalizată", medication: med }
            : appt
        )
      );
    } catch (error) {
      console.error("Error finalizing appointment:", error);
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
          Nu există programări în așteptare.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="flex gap-4 w-full sm:w-auto items-center">
          <span className="text-sm text-muted-foreground font-medium">
            Filtrează după stare:
          </span>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Stare" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toate</SelectItem>
              <SelectItem value="confirmată">Confirmate</SelectItem>
              <SelectItem value="finalizată">Finalizate</SelectItem>
              <SelectItem value="anulată">Anulate</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-sm text-muted-foreground font-medium">
            Filtrează după starea plății:
          </span>
          <Select value={paymentFilter} onValueChange={setPaymentFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Plată" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toate</SelectItem>
              <SelectItem value="paid">Plătite</SelectItem>
              <SelectItem value="unpaid">Neplătite</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredAppointments.map((appointment, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card
              key={appointment._id}
              className={`hover:shadow-md transition-shadow duration-200 relative sm:p-6 self-start ${
                appointment.status === "anulată"
                  ? "border-destructive"
                  : appointment.isPaid || appointment.status === "finalizată"
                  ? "border-green-500"
                  : "border-accent/20 hover:border-primary/50"
              }`}
            >
              <CardHeader className="pb-4 flex flex-col gap-2">
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="border-2">
                      {appointment.userId.firstName[0]}
                      {appointment.userId.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-lg">
                    {appointment.userId.firstName} {appointment.userId.lastName}
                  </CardTitle>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex gap-2 items-center">
                  {getStatusBadge(appointment.status)}
                  {appointment.isPaid && (
                    <Badge
                      variant="success"
                      className="flex items-center gap-1"
                    >
                      <CheckCircle className="w-4 h-4" /> Plătită
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  {format(
                    new Date(appointment.startTime),
                    "EEEE, d MMMM yyyy",
                    {
                      locale: ro,
                    }
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {format(new Date(appointment.startTime), "HH:mm")} -{" "}
                  {format(new Date(appointment.endTime), "HH:mm")}
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-2"
                  onClick={() =>
                    navigate(`/patients/${appointment.userId._id}`)
                  }
                >
                  <FileText className="h-4 w-4" />
                  Vezi fișa pacientului
                </Button>

                {appointment.status === "confirmată" && (
                  <div className="space-y-2 border-t pt-4">
                    <h4 className="text-sm font-semibold">Adaugă Medicație</h4>
                    <Input
                      placeholder="Nume medicament"
                      value={medicationInputs[appointment._id]?.name || ""}
                      onChange={(e) =>
                        setMedicationInputs((prev) => ({
                          ...prev,
                          [appointment._id]: {
                            ...prev[appointment._id],
                            name: e.target.value,
                          },
                        }))
                      }
                    />
                    <Input
                      placeholder="Dozaj"
                      value={medicationInputs[appointment._id]?.dosage || ""}
                      onChange={(e) =>
                        setMedicationInputs((prev) => ({
                          ...prev,
                          [appointment._id]: {
                            ...prev[appointment._id],
                            dosage: e.target.value,
                          },
                        }))
                      }
                    />
                    <Textarea
                      placeholder="Instrucțiuni"
                      value={
                        medicationInputs[appointment._id]?.instructions || ""
                      }
                      onChange={(e) =>
                        setMedicationInputs((prev) => ({
                          ...prev,
                          [appointment._id]: {
                            ...prev[appointment._id],
                            instructions: e.target.value,
                          },
                        }))
                      }
                    />
                    <Button
                      size="sm"
                      className="mt-2"
                      onClick={() => {
                        setSelectedFinalizeId(appointment._id);
                        setFinalizeDialogOpen(true);
                      }}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Finalizează consultația
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}

        <Dialog open={finalizeDialogOpen} onOpenChange={setFinalizeDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Finalizezi această consultație?</DialogTitle>
              <DialogDescription>
                Odată finalizată, programarea nu mai poate fi modificată.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="ghost"
                onClick={() => setFinalizeDialogOpen(false)}
              >
                Anulează
              </Button>
              <Button
                onClick={() => {
                  if (selectedFinalizeId) {
                    handleFinalize(selectedFinalizeId);
                  }
                  setFinalizeDialogOpen(false);
                }}
              >
                Confirmă finalizarea
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default DoctorAppointmentList;
