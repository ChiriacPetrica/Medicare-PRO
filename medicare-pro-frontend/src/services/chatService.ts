import { api } from "../lib/api";

export type Message = {
  _id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  read: boolean;
};

export const chatService = {
  async fetchMessages(user1Id: string, user2Id: string): Promise<Message[]> {
    const res = await api.get<Message[]>(`/messages/${user1Id}/${user2Id}`);
    return res.data;
  },

  async sendMessage(receiverId: string, content: string): Promise<Message> {
    const res = await api.post<Message>("/messages", {
      receiverId,
      content,
    });
    return res.data;
  },
};
