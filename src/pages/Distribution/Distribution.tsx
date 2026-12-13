import styles from './Distribution.module.css';
import Add from '../../assets/icons/Add.svg?react';
import { BannerComponent, ButtonComponent, DonutChartComponent, PayrollSectionComponent } from '../../components'; 
import { PaysheetSectionRepository } from '../../repositories/PaysheetSectionRepository';
import { useAuth } from '../../hooks';
import { useCallback, useEffect, useState } from 'react';
import { PAYROLL_COLORS } from '../../constants';
import type { PaysheetSection } from '../../models/PaysheetSection';
import { serverTimestamp } from 'firebase/firestore';
import type { DonutChartSegment } from '../../models/DonutChartSegment';

export function Distribution() {
    const { firebaseUser } = useAuth();
    const [sections, setSections] = useState<PaysheetSection[]>([]);
    const [invalidSubsections, setInvalidSubsections] = useState<Record<string, boolean>>({});

    const chartData: DonutChartSegment[] = sections.map(section => ({
        name: section.name,
        value: section.percentage,
        fill: section.color,
    }));

    const totalPercentage = sections.reduce(
        (total, section) => total + section.percentage,
        0
    );

    const hasInvalidSubsections = Object.values(
        invalidSubsections
    ).some(isInvalid => isInvalid);

    const createSection = async () => {
        if (!firebaseUser) return;

        const repository = new PaysheetSectionRepository();

        repository.create({
            userId: firebaseUser.uid,
            name: `New section ${sections.length + 1}`,
            icon: "payments",
            color: PAYROLL_COLORS[sections.length % PAYROLL_COLORS.length],
            percentage: 0,
            createdAt: serverTimestamp(),
        });
    }

    const handlePercentageChange = (id: string, percentage: number) => {
        setSections(prev =>
            prev.map(section =>
                section.id === id
                    ? { ...section, percentage }
                    : section
            )
        );
    };

    const handleSubsectionsValidationChange = useCallback((id: string, isInvalid: boolean) => {
        setInvalidSubsections(prev => {
            if (prev[id] === isInvalid) return prev;

            return {
                ...prev,
                [id]: isInvalid
            };
        });
    }, []);

    useEffect(() => {
        if (!firebaseUser) return;

        const repository = new PaysheetSectionRepository();

        const unsubscribe = repository.subscribeByUserId(
            firebaseUser.uid,
            setSections
        );

        return unsubscribe;
    }, [firebaseUser]);

    return (
        <section className={styles.view}>
            <div className={styles.view__sections}>
                <div className={styles.sections__calculations}>
                    <div className={styles.calculations__header}>
                        <span className={styles.header__title}>Your payroll sections</span>
                        <span className={styles.header__subtitle}>Create a distribution you can reuse for every payment.</span>
                    </div>
                    <div className={`${styles.calculations__value} ${totalPercentage < 100 ? styles.warning : totalPercentage == 100 ? styles.success : styles.error}`}>{totalPercentage}/100%</div>
                </div>
                {totalPercentage > 100 && (
                    <BannerComponent variant='error'>
                        The total exceeds 100% by {totalPercentage - 100}%. Adjust the percentages.
                    </BannerComponent>
                )}
                {totalPercentage < 100 && (
                    <BannerComponent variant='warning'>
                        {100 - totalPercentage}% remains unassigned. The total must add up to 100%.
                    </BannerComponent>
                )}
                {totalPercentage !== 100 || hasInvalidSubsections && (
                    <BannerComponent variant='warning'>
                        One or more subdistributions do not add up to 100%. Review their internal values.
                    </BannerComponent>
                )}
                <div className={styles.sections}>
                    {sections.map(section => (
                        <PayrollSectionComponent key={section.id} id={section.id} name={section.name} icon={section.icon} color={section.color} percentage={section.percentage} onPercentageChange={handlePercentageChange} onSubsectionsValidationChange={handleSubsectionsValidationChange}/>
                    ))}
                    <ButtonComponent variant='outlined' color='neutral' leftIcon={<Add/>} className={styles.addSection} onClick={createSection}>Add Section</ButtonComponent>
                </div>
            </div>
            <div className={styles.view__chartCard}>
                <h3>Base Distribution</h3>
                <div className={styles.chartCard__chart}>
                    <DonutChartComponent data={chartData}/>
                </div>
                <div className={styles.chartCard__sections}>
                    {sections.map(section => (
                        <div className={styles.section} key={section.id}>
                            <div className={styles.section__color} style={{ backgroundColor: section.color }}></div>
                            <div className={styles.section__data}>
                                <span className={styles.section__name}>{section.name}</span>
                                <span>{section.percentage}%</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}