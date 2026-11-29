import type { ReactNode } from 'react';
import styles from './MenuItemComponent.module.css';
    
type MenuItemComponentProps = {
    children?: ReactNode;
    onClick?: () => void;
};

export function MenuItemComponent({ children, onClick }: MenuItemComponentProps) {
    return (
        <div className={styles.component} onClick={onClick}>
            {children}
        </div>
    );
}