// まとめサイト全体の設定。ドメインと広告の ID はここ（または環境変数）だけで決める。

/** 公開する URL（末尾のスラッシュなし）。ドメインを取ったら環境変数 HUB_SITE か、ここの既定値を直す。 */
export const HUB_SITE = process.env.HUB_SITE || 'https://handsondo.dev';

/** サイト名（トップページ・各ページの「一覧へ」リンクに出す）。 */
export const HUB_NAME = process.env.HUB_NAME || 'ハンズ音頭';

/**
 * Google AdSense のパブリッシャー ID（ca-pub-XXXXXXXXXXXXXXXX）。
 * 空のあいだは広告のタグを一切出さない（審査前・ローカル開発中）。
 */
export const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

/** 記事下の広告ユニットのスロット ID（AdSense の「広告ユニット」で作ったもの）。空なら自動広告だけ。 */
export const ADSENSE_SLOT_FOOTER = process.env.ADSENSE_SLOT_FOOTER || '';

/** Google Analytics 4 の測定 ID（G-XXXXXXX）。空なら出さない。 */
export const GA_MEASUREMENT_ID = process.env.GA_MEASUREMENT_ID || '';

/** 公開から何か月たったハンズオンに広告を出すか。新しいハンズオンは公開からしばらく広告なしで見せる。 */
export const AD_DELAY_MONTHS = Number(process.env.AD_DELAY_MONTHS || 1);

/**
 * お問い合わせフォームの Cloudflare Turnstile のサイトキー（公開してよい値）。
 * 空のあいだはフォームを出さず、横山企画のサイトのお問い合わせ（https://yokoyamakikaku.work/#contact）へ案内する。
 * 秘密キー（TURNSTILE_SECRET_KEY）とメール送信の RESEND_API_KEY は Worker のシークレットに入れる。
 */
export const TURNSTILE_SITE_KEY = process.env.TURNSTILE_SITE_KEY || '';

/** 運営者 */
export const OPERATOR_NAME = '横山企画';
export const OPERATOR_URL = 'https://yokoyamakikaku.work';
