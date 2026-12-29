import styles from './IconButtonComponent.module.css';
import { type ReactNode } from 'react';

type ButtonVariant = 'fill' | 'outlined' | 'ghost';
type ButtonSize = 'xs' |'small' | 'medium';
type ButtonColor = 'default' | 'neutral' | 'danger';


type IconButtonComponentProps =
React.ButtonHTMLAttributes<HTMLButtonElement> & {
        className?: string;
        children?: ReactNode;
        variant?: ButtonVariant;
        size?: ButtonSize;
        color?: ButtonColor;
        disabled?: boolean;
    };

export function IconButtonComponent({ className, children, variant = 'fill', size='small', color = "default", disabled = false, ...buttonProps}: IconButtonComponentProps) {
    return (
        <button disabled={disabled} className={`${styles.button} ${styles[size]} ${styles[variant]} ${styles[color]} ${className ?? ''}`} {...buttonProps}>
            <div className={`${styles.icon} ${styles[`icon__${size}`]}`}>
                {children}
            </div>
        </button>
    )
}