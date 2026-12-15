// rooftop_scarf.splash.mjs 타입 선언(tests/content/put-band.test.ts가 갈래 길이로 띠를 따로 잴 때 쓴다).

/** 깔판 위 흠뻑 수건 꼭대기 가운데(화면 좌표). */
export declare const WRING_SRC: readonly [number, number];
/** 수건 꼭대기에서 물 위 끝까지(px). */
export declare const RISE: number;
/** 칸 시간(ms). */
export declare const SPLASH_MS: readonly number[];
/** S7 갈래 길이(px, 기둥 가운데에서). */
export declare const ARC_REACH: { readonly left: number; readonly right: number };
export declare function splashRise(w: number, h: number, src?: readonly [number, number], rise?: number): unknown;
export declare function splashSpread(w: number, h: number, src?: readonly [number, number], rise?: number): unknown;
