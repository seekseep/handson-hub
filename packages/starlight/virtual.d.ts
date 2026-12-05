declare module 'virtual:handsondo/config' {
  const config: {
    /** 'pages' = GitHub Pages など、'hub' = ハンズ音頭のビルド（HANDSONDO_BUILD=1） */
    mode: 'pages' | 'hub';
    /** ハンズ音頭の URL（末尾のスラッシュなし） */
    hubSite: string;
    /** このハンズオンの base（例: /web-rtc-handson） */
    base: string;
    /** ハンズ音頭に同じページがあるか（handson.json が public かつ published） */
    onHub: boolean;
    /** 非公開（public かつ published 以外）のときの状態。公開なら null */
    restricted: { status: 'draft' | 'published'; visibility: 'public' | 'members' | 'unlisted'; label: '下書き' | '限定公開' | '限定メンバー'; note: string } | null;
  };
  export default config;
}
