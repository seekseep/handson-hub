// 画面の枠（左のメニュー・上のバー）と、ログインしていない・管理者でないときの表示。
import { Alert, Avatar, Button, Card, Spinner, Toast } from '@heroui/react';
import { NavLink, Navigate, Route, Routes } from 'react-router';
import { ApiError, useApi, type Me } from './api';
import { DashboardPage } from './pages/DashboardPage';
import { HandsonDetailPage } from './pages/HandsonDetailPage';
import { HandsonsPage } from './pages/HandsonsPage';
import { UsersPage } from './pages/UsersPage';

const NAV = [
  { to: '/', label: 'ダッシュボード', end: true },
  { to: '/handsons', label: 'ハンズオン', end: false },
  { to: '/users', label: 'ユーザー', end: false },
];

export function App() {
  const me = useApi<Me>('/me');

  if (me.loading && !me.data) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if (me.error || !me.data) return <Gate error={me.error} />;

  return (
    <div className="flex min-h-dvh bg-background text-foreground">
      <aside className="hidden w-56 shrink-0 border-r border-separator p-4 md:block">
        <div className="mb-6 px-2 font-bold">ハンズ音頭 管理</div>
        <nav className="flex flex-col gap-1">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-default font-medium text-foreground' : 'text-muted hover:bg-default'}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between gap-4 border-b border-separator px-4">
          <nav className="flex gap-3 text-sm md:hidden">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => (isActive ? 'font-medium' : 'text-muted')}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <a className="text-sm text-muted hover:underline" href={me.data.hubSite} target="_blank" rel="noreferrer">
              サイトを開く
            </a>
            <Avatar size="sm">
              {me.data.image ? <Avatar.Image src={me.data.image} alt="" /> : null}
              <Avatar.Fallback>{me.data.name.slice(0, 1)}</Avatar.Fallback>
            </Avatar>
            <span className="hidden text-sm sm:inline">{me.data.email}</span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/handsons" element={<HandsonsPage />} />
            <Route path="/handsons/:slug" element={<HandsonDetailPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      <Toast.Provider />
    </div>
  );
}

/** ログインしていない（401）・管理者ではない（403）・つながらない */
function Gate({ error }: { error: Error | null }) {
  const e = error instanceof ApiError ? error : null;
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <Card.Header>
          <Card.Title>ハンズ音頭 管理</Card.Title>
          <Card.Description>
            {e?.status === 401
              ? '管理者の Google アカウントでログインしてください。'
              : e?.status === 403
                ? `${e.body.email ?? 'このアカウント'} は管理者ではありません。`
                : '読み込めませんでした。時間をおいてもう一度お試しください。'}
          </Card.Description>
        </Card.Header>
        <Card.Footer className="flex gap-2">
          {e?.body.loginUrl ? (
            <Button variant="primary" onPress={() => (window.location.href = e.body.loginUrl!)}>
              ログイン
            </Button>
          ) : (
            <Button variant="secondary" onPress={() => window.location.reload()}>
              読み込み直す
            </Button>
          )}
        </Card.Footer>
      </Card>
    </div>
  );
}

/** 読み込み中・エラーの共通表示 */
export function Loading({ error }: { error?: Error | null }) {
  if (error) {
    return (
      <Alert status="danger">
        <Alert.Indicator />
        <Alert.Content>
          <Alert.Title>読み込めませんでした</Alert.Title>
          <Alert.Description>{error.message}</Alert.Description>
        </Alert.Content>
      </Alert>
    );
  }
  return (
    <div className="flex justify-center py-16">
      <Spinner />
    </div>
  );
}
