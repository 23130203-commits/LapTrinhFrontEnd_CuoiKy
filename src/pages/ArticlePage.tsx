import { newsList } from '../data/news'
import type { Article } from '../types/news'
import NewsCard from '../components/NewsCard'
import { formatDate } from '../utils/date'

type Props = {
    id: number
    articles?: Article[]
    onBack?: () => void
    onSelect?: (article: Article) => void
}

function ArticlePage({ id, articles = newsList, onBack, onSelect }: Props) {
    let article: Article | null = null
    for (const item of articles) {
        if (item.id === id) {
            article = item
        }
    }

    if (article === null) {
        return (
            <div className="empty-state">
                <h2>Không tìm thấy bài viết</h2>
                {onBack && (
                    <button className="back-link" type="button" onClick={onBack}>
                        ← Quay lại
                    </button>
                )}
            </div>
        )
    }

    const related: Article[] = []
    for (const item of articles) {
        if (item.category === article.category && item.id !== article.id && related.length < 3) {
            related.push(item)
        }
    }

    const paragraphs = article.content.split('\n').filter((text) => text.trim() !== '')

    return (
        <>
            <article className="article-detail">
                {onBack && (
                    <button className="back-link" type="button" onClick={onBack}>
                        ← Quay lại
                    </button>
                )}
                <span className="news-category">{article.category}</span>
                <h1>{article.title}</h1>
                {article.summary && <p className="article-summary">{article.summary}</p>}

                <div className="news-meta article-byline">
                    <span>{article.author}</span>
                    <span>{formatDate(article.date)}</span>
                </div>
                <div className="article-cover" />

                {paragraphs.length === 0 && <p className="article-content">Bài viết chưa có nội dung đầy đủ.</p>}
                {paragraphs.map((text, index) => (
                    <p className="article-content" key={index}>
                        {text}
                    </p>
                ))}
                {article.sourceUrl && (
                    <div className="article-original">
                        <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer">
                            Mở bài gốc trên {article.source || 'trang báo'} ↗
                        </a>
                        <iframe
                            className="article-frame"
                            src={article.sourceUrl}
                            title={article.title}
                            loading="lazy"
                        />
                    </div>
                )}
            </article>

            {onSelect && related.length > 0 && (
                <section className="news-section">
                    <div className="section-title-row">
                        <h2>Tin liên quan</h2>
                    </div>
                    <div className="news-grid">
                        {related.map((item) => (
                            <NewsCard key={item.id} article={item} onSelect={onSelect} variant="compact" />
                        ))}
                    </div>
                </section>
            )}
        </>
    )
}

export default ArticlePage