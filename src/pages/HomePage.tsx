import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Article } from '../types/news'
import NewsCard from '../components/NewsCard'
import { formatDate, getTime } from '../utils/date'
import { getReadHistory, save } from '../utils/readHistory'
import { fetchRecommendations } from '../services/recommendationService'
import { increaseView } from '../utils/numberView.ts'

const HOME_POOL = 12

type HomePageProps = {
    activeCategory?: string
    keyword?: string
    rssArticles: Article[]
    rssLoading: boolean
    rssError: string
    retryRss: () => void
}

function seededShuffle<T>(list: T[], seed: number): T[] {
    let state = Math.floor(seed * 2147483647) || 1
    const next = () => {
        state = (Math.imul(state, 1103515245) + 12345) & 0x7fffffff
        return state / 0x7fffffff
    }
    const copy = [...list]
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1))
        ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy
}

function HomePage({ activeCategory, keyword = '', rssArticles, rssLoading, rssError, retryRss }: HomePageProps) {
    const navigate = useNavigate()
    const [seed] = useState(() => Math.random())
    const [failedFeaturedImage, setFailedFeaturedImage] = useState<number | null>(null)

    const [recommendations, setRecommendations] = useState<Article[]>([])
    const [recommendationsLoading, setRecommendationsLoading] = useState(true)
    const [recommendationsError, setRecommendationsError] = useState(false)
    const [recommendationRequest, setRecommendationRequest] = useState(0)

    useEffect(() => {
        let active = true
        fetchRecommendations(getReadHistory(), rssArticles)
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
    }, [recommendationRequest, rssArticles])

    const retryRecommendations = () => {
        setRecommendationsLoading(true)
        setRecommendationsError(false)
        setRecommendationRequest((count) => count + 1)
    }

    const openArticle = (article: Article) => {
        save(article)
        increaseView(article)
        navigate(`/article/${article.id}`)
    }

    const isHome = !activeCategory && !keyword

    const homeList = useMemo(() => {
        const newest = [...rssArticles]
            .sort((a, b) => getTime(b.date) - getTime(a.date))
            .slice(0, HOME_POOL)
        return seededShuffle(newest, seed)
    }, [rssArticles, seed])

    const searchList = useMemo(() => {
        const normalizedKeyword = keyword.trim().toLocaleLowerCase('vi')
        return rssArticles
            .filter((article) => {
                const matchesCategory = !activeCategory || article.category === activeCategory
                const text = `${article.title} ${article.summary} ${article.content} ${article.category}`
                    .toLocaleLowerCase('vi')
                return matchesCategory && (!normalizedKeyword || text.includes(normalizedKeyword))
            })
            .sort((a, b) => getTime(b.date) - getTime(a.date))
    }, [rssArticles, activeCategory, keyword])

    const list = isHome ? homeList : searchList
    const featuredArticle = isHome ? list[0] : undefined
    const gridArticles = isHome ? list.slice(1) : list

    return (
        <div className="home-page">
            <div className="page-heading">
                <div>
                    <span className="eyebrow">TIN TỨC MỖI NGÀY</span>
                    <h1>
                        {activeCategory || (keyword ? 'Kết quả tìm kiếm' : 'Tin tức nổi bật')}
                    </h1>
                </div>
                <span className="updated-label">Cập nhật liên tục</span>
            </div>

            {rssLoading ? (
                <p className="rss-message" role="status">Đang tải tin mới...</p>
            ) : rssError ? (
                <div className="rss-message" role="alert">
                    <p>{rssError}</p>
                    <button type="button" onClick={retryRss}>Thử tải lại</button>
                </div>
            ) : list.length === 0 ? (
                <div className="empty-state">
                    <h2>Chưa có bài viết phù hợp</h2>
                    <p>Thử một từ khóa khác hoặc chọn chuyên mục khác nhé.</p>
                </div>
            ) : (
                <>
                    {featuredArticle && (
                        <section className="top-news" aria-label="Tin nổi bật">
                            <button
                                className="featured-visual"
                                type="button"
                                onClick={() => openArticle(featuredArticle)}
                                aria-label={`Đọc tin nổi bật: ${featuredArticle.title}`}
                            >
                                {featuredArticle.imageUrl && failedFeaturedImage !== featuredArticle.id ? (
                                    <img
                                        className="featured-image"
                                        src={featuredArticle.imageUrl}
                                        alt=""
                                        onError={() => setFailedFeaturedImage(featuredArticle.id)}
                                    />
                                ) : (
                                    <span className="featured-image-fallback" aria-hidden="true">Ảnh đang cập nhật</span>
                                )}
                                <span className="featured-tag">TIN NỔI BẬT</span>
                                <span className="featured-caption">{featuredArticle.category}</span>
                            </button>

                            <div className="featured-copy">
                                <span className="news-category">{featuredArticle.category}</span>
                                <button
                                    className="featured-title"
                                    type="button"
                                    onClick={() => openArticle(featuredArticle)}
                                    aria-label={`Đọc bài: ${featuredArticle.title}`}
                                >
                                    {featuredArticle.title}
                                </button>
                                <p>{featuredArticle.summary || 'Chưa có mô tả cho bài viết này.'}</p>
                                <div className="news-meta">
                                    <span>{featuredArticle.author}</span>
                                    <span>{formatDate(featuredArticle.date)}</span>
                                </div>
                                <button className="read-more" type="button" onClick={() => openArticle(featuredArticle)}>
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
                                        : 'Tin mới từ VietNamNet'}
                            </h2>
                            <span>{gridArticles.length} bài viết</span>
                        </div>

                        <div className="news-grid">
                            {gridArticles.map((article) => (
                                <NewsCard key={article.id} article={article} onSelect={openArticle} />
                            ))}
                        </div>
                    </section>

                    {isHome && (recommendationsLoading || recommendationsError || recommendations.length > 0) && (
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
                                    <button type="button" onClick={retryRecommendations}>Thử lại</button>
                                </div>
                            ) : (
                                <div className="news-grid">
                                    {recommendations.map((article) => (
                                        <NewsCard key={article.id} article={article} onSelect={openArticle} />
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