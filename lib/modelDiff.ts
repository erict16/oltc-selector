/**
 * 其他可选 shows each type against the one on the card (2026-12-21 Eric): the
 * parts the two share are quiet, the parts that change carry the ink. The
 * names are cut into runs of digits, runs of letters and single marks, and
 * the longest common run of those tokens counts as shared.
 */
export interface ModelPart {
  text: string;
  /** True when this part is not in the type it is compared with. */
  changed: boolean;
}

const TOKEN = /\d+(?:\.\d+)?|\p{L}+|./gu;

export function modelDiff(model: string, against: string | null | undefined): ModelPart[] {
  const a = model.match(TOKEN) ?? [];
  if (!against) return [{ text: model, changed: false }];
  const b = against.match(TOKEN) ?? [];
  // Longest common subsequence over tokens; names are short, so a table is fine.
  const n = a.length;
  const m = b.length;
  const L: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: ModelPart[] = [];
  let i = 0;
  let j = 0;
  while (i < n) {
    if (j < m && a[i] === b[j]) {
      out.push({ text: a[i], changed: false });
      i++;
      j++;
    } else if (j < m && L[i][j + 1] >= L[i + 1][j]) {
      j++;
    } else {
      out.push({ text: a[i], changed: true });
      i++;
    }
  }
  // Join neighbours of the same kind, so the page gets few spans.
  return out.reduce<ModelPart[]>((acc, p) => {
    const last = acc[acc.length - 1];
    if (last && last.changed === p.changed) last.text += p.text;
    else acc.push({ ...p });
    return acc;
  }, []);
}
