import { useRef, useState } from 'react';
import styles from './DropdownComponent.module.css';
import ArrowUp from '@mui/icons-material/ArrowDropUpOutlined';
import ArrowDown from '@mui/icons-material/ArrowDropDownOutlined';
import { MenuComponent } from '../MenuComponent';
    
type DropdownComponentProps = {
    className?: string,
    placeholder?: string,
    value?: string,
    options?: string[],
    onChange?: (value: string) => void,
};

export function DropdownComponent({className, placeholder = 'Select an option', value, options, onChange}: DropdownComponentProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectOption = (value: string) => {
        setIsMenuOpen(false);

        onChange?.(value);
    }

    return (
        <>
        <div ref={dropdownRef} className={`${styles.component} ${className ?? ''}`} onClick={() => setIsMenuOpen(true)}>
            {value 
                ? (<span>{value}</span>) 
                : (<span className={styles.placeholder}>{placeholder}</span>)
            }
            {isMenuOpen 
                ? (<ArrowUp/>)
                : (<ArrowDown/>)
            }
        </div>
        <MenuComponent triggerEl={dropdownRef.current} open={isMenuOpen} placement='BottomStart' onClose={() => setIsMenuOpen(false)}>
            {options 
                ? (
                    options.map((option) => (
                        <div key={option} className={styles.option} onClick={() => selectOption(option)}><span>{option}</span></div>
                    ))
                )
                : (<div className={`${styles.option} ${styles.disabled}`}>There are no options</div>)
            }
        </MenuComponent>
        </>
    );
}