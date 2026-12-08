"use client";

import { use, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Skeleton, Card, Empty, Button, Input, Tag, message } from "antd";
import { PageHeader } from "@/components/PageHeader";
import { ErrorState } from "@/components/ErrorState";
import { appApi } from "@/lib/api";
import { usePageTitle } from "@/components/usePageTitle";

export default function CandidateMessagesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const qc = useQueryClient();
  usePageTitle("Сообщения · Кандидат");
  const [selectedConv, setSelectedConv] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["candidate-conversations", id],
    queryFn: () => appApi.getCandidateConversations(id),
  });

  const { data: messagesData, isLoading: msgLoading } = useQuery({
    queryKey: ["candidate-conversation-messages", id, selectedConv],
    queryFn: () => appApi.getConversationMessages(selectedConv!),
    enabled: !!selectedConv,
  });

  const sendMut = useMutation({
    mutationFn: () => appApi.sendMessage(selectedConv!, replyText),
    onSuccess: () => {
      message.success("Отправлено");
      setReplyText("");
      qc.invalidateQueries({ queryKey: ["candidate-conversation-messages", id, selectedConv] });
    },
    onError: () => message.error("Не удалось отправить"),
  });

  const items = data?.items ?? [];
  const messages = (messagesData as unknown as { items?: Array<{ id: string; body: string; author: string; createdAt: string; direction?: string }> })?.items ?? [];

  return (
    <div>
      <PageHeader title="Сообщения" sub={`Кандидат · ${id}`} />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <Skeleton active />
      ) : items.length === 0 ? (
        <Empty description="Нет переписок" />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 16 }}>
          <Card title="Переписки" styles={{ body: { padding: 0 } }}>
            {items.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setSelectedConv(conv.id)}
                style={{
                  padding: "12px 16px",
                  cursor: "pointer",
                  borderBottom: "1px solid #f0f0f0",
                  background: selectedConv === conv.id ? "rgba(107,83,213,.06)" : "transparent",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: 13 }}>{conv.vacancyTitle}</strong>
                  {conv.unreadCount > 0 && <Tag color="purple">{conv.unreadCount}</Tag>}
                </div>
                <div style={{ fontSize: 12, color: "rgba(0,0,0,.45)", marginTop: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {conv.lastMessage}
                </div>
                <div style={{ fontSize: 11, color: "rgba(0,0,0,.35)", marginTop: 2 }}>
                  {new Date(conv.lastMessageAt).toLocaleString("ru-RU")}
                </div>
              </div>
            ))}
          </Card>

          <Card title="Диалог" styles={{ body: { minHeight: 400 } }}>
            {!selectedConv ? (
              <Empty description="Выберите переписку" />
            ) : msgLoading ? (
              <Skeleton active />
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16, maxHeight: 400, overflowY: "auto" }}>
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      style={{
                        alignSelf: msg.direction === "out" ? "flex-end" : "flex-start",
                        maxWidth: "70%",
                        padding: "8px 12px",
                        borderRadius: 12,
                        background: msg.direction === "out" ? "#6B53D5" : "#f0f0f0",
                        color: msg.direction === "out" ? "#fff" : "inherit",
                      }}
                    >
                      <div style={{ fontSize: 13 }}>{msg.body}</div>
                      <div style={{ fontSize: 10, opacity: 0.7, marginTop: 2 }}>
                        {msg.author} · {new Date(msg.createdAt).toLocaleString("ru-RU")}
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <Input.TextArea
                    rows={2}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Введите сообщение…"
                    onPressEnter={() => replyText.trim() && sendMut.mutate()}
                  />
                  <Button type="primary" loading={sendMut.isPending} onClick={() => replyText.trim() && sendMut.mutate()}>
                    Отправить
                  </Button>
                </div>
              </>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
