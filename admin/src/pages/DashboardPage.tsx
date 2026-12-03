import { KPIGroup } from '@heroui-pro/react/kpi-group';
import { KPI } from '@heroui-pro/react/kpi';
import { useSyncExternalStore } from 'react';
import { Loading } from '../App';
import { useApi, type Summary } from '../api';

/** 数字 1 つと、その下の短い説明（HeroUI Pro の KPI） */
function Stat({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <KPI>
      <KPI.Header>
        <KPI.Title>{label}</KPI.Title>
      </KPI.Header>
      <KPI.Content>
        <KPI.Value value={value} locale="ja-JP" />
      </KPI.Content>
      {note ? <KPI.Footer className="text-sm text-muted">{note}</KPI.Footer> : null}
    </KPI>
  );
}

// 狭い画面では KPI を縦に並べる（横 4 つだと文字が折れて読みにくい）
const WIDE = '(min-width: 48rem)';
function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(WIDE);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(WIDE).matches,
  );
}

export function DashboardPage() {
  const { data, error } = useApi<Summary>('/summary');
  const orientation = useWide() ? 'horizontal' : 'vertical';
  if (!data) return <Loading error={error} />;
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">ダッシュボード</h1>
      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-medium text-muted">ユーザーと学習</h2>
        <KPIGroup orientation={orientation}>
          <Stat label="登録ユーザー" value={data.users} note={`この 7 日で +${data.newUsers}`} />
          <KPIGroup.Separator />
          <Stat label="学習中の人" value={data.learners} note={`この 7 日に開いた人 ${data.activeLearners}`} />
          <KPIGroup.Separator />
          <Stat label="メモ" value={data.notes} note="ページごとのメモの数" />
          <KPIGroup.Separator />
          <Stat label="有効な限定公開 URL" value={data.activeLinks} note={`閲覧権限 ${data.grants} 件`} />
        </KPIGroup>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-medium text-muted">ハンズオン</h2>
        <KPIGroup orientation={orientation}>
          <Stat label="ハンズオン" value={data.handsons.total} />
          <KPIGroup.Separator />
          <Stat label="公開" value={data.handsons.public} />
          <KPIGroup.Separator />
          <Stat label="限定（メンバー・URL）" value={data.handsons.limited} />
          <KPIGroup.Separator />
          <Stat label="下書き" value={data.handsons.draft} />
        </KPIGroup>
      </section>
    </div>
  );
}
