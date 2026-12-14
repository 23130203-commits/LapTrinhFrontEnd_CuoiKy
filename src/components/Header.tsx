import {useRef, useState} from "react"
import './css/header.css'
import logo from '../assets/VNN.png'
import CategoryMenu from './CategoryMenu'
import type {FormEvent, KeyboardEvent, MouseEvent} from "react"
import {getReadHistory, readTime} from '../utils/readHistory.ts'
import type { readHistory } from '../utils/readHistory'
import {getNumberView, type numberView} from "../utils/numberView.ts";
import type {Article} from "../types/news.ts";

interface HeaderProps {
    activeCategory?: string
    goHome?: () => void
    selectCategory?: (category: string) => void
    search?: (keyword: string) => void
    openArticle: (article: Article) => void
}
type Panel = 'history' | 'views' | null

function Header({ activeCategory, goHome, selectCategory, search, openArticle }: HeaderProps) {
    const [keyword, setKeyword] = useState('')
    const [panel, setPanel] = useState<Panel>(null)
    const [readHistory, setReadHistory] = useState<readHistory[]>([])
    const [numberView, setNumberView] = useState<numberView[]>([])
    const historyBtnRef = useRef<HTMLAnchorElement>(null)
    const viewsBtnRef = useRef<HTMLAnchorElement>(null)

    const today = new Date().toLocaleDateString('vi-VN', {
        weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
    })
    const handleGohome = (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()
        setPanel(null)
        if (goHome) goHome()
    }
    const handleSearch = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (keyword.trim() === '') return
        setPanel(null)
        if (search) search(keyword.trim())
    }
    const togglePanel = (target: Exclude<Panel, null>) => {
        if (panel === target) {
            setPanel(null)
            return
        }
        if (target === 'history') setReadHistory(getReadHistory())
        else setNumberView(getNumberView())
        setPanel(target)
    }
    const closePanel = (returnFocus: boolean) => {
        const current = panel
        setPanel(null)
        if (returnFocus) {
            const button = current === 'history' ? historyBtnRef.current : viewsBtnRef.current
            button?.focus()
        }
    }
    const handleOpenArticle = (article: Article) => {
        setPanel(null)
        openArticle(article)
    }
    const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
        if (e.key === 'Escape' && panel) {
            e.stopPropagation()
            closePanel(true)
        }
    }

    return (
        <header className="header" onKeyDown={handleKeyDown}>
            <div className="header-top">
                <div className="header-container header-top-content">
                    <span>{today}</span>
                    <div className="header-top-links">
                        <a href="#panel-history" role="button" ref={historyBtnRef}
                           onClick={(e) => { e.preventDefault(); togglePanel('history') }}
                           aria-expanded={panel === 'history'} aria-controls="panel-history">
                            Tin mới đọc
                        </a>
                        <a href="#panel-views" role="button" ref={viewsBtnRef}
                           onClick={(e) => { e.preventDefault(); togglePanel('views') }}
                           aria-expanded={panel === 'views'} aria-controls="panel-views">
                            Đọc nhiều
                        </a>
                    </div>
                </div>
            </div>
            <div className="header-container header-main">
                <a href="/" className="header-logo" onClick={handleGohome} aria-label="Về trang chủ">
                    <img src={logo} alt="VietNamNet" />
                </a>
                <form className="header-search" onSubmit={handleSearch}>
                    <input type="search" placeholder="Tìm kiếm tin tức..." value={keyword}
                           onChange={(e) => setKeyword(e.target.value)} aria-label="Từ khóa tìm kiếm" />
                    <button type="submit">Tìm</button>
                </form>
            </div>
            <CategoryMenu activeCategory={activeCategory} goHome={goHome} selectCategory={selectCategory} />

            {panel === 'history' && (
                <section id="panel-history" className="read-history" aria-labelledby="panel-history-title">
                    <div className="history-header">
                        <h3 id="panel-history-title">Tin mới đọc</h3>
                        <button type="button" onClick={() => closePanel(true)} >
                            <span aria-hidden="true">X</span>
                        </button>
                    </div>

                    {readHistory.length === 0 ? (
                        <p>Bạn chưa đọc bài báo nào.</p>
                    ) : (
                        <ul className="history-list">
                            {readHistory.map(item => (
                                <li key={item.article.id}>
                                    <a href={`/article/${item.article.id}`} onClick={(e) => {
                                        e.preventDefault()
                                        handleOpenArticle(item.article)
                                    }} className="link">{item.article.title}</a>
                                    <time dateTime={new Date(item.readAt).toISOString()}>{readTime(item.readAt)}</time>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            )}

            {panel === 'views' && (
                <section id="panel-views" className="read-history" aria-labelledby="panel-views-title">
                    <div className="history-header">
                        <h3 id="panel-views-title">Đọc nhiều</h3>
                        <button type="button" onClick={() => closePanel(true)} >
                            <span aria-hidden="true">X</span>
                        </button>
                    </div>

                    {numberView.length === 0 ? (
                        <p>Chưa có bài báo nào được đọc</p>
                    ) : (
                        <ul className="history-list">
                            {numberView.map((item) => (
                                <li key={item.article.id}>
                                    <a href={`/article/${item.article.id}`} onClick={(e) => {
                                        e.preventDefault()
                                        handleOpenArticle(item.article)
                                    }} className="link">{item.article.title}</a>
                                    <span className="view-count">{item.views} Lượt đọc </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            )}
        </header>
    )
}
export default Header