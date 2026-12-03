import { DataGrid, type DataGridColumn } from '@heroui-pro/react/data-grid';
import { EmptyState } from '@heroui-pro/react/empty-state';
import { Avatar, Button, SearchField } from '@heroui/react';
import { useEffect, useState } from 'react';
import { Loading } from '../App';
import { day, useApi, type UserPage, type UserRow } from '../api';

const COLUMNS: DataGridColumn<UserRow>[] = [
  {
    id: 'user',
    header: 'ユーザー',
    isRowHeader: true,
    cell: (u) => (
      <div className="flex items-center gap-3">
        <Avatar size="sm">
          {u.image ? <Avatar.Image src={u.image} alt="" /> : null}
          <Avatar.Fallback>{u.name.slice(0, 1)}</Avatar.Fallback>
        </Avatar>
        <div>
          <div>{u.name}</div>
          <div className="text-xs text-muted">{u.email}</div>
        </div>
      </div>
    ),
  },
  { id: 'learning', header: '学習中', accessorKey: 'learning', align: 'end', cellClassName: 'tabular-nums' },
  { id: 'grants', header: '閲覧権限', accessorKey: 'grants', align: 'end', cellClassName: 'tabular-nums' },
  { id: 'lastAt', header: '最後に開いた日', cell: (u) => day(u.lastAt) },
  { id: 'createdAt', header: '登録日', cell: (u) => day(u.createdAt) },
];

export function UsersPage() {
  const [input, setInput] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  // 打ち終わってから探す
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(input.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [input]);
  const { data, error } = useApi<UserPage>(`/users?q=${encodeURIComponent(q)}&page=${page}`);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">ユーザー</h1>
          <p className="mt-1 text-sm text-muted">Google でログインした人。{data ? `${data.total.toLocaleString('ja-JP')} 人` : ''}</p>
        </div>
        <SearchField className="w-full sm:w-72" value={input} onChange={setInput} aria-label="メール・名前で探す">
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="メール・名前で探す" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
      </div>
      {!data ? (
        <Loading error={error} />
      ) : (
        <DataGrid
          aria-label="ユーザー"
          data={data.users}
          columns={COLUMNS}
          getRowId={(u) => u.email}
          renderEmptyState={() => (
            <EmptyState size="sm">
              <EmptyState.Header>
                <EmptyState.Title>見つかりません</EmptyState.Title>
                <EmptyState.Description>{q ? `「${q}」に合うユーザーはいません。` : 'まだだれもログインしていません。'}</EmptyState.Description>
              </EmptyState.Header>
            </EmptyState>
          )}
          footer={
            pages > 1 ? (
              <div className="flex w-full items-center justify-end gap-2">
                <Button size="sm" variant="tertiary" isDisabled={page <= 1} onPress={() => setPage(page - 1)}>
                  前へ
                </Button>
                <span className="text-sm text-muted">
                  {page} / {pages}
                </span>
                <Button size="sm" variant="tertiary" isDisabled={page >= pages} onPress={() => setPage(page + 1)}>
                  次へ
                </Button>
              </div>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
