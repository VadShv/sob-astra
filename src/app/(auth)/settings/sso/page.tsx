"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Form, Input, Switch, Button, Skeleton, message, Card } from "antd";
import { SettingsLayout } from "@/components/SettingsLayout";
import { ErrorState } from "@/components/ErrorState";
import { appApi } from "@/lib/api";
import { usePageTitle } from "@/components/usePageTitle";

export default function SsoSettingsPage() {
  usePageTitle("SSO · Настройки");
  const qc = useQueryClient();
  const [form] = Form.useForm();
  const [enabled, setEnabled] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["sso-settings"],
    queryFn: () => appApi.getSsoSettings(),
  });

  const mut = useMutation({
    mutationFn: (payload: Record<string, unknown>) => appApi.updateSsoSettings(payload),
    onSuccess: () => {
      message.success("Сохранено");
      qc.invalidateQueries({ queryKey: ["sso-settings"] });
    },
    onError: () => message.error("Не удалось сохранить"),
  });

  useEffect(() => {
    if (data) {
      form.setFieldsValue(data);
      setEnabled(data.enabled);
    }
  }, [data, form]);

  return (
    <SettingsLayout activeItem="SSO">
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <Skeleton active />
      ) : (
        <Form form={form} layout="vertical" style={{ maxWidth: 600 }} onFinish={(v) => mut.mutate({ ...v, enabled })}>
          <Card title="Единый вход (SAML)">
            <Form.Item label="Включить SSO" valuePropName="checked">
              <Switch checked={enabled} onChange={setEnabled} />
            </Form.Item>
            <Form.Item label="Провайдер" name="provider">
              <Input placeholder="Okta, Azure AD, Google Workspace…" />
            </Form.Item>
            <Form.Item label="Entity ID" name="entityId">
              <Input placeholder="https://…" />
            </Form.Item>
            <Form.Item label="Entry Point (SSO URL)" name="entryPoint">
              <Input placeholder="https://…" />
            </Form.Item>
            <Form.Item label="Сертификат (X.509)" name="cert">
              <Input.TextArea rows={4} placeholder="-----BEGIN CERTIFICATE-----" />
            </Form.Item>
            <Form.Item label="Автоматически создавать пользователей" name="autoCreateUsers" valuePropName="checked">
              <Switch />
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
