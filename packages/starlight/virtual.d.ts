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
  };
  export default config;
}
