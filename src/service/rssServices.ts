import type { Article } from '../types/news'
import { getTime } from '../utils/date'

export type RssFeed = {
    url: string
    category: string
    source?: string
}

function cleanText(html: string, keepLines = false): string {
    let text = html
    if (keepLines) {
        text = text.replace(/<\/p>|<br\s*\/?>/gi, '\n')
    }
    const doc = new DOMParser().parseFromString(text, 'text/html')
    text = doc.body.textContent || ''
    text = text.replace(/[ \t]+/g, ' ')
    if (keepLines) {
        return text.replace(/\s*\n\s*/g, '\n').trim()
    }
    return text.replace(/\s+/g, ' ').trim()
}

function getText(parent: Element, tag: string): string {
    const node = parent.getElementsByTagName(tag)[0]
    return node && node.textContent ? node.textContent.trim() : ''
}

function getAttr(parent: Element, tag: string, attr: string): string {
    const node = parent.getElementsByTagName(tag)[0]
    return node ? node.getAttribute(attr) || '' : ''
}

function isHttp(url: string): boolean {
    return url.startsWith('http://') || url.startsWith('https://')
}

function makeId(text: string): number {
    let hash = 0
    for (let i = 0; i < text.length; i++) {
        hash = (hash * 31 + text.charCodeAt(i)) % 1000000007
    }
    return 1000000 + hash
}

function findImage(item: Element, html: string): string {
    const enclosures = item.getElementsByTagName('enclosure')
    for (let i = 0; i < enclosures.length; i++) {
        const type = enclosures[i].getAttribute('type') || ''
        const url = enclosures[i].getAttribute('url') || ''
        if (type.startsWith('image') && isHttp(url)) {
            return url
        }
    }
    const media = getAttr(item, 'media:content', 'url') || getAttr(item, 'media:thumbnail', 'url') || getText(item, 'image')
    if (isHttp(media)) {
        return media
    }
    const img = new DOMParser().parseFromString(html, 'text/html').querySelector('img')
    const src = img ? img.getAttribute('src') || '' : ''
    return isHttp(src) ? src : ''
}

export function parseRss(xml: string, feed: RssFeed): Article[] {
    const doc = new DOMParser().parseFromString(xml, 'text/xml')
    if (doc.getElementsByTagName('parsererror').length > 0 || doc.documentElement.nodeName !== 'rss') {
        throw new Error('Dữ liệu nhận được không phải RSS hợp lệ')
    }

    const source = feed.source || getText(doc.documentElement, 'title')
    const items = doc.getElementsByTagName('item')
    const list: Article[] = []

    for (let i = 0; i < items.length; i++) {
        const item = items[i]
        const title = cleanText(getText(item, 'title'))
        const link = getText(item, 'link')
        if (title === '' || !isHttp(link)) {
            continue
        }

        const description = getText(item, 'description')
        const body = getText(item, 'content:encoded') || description
        const summary = cleanText(description)
        const time = new Date(getText(item, 'pubDate'))

        list.push({
            id: makeId(getText(item, 'guid') || link),
            title,
            summary: summary.length > 200 ? summary.slice(0, 200) + '...' : summary,
            content: cleanText(body, true),
            category: feed.category,
            author: getText(item, 'dc:creator') || getText(item, 'author') || source,
            date: Number.isNaN(time.getTime()) ? '' : time.toISOString(),
            source,
            sourceUrl: link,
            imageUrl: findImage(item, body),
        })
    }
    return list
}

export async function fetchRss(feed: RssFeed, signal?: AbortSignal, timeout = 8000): Promise<Article[]> {
    const controller = new AbortController()
    let timedOut = false
    const timer = setTimeout(() => {
        timedOut = true
        controller.abort()
    }, timeout)
    if (signal) {
        signal.addEventListener('abort', () => controller.abort())
    }

    let response: Response
    try {
        response = await fetch(feed.url, { signal: controller.signal })
    } catch (error) {
        if (timedOut) {
            throw new Error('Tải RSS quá thời gian chờ, vui lòng thử lại', { cause: error })
        }
        if (signal && signal.aborted) {
            throw error
        }
        throw new Error('Không kết nối được tới nguồn RSS (kiểm tra mạng hoặc CORS)', { cause: error })
    } finally {
        clearTimeout(timer)
    }

    if (!response.ok) {
        throw new Error('Nguồn RSS trả về lỗi ' + response.status)
    }
    const xml = await response.text()
    return parseRss(xml, feed)
}

export async function fetchAllRss(feeds: RssFeed[], signal?: AbortSignal): Promise<Article[]> {
    const results = await Promise.allSettled(feeds.map((feed) => fetchRss(feed, signal)))
    const list: Article[] = []
    let firstError = ''

    for (const result of results) {
        if (result.status === 'fulfilled') {
            list.push(...result.value)
        } else if (firstError === '') {
            firstError = result.reason instanceof Error ? result.reason.message : 'Không tải được RSS'
        }
    }
    if (list.length === 0 && firstError !== '') {
        throw new Error(firstError)
    }

    const unique: Article[] = []
    for (const item of list) {
        if (!unique.some((other) => other.id === item.id && other.category === item.category)) {
            unique.push(item)
        }
    }
    unique.sort((a, b) => getTime(b.date) - getTime(a.date))
    return unique
}