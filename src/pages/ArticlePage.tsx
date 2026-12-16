import type { Article } from '../types/news'
import NewsCard from '../components/NewsCard'
import { formatDate } from '../utils/date'
import {useEffect, useState} from "react";
import {useArticleBody} from "../hooks/useArticleBody.ts";
import './css/ArticlePage.css'

type Props = {
    id: number
    articles?: Article[]
    onBack?: () => void
    onSelect?: (article: Article) => void
    loading?: boolean
}

function ArticlePage({ id, articles = [], onBack, onSelect, loading = false }: Props) {
    const [failedCoverId, setFailedCoverId] = useState<number | null>(null)
    const article = articles.find((item) => item.id === id) ?? null
    const body = useArticleBody(article?.sourceUrl)
    useEffect(() => {window.scrollTo(0,0)},[id])

    if (article === null) {
        if (loading) {
            return (
                <div className="article-detail" role="status" aria-live="polite">
                    <p className="article-loading">Đang tải bài viết...</p>
                    <span className="article-skeleton" />
                    <span className="article-skeleton" />
                    <span className="article-skeleton article-skeleton-short" />
                </div>
            )
        }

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

    const related = articles
        .filter((item) => item.category === article.category && item.id !== article.id)
        .slice(0, 3)

    const summary = article.summary.trim()
    const rssParagraphs = article.content
        .split('\n')
        .filter((text) => text.trim() !== '' && text.trim() !== summary)

    const blocks = body.blocks.filter((block, index) => {
        if (block.type === 'img') {
            return block.src !== article.imageUrl
        }
        return !(index === 0 && block.type === 'p' && block.text === summary)
    })

    const showCover = Boolean(article.imageUrl) && failedCoverId !== article.id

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
                    {article.source && <span>Nguồn: {article.source}</span>}
                    <span>{formatDate(article.date)}</span>
                </div>

                {showCover && (
                    <figure className="article-figure article-figure-cover">
                        <img
                            src={article.imageUrl}
                            alt={article.title}
                            referrerPolicy="no-referrer"
                            onError={() => setFailedCoverId(article.id)}
                        />
                    </figure>
                )}

                {body.status === 'loading' && (
                    <div role="status" aria-live="polite">
                        <p className="article-loading">Đang tải toàn văn bài viết...</p>
                        <span className="article-skeleton" />
                        <span className="article-skeleton" />
                        <span className="article-skeleton article-skeleton-short" />
                    </div>
                )}

                {body.status === 'done' &&
                    blocks.map((block, index) => {
                        if (block.type === 'img') {
                            return (
                                <figure className="article-figure" key={index}>
                                    <img
                                        src={block.src} alt={block.caption}
                                        loading="lazy" referrerPolicy="no-referrer"
                                        onError={(e) => {
                                            e.currentTarget.closest('figure')?.remove()
                                        }}
                                    />
                                    {block.caption && <figcaption>{block.caption}</figcaption>}
                                </figure>
                            )
                        }
                        if (block.type === 'h') return <h2 className="article-subheading" key={index}>{block.text}</h2>
                        if (block.type === 'quote') return <blockquote className="article-quote" key={index}>{block.text}</blockquote>
                        return <p className="article-content" key={index}>{block.text}</p>
                    })}

                {(body.status === 'error' || body.status === 'idle') && (
                    <>
                        {rssParagraphs.map((text, index) => (
                            <p className="article-content" key={index}>{text}</p>
                        ))}
                        {rssParagraphs.length === 0 && !article.sourceUrl && (
                            <p className="article-content">Bài viết chưa có nội dung đầy đủ.</p>
                        )}
                        {article.sourceUrl && (
                            <div className="article-source-card" role="alert">
                                <p>{body.error || 'Chưa có toàn văn bài viết.'} Bạn có thể đọc đầy đủ tại trang gốc.</p>
                                <div className="article-source-actions">
                                    {body.status === 'error' && (
                                        <button type="button" onClick={body.retry}>Thử tải lại</button>
                                    )}
                                    <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer">
                                        Đọc trên {article.source || 'trang gốc'} ↗
                                    </a>
                                </div>
                            </div>
                        )}
                    </>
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