export type ArticleBlock =
    | { type: 'p'; text: string }
    | { type: 'h'; text: string }
    | { type: 'quote'; text: string }
    | { type: 'img'; src: string; caption: string }

const CONTENT_SELECTORS = ['[itemprop="articleBody"]', '.maincontent', '.content-detail', '.article-content', '.main-content', 'article',]
const REMOVE_SELECTORS = 'script, style, noscript, iframe, form, nav, header, footer, aside, [class*="related"]'
const cache = new Map<string, ArticleBlock[]>()

function cleanText(text: string | null): string {
    return (text || '').replace(/\s+/g, ' ').trim()
}

function resolveImageUrl(src: string): string {
    if (!src || src.startsWith('data:')) return ''
    try {
        const url = new URL(src, 'https://vietnamnet.vn').href
        return url.startsWith('http://') || url.startsWith('https://') ? url : ''
    } catch {
        return ''
    }
}

export function toProxyUrl(sourceUrl: string): string | null {
    try {
        const url = new URL(sourceUrl)
        if (url.hostname !== 'vietnamnet.vn' && !url.hostname.endsWith('.vietnamnet.vn')) {
            return null
        }
        return '/vnn' + url.pathname + url.search
    } catch {
        return null
    }
}

function extractBlocks(root: Element): ArticleBlock[] {
    const blocks: ArticleBlock[] = []
    const nodes = root.querySelectorAll('p, h2, h3, blockquote, img')

    nodes.forEach((node) => {
        const tag = node.tagName.toLowerCase()
        if (node.closest('figcaption')) return
        if (tag === 'p' && node.closest('blockquote')) return
        if (tag === 'img') {
            const src = resolveImageUrl(node.getAttribute('data-src') || node.getAttribute('src') || '')
            if (!src) return
            const caption = cleanText(node.closest('figure')?.querySelector('figcaption')?.textContent ?? '')
            blocks.push({ type: 'img', src, caption })
            return
        }

        const text = cleanText(node.textContent)
        if (tag === 'blockquote') {
            blocks.push({ type: 'quote', text })
        } else {
            blocks.push({ type: tag === 'p' ? 'p' : 'h', text })
        }
    })
    return blocks
}

export function parseArticleHtml(html: string): ArticleBlock[] {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    doc.querySelectorAll(REMOVE_SELECTORS).forEach((el) => el.remove())
    for (const selector of CONTENT_SELECTORS) {
        const root = doc.querySelector(selector)
        if (!root) continue
        const blocks = extractBlocks(root)
        const pCount = blocks.filter((b) => b.type === 'p').length
        if (pCount >= 2) return blocks
    }
}

export async function fetchArticleBody(
    sourceUrl: string,
    signal?: AbortSignal,
    timeout = 8000,
): Promise<ArticleBlock[]> {
    const cached = cache.get(sourceUrl)
    if (cached) return cached
    const proxyUrl = toProxyUrl(sourceUrl)
    const controller = new AbortController()
    let timedOut = false
    const timer = setTimeout(() => {
        timedOut = true
        controller.abort()
    }, timeout)

    const onAbort = () => controller.abort()
    signal?.addEventListener('abort', onAbort)

    try {
        const res = await fetch(proxyUrl, { signal: controller.signal })
        if (!res.ok) {
            throw new Error('Trang bài gốc trả về lỗi ' + res.status)
        }

        const blocks = parseArticleHtml(await res.text())
        if (blocks.length === 0) {
            throw new Error('Không đọc được nội dung đầy đủ của bài viết')
        }

        cache.set(sourceUrl, blocks)
        return blocks
    } catch (error) {
        if (timedOut) {
            throw new Error('Tải nội dung bài viết quá thời gian chờ', { cause: error })
        }
        if (signal?.aborted) throw error
        if (error instanceof Error && error.message.startsWith('Trang bài gốc')) throw error
        if (error instanceof Error && error.message.startsWith('Không đọc được')) throw error
        throw new Error('Không kết nối được tới trang bài gốc', { cause: error })
    } finally {
        clearTimeout(timer)
        signal?.removeEventListener('abort', onAbort)
    }
}