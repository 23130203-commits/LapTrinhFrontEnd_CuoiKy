import {type ReactNode, useEffect, useState} from "react";
import Header from "../components/Header.tsx";
import Footer from "../components/Footer.tsx";
import "./MainLayout.css"


interface MainLayoutProps {
    content: ReactNode
    activeCategory?: string
    goHome?: () => void
    selectCategory?: (category: string) => void
    search?: (keyword: string) => void
}

function MainLayout({ content, activeCategory, goHome, selectCategory, search }: MainLayoutProps) {
    const [scrollTop, setScrollTop] = useState(false)
    useEffect(() => {
        const handleScroll = () => {
          setScrollTop(window.scrollY > 300)
        }
        handleScroll()
        window.addEventListener("scroll", handleScroll)
        return () => {
            window.removeEventListener("scroll", handleScroll)
        }
    }, [])
    const scrollToTop = () => {
      window.scrollTo({top: 0, behavior: "smooth"})
    }

    return (
        <div className="main-Layout">
            <Header activeCategory={activeCategory}
                    goHome={goHome}
                    selectCategory={selectCategory}
                    search={search}></Header>
            <main id="main-content" className="main-layout-content">{content}</main>

            <Footer
                goHome={goHome}
                selectCategory={selectCategory}
            />

            {scrollTop && (
                <button className="scroll" onClick={scrollToTop}>↑</button>
            )}
        </div>
    )
}
export default MainLayout