import styles from './BannerComponent.module.css';
import { type ReactNode } from 'react';
import Warning from '@mui/icons-material/WarningAmberOutlined';
import Error from '@mui/icons-material/ErrorOutlineOutlined';
import Info from '@mui/icons-material/InfoOutlined';
import Success from '@mui/icons-material/CheckCircleOutlined';
    
type BannerVariant = 'success' | 'info' | 'warning' | 'error';

type BannerComponentProps = {
    className?: string,
    children?: ReactNode;
    message?: string,
    variant?: BannerVariant,
};

export function BannerComponent({ className, children, variant = "info" }: BannerComponentProps) {
    return (
        <div className={`${styles.banner} ${styles[variant]} ${className ?? ''}`}>
            {variant == "success" && (
                <Success/>
            )}
            {variant == "info" && (
                <Info/>
            )}
            {variant == "warning" && (
                <Warning/>
            )}
            {variant == "error" && (
                <Error/>
            )}
            {children}
        </div>
    );
}