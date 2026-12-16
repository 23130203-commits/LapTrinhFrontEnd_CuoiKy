import './App.css'
import MainLayout from "./layouts/MainLayout.tsx";
import HomePage from './pages/HomePage'
import CategoryPage from './pages/CategoryPage'
import SearchPage from './pages/SearchPage.tsx'
import ArticlePage from './pages/ArticlePage.tsx'
import type {Article} from "./types/news.ts";
import { useRss } from './hooks/useRss.ts'
import { feeds } from './config/feeds.ts'
import {Routes, Route, useNavigate, useParams, useSearchParams, useMatch} from "react-router-dom";
import {save} from "./utils/readHistory.ts";
import {increaseView} from "./utils/numberView.ts";
import CalendarPage from "./pages/CalendarPage.tsx";
import SubmitArticle from "./pages/SubmitArticle.tsx";
import EditorialOffice from "./pages/EditorialOffice.tsx";

function CategoryRoute({articles, onOpen}: {
    articles: Article[]
    onOpen: (id: number) => void
}) {
    const {category} = useParams()
    return (<CategoryPage category={category || ''} articles={articles} onOpen={onOpen} />)
}

function SearchRoute({articles, onOpen}:  {
    articles: Article[]
    onOpen: (id: number) => void
})  {
    const [param] = useSearchParams()
    return (<SearchPage keyword={param.get('q') || ''} articles={articles} onOpen={onOpen} />)
}

function ArticleRoute({articles, onSelect}: {
    articles: Article[]
    onSelect: (article: Article) => void
})  {
    const {id} = useParams()
    const navigate = useNavigate()
    return (<ArticlePage id={Number(id)} articles={articles} onBack={() => navigate(-1)} onSelect={onSelect} />)
}

function App() {
    const navigate = useNavigate()
    const {data: rssArticles, loading: rssLoading, error: rssError, retry: retryRss} = useRss(feeds)
    const articles = rssArticles
    const categoryMatch = useMatch('/category/:category')
    const activeCategory = categoryMatch?.params.category || ''

    const goHome = () => {
        navigate('/')
    }

    const selectCategory = (category: string) => {
        navigate(`/category/${encodeURIComponent(category)}`)
    }

    const search = (value: string) => {
        navigate(`/search?q=${encodeURIComponent(value)}`)
    }

    const openArticle = (article: Article) => {
        save(article)
        increaseView(article)
        navigate(`/article/${article.id}`)
    }

    const openArticleById = (id: number) => {
        const article = articles.find(item => item.id === id)

        if (article) {
            openArticle(article)
        }
    }

    const pageContent = (
        <Routes>
            <Route path="/" element={<HomePage rssArticles={rssArticles} rssLoading={rssLoading} rssError={rssError} retryRss={retryRss} />} />
            <Route path="/category/:category" element={<CategoryRoute articles={articles} onOpen={openArticleById} />}/>
            <Route path="/search" element={<SearchRoute articles={articles} onOpen={openArticleById} />}/>
            <Route path="/article/:id" element={<ArticleRoute articles={articles} onSelect={openArticle} />}/>
            <Route path="*" element={<h2>Không tìm thấy trang</h2>} />
            <Route path="/lich-van-nien" element={<CalendarPage />}/>
            <Route path="/doc-gia-gui-bai" element={<SubmitArticle />}/>
            <Route path="/lien-he-toa-soan" element={<EditorialOffice />}/>
        </Routes>
    )

    return (
        <MainLayout
            content={pageContent}
            activeCategory={activeCategory}
            goHome={goHome}
            selectCategory={selectCategory}
            search={search}
            openArticle={openArticle}
        />
    )
}

export default App