// 画面の枠（HeroUI Pro の AppLayout：左のサイドバー・上のバー）と、ログインしていない・管理者でないときの表示。
// Pro は部品ごとのサブパスから読む（ルートから読むと全部品がバンドルに入る）
import { AppLayout } from '@heroui-pro/react/app-layout';
import { Navbar } from '@heroui-pro/react/navbar';
import { Sidebar } from '@heroui-pro/react/sidebar';
import { Alert, Avatar, Button, Card, RouterProvider, Spinner, Toast } from '@heroui/react';
import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes, useHref, useLocation, useNavigate } from 'react-router';
import { ApiError, useApi, type Me } from './api';

// ページは開いたときに読む（KPI のグラフ部品 recharts や DataGrid を最初の読み込みに入れない）
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const HandsonsPage = lazy(() => import('./pages/HandsonsPage').then((m) => ({ default: m.HandsonsPage })));
const HandsonDetailPage = lazy(() => import('./pages/HandsonDetailPage').then((m) => ({ default: m.HandsonDetailPage })));
const UsersPage = lazy(() => import('./pages/UsersPage').then((m) => ({ default: m.UsersPage })));

const NAV: { to: string; label: string; end: boolean; icon: ReactNode }[] = [
  { to: '/', label: 'ダッシュボード', end: true, icon: <IconGauge /> },
  { to: '/handsons', label: 'ハンズオン', end: false, icon: <IconBook /> },
  { to: '/users', label: 'ユーザー', end: false, icon: <IconUsers /> },
];

export function App() {
  const me = useApi<Me>('/me');
  const navigate = useNavigate();

  if (me.loading && !me.data) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if (me.error || !me.data) return <Gate error={me.error} />;

  return (
    // サイドバー・上のバーのリンクを React Router で動かす
    <RouterProvider navigate={navigate} useHref={useHref}>
      <AppLayout navbar={<TopBar me={me.data} />} sidebar={<SideNav />}>
        <div className="mx-auto w-full max-w-6xl p-4 md:p-8">
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/handsons" element={<HandsonsPage />} />
              <Route path="/handsons/:slug" element={<HandsonDetailPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </div>
      </AppLayout>
      <Toast.Provider />
    </RouterProvider>
  );
}

/** 左のメニュー。デスクトップは折りたためるサイドバー、スマホはシートで出す */
function SideNav() {
  const { pathname } = useLocation();
  const isCurrent = (n: (typeof NAV)[number]) => (n.end ? pathname === n.to : pathname === n.to || pathname.startsWith(`${n.to}/`));
  const menu = (
    <>
      <Sidebar.Header>
        <div className="truncate px-2 py-1 font-bold">ハンズ音頭 管理</div>
      </Sidebar.Header>
      <Sidebar.Content>
        <Sidebar.Group>
          <Sidebar.Menu aria-label="メニュー">
            {NAV.map((n) => (
              <Sidebar.MenuItem key={n.to} id={n.to} href={n.to} isCurrent={isCurrent(n)} textValue={n.label}>
                <Sidebar.MenuIcon>{n.icon}</Sidebar.MenuIcon>
                <Sidebar.MenuLabel>{n.label}</Sidebar.MenuLabel>
              </Sidebar.MenuItem>
            ))}
          </Sidebar.Menu>
        </Sidebar.Group>
      </Sidebar.Content>
    </>
  );
  return (
    <>
      <Sidebar>{menu}</Sidebar>
      <Sidebar.Mobile>{menu}</Sidebar.Mobile>
    </>
  );
}

/** 上のバー：メニューの開け閉め・サイトへのリンク・ログイン中の人 */
function TopBar({ me }: { me: Me }) {
  return (
    <Navbar maxWidth="full">
      <Navbar.Header>
        <AppLayout.MenuToggle />
        <Sidebar.Trigger />
        <Navbar.Spacer />
        <Navbar.Content>
          <Navbar.Item href={me.hubSite} target="_blank" rel="noreferrer" className="text-sm text-muted">
            サイトを開く
          </Navbar.Item>
          <Avatar size="sm">
            {me.image ? <Avatar.Image src={me.image} alt="" /> : null}
            <Avatar.Fallback>{me.name.slice(0, 1)}</Avatar.Fallback>
          </Avatar>
          <span className="hidden text-sm sm:inline">{me.email}</span>
        </Navbar.Content>
      </Navbar.Header>
    </Navbar>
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

// メニューのアイコン（線の SVG。折りたたんだサイドバーではこれだけが見える）
function Svg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}
function IconGauge() {
  return (
    <Svg>
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </Svg>
  );
}
function IconBook() {
  return (
    <Svg>
      <path d="M4 19.5v-14A2.5 2.5 0 0 1 6.5 3H20v14H6.5A2.5 2.5 0 0 0 4 19.5 2.5 2.5 0 0 0 6.5 22H20v-5" />
    </Svg>
  );
}
function IconUsers() {
  return (
    <Svg>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21a7 7 0 0 1 14 0" />
      <path d="M16 3.5a4 4 0 0 1 0 9" />
      <path d="M22 21a7 7 0 0 0-4-6.3" />
    </Svg>
  );
}
