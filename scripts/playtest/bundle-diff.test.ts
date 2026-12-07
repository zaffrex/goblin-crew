import { describe, expect, it } from 'vitest';
import { builtFile, compareFiles, formatReport, fragmentDiff, maskShortIdents, normalizeName, normalizeRefs } from './bundle-diff';

const file = (path: string, text: string) => builtFile(path, Buffer.from(text));

describe('bundle-diff 이름 정리 (#1243)', () => {
  it('assets/ 아래 Vite 해시만 *로 바꾼다', () => {
    expect(normalizeName('assets/index-Cn_kLWFz.js')).toBe('assets/index-*.js');
    expect(normalizeName('assets/index-C5j2bxEk.css')).toBe('assets/index-*.css');
    // public/에서 그대로 온 파일은 이름이 해시처럼 생겨도 그대로
    expect(normalizeName('ui/laundry-sprites1.png')).toBe('ui/laundry-sprites1.png');
  });

  it('글 속 해시 이름(스크립트 태그, sourceMappingURL)을 *로 바꾼다', () => {
    expect(normalizeRefs('<script src="/assets/index-Cn_kLWFz.js">')).toBe('<script src="/assets/index-*.js">');
    expect(normalizeRefs('//# sourceMappingURL=index-C5j2bxEk.js.map')).toBe('//# sourceMappingURL=index-*.js.map');
    expect(normalizeRefs('`goblincrew.save.backup`')).toBe('`goblincrew.save.backup`');
  });
});

describe('compareFiles', () => {
  it('같음 / 해시 이름만 다름 / 다름 / 새로 / 빠짐을 가른다', () => {
    const base = [
      file('index.html', '<script src="assets/index-AAAAAAAA.js">'),
      file('assets/index-AAAAAAAA.js', 'let a=1;'),
      file('scenes/park.json', '{}'),
      file('old.txt', 'x'),
    ];
    const head = [
      file('index.html', '<script src="assets/index-BBBBBBBB.js">'),
      file('assets/index-BBBBBBBB.js', 'let a=2;'),
      file('scenes/park.json', '{}'),
      file('new.txt', 'y'),
    ];
    const kinds = Object.fromEntries(compareFiles(base, head).map((c) => [c.name, c.kind]));
    expect(kinds).toEqual({
      'assets/index-*.js': 'changed',
      'index.html': 'refs',
      'new.txt': 'added',
      'old.txt': 'removed',
      'scenes/park.json': 'same',
    });
  });

  it('해시를 뺀 이름이 겹치면 멈춘다(짝을 잘못 지으면 같다고 착각한다)', () => {
    expect(() => compareFiles([file('assets/a-AAAAAAAA.js', ''), file('assets/a-BBBBBBBB.js', '')], [])).toThrow(/겹친다/);
  });
});

describe('fragmentDiff', () => {
  it('압축 이름이 한 칸씩 밀린 것은 가린 뒤 0으로 센다', () => {
    expect(maskShortIdents('return Wi(e)+t.at')).toBe('return _(_)+_.at');
    expect(maskShortIdents('[...fa(e)]')).toBe('[..._(_)]');
    const d = fragmentDiff('var Wi=1;Wi(e);x.at', 'var Gi=1;Gi(e);x.at');
    expect(d.raw).toEqual({ onlyBase: 2, onlyHead: 2 });
    expect(d.masked).toEqual({ onlyBase: 0, onlyHead: 0 });
  });

  it('진짜 바뀐 조각은 남기고 head 원문을 보여 준다', () => {
    const d = fragmentDiff('var Wi=1;Wi(e)', 'var Gi=1;Gi(e);this.dropped=null');
    expect(d.masked).toEqual({ onlyBase: 0, onlyHead: 1 });
    expect(d.headSamples).toEqual(['this.dropped=null']);
  });

  it('번들 이름(sourceMappingURL)만 다른 끝 줄은 차이로 안 센다', () => {
    const d = fragmentDiff('a();\n//# sourceMappingURL=index-AAAAAAAA.js.map', 'a();\n//# sourceMappingURL=index-BBBBBBBB.js.map');
    expect(d.raw).toEqual({ onlyBase: 0, onlyHead: 0 });
  });
});

describe('formatReport', () => {
  it('다름이 없으면 "바이트까지 같음", 해시 이름만 다른 파일은 따로 적는다', () => {
    const same = formatReport('a'.repeat(40), 'b'.repeat(40), '', compareFiles([file('x.json', '1')], [file('x.json', '1')]), new Map());
    expect(same).toContain('입력 파일 변경(테스트 제외):\n  (없음)');
    expect(same).toContain('결과: 바이트까지 같음');
    const refs = formatReport('a'.repeat(40), 'b'.repeat(40), '', compareFiles([file('index.html', 'x-AAAAAAAA.js')], [file('index.html', 'x-BBBBBBBB.js')]), new Map());
    expect(refs).toContain('해시 이름만 다름 1');
    expect(refs).toContain('결과: 바이트까지 같음');
  });
});
