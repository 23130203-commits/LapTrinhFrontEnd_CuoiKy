import './css/footer.css'
import logo from '../assets/VNN.png'
import { FaFacebookF, FaYoutube, FaTiktok } from 'react-icons/fa6'
import {Link} from "react-router-dom";

const cot1 = ["Chính trị", "Thời sự", "Kinh doanh", "Dân tộc và tôn giáo", "Thể thao", "Giáo dục"]
const cot2 = ["Thế giới", "Đời sống", "Văn hóa - Giải trí", "Sức khỏe", "Công nghệ", "Ô tô - xe máy"]
const cot3 = ["Du lịch", "Bất động sản", "Bạn đọc", "Tuần Việt Nam", "Công nghiệp hỗ trợ", "Nông thôn mới"]
const cot4 = ["Hồ sơ", "Ảnh", "Video", "Multimedia", "Podcast", "24h qua"]
const lienHe = ["Liên hệ tòa soạn", "Liên hệ quảng cáo", "Độc giả gửi bài", "Lịch vạn niên"]
const columns = [
    { title: "Chuyên mục", items: cot1 },
    { title: "Xã hội", items: cot2 },
    { title: "Kinh tế - Đời sống", items: cot3 },
    { title: "Đa phương tiện", items: cot4 },
    { title: "Liên hệ", items: lienHe }]

const ADS = 'https://vads.vn/#vnn_source=trangchu&vnn_medium=menu-bottom'
const categoryPath = (category: string) => `/category/${encodeURIComponent(category)}`

const routes: Record<string, string> = {
    "Chính trị": categoryPath("Chính trị"),
    "Thời sự": categoryPath("Thời sự"),
    "Kinh doanh": categoryPath("Kinh doanh"),
    "Dân tộc và tôn giáo": categoryPath("Dân tộc và tôn giáo"),
    "Thể thao": categoryPath("Thể thao"),
    "Giáo dục": categoryPath("Giáo dục"),
    "Thế giới": categoryPath("Thế giới"),
    "Đời sống": categoryPath("Đời sống"),
    "Văn hóa - Giải trí": categoryPath("Giải trí"),
    "Sức khỏe": categoryPath("Sức khỏe"),
    "Công nghệ": categoryPath("Công nghệ"),
    "Ô tô - xe máy": categoryPath("Xe"),
    "Du lịch": categoryPath("Du lịch"),
    "Bất động sản": categoryPath("Bất động sản"),
    "Bạn đọc": categoryPath("Bạn đọc"),
    "Tuần Việt Nam": categoryPath("Tuần Việt Nam"),
    "Công nghiệp hỗ trợ": categoryPath("Công nghiệp hỗ trợ"),
    "Nông thôn mới": categoryPath("Nông thôn mới"),
    "Hồ sơ": categoryPath("Hồ sơ"),
    "Ảnh": categoryPath("Ảnh"),
    "Video": categoryPath("Video"),
    "Multimedia": categoryPath("Multimedia"),
    "Podcast": categoryPath("Podcast"),
    "24h qua": categoryPath("24h qua"),
    "Lịch vạn niên": "/lich-van-nien",
    "Độc giả gửi bài": "/doc-gia-gui-bai",
    "Liên hệ tòa soạn": "/lien-he-toa-soan",
}

const externalLinks: Record<string, string> = {
    "Liên hệ quảng cáo": ADS,
}

function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="infor">
                    <div className="logo">
                        <Link to="/"><img src={logo} alt="VietNamNett"/></Link>
                    </div>
                    <p>Cơ quan chủ quản: Bộ Dân tộc và Tôn giáo</p>
                    <p>Số giấy phép: DEMO-FE-2026</p>
                    <p>Tổng biên tập: Ban biên tập website mô phỏng</p>
                    <p>Địa chỉ: Thủ Đức, TP. Hồ Chí Minh</p>
                    <p>Điện thoại: 000 1234 5678 - Hotline: 1900 0000</p>
                    <p>Email: vietnamnett@example.com</p>
                    <p>Theo dõi VietNamNet trên: Facebook, YouTube, TikTok</p>
                    <div className="footer-social">
                        <a href="https://www.facebook.com/vietnamnet.vn"><FaFacebookF /></a>
                        <a href="https://www.youtube.com/c/B%C3%A1oVietNamNetTV"><FaYoutube /></a>
                        <a href="https://www.tiktok.com/@vietnamnet.vn"><FaTiktok /></a>
                    </div>
                </div>

                {columns.map((col) => (
                    <div className="row" key={col.title}>
                        <h2>{col.title}</h2>
                        <ul>{col.items.map((item) => (
                            <li key={item}>
                                {routes[item] ? (
                                    <Link to={routes[item]}>{item}</Link>
                                ) : externalLinks[item] ? (
                                    <a href={externalLinks[item]} target="_blank" rel="noopener noreferrer">{item}</a>
                                ) : (
                                    <span className="footer-text">{item}</span>
                                )}
                            </li>
                        ))}</ul>
                    </div>
                ))}
            </div>
            <div className="bottom">
                <p>
                    © 1997 - {year} Báo VietNamNett. All rights reserved. Chỉ được phát
                    hành lại thông tin từ website này khi có sự đồng ý bằng văn bản
                    của báo VietNamNett.
                </p>
                <p>
                    Công ty Cổ phần Truyền thông VietNamNett
                    Hotline: 1900 0000
                    Email: vietnamnett@example.com
                    Báo giá: http://vads.vn
                    Hỗ trợ kỹ thuật: support@tech.vietnamnett.vn
                </p>
            </div>
        </footer>
    )
}
export default Footer;