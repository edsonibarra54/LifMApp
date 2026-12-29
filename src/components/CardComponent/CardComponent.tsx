import type { ReactNode } from 'react';
import styles from './CardComponent.module.css';
    
type CardComponentProps = {
    children?: ReactNode,
    className?: string,
};

export function CardComponent({children, className}: CardComponentProps) {
    return (
        <div className={`${className ?? null} ${styles.card}`}>
            {children}
        </div>
    );
}