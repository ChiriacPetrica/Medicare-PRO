import { useNavigate, useParams } from "react-router";
import { useEffect, useState } from "react";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../components/ui/tabs";
import EditMedicalRecord from "../pages/EditMedicalRecord";
import PatientDocuments from "../pages/PatientDocuments";
import { Toaster } from "../components/ui/sonner";
import { FileArchive, FileText, ArrowLeft } from "lucide-react";

const PatientPage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [patientName, setPatientName] = useState("");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setPatientName(`${data.firstName} ${data.lastName}`);
      } catch (err) {
        console.error("Eroare la încărcarea numelui pacientului:", err);
      }
    };

    if (userId) fetchPatient();
  }, [userId, token]);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <Toaster />
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Înapoi la pacienți
      </button>
      <h1 className="text-3xl font-bold mb-6 text-center">
        Informații despre pacient:{" "}
        <span className="text-primary">{patientName}</span>
      </h1>

      <Tabs defaultValue="record" className="w-full">
        <TabsList className="grid grid-cols-2 w-full mb-4">
          <TabsTrigger value="record">
            <FileText className="h-4 w-4 shrink-0" />
            Fișă medicală
          </TabsTrigger>
          <TabsTrigger value="documents">
            <FileArchive className="h-4 w-4 shrink-0" />
            <span className="truncate">Documente</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="record">
          {userId && <EditMedicalRecord userId={userId} />}
        </TabsContent>

        <TabsContent value="documents">
          {userId && <PatientDocuments userId={userId} />}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PatientPage;
