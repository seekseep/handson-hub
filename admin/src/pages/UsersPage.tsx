import { Avatar, Button, SearchField, Table } from '@heroui/react';
import { useEffect, useState } from 'react';
import { Loading } from '../App';
import { day, useApi, type UserPage } from '../api';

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
        <>
          <Table>
            <Table.ScrollContainer>
              <Table.Content aria-label="ユーザー">
                <Table.Header>
                  <Table.Column isRowHeader>ユーザー</Table.Column>
                  <Table.Column>学習中</Table.Column>
                  <Table.Column>閲覧権限</Table.Column>
                  <Table.Column>最後に開いた日</Table.Column>
                  <Table.Column>登録日</Table.Column>
                </Table.Header>
                <Table.Body items={data.users.map((u) => ({ ...u, id: u.email }))} renderEmptyState={() => <p className="py-6 text-center text-sm text-muted">見つかりません。</p>}>
                  {(u) => (
                    <Table.Row id={u.email}>
                      <Table.Cell>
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
                      </Table.Cell>
                      <Table.Cell className="tabular-nums">{u.learning}</Table.Cell>
                      <Table.Cell className="tabular-nums">{u.grants}</Table.Cell>
                      <Table.Cell>{day(u.lastAt)}</Table.Cell>
                      <Table.Cell>{day(u.createdAt)}</Table.Cell>
                    </Table.Row>
                  )}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
          {pages > 1 ? (
            <div className="flex items-center justify-end gap-2">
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
          ) : null}
        </>
      )}
    </div>
  );
}
