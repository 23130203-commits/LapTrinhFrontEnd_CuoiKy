import {useState} from "react";
import type {MouseEvent} from "react";
import './css/categoryMenu.css'
import * as React from "react";
import {useNavigate} from "react-router-dom";

interface CategoryMenuProps {
    activeCategory?: string
    goHome?: () => void
    selectCategory?: (category: string) => void
}
const categories = [
    {   name: 'Chính trị',
        subCategory: [
            {name: 'Sự kiện'},
            {name: 'Xây dựng đảng'},
            {name: 'Đối ngoại'},
            {name: 'Bàn luận'},
            {name: 'Kỷ nguyên mới của dân tộc'},
            {name: 'Quốc phòng'},
            {name: 'Quốc hội'}
        ]},
    {   name: 'Thời sự',
        subCategory: [
            {name: 'Dân sinh'},
            {name: 'Giao thông'},
            {name: 'Tin nóng'},
            {name: 'Đô thị'},
            {name: 'Pháp luật'}
        ]},
    {   name: 'Kinh doanh',
        subCategory: [
            {name: 'Tài chính'},
            {name: 'Đầu tư'},
            {name: 'Thị trường'},
            {name: 'Doanh nhân'},
            {name: 'Tư vấn tài chính'}
        ]},
    {   name: 'Thế giới',
        subCategory: [
            {name: 'Thế giới đó đây'},
            {name: 'Chân dung'},
            {name: 'Hồ sơ'},
            {name: 'Việt Nam và Thế giới'},
            {name: 'Bình luận quốc tế'}
        ]},
    {   name: 'Giáo dục',
        subCategory: [
            {name: 'Nhà trường'},
            {name: 'Tuyển sinh'},
            {name: 'Du học'},
            {name: 'Khoa học'},
            {name: 'AI CONTES'},
            {name: 'Điểm thi THPT'},
            {name: 'Điểm chuẩn CĐ-ĐH'}
        ]},
    {   name: 'Công nghệ',
        subCategory: [
            {name: 'Thị trường'},
            {name: 'Chuyển đổi số'},
            {name: 'Hạ tầng số'},
            {name: 'An ninh mạng'},
            {name: 'Sản phẩm'},
            {name: 'AI'}
        ]},
    {   name: 'Thể thao',
        subCategory: [
            {name: 'Bóng đá Việt Nam'},
            {name: 'Bóng đá Thế Giới'},
            {name: 'Tin chuyển nhượng'},
            {name: 'Tường thuật trực tiếp'},
            {name: 'Video thể thao'},
            {name: 'Các môn khác'}
        ]},
    {   name: 'Giải trí',
        subCategory: [
            {name: 'Phim truyền hình'},
            {name: 'Sách'},
            {name: 'Mỹ thuật - Sân khấu'},
            {name: 'Di sản'},
            {name: 'Nhạc'},
            {name: 'Thế giới sao'}
        ]},
    {   name: 'Du lịch',
        subCategory: [
            {name: 'Chuyện của ...'},
            {name: 'Đi đây đi đó'},
            {name: 'Ăn ăn uống uống'},
            {name: 'homstay'},
            {name: 'Du lịch đây đó'}
        ]},
    {   name: 'Bất động sản',
        subCategory: [
            {name: 'Dự án'},
            {name: 'Nội thất'},
            {name: 'Tư vấn'},
            {name: 'Thị trường'},
            {name: 'Nhà đẹp'},
            {name: 'Cơ hội an cư'}
        ]},
    {   name: 'Xe',
        subCategory: [
            {name: 'Xe mới'},
            {name: 'Khám phá'},
            {name: 'Diễn đàn'},
            {name: 'Tư vấn'},
            {name: 'Đánh giá xe'},
            {name: 'Giá xe'},
            {name: 'Dữ liệu xe'}
        ]},
    {   name: 'Bạn đọc',
        subCategory: [
            {name: 'Hồi âm'},
            {name: 'Chia sẻ'},
            {name: 'Thơ'},
            {name: 'Ngày tươi sáng'}
        ]}
]

function CategoryMenu({activeCategory, goHome} : CategoryMenuProps) {
    const [isMenu, setIsMenu] = useState(false)
    const navigate = useNavigate()
    const [openCategory, setOpenCategory] = useState<string | null>(null)
    const [closeCategory, setCloseCategory] = useState<string | null>(null)
    const ADS = 'https://vads.vn/#vnn_source=trangchu&vnn_medium=menu-bottom'
    const hrefOf = (name: string, parent?: string) => {
        if (name === 'Lịch vạn niên') return '/lich-van-nien'
        if (name === 'Độc giả gửi bài') return '/doc-gia-gui-bai'
        if (name === 'Liên hệ tòa soạn') return '/lien-he-toa-soan'
        if (name === 'Liên hệ quảng cáo') return ADS
        const base = `/category/${encodeURIComponent(name)}`
        return parent && parent !== name ? `${base}?parent=${encodeURIComponent(parent)}` : base
    }
    const handleClick = (e: MouseEvent<HTMLAnchorElement>, name: string, parentCategory: string = name) => {
        e.preventDefault()
        const href = hrefOf(name, parentCategory)
        if (href === ADS) {
            window.open(ADS, '_blank')
        } else {
            navigate(href)
        }
        setIsMenu(false)
        setOpenCategory(null)
        setCloseCategory(parentCategory)
    }
    const handleEscape = (e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key !== 'Escape') return
        if (openCategory) {
            const category = openCategory
            setOpenCategory(null)
            setCloseCategory(category)
            const parentLink = document.getElementById(`category-${categories.findIndex(c => c.name === category)}`)
            parentLink?.focus()
        }
        if (isMenu) {
            setIsMenu(false)
            document.getElementById('menu-toggle')?.focus()
        }
    }
    return (
        <>
            <nav className="header-nav" aria-label="Danh mục tin tức" onKeyDown={handleEscape}>
                <ul className="header-container header-nav-list">
                    <li className="home-item">
                        <a href="#" aria-label="Trang chủ" title="Trang chủ"
                           className={!activeCategory ? 'active' : ''}
                           onClick={(e) => { e.preventDefault(); goHome?.(); setIsMenu(false) }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M12 3 2 12h3v9h6v-6h2v6h6v-9h3L12 3z" />
                            </svg>
                        </a>
                    </li>
                    {categories.map((category) => (
                        <li className="category-item" key={category.name} onMouseEnter={() => {
                            if (closeCategory !== category.name) setOpenCategory(category.name)
                        }}
                            onMouseLeave={() => {
                                setOpenCategory(null)
                                setCloseCategory(null)
                            }}
                            onFocus={() => {
                                if (closeCategory !== category.name) setOpenCategory(category.name)
                            }}
                            onBlur={(e) => {
                                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenCategory(null)
                            }}>
                            <a id={`category-${categories.findIndex(c => c.name === category.name)}`}
                               href={hrefOf(category.name)}
                               className={activeCategory === category.name ? 'active' : ''}
                               onClick={(e) => handleClick(e, category.name)}
                               aria-haspopup="true" aria-expanded={openCategory === category.name}
                               aria-controls={`submenu-${category.name}`}>
                               {category.name}
                            </a>
                            {category.subCategory.length > 0 && (
                                <ul id={`submenu-${category.name}`} className="dropdown-menu" style={{display: openCategory === category.name ? 'block' : 'none'}}>
                                    {category.subCategory.map(sub => (
                                        <li key={sub.name}>
                                            <a href={hrefOf(sub.name, category.name)} onClick={(e) => handleClick(e, sub.name, category.name)}>{sub.name}</a>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </li>
                    ))}
                    <li id="menu-toggle" className="menu">
                        <button type="button" className="menu-toggle"
                                onClick={() => setIsMenu(!isMenu)}
                                aria-label="Tất cả chuyên mục" aria-expanded={isMenu}
                                aria-controls="all-categories"
                                onKeyDown={handleEscape}>
                            {isMenu ? '✕' : '☰'}
                        </button>
                    </li>
                </ul>
            </nav>
            {isMenu && (
                <div id="all-categories" className="category-menu" onKeyDown={handleEscape}>
                    <div className="header-container">
                        <div className="menu-layout">
                            <div className="menu-main">
                                <div className="menu-column">
                                    {['Chính trị', 'Thời sự', 'Kinh doanh', 'Dân tộc và Tôn giáo', 'Thể thao', 'Giáo dục'].map(name => (
                                        <a key={name} href="#" onClick={(e) => handleClick(e, name)}>{name}</a>
                                    ))}
                                </div>
                                <div className="menu-column">
                                    {['Thế giới', 'Đời sống', 'Văn hóa - Giải trí', 'Sức khỏe', 'Công nghệ', 'Xe', 'Du lịch'].map(name => (
                                        <a key={name} href="#" onClick={(e) => handleClick(e, name)}>{name}</a>
                                    ))}
                                </div>
                                <div className="menu-column">
                                    {['Bất động sản', 'Bạn đọc', 'Tuần Việt Nam', 'Công nghiệp hỗ trợ', 'Giảm nghèo bền vững', 'Nông thôn mới', 'Dân tộc thiểu số và miền núi'].map(name => (
                                        <a key={name} href="#" onClick={(e) => handleClick(e, name)}>{name}</a>
                                    ))}
                                </div>
                                <div className="menu-column">
                                    {['Nội dung chuyên đề', 'English', 'Đính chính'].map(name => (
                                        <a key={name} href="#" onClick={(e) => handleClick(e, name)}>{name}</a>
                                    ))}
                                </div>
                            </div>

                            <aside className="menu-sidebar">
                                <div className="menu-sidebar-group">
                                    {['Ảnh', 'Video', 'Multimedia', 'Podcast', '24h qua'].map(name => (
                                        <a key={name} href="#" onClick={(e) => handleClick(e, name)}>{name}</a>
                                    ))}
                                </div>

                                <div className="menu-sidebar-group">
                                    {['Tuyến bài', 'Sự kiện nóng'].map(name => (
                                        <a key={name} href="#" onClick={(e) => handleClick(e, name)}>{name}</a>
                                    ))}
                                </div>

                                <div className="menu-sidebar-group">
                                    {['Liên hệ tòa soạn', 'Liên hệ quảng cáo', 'Độc giả gửi bài', 'Lịch vạn niên'].map(name => (
                                        <a key={name} href="#" onClick={(e) => handleClick(e, name)}>{name}</a>
                                    ))}
                                </div>
                            </aside>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
export default CategoryMenu