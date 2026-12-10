import {useState, type ChangeEvent, type FormEvent, useRef} from 'react'
import "./css/SubmitArticle.css"

const ACCEPTED_TYPES = '.jpg,.jpeg,.png,.gif,.doc,.docx,.pdf,.txt'
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5mb

function SubmitArticle() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [file, setFile] = useState<File | null>(null)
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [submitted, setSubmitted] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const validate = () => {
        const newErrors: Record<string, string> = {}
        if (!name.trim()) newErrors.name = 'Vui lòng nhập họ và tên'
        if (!email.trim()) newErrors.email = 'Vui lòng nhập email'
        else if (!/^\S+@\S+\.\S+$/.test(email)) newErrors.email = 'Email không hợp lệ'
        if (!title.trim()) newErrors.title = 'Vui lòng nhập tiêu đề'
        if (!content.trim()) newErrors.content = 'Vui lòng nhập nội dung'
        if (file && file.size > MAX_FILE_SIZE) newErrors.file = 'File không được vượt quá 5mb'
        return newErrors
    }

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        setFile(e.target.files?.[0] ?? null)
    }

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault()
        const newErrors = validate()
        setErrors(newErrors)
        if (Object.keys(newErrors).length > 0) return
        setSubmitted(true)
    }

    const handleReset = () => {
        setName('')
        setEmail('')
        setTitle('')
        setContent('')
        setFile(null)
        setErrors({})
        setSubmitted(false)
    }

    return (
        <div className="submit-page">
            <h1>Gửi bài viết đến báo</h1>
            <p className="submit-intro">
                Chúng tôi chào đón những bài viết đóng góp từ bạn đọc. Nội dung gửi về sẽ được kiểm tra, biên tập và đăng tải nếu phù hợp với định hướng của báo.
            </p>

            {submitted ? (
                <div className="submit-success" role="status">
                    <h2>Gửi bài thành công</h2>
                    <p>Cảm ơn bạn đã đóng góp. Ban biên tập sẽ xem xét bài viết của bạn.</p>
                    <button type="button" className="submit-btn" onClick={handleReset}>Gửi bài khác</button>
                </div>
            ) : (
                <form className="submit-form" onSubmit={handleSubmit} noValidate>
                    <div className={`submit-field ${errors.name ? 'has-error' : ''}`}>
                        <label htmlFor="sub-name">Họ và tên <span className="required">*</span></label>
                        <input id="sub-name" value={name} onChange={(e) => setName(e.target.value)} />
                        {errors.name && <span className="submit-error" >{errors.name}</span>}
                    </div>

                    <div className={`submit-field ${errors.email ? 'has-error' : ''}`}>
                        <label htmlFor="sub-email">Email <span className="required">*</span></label>
                        <input id="sub-email" value={email} onChange={(e) => setEmail(e.target.value)} />
                        {errors.email && <span className="submit-error" role="alert">{errors.email}</span>}
                    </div>

                    <div className={`submit-field ${errors.title ? 'has-error' : ''}`}>
                        <label htmlFor="sub-title">Tiêu đề <span className="required">*</span></label>
                        <input id="sub-title" value={title} onChange={(e) => setTitle(e.target.value)} />
                        {errors.title && <span className="submit-error" >{errors.title}</span>}
                    </div>

                    <div className={`submit-field ${errors.file ? 'has-error' : ''}`}>
                        <label htmlFor="sub-file">File đính kèm</label>
                        <div className="submit-file-row">
                            <button type="button" className="submit-file-btn" onClick={() => fileInputRef.current?.click()}>Chọn tệp</button>
                            {file && <span className="submit-file-name">{file.name}</span>}
                        </div>
                        <input ref={fileInputRef} id="sub-file" type="file" className="submit-file-input"
                               accept={ACCEPTED_TYPES} onChange={handleFileChange} />
                        <span className="submit-hint">Chấp nhận: jpg, jpeg, png, gif, doc, docx, pdf, txt (tối đa 5mb)</span>
                        {errors.file && <span className="submit-error">{errors.file}</span>}
                    </div>

                    <div className={`submit-field ${errors.content ? 'has-error' : ''}`}>
                        <label htmlFor="sub-content">Nội dung <span className="required">*</span></label>
                        <textarea id="sub-content" value={content} onChange={(e) => setContent(e.target.value)} />
                        {errors.content && <span className="submit-error" >{errors.content}</span>}
                    </div>

                    <p className="submit-note">Phần có dấu (*) là thông tin bắt buộc</p>
                    <button className="submit-btn">Gửi</button>
                </form>
            )}
        </div>
    )
}

export default SubmitArticle