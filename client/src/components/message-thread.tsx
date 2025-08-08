import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Message, User } from "@shared/schema";

interface MessageThreadProps {
  helpRequestId: string;
  otherUser?: User;
}

export default function MessageThread({ helpRequestId, otherUser }: MessageThreadProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState("");
  const [ws, setWs] = useState<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["/api/help-requests", helpRequestId, "messages"],
    retry: false,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", "/api/messages", {
        helpRequestId,
        receiverId: otherUser?.id,
        content,
      });
    },
    onSuccess: () => {
      setNewMessage("");
      queryClient.invalidateQueries({
        queryKey: ["/api/help-requests", helpRequestId, "messages"],
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log("WebSocket connected");
      setWs(socket);
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "new_message" && data.helpRequestId === helpRequestId) {
        queryClient.invalidateQueries({
          queryKey: ["/api/help-requests", helpRequestId, "messages"],
        });
      }
    };

    socket.onclose = () => {
      console.log("WebSocket disconnected");
      setWs(null);
    };

    return () => {
      socket.close();
    };
  }, [helpRequestId, queryClient]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    sendMessageMutation.mutate(newMessage);

    // Send WebSocket notification
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: "new_message",
        helpRequestId,
        senderId: user?.id,
        receiverId: otherUser?.id,
      }));
    }
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase();
  };

  const formatTime = (date: Date | string) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-help-text-light">Loading messages...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col" data-testid={`message-thread-${helpRequestId}`}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-poppins">
          {otherUser ? (
            <div className="flex items-center">
              <Avatar className="h-8 w-8 mr-2">
                <AvatarImage src={otherUser.profileImageUrl || ""} alt="User" />
                <AvatarFallback className="bg-help-green text-white text-sm">
                  {getInitials(otherUser.firstName, otherUser.lastName)}
                </AvatarFallback>
              </Avatar>
              <span data-testid={`text-chat-user-${otherUser.id}`}>
                {otherUser.firstName && otherUser.lastName 
                  ? `${otherUser.firstName} ${otherUser.lastName}` 
                  : 'Anonymous User'}
              </span>
            </div>
          ) : (
            "Messages"
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-6 pt-0">
        <div className="flex-1 overflow-y-auto mb-4 space-y-4 max-h-96">
          {messages.length === 0 ? (
            <div className="text-center text-help-text-light py-8" data-testid="text-no-messages">
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map((message: Message) => (
              <div
                key={message.id}
                className={`flex ${message.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                data-testid={`message-${message.id}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.senderId === user?.id
                      ? 'bg-help-green text-white'
                      : 'bg-help-gray text-help-text'
                  }`}
                >
                  <p data-testid={`text-message-content-${message.id}`}>{message.content}</p>
                  <p 
                    className={`text-xs mt-1 ${
                      message.senderId === user?.id ? 'text-green-200' : 'text-help-text-light'
                    }`}
                    data-testid={`text-message-time-${message.id}`}
                  >
                    {formatTime(message.createdAt!)}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className="flex space-x-2" data-testid="form-send-message">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            className="flex-1"
            disabled={sendMessageMutation.isPending}
            data-testid="input-message"
          />
          <Button 
            type="submit" 
            disabled={!newMessage.trim() || sendMessageMutation.isPending}
            className="bg-help-green hover:bg-help-green-dark"
            data-testid="button-send-message"
          >
            <i className="fas fa-paper-plane"></i>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
