import { DataGrid, type DataGridColumn } from '@heroui-pro/react/data-grid';
import { Chip } from '@heroui/react';
import { useNavigate } from 'react-router';
import { Loading } from '../App';
import { useApi, VIS_LABEL, type HandsonRow, type Visibility } from '../api';

export const VIS_COLOR: Record<Visibility, 'default' | 'accent' | 'warning'> = { public: 'default', members: 'accent', unlisted: 'warning' };

const num = (key: 'grantCount' | 'activeLinkCount' | 'learnerCount' | 'pageCount', header: string): DataGridColumn<HandsonRow> => ({
  id: key,
  header,
  accessorKey: key,
  allowsSorting: true,
  sortFn: (a, b) => a[key] - b[key],
  align: 'end',
  cellClassName: 'tabular-nums',
});

const COLUMNS: DataGridColumn<HandsonRow>[] = [
  {
    id: 'title',
    header: 'タイトル',
    isRowHeader: true,
    allowsSorting: true,
    sortFn: (a, b) => a.title.localeCompare(b.title, 'ja'),
    cell: (h) => (
      <div>
        <div className="font-medium">{h.title}</div>
        <div className="text-xs text-muted">/{h.slug}/</div>
      </div>
    ),
  },
  {
    id: 'visibility',
    header: '公開範囲',
    cell: (h) => (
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
    ),
  },
  num('grantCount', '閲覧権限'),
  num('activeLinkCount', '有効な URL'),
  num('learnerCount', '学習者'),
  num('pageCount', 'ページ'),
];

export function HandsonsPage() {
  const { data, error } = useApi<HandsonRow[]>('/handsons');
  const navigate = useNavigate();
  if (!data) return <Loading error={error} />;
  // 限定のハンズオンを上に（見出しを押すとその列で並べ替え）
  const rows = [...data].sort((a, b) => Number(a.visibility === 'public') - Number(b.visibility === 'public') || a.title.localeCompare(b.title, 'ja'));
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">ハンズオン</h1>
        <p className="mt-1 text-sm text-muted">
          公開範囲は各リポジトリの handson.json の visibility で決まります。限定のハンズオンには、閲覧権限と限定公開 URL のどちらも使えます。
        </p>
      </div>
      <DataGrid
        aria-label="ハンズオン"
        data={rows}
        columns={COLUMNS}
        getRowId={(h) => h.slug}
        onRowAction={(key) => navigate(`/handsons/${String(key)}`)}
        contentClassName="[&_tbody_tr]:cursor-pointer"
      />
    </div>
  );
}
