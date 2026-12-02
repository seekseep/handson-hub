-- ログイン（Better Auth の標準の表）と、公開範囲の権限・限定公開 URL。
-- 適用: npx wrangler d1 migrations apply handson-hub --remote

-- Better Auth: ログインした人
CREATE TABLE "user" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "emailVerified" INTEGER NOT NULL,
  "image" TEXT,
  "createdAt" DATE NOT NULL,
  "updatedAt" DATE NOT NULL
);

-- Better Auth: ログインの状態
CREATE TABLE "session" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "expiresAt" DATE NOT NULL,
  "token" TEXT NOT NULL UNIQUE,
  "createdAt" DATE NOT NULL,
  "updatedAt" DATE NOT NULL,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE
);
CREATE INDEX "session_userId_idx" ON "session" ("userId");

-- Better Auth: Google のアカウント
CREATE TABLE "account" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "accountId" TEXT NOT NULL,
  "providerId" TEXT NOT NULL,
  "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  "accessToken" TEXT,
  "refreshToken" TEXT,
  "idToken" TEXT,
  "accessTokenExpiresAt" DATE,
  "refreshTokenExpiresAt" DATE,
  "scope" TEXT,
  "password" TEXT,
  "createdAt" DATE NOT NULL,
  "updatedAt" DATE NOT NULL
);
CREATE INDEX "account_userId_idx" ON "account" ("userId");

-- Better Auth: ログイン途中の一時データ（OAuth の state など）
CREATE TABLE "verification" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "identifier" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  "expiresAt" DATE NOT NULL,
  "createdAt" DATE NOT NULL,
  "updatedAt" DATE NOT NULL
);
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");

-- 限定メンバーの閲覧権限。メールアドレスに付けるので、まだ登録していない人にも先に付けられる
CREATE TABLE grants (
  email TEXT NOT NULL,          -- 小文字にそろえて入れる
  slug TEXT NOT NULL,           -- ハンズオン（handsons/<slug>）
  granted_by TEXT NOT NULL,     -- 付けた管理者のメール
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (email, slug)
);
CREATE INDEX grants_slug_idx ON grants (slug);

-- 限定公開 URL（/s/<token>）。開いた人はログインしなくても、そのハンズオンを見られる
CREATE TABLE share_links (
  token TEXT NOT NULL PRIMARY KEY,
  slug TEXT NOT NULL,
  label TEXT,                   -- 管理用のメモ（例: 12/10 A 社研修）
  expires_at TEXT,              -- NULL = 無期限
  revoked_at TEXT,              -- 取り消した日時
  open_count INTEGER NOT NULL DEFAULT 0,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX share_links_slug_idx ON share_links (slug);
