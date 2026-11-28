// 서버(미리보기·내보내기)와 브라우저(설정 패널·편집 칸)가 함께 쓰는 폰트 목록.
// 파일은 static/fonts/ (node scripts/fetch-fonts.mjs). 확장자로 CSS format()을 고른다.
import type { FontId, LatinFontId } from '$lib/types';

export interface FontDef<Id extends string = string> {
	id: Id;
	label: string;
	family: string;
	generic: 'serif' | 'sans-serif' | 'monospace';
	files: { weight: number; italic?: boolean; file: string }[];
}

const pair = (base: string, ext: string, bold = 'Bold', regular = 'Regular') => [
	{ weight: 400, file: `${base}-${regular}.${ext}` },
	{ weight: 700, file: `${base}-${bold}.${ext}` }
];

/** 한글 본문 폰트 */
export const FONTS: FontDef<FontId>[] = [
	{ id: 'pretendard', label: 'Pretendard (고딕)', family: 'Pretendard', generic: 'sans-serif', files: pair('Pretendard', 'otf') },
	{ id: 'noto-serif-kr', label: 'Noto Serif KR (명조)', family: 'Noto Serif KR', generic: 'serif', files: pair('NotoSerifKR', 'otf') },
	{ id: 'noto-sans-kr', label: 'Noto Sans KR (고딕)', family: 'Noto Sans KR', generic: 'sans-serif', files: pair('NotoSansKR', 'otf') },
	{ id: 'kopub-dotum', label: 'KoPub 돋움 (고딕 · 비상업)', family: 'KoPubWorld Dotum', generic: 'sans-serif', files: pair('KoPubWorld-Dotum', 'otf', 'Bold', 'Medium') },
	{ id: 'maruburi', label: '마루부리 (명조)', family: 'MaruBuri', generic: 'serif', files: pair('MaruBuri', 'woff2') },
	{ id: 'kopub-batang', label: 'KoPub 바탕 (명조 · 비상업)', family: 'KoPubWorld Batang', generic: 'serif', files: pair('KoPubWorld-Batang', 'otf', 'Bold', 'Medium') }
];

const quad = (base: string, ext: string, it = 'Italic', boldIt = 'BoldItalic') => [
	...pair(base, ext),
	{ weight: 400, italic: true, file: `${base}-${it}.${ext}` },
	{ weight: 700, italic: true, file: `${base}-${boldIt}.${ext}` }
];

/** 영문 짝 폰트 — 한글 폰트 앞에 둔다. 한글 글리프가 없어 한글은 자연히 뒤의 한글 폰트로 떨어진다. 진짜 이탤릭이 있다 */
export const LATIN_FONTS: FontDef<LatinFontId>[] = [
	{ id: 'noto-serif', label: 'Noto Serif (세리프)', family: 'Noto Serif', generic: 'serif', files: quad('NotoSerif', 'ttf') },
	{ id: 'stix-two-text', label: 'STIX Two Text (세리프)', family: 'STIX Two Text', generic: 'serif', files: quad('STIXTwoText', 'ttf') },
	{ id: 'source-sans-3', label: 'Source Sans 3 (산세리프)', family: 'Source Sans 3', generic: 'sans-serif', files: quad('SourceSans3', 'otf', 'It', 'BoldIt') }
];

/** 코드 블록: 영문 JetBrains Mono + 한글(주석) D2Coding */
export const CODE_FONTS: FontDef[] = [
	{ id: 'jetbrains-mono', label: 'JetBrains Mono', family: 'JetBrains Mono', generic: 'monospace', files: pair('JetBrainsMono', 'ttf') },
	{ id: 'd2coding', label: 'D2Coding', family: 'D2Coding', generic: 'monospace', files: [
		{ weight: 400, file: 'D2Coding.woff2' },
		{ weight: 700, file: 'D2CodingBold.woff2' }
	] }
];
export const CODE_STACK = "'JetBrains Mono','D2Coding',monospace";

export const fontById = (id: FontId | null | undefined) => FONTS.find((f) => f.id === id) ?? null;
export const latinFontById = (id: LatinFontId | null | undefined) =>
	LATIN_FONTS.find((f) => f.id === id) ?? null;

const FORMAT: Record<string, string> = { otf: 'opentype', ttf: 'truetype', woff2: 'woff2' };

/** urlFor: 파일명 → CSS url. format()은 그 url의 확장자로 (내보내기는 전부 woff2로 바뀐다) */
export function fontFaces(fonts: (FontDef | null)[], urlFor: (file: string) => string): string {
	return fonts
		.flatMap((font) =>
			(font?.files ?? []).map((f) => {
				const url = urlFor(f.file);
				return (
					`@font-face{font-family:'${font!.family}';font-weight:${f.weight};font-style:${f.italic ? 'italic' : 'normal'};` +
					`src:url('${url}') format('${FORMAT[url.split('.').pop()!]}');font-display:swap;}`
				);
			})
		)
		.join('\n');
}

/** 'Latin','한글',generic — 영문 폰트가 없으면 한글 폰트의 라틴 글리프 */
export function fontStack(body: FontDef | null, latin: FontDef | null): string | null {
	if (!body) return null;
	return [latin, body].flatMap((f) => (f ? [`'${f.family}'`] : [])).join(',') + `,${body.generic}`;
}
