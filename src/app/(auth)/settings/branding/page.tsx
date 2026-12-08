"use client";

import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Form, Input, Button, Skeleton, message, Card, Switch, ColorPicker, Upload } from "antd";
import type { UploadProps } from "antd";
import { SettingsLayout } from "@/components/SettingsLayout";
import { ErrorState } from "@/components/ErrorState";
import { appApi } from "@/lib/api";
import { usePageTitle } from "@/components/usePageTitle";

export default function BrandingSettingsPage() {
  usePageTitle("Брендинг · Настройки");
  const qc = useQueryClient();
  const [form] = Form.useForm();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["branding-settings"],
    queryFn: () => appApi.getBrandingSettings(),
  });

  const mut = useMutation({
    mutationFn: (payload: Record<string, unknown>) => appApi.updateBrandingSettings(payload),
    onSuccess: () => {
      message.success("Сохранено");
      qc.invalidateQueries({ queryKey: ["branding-settings"] });
    },
    onError: () => message.error("Не удалось сохранить"),
  });

  useEffect(() => {
    if (data) form.setFieldsValue(data);
  }, [data, form]);

  const uploadProps: UploadProps = {
    maxCount: 1,
    accept: "image/*",
    customRequest: async ({ file, onSuccess }) => {
      try {
        await appApi.uploadFile("/api/settings/branding/logo", file as File);
        onSuccess?.({}, new XMLHttpRequest());
      } catch {
        message.error("Не удалось загрузить логотип");
      }
    },
    showUploadList: false,
  };

  return (
    <SettingsLayout activeItem="Брендинг">
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <Skeleton active />
      ) : (
        <Form form={form} layout="vertical" style={{ maxWidth: 480 }} onFinish={(v) => mut.mutate(v)}>
          <Card title="Брендинг">
            <Form.Item label="Логотип">
              <Upload {...uploadProps}>
                <Button>Загрузить логотип</Button>
              </Upload>
              {data?.logoUrl && <img src={data.logoUrl} alt="Логотип" style={{ marginLeft: 12, maxHeight: 40, verticalAlign: "middle" }} />}
            </Form.Item>
            <Form.Item label="Основной цвет" name="primaryColor">
              <ColorPicker showText format="hex" />
            </Form.Item>
            <Form.Item label="Название компании" name="companyName">
              <Input />
            </Form.Item>
            <Form.Item label="Кастомный домен" name="customDomain">
              <Input placeholder="hr.company.ru" />
            </Form.Item>
            <Form.Item label="Скрыть брендинг Собесо" name="hideSobessoBranding" valuePropName="checked">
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
