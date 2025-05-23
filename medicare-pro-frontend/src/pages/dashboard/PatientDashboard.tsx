import { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Calendar, Stethoscope, FileText, AlertCircle } from "lucide-react";
import { appointmentService } from "../../services/appointment";
import { errorToast } from "../../components/ui/custom-toast";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";
import { AvatarFallback, Avatar } from "../../components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { motion, AnimatePresence } from "framer-motion";

const PatientDashboard: React.FC = () => {
  const [upcomingAppointments, setUpcomingAppointments] = useState(0);
  const [pastAppointments, setPastAppointments] = useState<number>(0);
  const [medicationsCount, setMedicationsCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  const fetchMedicalRecord = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get("/user/medical-record");

      const record = response.data;

      if (record && Array.isArray(record.medications)) {
        setMedicationsCount(record.medications.length);
      } else {
        setMedicationsCount(0);
      }
    } catch (error) {
      console.error("Error fetching medical record:", error);
      errorToast("Eroare la încărcarea fișei medicale");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMedicalRecord();
  }, [fetchMedicalRecord]);

  const [hasUpcoming24h, setHasUpcoming24h] = useState(false);
  const [detailedAppointments, setDetailedAppointments] = useState<
    { doctorName: string; date: string }[]
  >([]);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const appointments = await appointmentService.getPatientAppointments();
      const now = new Date();
      const next6h = new Date(now.getTime() + 6 * 60 * 60 * 1000);

      const upcoming = appointments.filter(
        (appointment) =>
          new Date(appointment.startTime) > now &&
          new Date(appointment.startTime) <= next6h &&
          appointment.status === "confirmată"
      );

      const confirmedFutureAppointments = appointments.filter(
        (a) => new Date(a.startTime) > now && a.status === "confirmată"
      );

      setUpcomingAppointments(confirmedFutureAppointments.length);
      setPastAppointments(
        appointments.filter((a) => new Date(a.startTime) < now).length
      );

      if (upcoming.length > 0) {
        setHasUpcoming24h(true);

        const diffMs =
          new Date(upcoming[0].startTime).getTime() - now.getTime();
        const diffH = Math.floor(diffMs / (1000 * 60 * 60));
        const diffM = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

        setCountdownText(`Mai sunt ${diffH}h și ${diffM}m până la programare.`);
      } else {
        setHasUpcoming24h(false);
        setCountdownText(null);
      }

      const detailed = await Promise.all(
        confirmedFutureAppointments.map(async (a) => {
          return {
            doctorName: a.doctorId
              ? `${a.doctorId.firstName} ${a.doctorId.lastName}`
              : "Necunoscut",
            date: new Date(a.startTime).toLocaleString("ro-RO", {
              dateStyle: "medium",
              timeStyle: "short",
            }),
          };
        })
      );

      setDetailedAppointments(detailed);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      errorToast("Eroare la încărcarea programărilor");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const { user } = useAuth();
  const [countdownText, setCountdownText] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="patients"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="container mx-auto px-4 py-8 min-h-screen"
      >
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <div className="border border-yellow-300 bg-yellow-100 text-yellow-900 rounded-md p-4 text-sm">
              <strong>Atenție:</strong> Contul tău nu este complet activat. Te
              rugăm să confirmi adresa de email și să încarci o fotografie cu
              actul de identitate pentru a accesa toate funcționalitățile.
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">
              Bun venit, {user?.firstName} {user?.lastName}!
            </h1>
            <p className="text-muted-foreground mt-2">
              Aici poți vedea un rezumat al activității tale medicale
            </p>
          </div>
          {hasUpcoming24h && (
            <div className="mt-6 border border-destructive/30 rounded-2xl p-6 shadow-lg bg-background mb-8">
              <h2 className="text-xl font-semibold text-destructive mb-2 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                Te așteptăm la clinică!
              </h2>
              <p className="text-sm text-destructive mb-2">
                Ai o programare în următoarele <strong>6 de ore</strong>. Te
                rugăm să fii prezent la timp.
              </p>
              {countdownText && (
                <p className="text-sm font-medium text-foreground mb-6">
                  ⏳ {countdownText}
                </p>
              )}
              <div className="w-full h-[450px] rounded-xl overflow-hidden ring-2 ring-destructive/20">
                <iframe
                  title="Locație clinică"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2714.3920131234556!2d27.572124076470525!3d47.16485942192825!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40cafb4c17e7b141%3A0xc4a088cb7465e46e!2sSpitalul%20Clinic%20de%20Urgenta%20%22Sf.%20Spiridon%22%20Iasi!5e0!3m2!1sro!2sro!4v1714048918292!5m2!1sro!2sro"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </div>
          )}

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
                <div className="text-2xl font-bold text-primary">
                  {medicationsCount}
                </div>

                <p className="text-xs text-muted-foreground">
                  Medicamente active
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="hidden sm:block mt-10 max-w-7xl mx-auto">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Următoarele programări
            </h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Specializare</TableHead>
                  <TableHead>Data programării</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {detailedAppointments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground"
                    >
                      Nicio programare viitoare.
                    </TableCell>
                  </TableRow>
                ) : (
                  detailedAppointments.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>
                              {item?.doctorName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span>{item?.doctorName}</span>
                        </div>
                      </TableCell>
                      <TableCell>Medic de familie</TableCell>

                      <TableCell>{item?.date}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-right text-sm text-muted-foreground"
                  >
                    {detailedAppointments.length} programări viitoare
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PatientDashboard;
