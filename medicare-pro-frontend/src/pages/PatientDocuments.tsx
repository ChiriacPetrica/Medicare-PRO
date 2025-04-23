import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Eye, Loader } from "lucide-react";
import { errorToast } from "../components/ui/custom-toast";

const PatientDocuments = ({ userId }: { userId: string }) => {
  const [files, setFiles] = useState<
    Array<{ filename: string; uploadDate: string }>
  >([]);
  const [loadingFile, setLoadingFile] = useState<string | null>(null);
  const token = localStorage.getItem("token");
  const [loadingInitialData, setLoadingInitialData] = useState(true);
  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/doctor/documents/${userId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setFiles(res.data || []);
      } catch (error) {
        errorToast("Eroare la încărcarea fișierelor pacientului");
      } finally {
        setLoadingInitialData(false);
      }
    };
    fetchFiles();
  }, [userId]);

  const handleOpenFile = async (filename: string) => {
    const url = `http://localhost:5000/api/doctor/medical-record/download/${filename}`;
    setLoadingFile(filename);

    try {
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });

      const blob = new Blob([response.data]);
      const blobUrl = window.URL.createObjectURL(blob);
      window.open(blobUrl, "_blank");
    } catch (error) {
      errorToast("Eroare la deschiderea fișierului");
    } finally {
      setLoadingFile(null);
    }
  };

  return (
    <div className="h-screen bg-background overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        {loadingInitialData ? (
          <div className="flex justify-center items-center h-64">
            <Loader className="h-6 w-6 animate-spin text-primary" />
            <span className="ml-2 text-sm text-muted-foreground">
              Se încarcă documente medicale...
            </span>
          </div>
        ) : (
          <Card>
            <CardContent className="py-6">
              {files.length === 0 ? (
                <p className="text-center text-muted-foreground">
                  Nu există fișiere încărcate.
                </p>
              ) : (
                <div className="grid gap-2">
                  {files.map((file) => (
                    <div
                      key={file.filename}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{file.filename}</p>
                        <p className="text-sm text-muted-foreground">
                          Încărcat:{" "}
                          {new Date(file.uploadDate).toLocaleDateString(
                            "ro-RO"
                          )}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          className="flex items-center gap-2"
                          onClick={() => handleOpenFile(file.filename)}
                          disabled={loadingFile === file.filename}
                        >
                          {loadingFile === file.filename ? (
                            <>
                              <Loader className="h-4 w-4 animate-spin" />
                              Se încarcă...
                            </>
                          ) : (
                            <>
                              <Eye className="h-4 w-4" />
                              Deschide
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default PatientDocuments;
