import styles from './NewReport.module.css';
import { BannerComponent, BreakdownSectionComponent, ButtonComponent, CardComponent, DatePickerComponent, DropdownComponent, EditableLabelComponent, InputGroupComponent, TextFieldComponent } from "../../components";
import { useEffect, useMemo, useState } from 'react';
import type { PaysheetSection } from '../../models';
import { useAuth } from '../../hooks';
import { PaysheetSectionRepository } from '../../repositories';
import { distributeAmount } from '../../utils/distributeAmount';

export function NewReport() {
    const { firebaseUser } = useAuth();
    const [distribution, setDistribution] = useState<string>();
    const [income, setIncome] = useState<string>('0.00');
    const [reportDate, setReportDate] = useState<Date>();
    const [sections, setSections] = useState<PaysheetSection[]>([]);

    function formatCurrency(value: string): string {
        const cleanValue = value.replace(/\D/g, "").replace(/^0+/, "");
        const paddedValue = cleanValue.padStart(3, "0");

        return `${paddedValue.slice(0, -2)}.${paddedValue.slice(-2)}`;
    }

    const amountDistribution = useMemo(() => {
        const totalPercentage = sections.reduce(
            (total, section) => total + section.percentage,
            0
        );

        if (Math.abs(totalPercentage - 100) > 0.000001) {
            return [];
        }

        return distributeAmount(
            Number(income),
            sections.map(section => ({
                id: section.id,
                percentage: section.percentage,
            }))
        );
    }, [income, sections]);

    const isDistributionValid = useMemo(() => {
        const total = sections.reduce(
            (sum, section) => sum + section.percentage,
            0
        );

        return sections.length > 0 &&
            Math.abs(total - 100) < 0.000001;
    }, [sections]);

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
        <div className={styles.view}>
            <div className={styles.view__income}>
                <CardComponent>
                    <div className={styles.card}>
                        <span className={styles.card__title}>Net Income</span>
                        <div className={styles.valueCard__inputs}>
                            <DropdownComponent options={["Option 1", "Option 2", "Option 3"]} value={distribution} onChange={setDistribution}/>
                            <EditableLabelComponent prefix='$' value={income} showActions={false} showBorder={false} className={styles.incomeLabel} type='number' keyboardType='numeric' maxValue={10000000} minValue={0} formatValue={formatCurrency} activeChange={true} onChange={setIncome}/>
                        </div>
                    </div>
                </CardComponent>
                <CardComponent>
                    <div className={styles.card}>
                        <span className={styles.card__title}>Report Details</span>
                        <div className={styles.reportCard__inputs}>
                            <InputGroupComponent label="Name" helper=''>
                                <TextFieldComponent placeholder='Type a report name'></TextFieldComponent>
                            </InputGroupComponent>
                            <InputGroupComponent label="Payment Date" helper=''>
                                <DatePickerComponent placeholder='Select a date' min={new Date(2025,0,1)} max={new Date(2035,11,31)} value={reportDate} onChange={setReportDate}/>
                            </InputGroupComponent>
                        </div>
                    </div>
                </CardComponent>
                {!isDistributionValid && (
                    <BannerComponent variant='error'>
                        Sections must add up to exactly 100% before calculating a payment.
                    </BannerComponent>
                )}
            </div>
            {(Number(income) > 0) && isDistributionValid && (
                <div className={styles.view__breakdown}>
                    <div className={styles.breakdown__header}>
                        <div className={styles.header__titles}>
                            <span className={styles.header__title}>Payment Breakdown</span>
                            <span className={styles.header__subtitle}>Amounts calculated using your current distribution.</span>
                        </div>
                        <ButtonComponent>Save report</ButtonComponent>
                    </div>
                    <div className={styles.breakdown__cards}>
                        {amountDistribution.map(item => {
                            const section = sections.find(section => section.id === item.id);

                            if (!section) return null;

                            return (
                                <BreakdownSectionComponent
                                    key={section.id}
                                    id={section.id}
                                    value={item.value}
                                    name={section.name}
                                    icon={section.icon}
                                    color={section.color}
                                    percentage={section.percentage}
                                />
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}