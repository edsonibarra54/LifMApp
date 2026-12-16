import styles from './PayrollSectionComponent.module.css';
import Close from '../../assets/icons/Close.svg?react';
import Warning from '@mui/icons-material/WarningAmberOutlined';
import More from '@mui/icons-material/MoreVert';
import ArrowRight from '@mui/icons-material/KeyboardArrowRight';
import ArrowDown from '@mui/icons-material/KeyboardArrowDown';
import { ColorPickerPanel, EditableLabelComponent, IconButtonComponent, IconPickerPanel, ModalComponent, SliderComponent, InputGroupComponent, TextFieldComponent, MenuComponent, MenuItemComponent } from '../../components';
import { PAYROLL_ICONS, PAYROLL_COLORS } from '../../constants';
import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks';
import { PaysheetSectionRepository, PaysheetSubsectionRepository } from '../../repositories';
import { PayrollSubsectionComponent } from './PayrollSubsectionComponent';
import type { PaysheetSubsection } from '../../models';
import { serverTimestamp } from 'firebase/firestore';

type IconVariant = keyof typeof PAYROLL_ICONS;

type PayrollSectionComponentProps = {
    id: string,
    name?: string,
    icon?: IconVariant,
    color?: string,
    percentage?: number,
    onPercentageChange?: (id: string, value: number) => void;
    onSubsectionsValidationChange?: (id: string, isInvalid: boolean) => void;
};

const repository = new PaysheetSectionRepository();

export function PayrollSectionComponent ({id, name = 'New Section', icon = "payments", color = "#ff0000", percentage = 0, onPercentageChange, onSubsectionsValidationChange}: PayrollSectionComponentProps) {
    const [subsections, setSubsections] = useState<PaysheetSubsection[]>([]);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [currentName, setCurrentName] = useState(name);
    const [tempValue, setTempValue] = useState(name);
    const [currentPercentage, setCurrentPercentage] = useState(percentage);
    const [currentColor, setCurrentColor] = useState(color);
    const [currentIcon, setCurrentIcon] = useState(icon);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isSubsectionsOpen, setIsSubsectionsOpen] = useState(false);
    const [expandedPanel, setExpandedPanel] = useState<'icon' | 'color' | null>(null);

    const { firebaseUser } = useAuth();

    const IconComponent = PAYROLL_ICONS[currentIcon ?? 'payments'];
    const MinLength = 5;
    const MaxLength = 25;

    const totalPercentage = subsections.reduce(
        (total, section) => total + section.percentage,
        0
    );

    const hasInvalidSubsections = subsections.length > 0 && Math.abs(totalPercentage - 100) > 0.000001;

    const togglePanel = ( panel: 'icon' | 'color' ) => {
        setExpandedPanel(
            expandedPanel === panel
                ? null
                : panel
        );
    };

    const handleColorChange = async (newColor: string) => {
        setCurrentColor(newColor);
        setExpandedPanel(null);

        await repository.update(id, {
            color: newColor
        });
    };

    const handleIconChange = async (newIcon: IconVariant) => {
        setCurrentIcon(newIcon);
        setExpandedPanel(null);

        await repository.update(id, {
            icon: newIcon
        });
    };

    const handleNameChange = async (newName: string) => {
        setCurrentName(newName);

        await repository.update(id, {
            name: newName
        });
    }

    const handlePercentageChange = async (newPercentage: number) => {
        onPercentageChange?.(id, newPercentage);
    }

    const handlePercentageCommit = async (newPercentage: number) => {
        await repository.update(id, {
            percentage: newPercentage
        });
    }

    const handleOpenMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
        setIsMenuOpen(true);
    };

    useEffect(() => {
        if (!firebaseUser) return;

        const repository = new PaysheetSubsectionRepository();

        const unsubscribe = repository.subscribeAll(
            id,
            setSubsections
        );

        return unsubscribe;
    }, [firebaseUser]);

    useEffect(() => {
        handlePercentageChange(currentPercentage);

        const timeout = setTimeout(() => {
            handlePercentageCommit(currentPercentage);
        }, 700);

        return () => clearTimeout(timeout);
    }, [currentPercentage]);

    useEffect(() => {
        if (isModalOpen) {
            document.body.style.overflow = "hidden";
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [isModalOpen]);

    useEffect(() => {
        if (isEditModalOpen) {
            document.body.style.overflow = "hidden";
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [isEditModalOpen]);

    useEffect(() => {
        onSubsectionsValidationChange?.(
            id,
            hasInvalidSubsections
        );
    }, [id, hasInvalidSubsections, onSubsectionsValidationChange]);

    const removeSection = async () => {
        if (!firebaseUser) return;

        await repository.delete(id);

        setIsModalOpen(false);
    }

    const createSection = async () => {
        if (!firebaseUser) return;

        setIsSubsectionsOpen(true);
        const repository = new PaysheetSubsectionRepository();

        repository.create({
            name: `New subsection ${subsections.length + 1}`,
            percentage: 0,
            createdAt: serverTimestamp(),
        }, id);
    }

    return (
        <div className={styles.payroll__section}>
            <div className={styles.section__header}>
                <div className={styles.header__left}>
                    <div className={styles.colorPicker} style={{ backgroundColor: currentColor }} onClick={() => togglePanel('color')}></div>
                    <IconButtonComponent variant="ghost" color='neutral' size='small' onClick={() => togglePanel('icon')}>
                        <IconComponent/>
                    </IconButtonComponent>
                    <EditableLabelComponent value={currentName} minLength={MinLength} maxLength={MaxLength} className={styles.desktop} onChange={(newValue) => { handleNameChange(newValue); }}></EditableLabelComponent>
                    <span className={`${styles.sectionName} ${styles.mobile}`}>{currentName}</span>
                </div>
                <div className={styles.header__right}>
                    <span className={styles.percentage}>{currentPercentage}%</span>
                    <IconButtonComponent variant="ghost" color='neutral' size='small' onClick={() => setIsModalOpen(true)} className={styles.desktop}>
                        <Close/>
                    </IconButtonComponent>
                    <IconButtonComponent variant="ghost" color='neutral' size='small' onClick={handleOpenMenu} className={styles.mobile}>
                        <More/>
                    </IconButtonComponent>
                    <MenuComponent triggerEl={anchorEl} open={isMenuOpen} placement='BottomEnd' onClose={() => setIsMenuOpen(false)}>
                        <MenuItemComponent onClick={() => {setIsMenuOpen(false); setIsEditModalOpen(true); setTempValue(currentName);}}>Edit name</MenuItemComponent>
                        <MenuItemComponent onClick={() => {setIsMenuOpen(false); setIsModalOpen(true);}}>Delete section</MenuItemComponent>
                    </MenuComponent>
                </div>
            </div>
            {expandedPanel === 'icon' && (
                <div className={styles.panel}>
                    <IconPickerPanel icons={PAYROLL_ICONS} value={currentIcon} onChange={(e) => handleIconChange(e)}/>
                </div>
            )}
            {expandedPanel === 'color' && (
                <div className={styles.panel}>
                    <ColorPickerPanel colors={PAYROLL_COLORS} value={currentColor} onChange={(e) => handleColorChange(e)}/>
                </div>
            )}
            <SliderComponent step={1} value={currentPercentage} onChange={setCurrentPercentage}/>
            <div className={styles.subdistributions}>
                <div className={styles.subdistributions__header}>
                    <div className={styles.header__title} onClick={() => setIsSubsectionsOpen(!isSubsectionsOpen)}>
                        {isSubsectionsOpen && (
                            <ArrowDown fontSize='small'/>
                        )}
                        {!isSubsectionsOpen && (
                            <ArrowRight fontSize='small'/>
                        )}
                        <span>Subdistributions {subsections.length > 0 ? `(${subsections.length})` : ""}</span>
                    </div>
                    <div className={styles.addSubsection} onClick={createSection}>+ Add</div>
                </div>
                {isSubsectionsOpen && (
                    <div className={styles.subdistributions__sections}>
                        {subsections.map(section => (
                            <PayrollSubsectionComponent key={section.id} id={section.id} parentId={id} name={section.name} percentage={section.percentage}/>
                        ))}
                        {subsections.length != 0 && (
                            <div className={styles.section__results}>
                                <span>Internal total</span>
                                <span className={`${styles.result} ${totalPercentage < 100 ? styles.warning : totalPercentage == 100 ? styles.success : styles.error}`}>{totalPercentage}/100%</span>
                            </div>
                        )}
                        {subsections.length == 0 && (
                            <span>Split this section into more specific destinations.</span>
                        )}
                    </div>
                )}
            </div>
            <ModalComponent
                isOpen={isModalOpen}
                closable
                variant='danger'
                title='Delete section?'
                message="Savings and all of its subdistributions will be permanently removed from your current distribution."
                secondaryButtonText='Cancel'
                primaryButtonText='Delete section'
                icon={<Warning/>}
                onClose={() => setIsModalOpen(false)}
                onConfirmation={removeSection}
                className={styles.modal}>
            </ModalComponent>
            <ModalComponent
                isOpen={isEditModalOpen}
                closable
                title='Edit label'
                primaryButtonText='Confirm'
                onClose={() => setIsEditModalOpen(false)}
                onConfirmation={() => {handleNameChange(tempValue); setIsEditModalOpen(false)}}
                className={styles.modal}>
                <InputGroupComponent label='Label' helper='Maximum 25 characters'>
                    <TextFieldComponent placeholder='Type a new label' value={tempValue} minLength={MinLength} maxLength={MaxLength} onChange={(newValue) => setTempValue(newValue)}></TextFieldComponent>
                </InputGroupComponent>
            </ModalComponent>
        </div>
    )
}