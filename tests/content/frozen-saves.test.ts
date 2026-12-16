// 얼린 세이브 검사(ADR-1635 결정 1번 "새 판은 order.json 끝에만", 처음 안 #1575 Ben). 스테이지가 붙기 전에 만들어진 세이브를
// `tests/fixtures/saves/frozen/`에 둔다. 새 배포 순서(`content/screens/order.json`)로도 그 세이브가 읽히고(버려지지 않고),
// 이어 하기 위치가 어긋나지 않아야 한다. 순서 중간에 판을 끼우면 여기서 깨진다.
// 이 파일은 "중간 삽입"만 막는다. 스테이지 번호 순(4를 건너뛰고 5 넣기 금지)은 `order-stage-sequence.test.ts`가 본다.
// 스테이지를 붙일 때: 그때까지 깬 세이브를 `frozen/`에 한 파일 더한다. 화면 이름을 바꾸면 `content/ids.json` 검사가 먼저 막는다.
// 순서 전체를 도는 검사라 `node:fs`로 읽는다(결정 8501c1d2).
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startFromSave } from "../../src/core/progress";
import { parseSave } from "../../src/core/save/schema";

const ORDER = JSON.parse(
  readFileSync("content/screens/order.json", "utf8"),
) as string[];
const DIR = "tests/fixtures/saves/frozen";
const FILES = readdirSync(DIR).filter((f) => f.endsWith(".json"));

describe("얼린 세이브가 새 빌드에서 읽힌다", () => {
  it("얼린 파일이 하나 이상 있다", () => {
    expect(FILES.length).toBeGreaterThan(0);
  });

  it.each(FILES)("%s: 파싱되고 버려지지 않는다", (file) => {
    const save = parseSave(readFileSync(`${DIR}/${file}`, "utf8"));
    expect(save, "세이브 v1 형식으로 안 읽힘").not.toBeNull();
    const start = startFromSave(save, ORDER);
    expect(start.dropped, "checkpoint 화면이 배포 순서에서 사라짐").toBeNull();
    expect(start.prev).toEqual(save);
    for (const id of save!.progress.solvedScreens)
      expect(ORDER, `깬 화면 ${id}이 순서에 없음`).toContain(id);
  });

  it.each(FILES)(
    "%s: 깬 화면은 건너뛰고 첫 안 깬 화면으로 이어진다",
    (file) => {
      const save = parseSave(readFileSync(`${DIR}/${file}`, "utf8"))!;
      const solved = new Set(save.progress.solvedScreens);
      const { resume } = startFromSave(save, ORDER);
      if (ORDER.every((id) => solved.has(id))) {
        expect(resume.kind).toBe("new");
        return;
      }
      expect(resume.kind).toBe("continue");
      if (resume.kind === "continue") {
        expect(solved.has(resume.screenId), "이미 깬 화면에서 이어 함").toBe(
          false,
        );
        expect(ORDER[resume.index]).toBe(resume.screenId);
        // 얼린 세이브는 순서대로 깬 판이라 checkpoint = 첫 안 깬 화면이다. 새 화면을 순서 중간에 끼우면 여기서 걸린다
        // (새 판은 order.json 끝에 스테이지 번호 순으로 붙인다: docs/adr/1635-new-stages-append-after-laundromat.md 결정 1).
        expect(
          resume.index,
          "안 깬 화면을 건너뛰고 이어 함(순서 중간에 화면이 끼었나?)",
        ).toBe(ORDER.findIndex((id) => !solved.has(id)));
      }
    },
  );
});
