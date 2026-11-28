// Downloads the Korean fonts (SIL OFL 1.1) used for preview + EPUB embedding.
// Run once: node scripts/fetch-fonts.mjs
import { mkdir, writeFile, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FONTS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'static', 'fonts');

const FILES = {
	'Pretendard-Regular.otf':
		'https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/public/static/Pretendard-Regular.otf',
	'Pretendard-Bold.otf':
		'https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/public/static/Pretendard-Bold.otf',
	'NotoSerifKR-Regular.otf':
		'https://raw.githubusercontent.com/notofonts/noto-cjk/main/Serif/SubsetOTF/KR/NotoSerifKR-Regular.otf',
	'NotoSerifKR-Bold.otf':
		'https://raw.githubusercontent.com/notofonts/noto-cjk/main/Serif/SubsetOTF/KR/NotoSerifKR-Bold.otf',
	'NotoSansKR-Regular.otf':
		'https://raw.githubusercontent.com/notofonts/noto-cjk/main/Sans/SubsetOTF/KR/NotoSansKR-Regular.otf',
	'NotoSansKR-Bold.otf':
		'https://raw.githubusercontent.com/notofonts/noto-cjk/main/Sans/SubsetOTF/KR/NotoSansKR-Bold.otf',
	'MaruBuri-Regular.woff2': 'https://cdn.jsdelivr.net/npm/@kfonts/maruburi-otf@0.1.0/MaruBuri-Regular.woff2',
	'MaruBuri-Bold.woff2': 'https://cdn.jsdelivr.net/npm/@kfonts/maruburi-otf@0.1.0/MaruBuri-Bold.woff2',
	// KoPub: 비상업 무료 · 수정본에 이름 사용 금지 (KoPub-LICENSE.md)
	'KoPubWorld-Batang-Medium.otf': 'https://cdn.jsdelivr.net/npm/font-kopubworld@1.0.3/fonts/KoPubWorld-Batang-Medium.otf',
	'KoPubWorld-Batang-Bold.otf': 'https://cdn.jsdelivr.net/npm/font-kopubworld@1.0.3/fonts/KoPubWorld-Batang-Bold.otf',
	'KoPubWorld-Dotum-Medium.otf': 'https://cdn.jsdelivr.net/npm/font-kopubworld@1.0.3/fonts/KoPubWorld-Dotum-Medium.otf',
	'KoPubWorld-Dotum-Bold.otf': 'https://cdn.jsdelivr.net/npm/font-kopubworld@1.0.3/fonts/KoPubWorld-Dotum-Bold.otf',
	'KoPub-LICENSE.md': 'https://cdn.jsdelivr.net/npm/font-kopubworld@1.0.3/LICENSE.md',
	// 영문 짝 (진짜 이탤릭)
	...Object.fromEntries(
		['Regular', 'Bold', 'It', 'BoldIt'].map((w) => [
			`SourceSans3-${w}.otf`,
			`https://raw.githubusercontent.com/adobe-fonts/source-sans/release/OTF/SourceSans3-${w}.otf`
		])
	),
	// Google Fonts: 구형 UA로 요청하면 서브셋 아닌 TTF 한 파일을 준다
	'NotoSerif-Regular.ttf': 'google:Noto+Serif:ital,wght@0,400',
	'NotoSerif-Bold.ttf': 'google:Noto+Serif:ital,wght@0,700',
	'NotoSerif-Italic.ttf': 'google:Noto+Serif:ital,wght@1,400',
	'NotoSerif-BoldItalic.ttf': 'google:Noto+Serif:ital,wght@1,700',
	// 코드 블록: 한글 D2Coding (OFL) + 영문 JetBrains Mono (OFL)
	'D2Coding.woff2': 'https://cdn.jsdelivr.net/npm/@kfonts/d2coding@0.2.0/D2Coding.woff2',
	'D2CodingBold.woff2': 'https://cdn.jsdelivr.net/npm/@kfonts/d2coding@0.2.0/D2CodingBold.woff2',
	'JetBrainsMono-Regular.ttf': 'google:JetBrains+Mono:wght@400',
	'JetBrainsMono-Bold.ttf': 'google:JetBrains+Mono:wght@700',
	'STIXTwoText-Regular.ttf': 'google:STIX+Two+Text:ital,wght@0,400',
	'STIXTwoText-Bold.ttf': 'google:STIX+Two+Text:ital,wght@0,700',
	'STIXTwoText-Italic.ttf': 'google:STIX+Two+Text:ital,wght@1,400',
	'STIXTwoText-BoldItalic.ttf': 'google:STIX+Two+Text:ital,wght@1,700'
};

async function resolve(url) {
	if (!url.startsWith('google:')) return url;
	const css = await (
		await fetch(`https://fonts.googleapis.com/css2?family=${url.slice(7)}`, {
			headers: { 'User-Agent': 'Mozilla/4.0' }
		})
	).text();
	const m = css.match(/https:[^)]*\.ttf/);
	if (!m) throw new Error(`${url} -> no ttf in css`);
	return m[0];
}

await mkdir(FONTS_DIR, { recursive: true });
for (const [name, url] of Object.entries(FILES)) {
	const dest = join(FONTS_DIR, name);
	if (await access(dest).then(() => true, () => false)) {
		console.log(`skip ${name} (exists)`);
		continue;
	}
	console.log(`fetch ${name} ...`);
	const res = await fetch(await resolve(url), { redirect: 'follow' });
	if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
	await writeFile(dest, Buffer.from(await res.arrayBuffer()));
}
console.log(`done -> ${FONTS_DIR}`);
console.log('Licenses: SIL OFL 1.1 except KoPubWorld (non-commercial only — see KoPub-LICENSE.md).');
