import { useState, useRef, type ChangeEvent, type FormEvent } from 'react'
import './css/EditorialOffice.css'

interface InfoGroup {
    rows: [string, string][]
}

const infoGroups: InfoGroup[] = [
    { rows: [
            ['Tòa soạn', '123 Đường ABC, Quận 1, TP. Hồ Chí Minh'],
            ['Đường dây nóng', '0900 000 000'],
            ['Điện thoại', '(028) 1234 5678'],
            ['Fax', '(028) 1234 5679'],
            ['Email', 'contact@example.com'],
        ],
    },
    { rows: [
            ['Văn phòng đại diện tại Hà Nội', '456 Đường XYZ, Quận Hoàn Kiếm, Hà Nội'],
            ['Điện thoại', '(024) 1234 5678'],
            ['Fax', '(024) 1234 5679'],
        ],
    },
]

const ACCEPTED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'doc', 'docx', 'pdf', 'txt']
const ACCEPTED_TYPES = ACCEPTED_EXTENSIONS.map((x) => `.${x}`).join(',')
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5mb

type FieldName = 'name' | 'email' | 'subject' | 'content' | 'file'
type Errors = Partial<Record<FieldName, string>>

function EditorialOfficePage() {
    const [values, setValues] = useState({ name: '', email: '', subject: '', content: '' })
    const [file, setFile] = useState<File | null>(null)
    const [errors, setErrors] = useState<Errors>({})
    const [submitted, setSubmitted] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setValues((prev) => ({ ...prev, [name]: value }))
        setErrors((prev) => ({ ...prev, [name]: undefined }))
    }

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0] ?? null
        if (!selected) {
            setFile(null)
            return
        }
        const ext = selected.name.split('.').pop()?.toLowerCase() ?? ''
        if (!ACCEPTED_EXTENSIONS.includes(ext)) {
            setErrors((prev) => ({ ...prev, file: 'Định dạng tệp không được hỗ trợ' }))
            e.target.value = ''
            setFile(null)
        } else if (selected.size > MAX_FILE_SIZE) {
            setErrors((prev) => ({ ...prev, file: 'File không được vượt quá 5mb' }))
            e.target.value = ''
            setFile(null)
        } else {
            setErrors((prev) => ({ ...prev, file: undefined }))
            setFile(selected)
        }
    }

    const removeFile = () => {
        setFile(null)
        setErrors((prev) => ({ ...prev, file: undefined }))
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    const validate = (): Errors => {
        const next: Errors = {}
        if (!values.name.trim()) next.name = 'Vui lòng nhập họ và tên'
        if (!values.email.trim()) next.email = 'Vui lòng nhập email'
        else if (!/^\S+@\S+\.\S+$/.test(values.email)) next.email = 'Email không hợp lệ'
        if (!values.subject.trim()) next.subject = 'Vui lòng nhập tiêu đề'
        if (!values.content.trim()) next.content = 'Vui lòng nhập nội dung'
        return next
    }

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault()
        const found = validate()
        setErrors((prev) => ({ ...prev, ...found }))
        if (Object.keys(found).length > 0) return
        setSubmitted(true)
    }

    const handleReset = () => {
        setValues({ name: '', email: '', subject: '', content: '' })
        setFile(null)
        setErrors({})
        setSubmitted(false)
    }

    return (
        <div className={`office-page ${submitted ? 'office-page--done' : ''}`}>
            <section className="office-form-col">
                <h1>Liên hệ tòa soạn</h1>

                {submitted ? (
                    <div className="office-success" role="status">
                        <h2>Gửi thành công</h2>
                        <p>Cảm ơn bạn đã liên hệ. Tòa soạn sẽ phản hồi cho bạn sớm nhất.</p>
                        <button type="button" className="office-submit" onClick={handleReset}>
                            Gửi liên hệ khác
                        </button>
                    </div>
                ) : (
                    <form className="office-form" onSubmit={handleSubmit} noValidate>
                        <div className="office-field">
                            <label htmlFor="name">Họ và tên <span className="required">*</span></label>
                            <div className="office-control">
                                <input id="name" name="name" type="text" value={values.name}
                                       onChange={handleChange} aria-invalid={!!errors.name} />
                                {errors.name && <p className="office-error" role="alert">{errors.name}</p>}
                            </div>
                        </div>

                        <div className="office-field">
                            <label htmlFor="email">Email <span className="required">*</span></label>
                            <div className="office-control">
                                <input id="email" name="email" type="email" value={values.email}
                                       onChange={handleChange} aria-invalid={!!errors.email} />
                                {errors.email && <p className="office-error" role="alert">{errors.email}</p>}
                            </div>
                        </div>

                        <div className="office-field">
                            <label htmlFor="subject">Tiêu đề <span className="required">*</span></label>
                            <div className="office-control">
                                <input id="subject" name="subject" type="text" value={values.subject}
                                       onChange={handleChange} aria-invalid={!!errors.subject} />
                                {errors.subject && <p className="office-error" role="alert">{errors.subject}</p>}
                            </div>
                        </div>

                        <div className="office-field">
                            <label htmlFor="file">File đính kèm</label>
                            <div className="office-control">
                                <div className="office-file-row">
                                    <button type="button" className="office-file-btn"
                                            onClick={() => fileInputRef.current?.click()}>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                             strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M12 16V4" />
                                            <path d="m7 9 5-5 5 5" />
                                            <path d="M4 16v4h16v-4" />
                                        </svg>
                                        Chọn tệp
                                    </button>
                                    {file && (
                                        <span className="office-file-name">
                                            {file.name}
                                            <button type="button" onClick={removeFile} aria-label="Xóa tệp">×</button>
                                        </span>
                                    )}
                                </div>
                                <input ref={fileInputRef} id="file" type="file" className="office-file-input"
                                       accept={ACCEPTED_TYPES} onChange={handleFileChange} />
                                <p className="office-hint">Chấp nhận: jpg, jpeg, png, gif, doc, docx, pdf, txt (tối đa 5mb)</p>
                                {errors.file && <p className="office-error" role="alert">{errors.file}</p>}
                            </div>
                        </div>

                        <div className="office-field">
                            <label htmlFor="content">Nội dung <span className="required">*</span></label>
                            <div className="office-control">
                                <textarea id="content" name="content" rows={10} value={values.content}
                                          onChange={handleChange} aria-invalid={!!errors.content} />
                                {errors.content && <p className="office-error" role="alert">{errors.content}</p>}
                            </div>
                        </div>

                        <p className="office-note">
                            Phần có dấu (<span className="required">*</span>) là thông tin bắt buộc
                        </p>

                        <div className="office-actions">
                            <button type="submit" className="office-submit">Gửi</button>
                        </div>
                    </form>
                )}
            </section>

            {!submitted && (
                <aside className="office-info-col">
                    <h2>Thông tin tòa soạn</h2>

                    {infoGroups.map((group, i) => (
                        <div className="office-info-group" key={i}>
                            {group.rows.map(([label, value]) => (
                                <p key={label}>
                                    <strong>{label}:</strong> {value}
                                </p>
                            ))}
                        </div>
                    ))}
                </aside>
            )}
        </div>
    )
}

export default EditorialOfficePage