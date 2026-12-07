import { useState, useEffect, useRef } from 'react';
import { IconButtonComponent } from '../IconButtonComponent';
import Edit from '../../assets/icons/Edit.svg?react';
import Close from '../../assets/icons/Close.svg?react';
import Check from '../../assets/icons/Check.svg?react';
import styles from './EditableLabelComponent.module.css';
    
type EditableLabelComponentProps = {
    className?: string;
    value?: string,
    minLength?: number,
    maxLength?: number,
    showActions?: boolean,
    onChange?: (value: string) => void;
};

export function EditableLabelComponent({className, value = "Label", minLength, maxLength, showActions = true, onChange}: EditableLabelComponentProps) {
    const [open, setOpen] = useState(false);
    const [tempValue, setTempValue] = useState(value);

    const containerRef = useRef<HTMLDivElement>(null);

    const confirmChange = () => {
        setOpen(false);

        onChange?.(tempValue);
    };

    const startEditing = () => {
        setTempValue(value);
        setOpen(true);
    };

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
                    <span className={`${styles.label} ${!showActions ? styles.trigger : null}`} onClick={!showActions ? startEditing : undefined}>{ value }</span>
                    {showActions && (
                        <IconButtonComponent variant="ghost" color='neutral' size='small' onClick={startEditing}><Edit/></IconButtonComponent>
                    )}
                </>
            ) : (
                <>
                    <input value={tempValue} onChange={(e) => setTempValue(e.target.value)} className={`${styles.input} ${styles.label}`} minLength={minLength} maxLength={maxLength}></input>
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