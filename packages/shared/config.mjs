// まとめサイト全体の設定。ドメインと広告の ID はここ（または環境変数）だけで決める。

/** 公開する URL（末尾のスラッシュなし）。ドメインを取ったら環境変数 HUB_SITE か、ここの既定値を直す。 */
export const HUB_SITE = process.env.HUB_SITE || 'https://handson.example.com';

/** サイト名（トップページ・各ページの「一覧へ」リンクに出す）。 */
export const HUB_NAME = process.env.HUB_NAME || 'ハンズオン教材まとめ';

/**
 * Google AdSense のパブリッシャー ID（ca-pub-XXXXXXXXXXXXXXXX）。
 * 空のあいだは広告のタグを一切出さない（審査前・ローカル開発中）。
 */
export const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

/** 記事下の広告ユニットのスロット ID（AdSense の「広告ユニット」で作ったもの）。空なら自動広告だけ。 */
export const ADSENSE_SLOT_FOOTER = process.env.ADSENSE_SLOT_FOOTER || '';

/** Google Analytics 4 の測定 ID（G-XXXXXXX）。空なら出さない。 */
export const GA_MEASUREMENT_ID = process.env.GA_MEASUREMENT_ID || '';

/** 公開から何日たったハンズオンに広告を出すか。新しいハンズオンは公開直後は広告なしで見せる。 */
export const AD_DELAY_DAYS = Number(process.env.AD_DELAY_DAYS || 7);
