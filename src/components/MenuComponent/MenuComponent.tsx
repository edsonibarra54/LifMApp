import type { ReactNode } from 'react';
import { useEffect, useState, useRef } from 'react';
import styles from './MenuComponent.module.css';
    
type MenuPlacement = 'TopStart' | 'TopEnd' | 'BottomStart' | 'BottomEnd' | 'LeftStart' | 'LeftEnd' | 'RightStart' | 'RightEnd';

type MenuComponentProps = {
    triggerEl?: HTMLElement | null;
    open?: boolean,
    placement?: MenuPlacement,
    children?: ReactNode,
    onClose?: () => void;
};

export function MenuComponent({ children, open = false, triggerEl, placement = 'BottomStart', onClose }: MenuComponentProps) {
    const menuRef = useRef<HTMLDivElement>(null);
    
    const [isAnchorVisible, setIsAnchorVisible] = useState(true);
    const [position, setPosition] = useState({top: 0, left: 0,});

    useEffect(() => {
        if (!open) {
            return;
        }

        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;

            const clickedMenu =
                menuRef.current?.contains(target);

            const clickedTrigger =
                triggerEl?.contains(target);

            if (!clickedMenu && !clickedTrigger) {
                onClose?.();
            }
        };

        const updatePosition = () => {
            if (!open) {
                return;
            }

            if (!triggerEl || !menuRef.current) {
                return;
            }

            const triggerRect = triggerEl.getBoundingClientRect();
            setIsAnchorVisible(isElementVisible(triggerRect));
            const menuRect = menuRef.current.getBoundingClientRect();

            const actualPlacement = resolveCollision(triggerRect, menuRect, placement);
            const position = calculatePosition(triggerRect, menuRect, actualPlacement);
            const safePosition = preventOverflow(position.top, position.left, menuRect);

            setPosition(safePosition);
        };

        updatePosition();

        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition);
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [triggerEl, placement, open]);

    function isElementVisible(rect: DOMRect) {
        return (
            rect.bottom > 0 &&
            rect.right > 0 &&
            rect.top < window.innerHeight &&
            rect.left < window.innerWidth
        );
    }

    function resolveCollision(triggerRect: DOMRect, menuRect: DOMRect, placement: MenuPlacement) {
        const fitsBottom = triggerRect.bottom + menuRect.height <= window.innerHeight;
        const fitsTop = triggerRect.top - menuRect.height >= 0;
        const fitsLeft = triggerRect.left - menuRect.width >= 0;
        const fitsRight = triggerRect.right + menuRect.width <= window.innerWidth;

        switch (placement) {
            case 'BottomStart': return fitsBottom ? 'BottomStart' : 'TopStart';

            case 'BottomEnd': return fitsBottom ? 'BottomEnd' : 'TopEnd';

            case 'TopStart': return fitsTop ? 'TopStart' : 'BottomStart';

            case 'TopEnd': return fitsTop ? 'TopEnd' : 'BottomEnd';

            case 'LeftStart': return fitsLeft ? 'LeftStart' : 'RightStart';

            case 'LeftEnd': return fitsLeft ? 'LeftEnd' : 'RightEnd';

            case 'RightStart': return fitsRight ? 'RightStart' : 'LeftStart';

            case 'RightEnd': return fitsRight ? 'RightEnd' : 'LeftEnd';

            default: return placement;
        }
    }

    function calculatePosition(triggerRect: DOMRect, menuRect: DOMRect, placement: MenuPlacement) {
        switch (placement) {
            case 'BottomStart':
                return {
                    top: triggerRect.bottom,
                    left: triggerRect.left,
                };

            case 'BottomEnd':
                return {
                    top: triggerRect.bottom,
                    left: triggerRect.right - menuRect.width,
                };

            case 'TopStart':
                return {
                    top: triggerRect.top - menuRect.height,
                    left: triggerRect.left,
                };

            case 'TopEnd':
                return {
                    top: triggerRect.top - menuRect.height,
                    left: triggerRect.right - menuRect.width,
                };

            case 'RightStart':
                return {
                    top: triggerRect.top,
                    left: triggerRect.right,
                };

            case 'RightEnd':
                return {
                    top: triggerRect.bottom - menuRect.height,
                    left: triggerRect.right,
                };

            case 'LeftStart':
                return {
                    top: triggerRect.top,
                    left: triggerRect.left - menuRect.width,
                };

            case 'LeftEnd':
                return {
                    top: triggerRect.bottom - menuRect.height,
                    left: triggerRect.left - menuRect.width,
                };

            default:
                return {
                    top: triggerRect.bottom,
                    left: triggerRect.left,
                };
        }
    }

    function preventOverflow(top: number, left: number, menuRect: DOMRect) {
        const PADDING = 8;

        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        const maxLeft =
            viewportWidth - menuRect.width - PADDING;

        const maxTop =
            viewportHeight - menuRect.height - PADDING;

        return {
            left: Math.max(
                PADDING,
                Math.min(left, maxLeft)
            ),
            top: Math.max(
                PADDING,
                Math.min(top, maxTop)
            ),
        };
    }

    return (
        <div className={`${styles.component} ${!open || !isAnchorVisible ? styles.closed : null}`} style={{ top: position.top, left: position.left }} ref={menuRef}>
            {children}
        </div>
    );
}