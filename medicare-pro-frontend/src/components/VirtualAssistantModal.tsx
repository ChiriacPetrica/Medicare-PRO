import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Loader2, Stethoscope } from "lucide-react";
import { motion } from "framer-motion";
// import robotAvatar from "../assets/robot.webp"; // Asigură-te că ai imaginea în /src/assets/

export function VirtualAssistantModal() {
  const [open, setOpen] = useState(false);
  const [symptoms, setSymptoms] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!symptoms.trim()) return;
    setLoading(true);
    setResponse("");

    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: `Ești un doctor virtual. Pe baza simptomelor: "${symptoms}", oferă o cauză probabilă și o recomandare generală, scurt.`,
            },
          ],
          max_tokens: 200,
          temperature: 0.7,
        }),
      });

      const data = await res.json();
      const answer = data.choices?.[0]?.message?.content;
      setResponse(answer);
    } catch (error) {
      setResponse("A apărut o eroare.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Buton plutitor */}
      <Button
        onClick={() => setOpen(true)}
        className="fixed bottom-25 right-15 z-50 rounded-full p-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-xl hover:scale-105 transition"
      >
        <Stethoscope className="w-5 h-5" />
      </Button>

      {/* Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[550px] bg-[#f5faff] dark:bg-[#0f172a] rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
              <img
                src="https://static.vecteezy.com/system/resources/thumbnails/010/265/390/small_2x/cute-3d-robot-say-hello-png.png"
                alt="Sana"
                className="w-8 h-8 rounded-full border shadow-sm"
              />
              Sana – Asistent Virtual
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <Textarea
              placeholder="Scrie simptomele tale aici..."
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              className="min-h-[100px]"
            />

            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#7f5af0] to-[#2cb67d] text-white hover:opacity-90"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Consultă Dr. Sana"
              )}
            </Button>

            {loading && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: 0.5,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
                className="text-sm italic text-gray-600 dark:text-gray-400"
              >
                Doctorul se gândește...
              </motion.p>
            )}

            {response && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex items-start gap-3 mt-2"
              >
                <img
                  src="https://static.vecteezy.com/system/resources/thumbnails/010/265/390/small_2x/cute-3d-robot-say-hello-png.png"
                  alt="Sana avatar"
                  className="w-10 h-10 rounded-full border shadow-sm"
                />
                <div className="bg-[#f0fdf4] dark:bg-[#022c22] text-sm text-gray-900 dark:text-green-100 p-4 rounded-2xl shadow-md max-w-[90%]">
                  <p className="font-semibold text-green-700 dark:text-green-300 mb-1">
                    Sana
                  </p>
                  <p className="whitespace-pre-line leading-relaxed">
                    {response}
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
