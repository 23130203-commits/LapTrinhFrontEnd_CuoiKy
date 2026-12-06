import './CalendarPage.css'

function CalendarPage() {
    const today = new Date()
    const day = today.getDate()
    const month = today.getMonth()
    const year = today.getFullYear()
    const dayInMonth = new Date(year, month + 1, 0).getDate()
    const firtDay = (new Date(year, month, 1).getDay() + 6) % 7
    const weekDay = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"]
    const calendarDays = Array.from(
        {length: Math.ceil((firtDay + dayInMonth) / 7) * 7 }, (_, i) => {
            const date = i - firtDay + 1
            return (date >= 1 && date <= dayInMonth)  ? date : null
        }
    )

    return (
        <div className="calendar-page">
            <h1>Lịch vạn niên</h1>
            <div className="calendar-header">
                <h2>Tháng {month + 1} năm {year}</h2>
            </div>
            <div className="calendar-grid">
                {weekDay.map((weekDay) => (
                    <div className="calendar-weekday" key={weekDay}>{weekDay}</div>
                ))}
                {calendarDays.map((date, i) => (
                    <div key={i} className={`calendar-day
                        ${date === day ? 'today' : ''}
                        ${date === null ? 'empty' : ''}
                    `}>{date}</div>
                ))}
            </div>
        </div>
    )
}

export default CalendarPage