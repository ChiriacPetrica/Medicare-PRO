import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Appointment, appointmentService } from "../../services/appointment";
import { medicalRecordService } from "../../services/medicalRecord";
import { format } from "date-fns";
import { ro } from "date-fns/locale";
import { Calendar, Clock, User, FileText, CheckCircle } from "lucide-react";
import { MedicalRecord } from "../../services/user";
import { MedicalRecordView } from "../medical/MedicalRecordView";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "../ui/dialog";

const DoctorAppointmentList: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<string | null>(
    null
  );
  const [medicalRecords, setMedicalRecords] = useState<
    Record<string, MedicalRecord>
  >({});
  const [medicationInputs, setMedicationInputs] = useState<
    Record<string, { name: string; dosage: string; instructions: string }>
  >({});
  const [finalizeDialogOpen, setFinalizeDialogOpen] = useState(false);
  const [selectedFinalizeId, setSelectedFinalizeId] = useState<string | null>(
    null
  );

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

  const handleViewMedicalRecord = async (
    appointmentId: string,
    patientId: string
  ) => {
    try {
      if (!medicalRecords[patientId]) {
        const record =
          await medicalRecordService.getMedicalRecordForAppointment(
            appointmentId
          );
        setMedicalRecords((prev) => ({ ...prev, [patientId]: record }));
      }
      setSelectedAppointment(appointmentId);
    } catch (error) {
      console.error("Error fetching medical record:", error);
    }
  };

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
      setSelectedAppointment(null);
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
    <div className="space-y-4">
      {appointments.map((appointment) => (
        <Card
          key={appointment._id}
          className={`hover:shadow-md transition-shadow duration-200 relative p-4 ${
            appointment.status === "anulată"
              ? "border-destructive"
              : appointment.isPaid
              ? "border-green-500"
              : "border-accent/20 hover:border-primary/50"
          }`}
        >
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Pacient: {appointment.userId.firstName}{" "}
                    {appointment.userId.lastName}
                  </span>
                </div>
              </CardTitle>
              <div className="flex gap-2">
                {getStatusBadge(appointment.status)}
                {appointment.isPaid && (
                  <Badge variant="success">
                    <CheckCircle className="w-4 h-4 mr-1" /> Plătită
                  </Badge>
                )}
              </div>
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
                    {
                      locale: ro,
                    }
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

              <div className="flex gap-2 mt-4">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-2"
                  onClick={() =>
                    handleViewMedicalRecord(
                      appointment._id,
                      appointment.userId._id
                    )
                  }
                >
                  <FileText className="h-4 w-4" />
                  Vezi fișa medicală
                </Button>
              </div>

              {selectedAppointment === appointment._id &&
                medicalRecords[appointment.userId._id] && (
                  <div className="mt-4 pt-4 border-t space-y-4">
                    <MedicalRecordView
                      medicalRecord={medicalRecords[appointment.userId._id]}
                    />

                    {appointment.status === "finalizată" &&
                      appointment.medication && (
                        <div className="pt-4 border-t">
                          <h4 className="text-sm font-semibold mb-2">
                            Medicație recomandată
                          </h4>
                          <p>
                            <strong>Nume:</strong> {appointment.medication.name}
                          </p>
                          <p>
                            <strong>Dozaj:</strong>{" "}
                            {appointment.medication.dosage}
                          </p>
                          <p>
                            <strong>Instrucțiuni:</strong>{" "}
                            {appointment.medication.instructions}
                          </p>
                        </div>
                      )}
                  </div>
                )}
              {appointment.status === "confirmată" && (
                <div className="space-y-2">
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
            </div>
          </CardContent>
        </Card>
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
  );
};

export default DoctorAppointmentList;
