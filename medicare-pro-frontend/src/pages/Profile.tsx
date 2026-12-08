import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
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
import {
  Download,
  FileArchive,
  FileText,
  Loader,
  Pencil,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { errorToast, successToast } from "../components/ui/custom-toast";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";

const profileSchema = z.object({
  _id: z.string(),
  email: z.string().email("Invalid email"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  role: z.string(),
  cnp: z.string(),
  avatar: z.string(),
  sex: z.enum(["male", "female"]),
});

const editableMedicalRecordSchema = z.object({
  bloodType: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]),
  weight: z
    .number()
    .min(0, "Weight cannot be negative")
    .max(300, "Weight cannot be more than 300 kg"),
  height: z
    .number()
    .min(0, "Height cannot be negative")
    .max(250, "Height cannot be more than 250 cm"),
  age: z
    .number()
    .min(0, "Age cannot be negative")
    .max(150, "Age looks invalid"),
  allergies: z.string().optional(),
  chronicConditions: z.string().optional(),
  surgeries: z.string().optional(),
  medications: z.string().optional(),
  observations: z.string().optional(),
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
  age: number;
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
  const { user, updateUser } = useAuth();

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
  });

  const handleAvatarUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploadingFile(true);
    try {
      const formData = new FormData();
      formData.append("file", files[0]);

      const response = await api.post("/user/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      updateUser({ ...user, avatar: response.data.url });
      successToast("Avatar updated successfully!");
    } catch (error) {
      errorToast("Error uploading avatar");
    } finally {
      setUploadingFile(false);
    }
  };

  useEffect(() => {
    const loadFullProfile = async () => {
      try {
        const fullUser = await userService.getProfile();
        updateUser(fullUser); // update the global context
      } catch (err) {
        console.error("Error loading full user profile:", err);
      }
    };

    if (!user?.cnp) {
      loadFullProfile();
    }
  }, [updateUser, user?.cnp]);

  useEffect(() => {
    if (user?._id && user.cnp) {
      profileForm.reset({
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        cnp: user.cnp,
        avatar: user.avatar ?? "",
        sex: user.sex ?? "male",
      });
    }
  }, [user, profileForm]);

  const editableMedicalRecordForm = useForm<EditableMedicalRecordFormData>({
    resolver: zodResolver(editableMedicalRecordSchema),
    defaultValues: {
      bloodType: "O+",
      weight: 0,
      height: 0,
      age: medicalRecord?.age || 0,
      allergies: "",
      chronicConditions: "",
      surgeries: "",
      medications: "",
      observations: "",
    },
  });
  useEffect(() => {
    const loadMedicalRecord = async () => {
      try {
        const response = await api.get("/user/medical-record");

        if (response.data) {
          setMedicalRecord(response.data);

          editableMedicalRecordForm.reset({
            bloodType: response.data.bloodType || "O+",
            weight: response.data.weight || 0,
            height: response.data.height || 0,
            age: response.data.age || 0,
            allergies: response.data.allergies?.join(", ") || "",
            chronicConditions:
              response.data.chronicConditions?.join(", ") || "",
            surgeries: response.data.surgeries?.join(", ") || "",
            medications: response.data.medications?.join(", ") || "",
            observations: response.data.observations || "",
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
      const response = await api.get("/user/medical-record/files");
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

  const onSubmit: SubmitHandler<ProfileFormData> = (data) => {
    setPendingProfileData(data);
    setShowProfileConfirm(true);
  };
  const confirmProfileSubmit = async () => {
    if (!pendingProfileData) return;
    setIsLoading(true);
    try {
      await userService.updateProfile(pendingProfileData);

      const updatedProfile = await userService.getProfile();
      updateUser(updatedProfile); // <-- asta e cheia

      successToast("Profile updated successfully!");
    } catch (err) {
      console.error("Error updating profile:", err);
      errorToast("An error occurred while updating the profile");
    } finally {
      setIsLoading(false);
      setShowProfileConfirm(false);
    }
  };

  const onEditableMedicalRecordSubmit: SubmitHandler<
    EditableMedicalRecordFormData
  > = (data) => {
    setPendingMedicalData(data);
    setShowMedicalConfirm(true);
  };
  const confirmMedicalSubmit = async () => {
    if (!pendingMedicalData) return;
    setIsLoading(true);
    try {
      await api.put("/user/medical-record", pendingMedicalData);
      successToast("Medical data updated successfully!");
    } catch (err) {
      console.error("Error updating medical record:", err);
      errorToast("An error occurred while updating the medical data");
    } finally {
      setIsLoading(false);
      setShowMedicalConfirm(false);
    }
  };

  const [loadingPDF, setLoadingPDF] = useState(false);

  const handleDownloadPDF = async () => {
    setLoadingPDF(true);
    try {
      const response = await api.get("/user/medical-record/pdf", {
        responseType: "blob",
      });

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "medical-record.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading medical record:", error);
      errorToast("Error downloading medical record");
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

      const response = await api.post("/user/medical-record/pdf", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMedicalFiles((prev) => [
        ...prev,
        {
          filename: response.data.filename,
          uploadDate: new Date().toISOString(),
        },
      ]);

      successToast("File uploaded successfully!");
      loadMedicalFiles();
    } catch (error) {
      console.error("Error uploading file:", error);
      errorToast("Error uploading file");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDownloadFile = async (filename: string) => {
    try {
      const response = await api.get(
        `/user/medical-record/download/${filename}`,
        {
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
      errorToast("Error downloading file");
    }
  };

  const confirmDeleteFile = async () => {
    if (!fileToDelete) return;
    try {
      await api.delete(`/user/medical-record/${fileToDelete}`);

      setMedicalFiles((prev) =>
        prev.filter((file) => file.filename !== fileToDelete)
      );
      successToast("File deleted successfully!");
    } catch (error) {
      console.error(error);
      errorToast("Error deleting file");
    } finally {
      setShowDeleteConfirm(false);
      setFileToDelete(null);
    }
  };

  const [showProfileConfirm, setShowProfileConfirm] = useState(false);
  const [pendingProfileData, setPendingProfileData] =
    useState<ProfileFormData | null>(null);
  const [showMedicalConfirm, setShowMedicalConfirm] = useState(false);
  const [pendingMedicalData, setPendingMedicalData] =
    useState<EditableMedicalRecordFormData | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState("desc");

  if (!user?.cnp) {
    return null;
  }
  return (
    <div className="h-screen bg-background">
      <div className="max-w-4xl mx-auto">
        <Toaster />
        {/* <h1 className="text-3xl font-bold my-6 text-center">Profilul meu</h1> */}
        <Tabs defaultValue="profile" className="w-full">
          <TabsList
            className={`w-full gap-2 no-scrollbar ${
              isDoctor ? "flex justify-center" : "sm:grid sm:grid-cols-3"
            }`}
          >
            <TabsTrigger
              value="profile"
              className={`flex items-center justify-center gap-1 text-sm px-2 sm:px-4 py-2 whitespace-nowrap min-w-0 truncate data-[state=active]:bg-primary data-[state=active]:text-primary-foreground ${
                isDoctor ? "w-full" : ""
              }`}
            >
              <User className="h-4 w-4 shrink-0" />
              <span className="truncate">Profile</span>
            </TabsTrigger>

            {!isDoctor && (
              <>
                <TabsTrigger
                  value="medical"
                  className="flex items-center justify-center gap-1 text-sm px-2 sm:px-4 py-2 whitespace-nowrap min-w-0 truncate data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">Medical record</span>
                </TabsTrigger>

                <TabsTrigger
                  value="documents"
                  className="flex items-center justify-center gap-1 text-sm px-2 sm:px-4 py-2 whitespace-nowrap min-w-0 truncate data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  <FileArchive className="h-4 w-4 shrink-0" />
                  <span className="truncate">Documents</span>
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
                  <div className="flex flex-col justify-center items-center gap-4 mb-6">
                    <p className="font-semibold">Profile picture </p>
                    <div className="relative group">
                      <Avatar className="h-24 w-24 border-2 border-gray-300">
                        {user?.avatar ? (
                          <AvatarImage src={user.avatar} />
                        ) : (
                          <AvatarFallback className="text-2xl">
                            {`${user?.firstName[0]}${user?.lastName[0]}`}
                          </AvatarFallback>
                        )}
                      </Avatar>
                      <div
                        onClick={() =>
                          document.getElementById("avatar-upload")?.click()
                        }
                        className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                      >
                        <Pencil className="h-6 w-6 text-white" />
                      </div>
                      <input
                        id="avatar-upload"
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleAvatarUpload}
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First name</Label>
                      <Input {...profileForm.register("firstName")} />
                      {profileForm.formState.errors.firstName && (
                        <p className="text-sm text-red-500">
                          {profileForm.formState.errors.firstName.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last name</Label>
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
                  <div className="space-y-2">
                    <Label>New password</Label>
                    <Input />
                  </div>
                  <div className="space-y-2">
                    <Label>Confirm new password</Label>
                    <Input />
                  </div>

                  {!isDoctor && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="cnp">CNP</Label>
                          <Input {...profileForm.register("cnp")} disabled />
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
                              <SelectValue placeholder="Select sex" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="male">Male</SelectItem>
                              <SelectItem value="female">Female</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </>
                  )}

                  <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading ? "Saving..." : "Save changes"}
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
                    <h2 className="text-xl font-semibold">Medical record</h2>
                    <Button
                      onClick={handleDownloadPDF}
                      variant="default"
                      disabled={loadingPDF}
                      className="flex items-center gap-2"
                    >
                      {loadingPDF ? (
                        <>
                          <Loader className="h-4 w-4 animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4 animate-pulse" />
                          Download PDF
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="bloodType">Blood type</Label>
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
                            <SelectValue placeholder="Select blood type" />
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
                        <Label htmlFor="weight">Weight (kg)</Label>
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="height">Height (cm)</Label>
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
                        <Label htmlFor="age">Age</Label>
                        <Input
                          type="number"
                          {...editableMedicalRecordForm.register("age", {
                            valueAsNumber: true,
                          })}
                        />
                        {editableMedicalRecordForm.formState.errors.age && (
                          <p className="text-sm text-red-500">
                            {
                              editableMedicalRecordForm.formState.errors.age
                                .message
                            }
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="allergies">Allergies</Label>
                      <Input
                        value={medicalRecord?.allergies?.join(", ") || "N/A"}
                        disabled
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="chronicConditions">
                        Chronic conditions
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
                        Surgeries
                      </Label>
                      <Input
                        value={medicalRecord?.surgeries?.join(", ") || "N/A"}
                        disabled
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="medications">Medications</Label>
                      <Input
                        value={medicalRecord?.medications?.join(", ") || "N/A"}
                        disabled
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="observations">Notes</Label>
                      <Input
                        value={medicalRecord?.observations || "N/A"}
                        disabled
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastUpdated">
                        Last updated:{" "}
                        {medicalRecord?.lastUpdated
                          ? new Date(
                              medicalRecord.lastUpdated
                            ).toLocaleDateString()
                          : "N/A"}
                      </Label>
                    </div>

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full"
                    >
                      {isLoading ? "Saving..." : "Save changes"}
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
                        Medical documents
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
                          className="cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90 text-center px-4 py-2 rounded-md"
                        >
                          <Upload className="h-4 w-4 animate-pulse" />
                          {uploadingFile ? "Uploading..." : "Upload document"}
                        </Label>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {medicalFiles.length === 0 ? (
                        <p className="text-muted-foreground text-center py-4">
                          No documents uploaded
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 gap-2">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                            <Select
                              value={sortOrder}
                              onValueChange={setSortOrder}
                            >
                              <SelectTrigger className="w-[200px]">
                                <SelectValue placeholder="Sort by date" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="desc">
                                  Newest first
                                </SelectItem>
                                <SelectItem value="asc">
                                  Oldest first
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {[...medicalFiles]
                            .sort((a, b) => {
                              const dateA = new Date(a.uploadDate);
                              const dateB = new Date(b.uploadDate);
                              return sortOrder === "asc"
                                ? dateA.getTime() - dateB.getTime()
                                : dateB.getTime() - dateA.getTime();
                            })
                            .map((file) => (
                              <div
                                key={file.filename}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border rounded-xl shadow-sm bg-white dark:bg-[#0f172a] hover:shadow-md transition-all duration-200"
                              >
                                <div className="flex flex-col gap-1">
                                  <p className="font-semibold text-gray-800 dark:text-white break-all">
                                    📄 {file.filename}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    Uploaded:{" "}
                                    {new Date(
                                      file.uploadDate
                                    ).toLocaleDateString("en-GB")}
                                  </p>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                                  <Button
                                    variant="outline"
                                    className="w-full sm:w-auto flex items-center gap-2"
                                    onClick={() =>
                                      handleDownloadFile(file.filename)
                                    }
                                  >
                                    <Download className="h-4 w-4" />
                                    Download
                                  </Button>

                                  <Button
                                    variant="destructive"
                                    className="w-full sm:w-auto flex items-center gap-2"
                                    onClick={() => {
                                      setFileToDelete(file.filename);
                                      setShowDeleteConfirm(true);
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    Delete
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
        <Dialog open={showProfileConfirm} onOpenChange={setShowProfileConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm save</DialogTitle>
              <DialogDescription>
                Are you sure you want to save the changes to your
                profile?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowProfileConfirm(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button onClick={confirmProfileSubmit} disabled={isLoading}>
                {isLoading ? "Saving..." : "Confirm"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog open={showMedicalConfirm} onOpenChange={setShowMedicalConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm changes</DialogTitle>
              <DialogDescription>
                Are you sure you want to save the changes to the medical
                record?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowMedicalConfirm(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button onClick={confirmMedicalSubmit} disabled={isLoading}>
                {isLoading ? "Saving..." : "Confirm"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm deletion</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete the file <strong>{fileToDelete}</strong>?
                This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </Button>
              <Button variant="destructive" onClick={confirmDeleteFile}>
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Profile;
