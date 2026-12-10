import './css/CalendarPage.css'
import {useState} from "react";
import {formatLunarCell} from "../utils/Lunar.ts";

function CalendarPage() {
    const today = new Date()
    const day = today.getDate()
    const [month, setMonth] = useState(today.getMonth())
    const [year, setYear] = useState(today.getFullYear())
    const dayInMonth = new Date(year, month + 1, 0).getDate()
    const firtDay = (new Date(year, month, 1).getDay() + 6) % 7
    const weekDay = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"]
    const calendarDays = Array.from(
        {length: Math.ceil((firtDay + dayInMonth) / 7) * 7 }, (_, i) => {
            const date = i - firtDay + 1
            return (date >= 1 && date <= dayInMonth)  ? date : null
        }
    )

    const isCurrentMonth = month == today.getMonth() && year == today.getFullYear()
    const changeMonth = (index: number) => {
        const i = new Date(year, month + index, 1)
        setMonth(i.getMonth())
        setYear(i.getFullYear())
    }
    const goToday = () => {
        setMonth(today.getMonth())
        setYear(today.getFullYear())
    }
    const years = Array.from({length: 201}, (_, i) => 1900 + i)

    return (
        <div className="calendar-page">
            <h1>Lịch vạn niên</h1>
            <div className="calendar-header">
                <button className="calendar-nav" onClick={() => changeMonth(-1)}
                        disabled={year === 1900 && month === 0} aria-label="Tháng trước">‹</button>

                <div className="calendar-title">
                    <select value={month} onChange={(e) => setMonth(Number(e.target.value))}
                            aria-label="Chọn tháng">
                        {Array.from({length: 12}, (_, i) => (
                            <option key={i} value={i}>Tháng {i + 1}</option>
                        ))}
                    </select>

                    <select value={year} onChange={(e) => setYear(Number(e.target.value))}
                            aria-label="Chọn năm">
                        {years.map((y) => (
                            <option key={y} value={y}>Năm {y}</option>
                        ))}
                    </select>
                </div>

                <button type="button" className="calendar-nav"
                        onClick={() => changeMonth(1)}
                        disabled={year === 2100 && month === 11}
                        aria-label="Tháng sau">›</button>
            </div>

            <div className="calendar-toolbar">
                <button className="calendar-today" onClick={goToday} disabled={isCurrentMonth}>Hôm nay</button>
            </div>

            <div className="calendar-grid">
                {weekDay.map((weekDay) => (
                    <div className="calendar-weekday" key={weekDay}>{weekDay}</div>
                ))}
                {calendarDays.map((date, i) => (
                    <div key={i} className={`calendar-day
                        ${date === day ? 'today' : ''}
                        ${date === null ? 'empty' : ''}
                    `}>{date}
                        {date !== null && (
                            <span className="calendar-lunar" >{formatLunarCell(date, month + 1, year)}</span>
                        )}</div>
                ))}
            </div>
        </div>
    )
}

export default CalendarPage