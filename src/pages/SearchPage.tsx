import type { ReactNode } from 'react'
import { newsList } from '../data/news'
import type { Article } from '../types/news'
import NewsCard from '../components/NewsCard'
import { getTime } from '../utils/date'

type Props = {
    keyword: string
    articles?: Article[]
    onOpen: (id: number) => void
}

function plain(text: string): string {
    return text
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'd')
        .toLowerCase()
}

function SearchPage({ keyword, articles = newsList, onOpen }: Props) {
    const words = plain(keyword).trim().split(/\s+/).filter((word) => word !== '')
    const result: Article[] = []
    if (words.length > 0) {
        for (const item of articles) {
            const text = plain(item.title + ' ' + item.summary + ' ' + item.content + ' ' + item.category)
            if (words.every((word) => text.includes(word))) {
                result.push(item)
            }
        }
    }
    result.sort((a, b) => getTime(b.date) - getTime(a.date))

    const openCard = (article: Article) => onOpen(article.id)

    let body: ReactNode
    if (words.length === 0) {
        body = (
            <div className="empty-state">
                <h2>Hãy nhập từ khóa để tìm kiếm</h2>
                <p>Bạn có thể tìm theo tiêu đề, nội dung hoặc chuyên mục.</p>
            </div>
        )
    } else if (result.length === 0) {
        body = (
            <div className="empty-state">
                <h2>Không tìm thấy bài viết phù hợp</h2>
                <p>Thử một từ khóa khác nhé.</p>
            </div>
        )
    } else {
        body = (
            <section className="news-section">
                <div className="section-title-row">
                    <h2>Bài viết tìm được</h2>
                    <span>{result.length} bài viết</span>
                </div>
                <div className="news-grid">
                    {result.map((item) => (
                        <NewsCard key={item.id} article={item} onSelect={openCard} />
                    ))}
                </div>
            </section>
        )
    }

    return (
        <div className="home-page">
            <div className="page-heading">
                <div>
                    <span className="eyebrow">TÌM KIẾM</span>
                    <h1>Kết quả tìm kiếm</h1>
                </div>
                {words.length > 0 && <span className="updated-label">Từ khóa: {keyword.trim()}</span>}
            </div>
            {body}
        </div>
    )
}

export default SearchPage