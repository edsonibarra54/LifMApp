import styles from './TextFieldComponent.module.css';

type InputType = 'text' | 'number' | 'password';
type KeyboardType = 'text' | 'numeric'| 'decimal' | 'tel';
    
type TextFieldComponentProps = {
    className?: string;
    minLength?: number;
    maxLength?: number;
    minValue?: number;
    maxValue?: number;
    placeholder?: string;
    value?: string;
    type?: InputType;
    keyboardType?: KeyboardType;
    prefix?: string;
    suffix?: string;
    onChange?: (value: string) => void;
};

export function TextFieldComponent({className, prefix, suffix, placeholder = "placeholder", value, minLength, maxLength, minValue, maxValue, type, keyboardType, onChange}: TextFieldComponentProps) {
        function validateInput(e: React.ChangeEvent<HTMLInputElement>) {
            let currentValue = e.target.value;

            if (minValue != null && Number(currentValue) < minValue) {
                currentValue = String(minValue);
            }

            if (maxValue != null && Number(currentValue) > maxValue) {
                currentValue = String(maxValue);
            }

            return currentValue;
        }

    return (
        <div className={`${styles.component} ${className ?? ''}`}>
            {prefix && (
                <span className={styles.prefix}>{prefix}</span>
            )}
            <input className={styles.input} placeholder={placeholder} value={value} minLength={minLength} maxLength={maxLength} min={minValue} max={maxValue} type={type} inputMode={keyboardType} onChange={(e) => onChange?.(validateInput(e))}></input>
            {suffix && (
                <span className={styles.suffix}>{suffix}</span>
            )}
        </div>
    );
}