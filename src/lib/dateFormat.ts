/**
 * "YYYY-MM-DD" 形式の日付文字列を「YYYY年M月時点の参考価格」表記へ変換する。
 * 不正な形式の場合は元の文字列をフォールバックで返す。
 */
export function formatReferencePriceMonth(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return `${isoDate}時点の参考価格`;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) {
    return `${isoDate}時点の参考価格`;
  }
  return `${year}年${month}月時点の参考価格`;
}
