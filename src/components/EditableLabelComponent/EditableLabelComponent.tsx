import { useState, useEffect, useRef } from 'react';
import { IconButtonComponent } from '../IconButtonComponent';
import Edit from '../../assets/icons/Edit.svg?react';
import Close from '../../assets/icons/Close.svg?react';
import Check from '../../assets/icons/Check.svg?react';
import styles from './EditableLabelComponent.module.css';

type InputType = 'text' | 'number' ;
type KeyboardType = 'text' | 'numeric'| 'decimal' | 'tel';
    
type EditableLabelComponentProps = {
    className?: string,
    value?: string,
    minLength?: number,
    maxLength?: number,
    minValue?: number,
    maxValue?: number,
    showActions?: boolean,
    showBorder?: boolean,
    type?: InputType,
    keyboardType?: KeyboardType,
    prefix?: string,
    suffix?: string,
    activeChange?: boolean,
    formatValue?: (value: string) => string,
    onChange?: (value: string) => void;
};

export function EditableLabelComponent({className, prefix, suffix, value = "Label", minLength, maxLength, minValue, maxValue, showActions = true, showBorder = true, type, keyboardType, formatValue, activeChange = false, onChange}: EditableLabelComponentProps) {
    const [open, setOpen] = useState(false);
    const [tempValue, setTempValue] = useState(value);

    const inputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const confirmChange = () => {
        setOpen(false);

        onChange?.(tempValue);
    };

    const startEditing = () => {
        setTempValue(value);
        setOpen(true);
    };

    const changeValue = (value: string) => {
        let newValue = formatValue ? formatValue(value) : value;

        if (type === "number" && newValue.trim() !== "") {
            const originalNumber = Number(newValue);
            let number = originalNumber;

            if (Number.isFinite(number)) {
                if (maxValue !== undefined) {
                    number = Math.min(number, maxValue);
                }

                if (minValue !== undefined) {
                    number = Math.max(number, minValue);
                }

                if (number !== originalNumber) {
                    newValue = formatValue
                        ? number.toFixed(2)
                        : String(number);
                }
            }
        }

        setTempValue(newValue);

        if(activeChange) {
            onChange?.(newValue);
        }
    };

    useEffect(() => {
        if (open) {
            inputRef.current?.focus();
        }
    }, [open]);

    useEffect(() => {
        if (showActions) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                confirmChange();
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showActions, tempValue]);
    
    return (
        <div ref={containerRef} className={`${styles.component} ${className ?? ''}`}>
            { !open ? (
                <>
                    {prefix && (
                        <span className={styles.prefix}>{prefix}</span>
                    )}
                    <span className={`${styles.label} ${!showActions ? styles.trigger : null}`} onClick={!showActions ? startEditing : undefined}>{ value }</span>
                    {suffix && (
                        <span className={styles.suffix}>{suffix}</span>
                    )}
                    {showActions && (
                        <IconButtonComponent variant="ghost" color='neutral' size='small' onClick={startEditing}><Edit/></IconButtonComponent>
                    )}
                </>
            ) : (
                <>
                    {prefix && (
                        <span className={styles.prefix}>{prefix}</span>
                    )}
                    <input ref={inputRef} value={tempValue} onChange={(e) => changeValue(e.target.value)} className={`${styles.input} ${styles.label} ${showBorder ? styles.border : null}`} minLength={minLength} maxLength={maxLength} min={minValue} max={maxValue} type={type} inputMode={keyboardType}></input>
                    {suffix && (
                        <span className={styles.suffix}>{suffix}</span>
                    )}
                    {showActions && (
                        <>
                            <IconButtonComponent variant="ghost" color='neutral' size='small' onClick={() => setOpen(false)}><Close/></IconButtonComponent>
                            <IconButtonComponent variant="ghost" color='neutral' size='small' onClick={confirmChange}><Check/></IconButtonComponent>
                        </>
                    )}
                </>
            )}
        </div>
    );
}