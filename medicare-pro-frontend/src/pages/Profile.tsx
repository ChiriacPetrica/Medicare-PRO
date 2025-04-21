import { useState, useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent } from "../components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Label } from "../components/ui/label";
import { userService } from "../services/user";
import { useAuth } from "../context/AuthContext";
import { Toaster } from "../components/ui/sonner";
import { Download, Loader, Trash2 } from "lucide-react";
import axios from "axios";
import { errorToast, successToast } from "../components/ui/custom-toast";

const profileSchema = z.object({
  _id: z.string(),
  email: z.string().email("Email invalid"),
  firstName: z.string().min(1, "Numele este obligatoriu"),
  lastName: z.string().min(1, "Prenumele este obligatoriu"),
  role: z.string(),
  age: z
    .number({ required_error: "Vârsta este obligatorie" })
    .min(14, "Trebuie să ai cel puțin 14 ani pentru a te înregistra")
    .max(150, "Vârsta pare invalidă"),
  cnp: z.string(),
  avatar: z.string(),
  sex: z.enum(["male", "female"]),
});

const editableMedicalRecordSchema = z.object({
  bloodType: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]),
  weight: z
    .number()
    .min(0, "Greutatea nu poate fi negativă")
    .max(300, "Greutatea nu poate fi mai mare de 300 kg"),
  height: z
    .number()
    .min(0, "Înălțimea nu poate fi negativă")
    .max(250, "Înălțimea nu poate fi mai mare de 250 cm"),
});

type ProfileFormData = z.infer<typeof profileSchema>;
type EditableMedicalRecordFormData = z.infer<
  typeof editableMedicalRecordSchema
>;

// Define the full medical record type
interface MedicalRecordFormData {
  _id?: string;
  userId?: string;
  bloodType: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  weight: number;
  height: number;
  allergies: string[];
  chronicConditions: string[];
  surgeries: string[];
  medications: string[];
  observations: string;
  lastUpdated?: string;
}

const Profile = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [medicalFiles, setMedicalFiles] = useState<
    Array<{ filename: string; uploadDate: string }>
  >([]);
  const [medicalRecord, setMedicalRecord] =
    useState<MedicalRecordFormData | null>(null);
  const isDoctor = user?.role === "doctor";

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      _id: user?._id || "",
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      role: user?.role || "",
      age: user?.age || 0,
      cnp: user?.cnp || "",
      avatar: user?.avatar || "",
      sex: user?.sex || "male",
    },
  });

  const editableMedicalRecordForm = useForm<EditableMedicalRecordFormData>({
    resolver: zodResolver(editableMedicalRecordSchema),
    defaultValues: {
      bloodType: medicalRecord?.bloodType || "O+",
      weight: medicalRecord?.weight || 0,
      height: medicalRecord?.height || 0,
    },
  });
  const token = localStorage.getItem("token");
  useEffect(() => {
    const loadMedicalRecord = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/user/medical-record",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data) {
          setMedicalRecord(response.data);

          editableMedicalRecordForm.reset({
            bloodType: response.data.bloodType || "O+",
            weight: response.data.weight || 0,
            height: response.data.height || 0,
          });
        }
      } catch (error) {
        console.error("Error loading medical record:", error);
      }
    };

    if (!isDoctor) {
      loadMedicalRecord();
    }
  }, [isDoctor, editableMedicalRecordForm]);

  const loadMedicalFiles = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/user/medical-record/files",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setMedicalFiles(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error loading medical files:", error);
      setMedicalFiles([]);
    }
  };

  useEffect(() => {
    if (!isDoctor) {
      loadMedicalFiles();
    }
  }, [isDoctor]);

  const onSubmit: SubmitHandler<ProfileFormData> = async (data) => {
    try {
      await userService.updateProfile(data);
      successToast("Profilul a fost actualizat cu succes!");
    } catch (err) {
      console.error("Error updating profile:", err);
      errorToast("A apărut o eroare la actualizarea profilului");
    }
  };

  const onEditableMedicalRecordSubmit: SubmitHandler<
    EditableMedicalRecordFormData
  > = async (data) => {
    setIsLoading(true);
    try {
      await axios.put("http://localhost:5000/api/user/medical-record", data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      successToast("Datele medicale au fost actualizate cu succes!");
    } catch (err) {
      console.error("Error updating medical record:", err);
      errorToast("A apărut o eroare la actualizarea datelor medicale");
    } finally {
      setIsLoading(false);
    }
  };
  const [loadingPDF, setLoadingPDF] = useState(false);

  const handleDownloadPDF = async () => {
    setLoadingPDF(true);
    try {
      const response = await axios.get(
        "http://localhost:5000/api/user/medical-record/pdf",
        {
          responseType: "blob",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "fisa-medicala.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Eroare la descărcarea fișei medicale:", error);
      errorToast("Eroare la descărcarea fișei medicale");
    } finally {
      setLoadingPDF(false);
    }
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploadingFile(true);
    try {
      const formData = new FormData();
      formData.append("file", files[0]);

      const response = await axios.post(
        "http://localhost:5000/api/user/medical-record/pdf",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setMedicalFiles((prev) => [
        ...prev,
        {
          filename: response.data.filename,
          uploadDate: new Date().toISOString(),
        },
      ]);

      successToast("Fișier încărcat cu succes!");
      loadMedicalFiles();
    } catch (error) {
      console.error("Error uploading file:", error);
      errorToast("Eroare la încărcarea fișierului");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDownloadFile = async (filename: string) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/user/medical-record/download/${filename}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error downloading file:", error);
      errorToast("Eroare la descărcarea fișierului");
    }
  };

  const handleDeleteFile = async (filename: string) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/user/medical-record/${filename}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setMedicalFiles((prev) =>
        prev.filter((file) => file.filename !== filename)
      );
      successToast("Fișier șters cu succes!");
    } catch (error) {
      console.error("Error deleting file:", error);
      errorToast("Eroare la ștergerea fișierului");
    }
  };

  return (
    <div className="h-screen bg-background p-4 outline overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <Toaster />
        <h1 className="text-3xl font-bold mb-6 text-center">Profilul meu</h1>
        <Tabs defaultValue="profile" className="w-full">
          <TabsList
            className={`grid w-full ${
              isDoctor ? "grid-cols-1" : "grid-cols-3"
            }`}
          >
            <TabsTrigger
              value="profile"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              Informatii personale
            </TabsTrigger>
            {!isDoctor && (
              <>
                <TabsTrigger
                  value="medical"
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  Dosar medical
                </TabsTrigger>
                <TabsTrigger
                  value="documents"
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  Documente medicale
                </TabsTrigger>
              </>
            )}
          </TabsList>
          <TabsContent value="profile">
            <Card>
              <CardContent>
                <form
                  onSubmit={profileForm.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">Nume</Label>
                      <Input {...profileForm.register("firstName")} />
                      {profileForm.formState.errors.firstName && (
                        <p className="text-sm text-red-500">
                          {profileForm.formState.errors.firstName.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Prenume</Label>
                      <Input {...profileForm.register("lastName")} />
                      {profileForm.formState.errors.lastName && (
                        <p className="text-sm text-red-500">
                          {profileForm.formState.errors.lastName.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input {...profileForm.register("email")} />
                    {profileForm.formState.errors.email && (
                      <p className="text-sm text-red-500">
                        {profileForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="age">Vârstă</Label>
                      <Input
                        type="number"
                        {...profileForm.register("age", {
                          valueAsNumber: true,
                        })}
                      />
                      {profileForm.formState.errors.age && (
                        <p className="text-sm text-red-500">
                          {profileForm.formState.errors.age.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cnp">CNP</Label>
                      <Input {...profileForm.register("cnp")} disabled />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sex">Sex</Label>
                    <Select
                      value={profileForm.watch("sex")}
                      onValueChange={(value: "male" | "female") =>
                        profileForm.setValue("sex", value)
                      }
                      disabled
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selectează sexul" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Masculin</SelectItem>
                        <SelectItem value="female">Feminin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading ? "Se salvează..." : "Salvează Modificările"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
          {!isDoctor && (
            <TabsContent value="medical">
              <Card>
                <CardContent>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Fișă Medicală</h2>
                    <Button
                      onClick={handleDownloadPDF}
                      variant="outline"
                      disabled={loadingPDF}
                      className="flex items-center gap-2"
                    >
                      {loadingPDF ? (
                        <>
                          <Loader className="h-4 w-4 animate-spin" />
                          Se descarcă...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4" />
                          Descarcă PDF
                        </>
                      )}
                    </Button>
                  </div>
                  <form
                    onSubmit={editableMedicalRecordForm.handleSubmit(
                      onEditableMedicalRecordSubmit
                    )}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="bloodType">Grupa de sânge</Label>
                        <Select
                          value={editableMedicalRecordForm.watch("bloodType")}
                          onValueChange={(value) =>
                            editableMedicalRecordForm.setValue(
                              "bloodType",
                              value as
                                | "A+"
                                | "A-"
                                | "B+"
                                | "B-"
                                | "AB+"
                                | "AB-"
                                | "O+"
                                | "O-"
                            )
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selectează grupa de sânge" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="A+">A+</SelectItem>
                            <SelectItem value="A-">A-</SelectItem>
                            <SelectItem value="B+">B+</SelectItem>
                            <SelectItem value="B-">B-</SelectItem>
                            <SelectItem value="AB+">AB+</SelectItem>
                            <SelectItem value="AB-">AB-</SelectItem>
                            <SelectItem value="O+">O+</SelectItem>
                            <SelectItem value="O-">O-</SelectItem>
                          </SelectContent>
                        </Select>
                        {editableMedicalRecordForm.formState.errors
                          .bloodType && (
                          <p className="text-sm text-red-500">
                            {
                              editableMedicalRecordForm.formState.errors
                                .bloodType.message
                            }
                          </p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="weight">Greutate (kg)</Label>
                        <Input
                          type="number"
                          {...editableMedicalRecordForm.register("weight", {
                            valueAsNumber: true,
                          })}
                        />
                        {editableMedicalRecordForm.formState.errors.weight && (
                          <p className="text-sm text-red-500">
                            {
                              editableMedicalRecordForm.formState.errors.weight
                                .message
                            }
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="height">Înălțime (cm)</Label>
                        <Input
                          type="number"
                          {...editableMedicalRecordForm.register("height", {
                            valueAsNumber: true,
                          })}
                        />
                        {editableMedicalRecordForm.formState.errors.height && (
                          <p className="text-sm text-red-500">
                            {
                              editableMedicalRecordForm.formState.errors.height
                                .message
                            }
                          </p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastUpdated">Ultima actualizare</Label>
                        <Input
                          value={
                            medicalRecord?.lastUpdated
                              ? new Date(
                                  medicalRecord.lastUpdated
                                ).toLocaleDateString()
                              : "N/A"
                          }
                          disabled
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="allergies">Alergii</Label>
                      <Input
                        value={medicalRecord?.allergies?.join(", ") || "N/A"}
                        disabled
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="chronicConditions">
                        Afecțiuni cronice
                      </Label>
                      <Input
                        value={
                          medicalRecord?.chronicConditions?.join(", ") || "N/A"
                        }
                        disabled
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="surgeries">
                        Intervenții chirurgicale
                      </Label>
                      <Input
                        value={medicalRecord?.surgeries?.join(", ") || "N/A"}
                        disabled
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="medications">Medicamente</Label>
                      <Input
                        value={medicalRecord?.medications?.join(", ") || "N/A"}
                        disabled
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="observations">Observații</Label>
                      <Input
                        value={medicalRecord?.observations || "N/A"}
                        disabled
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full"
                    >
                      {isLoading ? "Se salvează..." : "Salvează Modificările"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          )}
          {!isDoctor && (
            <TabsContent value="documents">
              <Card>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-semibold">
                        Documente medicale
                      </h2>
                      <div className="flex items-center gap-2">
                        <Input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handleFileUpload}
                          className="hidden"
                          id="file-upload"
                        />
                        <Label
                          htmlFor="file-upload"
                          className="cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md"
                        >
                          {uploadingFile ? "Se încarcă..." : "Încarcă document"}
                        </Label>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {medicalFiles.length === 0 ? (
                        <p className="text-muted-foreground text-center py-4">
                          Nu există documente încărcate
                        </p>
                      ) : (
                        <div className="grid gap-2">
                          {medicalFiles.map((file) => (
                            <div
                              key={file.filename}
                              className="flex items-center justify-between p-3 border rounded-lg"
                            >
                              <div>
                                <p className="font-medium">{file.filename}</p>
                                <p className="text-sm text-muted-foreground">
                                  Încărcat:{" "}
                                  {new Date(
                                    file.uploadDate
                                  ).toLocaleDateString()}
                                </p>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  onClick={() =>
                                    handleDownloadFile(file.filename)
                                  }
                                >
                                  <Download className="h-4 w-4 mr-2" />
                                  Descarcă
                                </Button>
                                <Button
                                  variant="destructive"
                                  onClick={() =>
                                    handleDeleteFile(file.filename)
                                  }
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Șterge
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
};

export default Profile;
