import { explainType, runSelect, type SelectArgs } from "../lib/mcp";
let n = 0,
  over = 0,
  under = 0,
  forward = 0;
for (const um of [12, 72.5, 126])
  for (const [series, conn] of [
    ["IV", "Y"],
    ["IV", "D"],
    ["V", "D"],
    ["VII", "D"],
  ])
    for (const pos of [6, 7, 8, 9, 10, 11]) {
      const contact = pos + 1 + "x" + pos + "B";
      const type = "WSL" + series + "-600" + conn + "/" + um + "-" + contact;
      const weak = (series === "VII" && um !== 12) || (series === "IV" && conn === "D" && um === 72.5);
      const limits = {
        across_ac: weak ? 45 : 65,
        across_li: weak ? 200 : 158,
        b_ac: um === 12 ? 53 : conn === "Y" ? (um === 72.5 ? 72 : 92) : um === 72.5 ? 160 : 260,
        b_li:
          um === 12
            ? series === "VII"
              ? 130
              : 160
            : conn === "Y"
              ? um === 72.5
                ? 226
                : 272
              : um === 72.5
                ? 420
                : 575,
      };
      for (const [k, v] of Object.entries(limits))
        for (const delta of [-1, 0, 1]) {
          const duty = {
            lang: "zh",
            octc: true,
            phases: "III",
            structure: "cage",
            conn,
            series,
            contact,
            pos,
            um,
            iu: 600,
            [k]: v + delta,
          } as SelectArgs;
          const e = explainType(type, "zh", duty) as { exists: boolean; review?: { status: string } };
          const r = runSelect(duty);
          n++;
          if (delta > 0 && e.exists && e.review?.status !== "outside") {
            if (over++ < 3) console.log("over", type, k, e.review?.status);
          }
          if (delta <= 0 && (!e.exists || !e.review || e.review.status === "outside")) {
            if (under++ < 3) console.log("under", type, k, e.exists, e.review?.status);
          }
          if (delta > 0 && r.ok && [r.model, ...((r.alts as string[]) ?? [])].includes(type)) {
            if (forward++ < 3) console.log("forward", type, k);
          }
        }
    }
console.log({ n, over, under, forward });

if (over || under || forward) process.exitCode = 1;
