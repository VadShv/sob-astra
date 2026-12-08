"use client";

import { use, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Skeleton, Table, Button, Tag, Popconfirm, Select, Avatar, message, Space } from "antd";
import type { ColumnsType } from "antd/es/table";
import { PageHeader } from "@/components/PageHeader";
import { ErrorState } from "@/components/ErrorState";
import { appApi } from "@/lib/api";
import { usePageTitle } from "@/components/usePageTitle";

export default function VacancyTeamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const qc = useQueryClient();
  usePageTitle("Команда вакансии");
  const [addUserId, setAddUserId] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["vacancy-team", id],
    queryFn: () => appApi.getVacancyTeam(id),
  });

  const { data: usersData } = useQuery({
    queryKey: ["company-users"],
    queryFn: () => appApi.getCompanyUsers(),
    staleTime: 300_000,
  });

  const addMut = useMutation({
    mutationFn: (userId: string) => appApi.addVacancyTeamMember(id, userId),
    onSuccess: () => {
      message.success("Участник добавлен");
      setAddUserId(null);
      qc.invalidateQueries({ queryKey: ["vacancy-team", id] });
    },
    onError: () => message.error("Не удалось добавить"),
  });

  const removeMut = useMutation({
    mutationFn: (userId: string) => appApi.removeVacancyTeamMember(id, userId),
    onSuccess: () => {
      message.success("Участник удалён");
      qc.invalidateQueries({ queryKey: ["vacancy-team", id] });
    },
    onError: () => message.error("Не удалось удалить"),
  });

  const teamMembers = data?.items ?? [];
  const allUsers = (usersData as unknown as { items?: Array<{ id: string; fullName: string; email: string }> })?.items ?? [];
  const availableUsers = allUsers.filter((u) => !teamMembers.some((t) => t.userId === u.id));

  const columns: ColumnsType<typeof teamMembers[number]> = [
    {
      title: "Участник",
      key: "user",
      render: (_, r) => (
        <Space>
          <Avatar size={32} src={r.avatarUrl} style={{ background: "#6B53D5" }}>
            {r.fullName.charAt(0)}
          </Avatar>
          <div>
            <div style={{ fontWeight: 500 }}>{r.fullName}</div>
            <div style={{ fontSize: 12, color: "rgba(0,0,0,.45)" }}>{r.email}</div>
          </div>
        </Space>
      ),
    },
    {
      title: "Роль",
      dataIndex: "role",
      key: "role",
      width: 150,
      render: (v: string) => <Tag>{v}</Tag>,
    },
    {
      title: "",
      key: "actions",
      width: 80,
      render: (_, r) => (
        <Popconfirm title="Удалить из команды?" onConfirm={() => removeMut.mutate(r.userId)}>
          <Button size="small" type="link" danger>Удалить</Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Команда вакансии"
        sub={`Вакансия · ${id}`}
        actions={
          <Space>
            <Button href={`/vacancy/${id}`}>← К вакансии</Button>
            <Select
              style={{ width: 240 }}
              placeholder="Добавить участника…"
              value={addUserId}
              onChange={setAddUserId}
              options={availableUsers.map((u) => ({ value: u.id, label: `${u.fullName} (${u.email})` }))}
              showSearch
              filterOption={(input, option) => (option?.label as string).toLowerCase().includes(input.toLowerCase())}
            />
            <Button type="primary" disabled={!addUserId} loading={addMut.isPending} onClick={() => addUserId && addMut.mutate(addUserId)}>
              Добавить
            </Button>
          </Space>
        }
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <Skeleton active />
      ) : (
        <Table
          columns={columns}
          dataSource={teamMembers}
          rowKey="userId"
          locale={{ emptyText: "Команда пуста" }}
          pagination={false}
        />
      )}
    </div>
  );
}
