// Worker が返す画面で使うブランドのアセット。正本は brand/（brand/README.md）。
// .css・.svg は wrangler.jsonc の rules で文字列として読み込む
import tokensCss from '../../brand/tokens/tokens.css';
import markColor from '../../brand/assets/mark-color.svg';
import markReverse from '../../brand/assets/mark-reverse.svg';

export { tokensCss };

/** SVG の幅を決め、読み上げから外す（隣に文字があるときの飾り） */
function fit(svg: string, width: number) {
  const [, w, h] = svg.match(/ width="(\d+)" height="(\d+)"/) ?? [, '144', '88'];
  const height = Math.round((width * Number(h)) / Number(w));
  return svg
    .replace(/<\?xml[^>]*>\s*/, '')
    .replace(/ width="\d+" height="\d+" role="img" aria-label="[^"]*"/, ` width="${width}" height="${height}" aria-hidden="true"`)
    .replace(/<title>.*?<\/title>\n?/, '');
}

/** 扇のマーク。明るいテーマは color、暗いテーマは reverse（brand/README.md 4.2） */
export const mark = (width: number) =>
  `<span class="fan"><span class="light">${fit(markColor, width)}</span><span class="dark">${fit(markReverse, width)}</span></span>`;
