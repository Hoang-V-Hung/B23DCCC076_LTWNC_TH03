'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import Button from './Button';

type Result = {
  message?: string;
  ok?: boolean;
};

const NoticeContext = createContext<((result: Result) => void) | null>(null);

export function ActionNoticeRegion({ children }: { children: ReactNode }) {
  const [result, setResult] = useState<Result | null>(null);
  return (
    <NoticeContext.Provider value={setResult}>
      {children}
      <NoticeView result={result} />
    </NoticeContext.Provider>
  );
}

export default function ActionNotice({ result }: { result: Result | null }) {
  const publish = useContext(NoticeContext);

  useEffect(() => {
    if (result?.message) publish?.(result);
  }, [publish, result]);

  return publish ? null : <NoticeView result={result} />;
}

function NoticeView({ result }: { result: Result | null }) {
  const [dismissed, setDismissed] = useState<Result | null>(null);
  const notice = result !== dismissed && result?.message ? result : null;
  const className = notice
    ? `action-notice${notice.ok ? '' : ' action-notice--error'}`
    : 'sr-only';

  return (
    <div className={className}>
      <div>
        <p role="status" aria-atomic="true">{notice?.ok ? notice.message : ''}</p>
        {notice && !notice.ok && <p role="alert">{notice.message}</p>}
      </div>
      {notice && (
        <Button variant="ghost" onClick={() => setDismissed(notice)} aria-label="Đóng thông báo">
          Đóng
        </Button>
      )}
    </div>
  );
}
