import { useEffect, useState } from "react";
import axios from "axios";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { medicalRecordSchema } from "../schemas/medicalRecordSchema";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent } from "../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { successToast, errorToast } from "../components/ui/custom-toast";
import { Toaster } from "../components/ui/sonner";
import { Loader } from "lucide-react";

type BloodType = "O+" | "O-" | "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-";

interface MedicalRecordData {
  bloodType: string;
  weight: number;
  height: number;
  allergies: string;
  chronicConditions: string;
  surgeries: string;
  medications: string;
  observations: string;
}

type FormFieldNames =
  | "bloodType"
  | "weight"
  | "height"
  | "allergies"
  | "chronicConditions"
  | "surgeries"
  | "medications"
  | "observations";

const EditMedicalRecord = ({ userId }: { userId: string }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingData, setPendingData] = useState<MedicalRecordData | null>(
    null
  );
  const token = localStorage.getItem("token");

  const form = useForm({
    resolver: zodResolver(medicalRecordSchema),
    defaultValues: {
      bloodType: "O+",
      age: 0,
      weight: 0,
      height: 0,
      allergies: "",
      chronicConditions: "",
      surgeries: "",
      medications: "",
      observations: "",
    },
  });
  const [loadingInitialData, setLoadingInitialData] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const recordRes = await axios.get(
          `http://localhost:5000/api/doctor/medical-record/${userId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        form.reset({
          bloodType: recordRes.data.bloodType,
          age: recordRes.data.age,
          weight: recordRes.data.weight,
          height: recordRes.data.height,
          allergies: recordRes.data.allergies?.join(", ") || "",
          chronicConditions: recordRes.data.chronicConditions?.join(", ") || "",
          surgeries: recordRes.data.surgeries?.join(", ") || "",
          medications: recordRes.data.medications?.join(", ") || "",
          observations: recordRes.data.observations || "",
        });
      } catch (err) {
        console.error("Eroare la încărcare:", err);
      } finally {
        setLoadingInitialData(false);
      }
    };

    if (userId) fetchData();
  }, [userId, token, form]);

  const onSubmit: SubmitHandler<any> = (data) => {
    setPendingData(data);
    setShowConfirm(true);
  };

  const confirmSubmit = async () => {
    if (!pendingData) return;
    setIsLoading(true);
    try {
      const parseField = (field: string) =>
        field
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s.length > 0); // doar valori ne-goale

      await axios.put(
        `http://localhost:5000/api/user/medical-record/${userId}`,
        {
          ...pendingData,
          allergies: parseField(pendingData.allergies),
          chronicConditions: parseField(pendingData.chronicConditions),
          surgeries: parseField(pendingData.surgeries),
          medications: parseField(pendingData.medications),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      successToast("Fișa medicală a fost salvată cu succes!");
    } catch (err) {
      errorToast("Eroare la salvarea fișei medicale");
    } finally {
      setIsLoading(false);
      setShowConfirm(false);
    }
  };

  const fields: [FormFieldNames, string][] = [
    ["allergies", "Alergii"],
    ["chronicConditions", "Afecțiuni cronice"],
    ["surgeries", "Intervenții chirurgicale"],
    ["medications", "Medicamente"],
    ["observations", "Observații"],
  ];

  return (
    <div className="h-screen bg-background overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        {loadingInitialData ? (
          <div className="flex justify-center items-center h-64">
            <Loader className="h-6 w-6 animate-spin text-primary" />
            <span className="ml-2 text-sm text-muted-foreground">
              Se încarcă fișa medicală...
            </span>
          </div>
        ) : (
          <Card>
            <CardContent>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Grupa de sânge</Label>
                    <Select
                      value={form.watch("bloodType") as BloodType}
                      onValueChange={(value: BloodType) =>
                        form.setValue("bloodType", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selectează grupa" />
                      </SelectTrigger>
                      <SelectContent>
                        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                          (type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Greutate (kg)</Label>
                    <Input
                      type="number"
                      {...form.register("weight", { valueAsNumber: true })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Varsta</Label>
                    <Input
                      type="number"
                      {...form.register("age", { valueAsNumber: true })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Înălțime (cm)</Label>
                    <Input
                      type="number"
                      {...form.register("height", { valueAsNumber: true })}
                    />
                  </div>
                </div>
                {fields.map(([name, label]) => (
                  <div key={name} className="space-y-2">
                    <Label>{label}</Label>
                    <Input {...form.register(name)} />
                  </div>
                ))}
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? "Se salvează..." : "Salvează fișa medicală"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
        <Toaster />
        <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirmare salvare</DialogTitle>
              <DialogDescription>
                Ești sigur că dorești să salvezi modificările?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowConfirm(false)}
                disabled={isLoading}
              >
                Anulează
              </Button>
              <Button onClick={confirmSubmit} disabled={isLoading}>
                {isLoading ? "Se salvează..." : "Confirmă"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>{" "}
      </div>
    </div>
  );
};

export default EditMedicalRecord;
