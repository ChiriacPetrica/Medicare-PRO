import { useNavigate, useParams } from "react-router";
import { useEffect, useState } from "react";
import { ChatBox } from "../../components/Chatbox";
import { useAuth } from "../../context/AuthContext";
import { userService } from "../../services/user";
import { ArrowLeft } from "lucide-react";

export default function PatientChatPage() {
  const { user } = useAuth();
  const { userId } = useParams();
  const [receiver, setReceiver] = useState<any>(null);
  console.log(user);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await userService.getUserById(userId!);
        setReceiver(data);
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    };
    if (userId) fetchUser();
  }, [userId]);
  const navigate = useNavigate();
  if (!user || !receiver)
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-sm text-grey hover:underline mb-4"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> Înapoi
      </button>

      <ChatBox
        currentUserId={user._id || user.id}
        receiverId={receiver._id}
        receiverInfo={{
          _id: receiver._id,
          firstName: receiver.firstName,
          lastName: receiver.lastName,
          avatar: receiver.avatar,
        }}
      />
    </div>
  );
}
