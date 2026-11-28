// "코드처럼 보이는 문단" 판정 — 서버(미리보기·내보내기 표시)와 브라우저(코드 필터)가 같은 기준을 쓴다.
// PDF·OCR을 거친 책은 코드 목록이 <pre> 대신 줄마다 <p>로 쪼개져 들어오는 일이 흔하다.
// ponytail: 휴리스틱이다. 놓치거나 잘못 잡는 책을 만나면 여기 신호를 더한다.
import type { Block } from '$lib/types';

const WHOLE_CODE = /^<(code|tt|kbd|samp)\b[^>]*>[\s\S]*<\/\1>$/i;
const STARTS = /^(\$ |>>> |#include\b|#!\/|import \S|from \S+ import\b|def \w+\(|class \w+[:({]|function\b|const |let |var |public |private |return\b|if ?\(|for ?\(|while ?\(|<\/?[a-z][\w-]*[ >])/;
const SYMBOLS = /[{}[\]();=<>_$#|\\]/g;

export function looksLikeCode(tag: string, html: string): boolean {
	if (tag !== 'p') return false; // 제목·목록·표 칸은 건드리지 않는다
	if (WHOLE_CODE.test(html.trim())) return true; // 문단 전체가 <code> 한 덩어리
	const t = html
		.replace(/<[^>]*>/g, '')
		.replace(/&nbsp;|&#160;/g, ' ')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&amp;/g, '&')
		.trim();
	if (!t || t.length > 300) return false;
	if (STARTS.test(t)) return true;
	if (/[;{]$/.test(t) || /^[})\]]/.test(t)) return true;
	// 문장으로 끝나고 소문자 낱말이 이어지면 산문 — 기호가 좀 많아도 코드로 보지 않는다
	const prose = /[.!?]["')]?$/.test(t) && /(^|\s)[a-z]+\s[a-z]+\s[a-z]+/.test(t);
	return !prose && (t.match(SYMBOLS)?.length ?? 0) / t.length > 0.1;
}

/**
 * 번역 대기열(Codex·MCP get_blocks)이 맡을 블록. 코드 블록을 켜 두면 코드 문단은 출력에 원문이 나가므로
 * 번역해 봐야 버려진다 — 대기열에서 뺀다. 블록 하나를 콕 집어 번역하는 건 막지 않는다.
 */
export function needsTranslation(block: Block, codeBlocks: boolean): boolean {
	return block.status === 'untranslated' && !(codeBlocks && looksLikeCode(block.tag, block.sourceHtml));
}

