import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Send, 
  Plus, 
  MessageSquare, 
  Trash2, 
  CheckSquare,
  Loader2
} from "lucide-react";
import type { Conversation, Message, Theme, ActionItem } from "@/lib/types";

interface ConversationWithDetails extends Conversation {
  messages?: Message[];
  themes?: Theme[];
  actionItems?: ActionItem[];
}

export default function Chat() {
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedContent, setStreamedContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data: conversations = [], isLoading: loadingConversations } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  const { data: currentConversation, isLoading: loadingMessages } = useQuery<ConversationWithDetails>({
    queryKey: ["/api/conversations", selectedConversationId],
    enabled: !!selectedConversationId,
  });

  const createConversationMutation = useMutation({
    mutationFn: async (): Promise<Conversation> => {
      const res = await apiRequest("POST", "/api/conversations", { title: "New Chat" });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setSelectedConversationId(data.id);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create conversation", variant: "destructive" });
    },
  });

  const deleteConversationMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/conversations/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      if (selectedConversationId) {
        setSelectedConversationId(null);
      }
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete conversation", variant: "destructive" });
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentConversation?.messages, streamedContent]);

  useEffect(() => {
    if (conversations.length > 0 && !selectedConversationId) {
      setSelectedConversationId(conversations[0].id);
    }
  }, [conversations, selectedConversationId]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !selectedConversationId || isStreaming) return;

    const userMessage = inputValue.trim();
    setInputValue("");
    setIsStreaming(true);
    setStreamedContent("");

    queryClient.setQueryData<ConversationWithDetails>(
      ["/api/conversations", selectedConversationId],
      (old) => ({
        ...old!,
        messages: [
          ...(old?.messages || []),
          {
            id: Date.now(),
            conversationId: selectedConversationId,
            role: "user" as const,
            content: userMessage,
            createdAt: new Date().toISOString(),
          },
        ],
      })
    );

    try {
      const response = await fetch(`/api/conversations/${selectedConversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMessage }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  fullContent += data.content;
                  setStreamedContent(fullContent);
                }
                if (data.done) {
                  queryClient.invalidateQueries({ queryKey: ["/api/conversations", selectedConversationId] });
                }
              } catch (e) {
                // Skip invalid JSON
              }
            }
          }
        }
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to send message", variant: "destructive" });
    } finally {
      setIsStreaming(false);
      setStreamedContent("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="container mx-auto flex h-[calc(100vh-3.5rem)] max-w-6xl gap-6 p-6">
      <div className="w-64 shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-muted-foreground">Conversations</h2>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => createConversationMutation.mutate()}
            disabled={createConversationMutation.isPending}
            data-testid="button-new-chat"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <ScrollArea className="h-[calc(100vh-10rem)]">
          <div className="space-y-1 pr-2">
            {loadingConversations ? (
              <>
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </>
            ) : conversations.length === 0 ? (
              <div className="py-8 text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">No conversations yet</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => createConversationMutation.mutate()}
                  data-testid="button-start-first-chat"
                >
                  Start your first chat
                </Button>
              </div>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.id}
                  className={`group flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover-elevate cursor-pointer ${
                    selectedConversationId === conv.id ? "bg-accent" : ""
                  }`}
                  onClick={() => setSelectedConversationId(conv.id)}
                  data-testid={`conversation-${conv.id}`}
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="flex-1 truncate">{conv.title}</span>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 opacity-0 group-hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConversationMutation.mutate(conv.id);
                    }}
                    data-testid={`button-delete-conversation-${conv.id}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      <div className="flex flex-1 flex-col rounded-xl border bg-card">
        {!selectedConversationId ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/30" />
              <h3 className="mt-4 text-lg font-medium">Select a conversation</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Choose an existing chat or start a new one
              </p>
            </div>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 p-6">
              <div className="space-y-6">
                {loadingMessages ? (
                  <div className="space-y-4">
                    <Skeleton className="ml-auto h-16 w-2/3" />
                    <Skeleton className="h-24 w-3/4" />
                  </div>
                ) : (
                  <>
                    {currentConversation?.messages?.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-2xl rounded-2xl px-4 py-3 ${
                            msg.role === "user"
                              ? "bg-primary text-primary-foreground max-w-lg"
                              : "bg-muted"
                          }`}
                          data-testid={`message-${msg.id}`}
                        >
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      </div>
                    ))}

                    {isStreaming && streamedContent && (
                      <div className="flex justify-start">
                        <div className="max-w-2xl rounded-2xl bg-muted px-4 py-3">
                          <p className="text-sm whitespace-pre-wrap">{streamedContent}</p>
                        </div>
                      </div>
                    )}

                    {isStreaming && !streamedContent && (
                      <div className="flex justify-start">
                        <div className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-3">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="text-sm text-muted-foreground">Thinking...</span>
                        </div>
                      </div>
                    )}
                  </>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {currentConversation?.themes && currentConversation.themes.length > 0 && (
              <div className="border-t px-6 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-muted-foreground">Themes:</span>
                  {currentConversation.themes.slice(0, 5).map((theme) => (
                    <Badge key={theme.id} variant="secondary" className="text-xs">
                      {theme.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {currentConversation?.actionItems && currentConversation.actionItems.length > 0 && (
              <div className="border-t px-6 py-3">
                <div className="space-y-2">
                  <span className="text-xs text-muted-foreground">Action Items:</span>
                  {currentConversation.actionItems.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 rounded-lg border bg-background p-2"
                    >
                      <CheckSquare className="h-4 w-4 text-muted-foreground" />
                      <span className="flex-1 text-sm">{item.title}</span>
                      <Badge
                        variant={item.status === "done" ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {item.status.replace("_", " ")}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t p-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask about your work..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyPress}
                  disabled={isStreaming}
                  className="h-12 rounded-full px-6"
                  data-testid="input-chat-message"
                />
                <Button
                  size="icon"
                  className="h-12 w-12 shrink-0 rounded-full"
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isStreaming}
                  data-testid="button-send-message"
                >
                  {isStreaming ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
