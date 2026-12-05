// wrangler.jsonc の rules で、.css・.svg を文字列として読み込む
declare module '*.css' {
  const text: string;
  export default text;
}
declare module '*.svg' {
  const text: string;
  export default text;
}
