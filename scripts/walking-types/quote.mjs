// 360px 表示で最小16px。句読点を行頭に残さず、なるべく文節で折り返す。
export function layoutQuote({ id, quote }, fits, sizes = [52, 50, 48]) {
  const chars = Array.from(quote);
  if (quote.trim() && chars.length <= 38 && !/[\r\n]/.test(quote)) {
    for (const size of sizes) {
      if (fits(quote, size)) return [{ text: quote, size, y: 1060 }];
    }
    const middle = chars.length / 2;
    const breaks = chars
      .map((_, i) => i)
      .filter(
        (i) =>
          i > 0 && !/[、。！？）」』ゃゅょっー]/.test(chars[i]) && !/[（「『]/.test(chars[i - 1])
      );
    const cost = (i) =>
      Math.abs(middle - i) +
      (/[、。！？ば]/.test(chars[i - 1]) ? 0 : /[はがをにで]/.test(chars[i - 1]) ? 4 : 8);
    for (const i of breaks.sort((a, b) => cost(a) - cost(b))) {
      const first = chars.slice(0, i).join('').trim();
      const second = chars.slice(i).join('').trim();
      if (first && second && fits(first, 48) && fits(second, 48)) {
        return [
          { text: first, size: 48, y: 1024 },
          { text: second, size: 48, y: 1090 },
        ];
      }
    }
  }
  throw new Error(`${id}: 一言を38文字以内、最大2行に収まる長さにしてください`);
}
