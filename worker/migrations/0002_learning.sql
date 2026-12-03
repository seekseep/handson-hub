-- 学習の記録。ページは「/<slug>/ からのパス」（例: /url-generator-handson/01-setup/）で識別する。
-- パスを変えると過去の記録とメモが切れるので、変えるときは UPDATE でつなぎ直す。

-- ユーザー × ページ: 初めて見た日時と最後に見た日時
CREATE TABLE page_views (
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  path TEXT NOT NULL,
  slug TEXT NOT NULL,
  first_at TEXT NOT NULL,
  last_at TEXT NOT NULL,
  PRIMARY KEY (user_id, path)
);
CREATE INDEX page_views_user_slug_idx ON page_views (user_id, slug);

-- ユーザー × ハンズオン: 学習を始めた日時（初めてページを開いた時）・最後に見たページ・全部見た日時
CREATE TABLE enrollments (
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  slug TEXT NOT NULL,
  started_at TEXT NOT NULL,
  last_path TEXT NOT NULL,
  last_at TEXT NOT NULL,
  completed_at TEXT,
  PRIMARY KEY (user_id, slug)
);
CREATE INDEX enrollments_slug_idx ON enrollments (slug);

-- ユーザー × ページのメモ（本人だけが見られる）
CREATE TABLE notes (
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  path TEXT NOT NULL,
  slug TEXT NOT NULL,
  body TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, path)
);
