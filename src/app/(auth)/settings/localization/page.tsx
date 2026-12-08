"use client";

import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Form, Select, Input, Button, Skeleton, message, Card } from "antd";
import { SettingsLayout } from "@/components/SettingsLayout";
import { ErrorState } from "@/components/ErrorState";
import { appApi } from "@/lib/api";
import { usePageTitle } from "@/components/usePageTitle";

export default function LocalizationSettingsPage() {
  usePageTitle("Локализация · Настройки");
  const qc = useQueryClient();
  const [form] = Form.useForm();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["localization-settings"],
    queryFn: () => appApi.getLocalizationSettings(),
  });

  const mut = useMutation({
    mutationFn: (payload: Record<string, unknown>) => appApi.updateLocalizationSettings(payload),
    onSuccess: () => {
      message.success("Сохранено");
      qc.invalidateQueries({ queryKey: ["localization-settings"] });
    },
    onError: () => message.error("Не удалось сохранить"),
  });

  useEffect(() => {
    if (data) form.setFieldsValue(data);
  }, [data, form]);

  return (
    <SettingsLayout activeItem="Локализация">
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <Skeleton active />
      ) : (
        <Form form={form} layout="vertical" style={{ maxWidth: 480 }} onFinish={(v) => mut.mutate(v)}>
          <Card title="Локализация">
            <Form.Item label="Язык" name="locale">
              <Select
                options={[
                  { value: "ru", label: "Русский" },
                  { value: "en", label: "English" },
                ]}
              />
            </Form.Item>
            <Form.Item label="Часовой пояс" name="timezone">
              <Select
                showSearch
                options={[
                  { value: "Europe/Moscow", label: "Europe/Moscow (UTC+3)" },
                  { value: "Europe/Kaliningrad", label: "Europe/Kaliningrad (UTC+2)" },
                  { value: "Asia/Yekaterinburg", label: "Asia/Yekaterinburg (UTC+5)" },
                  { value: "Asia/Novosibirsk", label: "Asia/Novosibirsk (UTC+7)" },
                  { value: "Asia/Vladivostok", label: "Asia/Vladivostok (UTC+10)" },
                ]}
              />
            </Form.Item>
            <Form.Item label="Формат даты" name="dateFormat">
              <Select
                options={[
                  { value: "DD.MM.YYYY", label: "DD.MM.YYYY (31.12.2026)" },
                  { value: "MM/DD/YYYY", label: "MM/DD/YYYY (12/31/2026)" },
                  { value: "YYYY-MM-DD", label: "YYYY-MM-DD (2026-12-31)" },
                ]}
              />
            </Form.Item>
            <Form.Item label="Формат времени" name="timeFormat">
              <Select
                options={[
                  { value: "24h", label: "24 часа (14:30)" },
                  { value: "12h", label: "12 часов (2:30 PM)" },
                ]}
              />
            </Form.Item>
            <Form.Item label="Первый день недели" name="firstDayOfWeek">
              <Select
                options={[
                  { value: 1, label: "Понедельник" },
                  { value: 0, label: "Воскресенье" },
                ]}
              />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={mut.isPending}>Сохранить</Button>
            </Form.Item>
          </Card>
        </Form>
      )}
    </SettingsLayout>
  );
}
