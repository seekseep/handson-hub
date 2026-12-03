import { Card } from '@heroui/react';
import { Loading } from '../App';
import { useApi, type Summary } from '../api';

function Stat({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <Card>
      <Card.Header>
        <Card.Description>{label}</Card.Description>
        <Card.Title className="text-3xl tabular-nums">{value.toLocaleString('ja-JP')}</Card.Title>
      </Card.Header>
      {note ? <Card.Content className="text-sm text-muted">{note}</Card.Content> : null}
    </Card>
  );
}

export function DashboardPage() {
  const { data, error } = useApi<Summary>('/summary');
  if (!data) return <Loading error={error} />;
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">ダッシュボード</h1>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="登録ユーザー" value={data.users} note={`この 7 日で +${data.newUsers}`} />
        <Stat label="学習中の人" value={data.learners} note={`この 7 日に開いた人 ${data.activeLearners}`} />
        <Stat label="メモ" value={data.notes} note="ページごとのメモの数" />
        <Stat label="有効な限定公開 URL" value={data.activeLinks} note={`閲覧権限 ${data.grants} 件`} />
      </section>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="ハンズオン" value={data.handsons.total} />
        <Stat label="公開" value={data.handsons.public} />
        <Stat label="限定（メンバー・URL）" value={data.handsons.limited} />
        <Stat label="下書き" value={data.handsons.draft} />
      </section>
    </div>
  );
}
