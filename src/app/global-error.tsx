"use client";

import { Button, Result } from "antd";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ru">
      <body>
        <Result
          status="500"
          title="Что-то пошло не так"
          subTitle="Произошла непредвиденная ошибка. Попробуйте обновить страницу."
          extra={[
            <Button type="primary" key="retry" onClick={() => reset()}>
              Попробовать снова
            </Button>,
            <Button key="home" href="/home">
              На главную
            </Button>,
          ]}
        />
      </body>
    </html>
  );
}
