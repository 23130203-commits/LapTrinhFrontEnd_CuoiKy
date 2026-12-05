import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Article } from '../types/news'
import { newsList } from '../data/news'
import NewsCard from '../components/NewsCard'
import { formatDate, getTime } from '../utils/date'
import { getReadHistory, save } from '../utils/readHistory'
import { fetchRecommendations } from '../services/recommendationService'
import {increaseView} from "../utils/numberView.ts";

type HomePageProps = {
    activeCategory?: string
    keyword?: string
}

function HomePage({ activeCategory, keyword = '' }: HomePageProps) {
    const navigate = useNavigate()

    const [recommendations, setRecommendations] = useState<Article[]>([])
    const [recommendationsLoading, setRecommendationsLoading] = useState(true)
    const [recommendationsError, setRecommendationsError] = useState(false)
    const [recommendationRequest, setRecommendationRequest] = useState(0)

    useEffect(() => {
        let active = true
        setRecommendationsLoading(true)
        setRecommendationsError(false)

        fetchRecommendations(getReadHistory(), newsList)
            .then((articles) => {
                if (active) setRecommendations(articles)
            })
            .catch(() => {
                if (active) setRecommendationsError(true)
            })
            .finally(() => {
                if (active) setRecommendationsLoading(false)
            })

        return () => {
            active = false
        }
    }, [recommendationRequest])

    const openArticle = (article: Article) => {
        save(article)
        increaseView(article)
        navigate(`/article/${article.id}`)
    }

    const filteredNews = useMemo(() => {
        const normalizedKeyword = keyword.trim().toLocaleLowerCase('vi')

        return newsList.filter((article) => {
            const matchesCategory =
                !activeCategory || article.category === activeCategory

            const searchableText =
                `${article.title} ${article.summary} ${article.content} ${article.category}`
                    .toLocaleLowerCase('vi')

            return (
                matchesCategory &&
                (!normalizedKeyword || searchableText.includes(normalizedKeyword))
            )
        })
            .sort((a, b) => getTime(b.date) - getTime(a.date))
    }, [activeCategory, keyword])

    const featuredArticle = filteredNews[0]
    const otherArticles = filteredNews.slice(1)

    return (
        <div className="home-page">
            <div className="page-heading">
                <div>
                    <span className="eyebrow">TIN TỨC MỖI NGÀY</span>

                    <h1>
                        {activeCategory ||
                            (keyword ? 'Kết quả tìm kiếm' : 'Tin tức nổi bật')}
                    </h1>
                </div>

                <span className="updated-label">
                    Cập nhật liên tục
                </span>
            </div>

            {filteredNews.length === 0 ? (
                <div className="empty-state">
                    <h2>Chưa tìm thấy bài viết phù hợp</h2>
                    <p>
                        Thử một từ khóa khác hoặc chọn chuyên mục khác nhé.
                    </p>
                </div>
            ) : (
                <>
                    {!keyword && !activeCategory && featuredArticle && (
                        <section className="top-news" aria-label="Tin nổi bật">
                            <button
                                className="featured-visual"
                                type="button"
                                onClick={() => openArticle(featuredArticle)}
                                aria-label={`Đọc tin nổi bật: ${featuredArticle.title}`}
                            >
                                <span className="featured-tag">
                                    TIN NỔI BẬT
                                </span>

                                <span className="featured-caption">
                                    {featuredArticle.category}
                                </span>
                            </button>

                            <div className="featured-copy">
                                <span className="news-category">
                                    {featuredArticle.category}
                                </span>

                                <button
                                    className="featured-title"
                                    type="button"
                                    onClick={() => openArticle(featuredArticle)}
                                    aria-label={`Đọc bài: ${featuredArticle.title}`}
                                >
                                    {featuredArticle.title}
                                </button>

                                <p>{featuredArticle.summary|| 'Chưa có mô tả cho bài viết này.'}</p>

                                <div className="news-meta">
                                    <span>{featuredArticle.author}</span>
                                    <span>
                                        {formatDate(featuredArticle.date)}
                                    </span>
                                </div>

                                <button
                                    className="read-more"
                                    type="button"
                                    onClick={() => openArticle(featuredArticle)}
                                >
                                    Đọc bài viết <span>→</span>
                                </button>
                            </div>
                        </section>
                    )}

                    <section className="news-section">
                        <div className="section-title-row">
                            <h2>
                                {keyword
                                    ? 'Bài viết tìm được'
                                    : activeCategory
                                        ? `Tin ${activeCategory}`
                                        : 'Tin mới nhất'}
                            </h2>

                            <span>{filteredNews.length} bài viết</span>
                        </div>

                        <div className="news-grid">
                            {(activeCategory || keyword
                                    ? filteredNews
                                    : otherArticles
                            ).map((article) => (
                                <NewsCard
                                    key={article.id}
                                    article={article}
                                    onSelect={openArticle}
                                />
                            ))}
                        </div>

                        {!activeCategory && !keyword && featuredArticle && (
                            <div className="latest-featured-mobile">
                                <NewsCard
                                    article={featuredArticle}
                                    onSelect={openArticle}
                                />
                            </div>
                        )}
                    </section>

                    {!activeCategory && !keyword && (recommendationsLoading || recommendationsError || recommendations.length > 0) && (
                        <section className="news-section recommendations-section" aria-label="Gợi ý đọc tiếp">
                            <div className="section-title-row">
                                <h2>Gợi ý đọc tiếp</h2>
                                <span>Dựa trên tin bạn vừa đọc</span>
                            </div>
                            {recommendationsLoading ? (
                                <p className="recommendations-message" role="status">Đang tải gợi ý...</p>
                            ) : recommendationsError ? (
                                <div className="recommendations-message" role="alert">
                                    <p>Chưa tải được gợi ý bài viết.</p>
                                    <button type="button" onClick={() => setRecommendationRequest((count) => count + 1)}>
                                        Thử lại
                                    </button>
                                </div>
                            ) : (
                                <div className="news-grid">
                                    {recommendations.map((article) => (
                                        <NewsCard
                                            key={article.id}
                                            article={article}
                                            onSelect={openArticle}
                                        />
                                    ))}
                                </div>
                            )}
                        </section>
                    )}
                </>
            )}
        </div>
    )
}

export default HomePage
