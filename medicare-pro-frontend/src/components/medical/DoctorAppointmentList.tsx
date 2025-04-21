import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Appointment, appointmentService } from "../../services/appointment";
import { medicalRecordService } from "../../services/medicalRecord";
import { format } from "date-fns";
import { ro } from "date-fns/locale";
import { Calendar, Clock, User, Check, X, FileText } from "lucide-react";
import { MedicalRecord } from "../../services/user";
import { MedicalRecordView } from "../medical/MedicalRecordView";

const DoctorAppointmentList: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<string | null>(
    null
  );
  const [medicalRecords, setMedicalRecords] = useState<
    Record<string, MedicalRecord>
  >({});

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

  const handleAppointmentAction = async (
    appointmentId: string,
    action: "accept" | "reject"
  ) => {
    try {
      await appointmentService.updateAppointmentStatus(appointmentId, action);
      // Refresh appointments list
      const updatedAppointments =
        await appointmentService.getDoctorAppointments();
      setAppointments(updatedAppointments);
    } catch (error) {
      console.error("Error updating appointment:", error);
    }
  };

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
        setMedicalRecords((prev) => ({
          ...prev,
          [patientId]: record,
        }));
      }
      setSelectedAppointment(appointmentId);
    } catch (error) {
      console.error("Error fetching medical record:", error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "în așteptare":
        return <Badge variant="secondary">În așteptare</Badge>;
      case "acceptată":
        return <Badge variant="default">Acceptată</Badge>;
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
          className="hover:shadow-md transition-shadow"
        >
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Pacient: {appointment.userId.firstName}{" "}
                    {appointment.userId.lastName}
                  </span>
                </div>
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
                {appointment.status === "confirmată" && (
                  <>
                    <Button
                      size="sm"
                      className="flex items-center gap-2"
                      onClick={() =>
                        handleAppointmentAction(appointment._id, "accept")
                      }
                    >
                      <Check className="h-4 w-4" />
                      Acceptă
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="flex items-center gap-2"
                      onClick={() =>
                        handleAppointmentAction(appointment._id, "reject")
                      }
                    >
                      <X className="h-4 w-4" />
                      Respinge
                    </Button>
                  </>
                )}
              </div>
              {selectedAppointment === appointment._id &&
                medicalRecords[appointment.userId._id] && (
                  <div className="mt-4 pt-4 border-t">
                    <MedicalRecordView
                      medicalRecord={medicalRecords[appointment.userId._id]}
                    />
                  </div>
                )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default DoctorAppointmentList;
