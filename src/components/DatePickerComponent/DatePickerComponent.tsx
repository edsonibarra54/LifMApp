import { useEffect, useMemo, useRef, useState } from 'react';
import { IconButtonComponent } from '../IconButtonComponent';
import { MenuComponent } from '../MenuComponent';
import styles from './DatePickerComponent.module.css';
import Calendar from '@mui/icons-material/CalendarMonthOutlined';
import ArrowUp from '@mui/icons-material/ArrowDropUpOutlined';
import ArrowDown from '@mui/icons-material/ArrowDropDownOutlined';
import ArrowLeft from '@mui/icons-material/KeyboardArrowLeftOutlined';
import ArrowRight from '@mui/icons-material/KeyboardArrowRightOutlined';
    
type DatePickerComponentProps = {
    className?: string,
    placeholder?: string,
    max?: Date,
    min?: Date,
    value?: Date,
    onChange?: (value: Date) => void,
};

export function DatePickerComponent({className, placeholder = "YYYY/MM/DD", max = new Date(1900,0,1), min = new Date(2099,11,31), value, onChange}: DatePickerComponentProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [displayedDate, setDisplayedDate] = useState<Date>(new Date());
    const [expandedPanel, setExpandedPanel] = useState<'days' | 'months' | 'years'>('days');

    const datePickerRef = useRef<HTMLDivElement>(null);

    const months = [ "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December" ];
    const days = [ "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday" ];

    function generateCalendarDays(year: number, month: number) {
        const firstDayOfMonth = new Date(year, month, 1);

        const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const totalDays = Math.ceil((startOffset + daysInMonth) / 7) * 7;

        const days: Date[] = [];

        for (let i = 0; i < totalDays; i++) {
            const date = new Date(year, month, 1 - startOffset + i);

            days.push(date);
        }

        return days;
    }

    function generateCalendarMonths() {
        const d = value ?? new Date();

        const months: Date[] = [];

        for (let i = 0; i < 12; i++) {
            const date = new Date(d.getFullYear(), i, d.getDate());
            
            months.push(date);
        }

        return months;
    }

    function generateCalendarYears(first: Date, last: Date) {
        const d = value ?? new Date();

        if (first < min)
            first = min;
        if (last > max)
            last = max;

        const years: Date[] = [];

        for (let i = first.getFullYear(); i <= last.getFullYear(); i++) {
            const date = new Date(i, d.getMonth(), d.getDate());

            years.push(date);
        }

        return years;
    }

    function subtractMonth(date: Date): Date {
        const result = new Date(date);
        const originalDay = result.getDate();

        result.setMonth(result.getMonth() - 1);

        if (result.getDate() !== originalDay) {
            result.setDate(0);
        }

        return result;
    }

    function addMonth(date: Date) {
        const result = new Date(date);
        const originalDay = result.getDate();

        result.setMonth(result.getMonth() + 1);

        if (result.getDate() !== originalDay) {
            result.setMonth(result.getMonth() + 1);
            result.setDate(0);
        }

        return result;
    }

    const openMenu = () => {
        if (value == null) setDisplayedDate(new Date());
        else setDisplayedDate(value);

        setExpandedPanel('days');
        setIsMenuOpen(true);
    }

    const changePanel = () => {
        if (expandedPanel === 'years') setExpandedPanel('months');
        else setExpandedPanel('years');
    }

    const datesAreEqual = (date1: Date | undefined, date2: Date | undefined) => {
        if (date1 && date2) {
            return date1.toDateString() === date2.toDateString();
        } else 
            return false;
    }

    const isToday = (date: Date) => {
        return datesAreEqual(date, new Date());
    }

    const isDifferentMonth = (date: Date) => {
        return date.getMonth() == displayedDate.getMonth();
    }

    const changeYear = (date: Date) => {
        setExpandedPanel('months');

        onChange?.(date);
    }

    const changeMonth = (date: Date) => {
        setExpandedPanel('days');

        onChange?.(date);
    }

    const changeValue = (date: Date) => {
        setIsMenuOpen(false);
        
        onChange?.(date);
    }

    const calendarDays = useMemo(() => {
        return generateCalendarDays(displayedDate.getFullYear(), displayedDate.getMonth());
    }, [displayedDate]);

    useEffect(() => {
        if (value == null) setDisplayedDate(new Date());
        else setDisplayedDate(value)
    }, [value]);

    return (
        <>
        <div ref={datePickerRef} className={`${styles.component} ${className ?? ''}`}>
            {placeholder && value == null && (
                <span className={styles.placeholder}>{placeholder}</span>
            )}
            {value && (
                <span>{`${value?.getFullYear()}/${String(value.getMonth() + 1).padStart(2, '0')}/${String(value.getDate()).padStart(2, '0')}`}</span>
            )}
            <IconButtonComponent variant="ghost" color='neutral' size='xs' onClick={openMenu}><Calendar/></IconButtonComponent>
        </div>
        <MenuComponent triggerEl={datePickerRef.current} open={isMenuOpen} placement='BottomStart' onClose={() => setIsMenuOpen(false)}>
            <div className={styles.menu}>
                <div className={styles.menu__header}>   
                    <div className={styles.header__date} onClick={changePanel}>
                        <span>{months[displayedDate.getMonth()]} {displayedDate.getFullYear()}</span>
                        {expandedPanel === 'years'
                            ? (<ArrowUp/>)
                            : (<ArrowDown/>)
                        }
                    </div>
                    {expandedPanel === 'days' && (
                        <div className={styles.header__controls}>
                            <IconButtonComponent variant="ghost" color='neutral' size='xs' onClick={() => setDisplayedDate(subtractMonth(displayedDate))}><ArrowLeft/></IconButtonComponent>
                            <IconButtonComponent variant="ghost" color='neutral' size='xs' onClick={() => setDisplayedDate(addMonth(displayedDate))}><ArrowRight/></IconButtonComponent>
                        </div>
                    )}
                </div>
                {expandedPanel === 'days' && (
                    <div className={styles.panel__days}>
                        {days.map((day) => (
                            <span key={day} className={styles.dayName}>{day.slice(0, 3)}</span>
                        ))}
                        {calendarDays.map(day =>
                            !isDifferentMonth(day) ? (<div key={day.getTime()}/>) : (
                                <span key={day.getTime()} 
                                className={`${styles.day} ${datesAreEqual(value, day) ? styles.selected : isToday(day) ? styles.today : null}`} 
                                onClick={() => changeValue(day)}>
                                    {day.getDate()}
                                </span>
                            )
                        )}
                    </div>
                )}
                {expandedPanel === 'months' && (
                    <div className={styles.panel__months}>
                        {generateCalendarMonths().map((month) => (
                            <span key={month.getMonth()} 
                            className={`${styles.month} ${datesAreEqual(value, month) ? styles.selected : isToday(month) ? styles.today : null}`} 
                            onClick={() => changeMonth(month)}>
                                {months[month.getMonth()].slice(0, 3)}
                            </span>
                        ))}
                    </div>
                )}
                {expandedPanel === 'years' && (
                    <div className={styles.panel__years}>
                        {generateCalendarYears(new Date(1900,0,1), new Date(2099,11,31)).map(year =>
                            (<span key={year.getTime()}
                            className={`${styles.year} ${datesAreEqual(value, year) ? styles.selected : isToday(year) ? styles.today : null}`} 
                            onClick={() => changeYear(year)}>
                                {year.getFullYear()}
                            </span>)
                        )}
                    </div>
                )}
            </div>
        </MenuComponent>
        </>
    );
}