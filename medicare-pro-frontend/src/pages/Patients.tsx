import { useEffect, useState } from "react";
import { userService } from "../services/user";
import { useNavigate } from "react-router";
import { formatDistanceToNowStrict, parseISO } from "date-fns";
import { ro } from "date-fns/locale";
import { User } from "../services/auth";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Input } from "../components/ui/input";
import { AnimatePresence, motion } from "framer-motion";

const Patients = () => {
  const [patients, setPatients] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPatients = async () => {
      setLoading(true);
      try {
        const data = await userService.getAllPatients();
        setPatients(data);
      } catch (err) {
        console.error("Error fetching patients:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const filteredPatients = patients.filter((p) =>
    `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase())
  );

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
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Utilizatori înregistrați
              </h1>
              <p className="text-muted-foreground mt-2 text-base">
                Editează și consultă fișele persoanelor care beneficiază de
                îngrijire medicală.
              </p>
            </div>
            <Input
              placeholder="Caută după nume..."
              className="w-full sm:w-80"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <motion.div
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            layout
          >
            {filteredPatients.map((patient, index) => {
              const createdAt = parseISO(patient.createdAt);
              const createdRelative = formatDistanceToNowStrict(createdAt, {
                locale: ro,
                addSuffix: true,
              });

              const sex = patient.sex === "male" ? "Masculin" : "Feminin";

              return (
                <motion.div
                  key={patient._id}
                  onClick={() => navigate(`${patient._id}`)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="group cursor-pointer transition-all hover:shadow-lg hover:border-primary border rounded-xl bg-card p-6 space-y-6 text-left"
                >
                  <div className="flex items-center gap-4">
                    <Avatar className="h-14 w-14">
                      {patient.avatar ? (
                        <AvatarImage
                          src={patient.avatar}
                          alt={`${patient.firstName} ${patient.lastName}`}
                        />
                      ) : (
                        <AvatarFallback className="text-lg border-2">
                          {`${patient.firstName?.[0] ?? ""}${
                            patient.lastName?.[0] ?? ""
                          }`}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        {patient.firstName} {patient.lastName}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Sex: {sex}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Cont creat: {createdRelative}
                      </p>
                    </div>
                  </div>
                  <div className="pl-2 ">
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">
                        Email:
                      </span>{" "}
                      {patient.email}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">CNP:</span>{" "}
                      {patient.cnp}
                    </p>
                    <p className="mt-2 text-sm text-primary font-medium opacity-80 group-hover:opacity-100">
                      Atinge pentru mai multe detalii →
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default Patients;
