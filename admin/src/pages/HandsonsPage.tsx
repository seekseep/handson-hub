import { Chip, Table } from '@heroui/react';
import { useNavigate } from 'react-router';
import { Loading } from '../App';
import { useApi, VIS_LABEL, type HandsonRow, type Visibility } from '../api';

export const VIS_COLOR: Record<Visibility, 'default' | 'accent' | 'warning'> = { public: 'default', members: 'accent', unlisted: 'warning' };

export function HandsonsPage() {
  const { data, error } = useApi<HandsonRow[]>('/handsons');
  const navigate = useNavigate();
  if (!data) return <Loading error={error} />;
  // 限定のハンズオンを上に
  const rows = [...data].sort((a, b) => Number(a.visibility === 'public') - Number(b.visibility === 'public') || a.title.localeCompare(b.title, 'ja'));
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">ハンズオン</h1>
        <p className="mt-1 text-sm text-muted">
          公開範囲は各リポジトリの handson.json の visibility で決まります。限定のハンズオンには、閲覧権限と限定公開 URL のどちらも使えます。
        </p>
      </div>
      <Table>
        <Table.ScrollContainer>
          <Table.Content aria-label="ハンズオン" onRowAction={(key) => navigate(`/handsons/${String(key)}`)}>
            <Table.Header>
              <Table.Column isRowHeader>タイトル</Table.Column>
              <Table.Column>公開範囲</Table.Column>
              <Table.Column>閲覧権限</Table.Column>
              <Table.Column>有効な URL</Table.Column>
              <Table.Column>学習者</Table.Column>
              <Table.Column>ページ</Table.Column>
            </Table.Header>
            <Table.Body items={rows}>
              {(h) => (
                <Table.Row id={h.slug} className="cursor-pointer">
                  <Table.Cell>
                    <div className="font-medium">{h.title}</div>
                    <div className="text-xs text-muted">/{h.slug}/</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex gap-1">
                      <Chip size="sm" variant="soft" color={VIS_COLOR[h.visibility]}>
                        {VIS_LABEL[h.visibility]}
                      </Chip>
                      {h.status === 'draft' ? (
                        <Chip size="sm" variant="soft" color="danger">
                          下書き
                        </Chip>
                      ) : null}
                    </div>
                  </Table.Cell>
                  <Table.Cell className="tabular-nums">{h.grantCount}</Table.Cell>
                  <Table.Cell className="tabular-nums">{h.activeLinkCount}</Table.Cell>
                  <Table.Cell className="tabular-nums">{h.learnerCount}</Table.Cell>
                  <Table.Cell className="tabular-nums">{h.pageCount}</Table.Cell>
                </Table.Row>
              )}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </div>
  );
}
