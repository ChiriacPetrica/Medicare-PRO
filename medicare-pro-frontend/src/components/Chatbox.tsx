import { useEffect, useRef, useState } from "react";
import { chatService, Message } from "../services/chatService";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { format } from "date-fns";
import { useAuth } from "../context/AuthContext";

type UserPreview = {
  _id: string;
  firstName: string;
  lastName: string;
  avatar: string;
};

type ChatBoxProps = {
  currentUserId?: string;
  receiverId?: string;
  receiverInfo?: UserPreview;
};

export function ChatBox({
  currentUserId,
  receiverId,
  receiverInfo,
}: ChatBoxProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const { user } = useAuth();

  if (!currentUserId || !receiverId) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        Se încarcă utilizatorii...
      </div>
    );
  }

  const fetchMessages = async () => {
    try {
      const data = await chatService.fetchMessages(currentUserId, receiverId);
      setMessages(data);
      setLoadingMessages(false);
    } catch (err) {
      console.error("Failed to fetch messages", err);
      setLoadingMessages(false);
    }
  };

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    try {
      await chatService.sendMessage(receiverId, newMessage);
      setNewMessage("");
      fetchMessages();
    } catch (err) {
      console.error("Failed to send message", err);
    }
  };

  useEffect(() => {
    if (!currentUserId || !receiverId) return;
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [currentUserId, receiverId]);

  useEffect(() => {
    if (!loadingMessages && messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({
        behavior: isFirstLoad ? "auto" : "smooth",
      });
      setIsFirstLoad(false);
    }
  }, [messages, loadingMessages]);

  if (loadingMessages) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        Se încarcă mesajele...
      </div>
    );
  }

  return (
    <div className="border rounded-xl p-4 w-full bg-sidebar shadow flex flex-col max-h-[85vh]">
      {/* Header cu info */}
      {receiverInfo && (
        <div className="flex items-center gap-3 mb-4 border-b pb-2">
          <Avatar className="border-1 h-12 w-12">
            <AvatarImage src={receiverInfo.avatar} />
            <AvatarFallback>
              {receiverInfo.firstName[0]}
              {receiverInfo.lastName[0]}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-semibold">
              {receiverInfo.firstName} {receiverInfo.lastName}
            </div>
            <div className="text-sm text-muted-foreground">Chat activ</div>
          </div>
        </div>
      )}

      {/* Lista mesaje */}
      <div className="overflow-y-auto flex-1 space-y-3 pr-1 mb-4">
        {messages.map((msg) => {
          const isOwn = msg.senderId === currentUserId;
          return (
            <div
              key={msg._id}
              className={`flex items-end gap-2 ${
                isOwn ? "justify-end" : "justify-start"
              }`}
            >
              {!isOwn && (
                <Avatar className="border-1 h-12 w-12">
                  <AvatarImage src={receiverInfo?.avatar} />
                  <AvatarFallback>
                    {receiverInfo?.firstName[0]}
                    {receiverInfo?.lastName[0]}
                  </AvatarFallback>
                </Avatar>
              )}
              <div
                className={`rounded-xl px-4 py-2 max-w-[75%] text-sm ${
                  isOwn
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-gray-100 text-black rounded-bl-none"
                }`}
              >
                <div>{msg.content}</div>
                <div className="text-[10px] text-right mt-1 opacity-70">
                  {format(new Date(msg.timestamp), "HH:mm")}
                </div>
              </div>
              {isOwn && (
                <Avatar className="border-1 h-12 w-12">
                  <AvatarImage
                    src={user?.avatar}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                  {!user?.avatar && (
                    <AvatarFallback>
                      {user?.firstName[0]}
                      {user?.lastName[0]}
                    </AvatarFallback>
                  )}
                </Avatar>
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <Input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Scrie un mesaj..."
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <Button onClick={handleSend}>Trimite</Button>
      </div>
    </div>
  );
}
