import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { User } from "../../services/auth";
import { appointmentService } from "../../services/appointment";
import { format, isWeekend } from "date-fns";
import { ro } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { successToast, errorToast } from "../ui/custom-toast";

interface DoctorListProps {
  onAppointmentCreated?: () => void;
}

const DoctorList: React.FC<DoctorListProps> = ({ onAppointmentCreated }) => {
  const [doctors, setDoctors] = useState<User[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<User | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const doctorsList = await appointmentService.getDoctors();
        setDoctors(doctorsList);
      } catch (error) {
        console.error("Error fetching doctors:", error);
        errorToast("Eroare la încărcarea medicilor");
      }
    };

    fetchDoctors();
  }, []);

  const handleDoctorSelect = async (doctor: User) => {
    setSelectedDoctor(doctor);
    setSelectedDate(null);
    setAvailableSlots([]);
  };

  const handleDateSelect = async (date: Date) => {
    if (!selectedDoctor) return;

    setSelectedDate(date);
    try {
      const slots = await appointmentService.getAvailableSlots(
        selectedDoctor._id,
        format(date, "yyyy-MM-dd")
      );
      const availableHours = slots
        .filter((slot) => slot.isAvailable)
        .map((slot) => format(new Date(slot.startTime), "HH:mm"));
      setAvailableSlots(availableHours);
    } catch (error) {
      console.error("Error fetching available slots:", error);
      errorToast("Eroare la încărcarea intervalelor orare disponibile");
    }
  };

  const handleAppointmentCreate = async (time: string) => {
    if (!selectedDoctor || !selectedDate) return;
    setSelectedTime(time);
    setShowConfirmation(true);
  };

  const confirmAppointment = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTime) return;

    setIsLoading(true);
    try {
      const startTime = new Date(selectedDate);
      const [hours, minutes] = selectedTime.split(":").map(Number);
      startTime.setHours(hours, minutes);

      const endTime = new Date(startTime);
      endTime.setMinutes(endTime.getMinutes() + 30);

      await appointmentService.createAppointment({
        doctorId: selectedDoctor._id,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
      });

      // 👉 Forcează actualizarea sloturilor disponibile
      const updatedDate = new Date(selectedDate);
      setSelectedDate(updatedDate);
      await handleDateSelect(updatedDate);

      onAppointmentCreated?.();
      successToast("Programarea a fost creată cu succes!");
      setShowConfirmation(false);
      setSelectedTime(null);
    } catch (error) {
      console.error("Error creating appointment:", error);
      errorToast("Eroare la crearea programării");
    } finally {
      setIsLoading(false);
    }
  };

  // Generate next 7 weekdays
  const getNextWeekdays = () => {
    const weekdays = [];
    const currentDate = new Date();
    let daysAdded = 0;

    while (daysAdded < 7) {
      if (!isWeekend(currentDate)) {
        weekdays.push(new Date(currentDate));
        daysAdded++;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return weekdays;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Medici disponibili</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {doctors.map((doctor) => (
          <Card
            key={doctor._id}
            className={`cursor-pointer transition-all ${
              selectedDoctor?._id === doctor._id
                ? "border-primary shadow-lg"
                : "hover:shadow-md"
            }`}
            onClick={() => handleDoctorSelect(doctor)}
          >
            <CardHeader>
              <CardTitle>
                Dr. {doctor.firstName} {doctor.lastName}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Specializare: Medic de familie
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedDoctor && (
        <div className="mt-8">
          <h3 className="text-xl font-semibold mb-4">
            Programare cu Dr. {selectedDoctor.firstName}{" "}
            {selectedDoctor.lastName}
          </h3>

          <div className="md:flex gap-4">
            <div className="w-full md:w-1/2">
              <h4 className="text-lg font-medium mb-2">Selectează data</h4>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
                {getNextWeekdays().map((date, i) => (
                  <Button
                    key={i}
                    variant={
                      selectedDate?.toDateString() === date.toDateString()
                        ? "default"
                        : "outline"
                    }
                    className="flex flex-col items-center justify-center h-20"
                    onClick={() => handleDateSelect(date)}
                  >
                    <span className="text-sm">
                      {format(date, "EEEE", { locale: ro })}
                    </span>
                    <span className="text-lg font-semibold">
                      {format(date, "d")}
                    </span>
                  </Button>
                ))}
              </div>
            </div>

            {selectedDate && (
              <div
                className={`w-full md:w-1/2 ${
                  availableSlots && availableSlots.length > 0
                    ? ""
                    : "place-content-center"
                }`}
              >
                {availableSlots && availableSlots.length > 0 ? (
                  <>
                    <h4 className="text-lg font-medium mb-2">Selectează ora</h4>
                    <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                      {availableSlots.map((time) => (
                        <Button
                          key={time}
                          variant="outline"
                          className="h-12 text-md md:text-sm"
                          onClick={() => handleAppointmentCreate(time)}
                        >
                          {time}
                        </Button>
                      ))}
                    </div>
                  </>
                ) : (
                  <h1 className="text-red-500 text-lg font-semibold text-center mt-4">
                    Nu mai sunt locuri libere pentru ziua selectată.
                  </h1>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmă programarea</DialogTitle>
            <DialogDescription>
              Ești sigur că dorești să faci o programare cu Dr.{" "}
              {selectedDoctor?.firstName} {selectedDoctor?.lastName} pe data de{" "}
              {selectedDate && format(selectedDate, "dd.MM.yyyy")} la ora{" "}
              {selectedTime}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmation(false)}
              disabled={isLoading}
            >
              Anulează
            </Button>
            <Button onClick={confirmAppointment} disabled={isLoading}>
              {isLoading ? "Se procesează..." : "Confirmă"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DoctorList;
