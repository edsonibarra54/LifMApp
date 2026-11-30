import styles from './Distribution.module.css';
import Add from '../../assets/icons/Add.svg?react';
import { ButtonComponent, DonutChartComponent, PayrollSectionComponent } from '../../components'; 
import { PaysheetSectionRepository } from '../../repositories/PaysheetSectionRepository';
import { useAuth } from '../../hooks';
import { useEffect, useState } from 'react';
import { PAYROLL_COLORS } from '../../constants';
import type { PaysheetSection } from '../../models/PaysheetSection';
import { serverTimestamp } from 'firebase/firestore';
import type { DonutChartSegment } from '../../models/DonutChartSegment';

export function Distribution() {
    const { firebaseUser } = useAuth();
    const [sections, setSections] = useState<PaysheetSection[]>([]);

    const chartData: DonutChartSegment[] = sections.map(section => ({
        name: section.name,
        value: section.percentage,
        fill: section.color,
    }));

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
                {sections.map(section => (
                    <PayrollSectionComponent key={section.id} id={section.id} name={section.name} icon={section.icon} color={section.color} percentage={section.percentage}/>
                ))}
                <ButtonComponent variant='outlined' color='neutral' leftIcon={<Add/>} className={styles.addSection} onClick={createSection}>Add Section</ButtonComponent>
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