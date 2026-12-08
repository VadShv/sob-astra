"use client";

import { Button, Result } from "antd";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Result
      status="error"
      title="Ошибка загрузки страницы"
      subTitle={error.message || "Попробуйте обновить страницу."}
      extra={[
        <Button type="primary" key="retry" onClick={() => reset()}>
          Попробовать снова
        </Button>,
        <Button key="home" href="/home">
          На главную
        </Button>,
      ]}
    />
  );
}
