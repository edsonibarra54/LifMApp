export type DistributionItem = {
    id: string;
    percentage: number;
};

export type DistributionResult = DistributionItem & {
    value: number;
};

export function distributeAmount(amount: number, items: DistributionItem[]): DistributionResult[] {
    if (!Number.isFinite(amount) || amount < 0) {
        throw new Error('Invalid amount');
    }

    if (items.some(item =>
        !Number.isFinite(item.percentage) ||
        item.percentage < 0
    )) {
        throw new Error('Invalid percentage');
    }

    if (items.length === 0) {
        if (amount === 0) return [];
        throw new Error('Cannot distribute an amount without items');
    }

    const totalPercentage = items.reduce((total, item) => total + item.percentage, 0);

    if (Math.abs(totalPercentage - 100) > 0.000001) {
        throw new Error('Percentages must add up to 100');
    }

    const totalCents = Math.round(amount * 100);

    const distributions = items.map((item, index) => {
        const exactCents =
            (totalCents * item.percentage) / totalPercentage;

        const cents = Math.floor(exactCents);

        return {
            ...item,
            index,
            cents,
            remainder: exactCents - cents,
        };
    });

    const distributedCents = distributions.reduce((total, item) => total + item.cents, 0);

    const remainingCents = totalCents - distributedCents;

    const sorted = [...distributions].sort(
        (a, b) => b.remainder - a.remainder || a.index - b.index
    );

    for (let i = 0; i < remainingCents; i++) {
        sorted[i].cents++;
    }

    return distributions.map(item => ({
        id: item.id,
        percentage: item.percentage,
        value: item.cents / 100,
    }));
}