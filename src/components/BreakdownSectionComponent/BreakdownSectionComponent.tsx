import { useEffect, useMemo, useState } from 'react';
import { PAYROLL_ICONS } from '../../constants';
import { useAuth } from '../../hooks';
import type { PaysheetSubsection } from '../../models';
import { PaysheetSubsectionRepository } from '../../repositories';
import { CardComponent } from '../CardComponent';
import styles from './BreakdownSectionComponent.module.css';
import { distributeAmount } from '../../utils/distributeAmount';

type IconVariant = keyof typeof PAYROLL_ICONS;
    
type BreakdownSectionComponentProps = {
    id: string,
    value: number,
    name: string,
    icon: IconVariant,
    color: string,
    percentage: number,
};

export function BreakdownSectionComponent({value, id, name, icon, color, percentage}: BreakdownSectionComponentProps) {
    const { firebaseUser } = useAuth();
    const [subsections, setSubsections] = useState<PaysheetSubsection[]>([]);
    
    const IconComponent = PAYROLL_ICONS[icon];

    const amountDistribution = useMemo(() => {
        const totalPercentage = subsections.reduce(
            (total, section) => total + section.percentage,
            0
        );

        if (Math.abs(totalPercentage - 100) > 0.000001) {
            return [];
        }

        return distributeAmount(
            Number(value),
            subsections.map(section => ({
                id: section.id,
                percentage: section.percentage,
            }))
        );
    }, [value, subsections]);

    useEffect(() => {
        if (!firebaseUser) return;

        const fetchSubsections = async () => {
        const repository = new PaysheetSubsectionRepository();
        const subsections = await repository.getAllBySectionId(id);

        setSubsections(subsections);
    };

    fetchSubsections();
    }, [firebaseUser]);

    return (
        <CardComponent>
            <div className={styles.card__content}>
                <div className={styles.content__header}>
                    <div className={styles.header__icon}>
                        <IconComponent/>
                    </div>
                    <span className={styles.header__percentage} style={{ color: `${color}`, backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)` }} >{percentage}%</span>
                </div>
                <span className={styles.content__name}>{name}</span>
                <span className={styles.content__value}>${value}</span>
                <div className={styles.content__line}></div>
                <div className={styles.content__subsections}>
                    {amountDistribution.map(item => {
                        const section = subsections.find(section => section.id === item.id);

                        if (!section) return null;
                        
                        return (
                            <div className={styles.subsection}>
                                <span className={styles.subsection__name}>{section.name}</span>
                                <span className={styles.subsection__value}>${item.value}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </CardComponent>
    );
}