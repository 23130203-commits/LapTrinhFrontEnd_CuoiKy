import './App.css'
import MainLayout from "./layouts/MainLayout.tsx";
import HomePage from './pages/HomePage'
import CategoryPage from './pages/CategoryPage'
import SearchPage from './pages/SearchPage.tsx'
import ArticlePage from './pages/ArticlePage.tsx'
import type {Article} from "./types/news.ts";
import { newsList } from './data/news'
import {Routes, Route, useNavigate, useParams, useSearchParams, useMatch} from "react-router-dom";
import {save} from "./utils/readHistory.ts";
import {increaseView} from "./utils/numberView.ts";
import CalendarPage from "./pages/CalendarPage.tsx";
import SubmitArticle from "./pages/SubmitArticle.tsx";
import EditorialOffice from "./pages/EditorialOffice.tsx";

function CategoryRoute({onOpen}: {
  onOpen: (id: number) => void
}) {
  const {category} = useParams()
  return (<CategoryPage category={category || ''} onOpen={onOpen} />)
}

function SearchRoute({onOpen}:  {
  onOpen: (id: number) => void
})  {
  const [param] = useSearchParams()
  return (<SearchPage keyword={param.get('q') || ''} onOpen={onOpen} />)
}

function ArticleRoute({onSelect}: {
  onSelect: (article: Article) => void
})  {
  const {id} = useParams()
  const navigate = useNavigate()
  return (<ArticlePage id={Number(id)} onBack={() => navigate(-1)} onSelect={onSelect} />)
}

function App() {
  const navigate = useNavigate()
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
    const article = newsList.find(item => item.id === id)

    if (article) {
      openArticle(article)
    }
  }

  const pageContent = (
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/category/:category" element={<CategoryRoute onOpen={openArticleById} />}/>
        <Route path="/search" element={<SearchRoute onOpen={openArticleById} />}/>
        <Route path="/article/:id" element={<ArticleRoute onSelect={openArticle} />}/>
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
