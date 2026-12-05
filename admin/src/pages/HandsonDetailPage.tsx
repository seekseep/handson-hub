// 1 本のハンズオン: 閲覧権限（メールに付ける）・限定公開 URL・学習者
import { AlertDialog, Button, buttonVariants, Chip, Input, Label, ListBox, Select, Table, Tabs, TextArea, TextField, toast } from '@heroui/react';
import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router';
import { Loading } from '../App';
import { api, day, useApi, VIS_LABEL, type HandsonDetail } from '../api';
import { VIS_COLOR } from './HandsonsPage';

const DAYS = [
  { id: '7', label: '7 日' },
  { id: '30', label: '30 日' },
  { id: '90', label: '90 日' },
  { id: '0', label: '無期限' },
];

export function HandsonDetailPage() {
  const { slug = '' } = useParams();
  const { data, error, reload } = useApi<HandsonDetail>(`/handsons/${encodeURIComponent(slug)}`);
  if (!data) return <Loading error={error} />;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <RouterLink to="/handsons" className="text-sm text-muted hover:underline">
          ← ハンズオン
        </RouterLink>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold">{data.title}</h1>
          <Chip size="sm" variant="soft" color={VIS_COLOR[data.visibility]}>
            {VIS_LABEL[data.visibility]}
          </Chip>
          {data.status === 'draft' ? (
            <Chip size="sm" variant="soft" color="danger">
              下書き
            </Chip>
          ) : null}
          <a
            href={data.siteUrl}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: 'secondary', size: 'sm', className: 'ml-auto' })}
          >
            サイトで開く ↗
          </a>
        </div>
        <p className="mt-1 text-sm text-muted">
          /{data.slug}/{data.pageCount > 0 ? ` · ${data.pageCount} ページ` : ''}
        </p>
      </div>
      <Tabs>
        <Tabs.ListContainer>
          <Tabs.List aria-label="管理する内容">
            <Tabs.Tab id="grants">
              閲覧権限（{data.grants.length}）<Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="links">
              限定公開 URL（{data.links.filter((l) => l.active).length}）<Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="learners">
              学習者（{data.learners.length}）<Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id="grants" className="pt-4">
          <Grants data={data} reload={reload} />
        </Tabs.Panel>
        <Tabs.Panel id="links" className="pt-4">
          <Links data={data} reload={reload} />
        </Tabs.Panel>
        <Tabs.Panel id="learners" className="pt-4">
          <Learners data={data} />
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}

function Grants({ data, reload }: { data: HandsonDetail; reload: () => void }) {
  const [emails, setEmails] = useState('');
  const [busy, setBusy] = useState(false);
  const add = async () => {
    setBusy(true);
    try {
      const r = await api<{ added: string[] }>(`/handsons/${encodeURIComponent(data.slug)}/grants`, { method: 'POST', body: { emails } });
      toast.success(`${r.added.length} 人に閲覧権限を付けました`);
      setEmails('');
      reload();
    } catch (e) {
      toast.danger((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async (email: string) => {
    try {
      await api(`/handsons/${encodeURIComponent(data.slug)}/grants/${encodeURIComponent(email)}`, { method: 'DELETE' });
      toast.success(`${email} の閲覧権限を外しました`);
      reload();
    } catch (e) {
      toast.danger((e as Error).message);
    }
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <TextField className="flex-1" value={emails} onChange={setEmails}>
          <Label>メールアドレス</Label>
          <TextArea rows={2} placeholder="改行・カンマ区切りで複数。まだ登録していない人にも付けられます" />
        </TextField>
        <Button variant="primary" isDisabled={!emails.trim() || busy} onPress={add}>
          閲覧権限を付ける
        </Button>
      </div>
      <Table>
        <Table.ScrollContainer>
          <Table.Content aria-label="閲覧権限">
            <Table.Header>
              <Table.Column isRowHeader>メール</Table.Column>
              <Table.Column>付けた日</Table.Column>
              <Table.Column>付けた人</Table.Column>
              <Table.Column> </Table.Column>
            </Table.Header>
            <Table.Body items={data.grants} renderEmptyState={() => <p className="py-6 text-center text-sm text-muted">まだだれにも付けていません。</p>}>
              {(g) => (
                <Table.Row id={g.email}>
                  <Table.Cell>
                    <div className="flex items-center gap-2">
                      <span>{g.email}</span>
                      {g.registered ? null : (
                        <Chip size="sm" variant="soft">
                          未登録
                        </Chip>
                      )}
                    </div>
                    {g.name ? <div className="text-xs text-muted">{g.name}</div> : null}
                  </Table.Cell>
                  <Table.Cell>{day(g.createdAt)}</Table.Cell>
                  <Table.Cell className="text-sm text-muted">{g.grantedBy}</Table.Cell>
                  <Table.Cell>
                    <Confirm
                      label="外す"
                      title="閲覧権限を外しますか"
                      body={`${g.email} は ${data.title} を見られなくなります。`}
                      onConfirm={() => remove(g.email)}
                    />
                  </Table.Cell>
                </Table.Row>
              )}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </div>
  );
}

function Links({ data, reload }: { data: HandsonDetail; reload: () => void }) {
  const [label, setLabel] = useState('');
  const [days, setDays] = useState('30');
  const [busy, setBusy] = useState(false);
  const issue = async () => {
    setBusy(true);
    try {
      const r = await api<{ url: string }>(`/handsons/${encodeURIComponent(data.slug)}/links`, { method: 'POST', body: { label, days: Number(days) } });
      await navigator.clipboard?.writeText(r.url).catch(() => {});
      toast.success('URL を発行してコピーしました');
      setLabel('');
      reload();
    } catch (e) {
      toast.danger((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const revoke = async (token: string) => {
    try {
      await api(`/links/${encodeURIComponent(token)}/revoke`, { method: 'POST', body: {} });
      toast.success('URL を取り消しました');
      reload();
    } catch (e) {
      toast.danger((e as Error).message);
    }
  };
  const copy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    toast.success('コピーしました');
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <TextField className="flex-1" value={label} onChange={setLabel}>
          <Label>メモ</Label>
          <Input placeholder="例: 12/10 A 社研修" />
        </TextField>
        <Select className="sm:w-36" selectedKey={days} onSelectionChange={(k) => setDays(String(k))}>
          <Label>期限</Label>
          <Select.Trigger>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox items={DAYS}>
              {(d) => (
                <ListBox.Item id={d.id} textValue={d.label}>
                  {d.label}
                </ListBox.Item>
              )}
            </ListBox>
          </Select.Popover>
        </Select>
        <Button variant="primary" isDisabled={busy} onPress={issue}>
          URL を発行
        </Button>
      </div>
      <p className="text-sm text-muted">URL を開いた人は、ログインしなくても期限までこのハンズオンを見られます。</p>
      <Table>
        <Table.ScrollContainer>
          <Table.Content aria-label="限定公開 URL">
            <Table.Header>
              <Table.Column isRowHeader>メモ</Table.Column>
              <Table.Column>期限</Table.Column>
              <Table.Column>開いた回数</Table.Column>
              <Table.Column>発行日</Table.Column>
              <Table.Column> </Table.Column>
            </Table.Header>
            <Table.Body items={data.links} renderEmptyState={() => <p className="py-6 text-center text-sm text-muted">発行した URL はありません。</p>}>
              {(l) => (
                <Table.Row id={l.token}>
                  <Table.Cell>
                    <div>{l.label || <span className="text-muted">（メモなし）</span>}</div>
                    {l.active ? <div className="break-all font-mono text-xs text-muted">{l.url}</div> : null}
                  </Table.Cell>
                  <Table.Cell>
                    {l.revokedAt ? (
                      <Chip size="sm" variant="soft" color="danger">
                        取り消し済み
                      </Chip>
                    ) : !l.active ? (
                      <Chip size="sm" variant="soft">
                        期限切れ
                      </Chip>
                    ) : l.expiresAt ? (
                      `${day(l.expiresAt)} まで`
                    ) : (
                      '無期限'
                    )}
                  </Table.Cell>
                  <Table.Cell className="tabular-nums">{l.openCount}</Table.Cell>
                  <Table.Cell>{day(l.createdAt)}</Table.Cell>
                  <Table.Cell>
                    {l.active ? (
                      <div className="flex gap-1">
                        <Button size="sm" variant="tertiary" onPress={() => copy(l.url)}>
                          コピー
                        </Button>
                        <Confirm label="取り消す" title="URL を取り消しますか" body="この URL では、もう開けなくなります。" onConfirm={() => revoke(l.token)} />
                      </div>
                    ) : null}
                  </Table.Cell>
                </Table.Row>
              )}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </div>
  );
}

function Learners({ data }: { data: HandsonDetail }) {
  return (
    <Table>
      <Table.ScrollContainer>
        <Table.Content aria-label="学習者">
          <Table.Header>
            <Table.Column isRowHeader>ユーザー</Table.Column>
            <Table.Column>見たページ</Table.Column>
            <Table.Column>始めた日</Table.Column>
            <Table.Column>最後に開いた日</Table.Column>
          </Table.Header>
          <Table.Body items={data.learners.map((l) => ({ ...l, id: l.email }))} renderEmptyState={() => <p className="py-6 text-center text-sm text-muted">まだだれも学習していません。</p>}>
            {(l) => (
              <Table.Row id={l.email}>
                <Table.Cell>
                  <div>{l.name}</div>
                  <div className="text-xs text-muted">{l.email}</div>
                </Table.Cell>
                <Table.Cell className="tabular-nums">
                  {l.viewed} / {data.pageCount}
                  {l.completedAt ? (
                    <Chip size="sm" variant="soft" color="success" className="ml-2">
                      完了
                    </Chip>
                  ) : null}
                </Table.Cell>
                <Table.Cell>{day(l.startedAt)}</Table.Cell>
                <Table.Cell>{day(l.lastAt)}</Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}

/** 取り消せない操作の前に確かめる */
function Confirm({ label, title, body, onConfirm }: { label: string; title: string; body: string; onConfirm: () => void }) {
  return (
    <AlertDialog>
      <Button size="sm" variant="danger-soft">
        {label}
      </Button>
      <AlertDialog.Backdrop>
        <AlertDialog.Container>
          <AlertDialog.Dialog>
            {({ close }) => (
              <>
                <AlertDialog.Header>
                  <AlertDialog.Icon status="danger" />
                  <AlertDialog.Heading>{title}</AlertDialog.Heading>
                </AlertDialog.Header>
                <AlertDialog.Body>{body}</AlertDialog.Body>
                <AlertDialog.Footer>
                  <Button variant="tertiary" onPress={close}>
                    やめる
                  </Button>
                  <Button
                    variant="danger"
                    onPress={() => {
                      onConfirm();
                      close();
                    }}
                  >
                    {label}
                  </Button>
                </AlertDialog.Footer>
              </>
            )}
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
}
