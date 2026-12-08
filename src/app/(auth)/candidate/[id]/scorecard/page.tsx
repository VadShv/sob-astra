"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton, Tag, Card, Descriptions, Empty, Progress } from "antd";
import { PageHeader } from "@/components/PageHeader";
import { ErrorState } from "@/components/ErrorState";
import { appApi } from "@/lib/api";
import { usePageTitle } from "@/components/usePageTitle";

export default function CandidateScorecardsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  usePageTitle("Скоркарты · Кандидат");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["candidate-scorecards", id],
    queryFn: () => appApi.getCandidateScorecards(id),
  });

  const items = data?.items ?? [];

  return (
    <div>
      <PageHeader title="Скоркарты" sub={`Кандидат · ${id}`} />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <Skeleton active />
      ) : items.length === 0 ? (
        <Empty description="Нет скоркарт" />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {items.map((sc) => (
            <Card key={sc.id} title={`${sc.templateName} — ${sc.vacancyTitle}`}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                <Descriptions size="small" column={3}>
                  <Descriptions.Item label="Оценка">{sc.overallScore != null ? `${sc.overallScore}/100` : "—"}</Descriptions.Item>
                  <Descriptions.Item label="Автор">{sc.submittedBy}</Descriptions.Item>
                  <Descriptions.Item label="Дата">{new Date(sc.submittedAt).toLocaleDateString("ru-RU")}</Descriptions.Item>
                </Descriptions>
                {sc.overallScore != null && (
                  <Progress type="circle" percent={sc.overallScore} size={64} />
                )}
              </div>
              {sc.sections.map((sec, i) => (
                <div key={i} style={{ padding: "8px 0", borderTop: i > 0 ? "1px solid #f0f0f0" : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>{sec.name}</strong>
                    {sec.score != null && <Tag color={sec.score >= 70 ? "green" : sec.score >= 40 ? "orange" : "red"}>{sec.score}/100</Tag>}
                  </div>
                  {sec.comment && <p style={{ fontSize: 13, color: "rgba(0,0,0,.65)", marginTop: 4 }}>{sec.comment}</p>}
                </div>
              ))}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
