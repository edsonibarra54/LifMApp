import { Pie, PieChart, Tooltip } from 'recharts';
import type { TooltipIndex } from 'recharts';
import { RechartsDevtools } from '@recharts/devtools';
import type { DonutChartSegment } from '../../models/DonutChartSegment';

type DonutChartComponentProps = {
    data?: DonutChartSegment[],
    isAnimationActive?: boolean,
    defaultIndex?: TooltipIndex,
};

export function DonutChartComponent({isAnimationActive = true, defaultIndex, data}: DonutChartComponentProps) {
    return (
        <PieChart style={{ width: '100%', maxWidth: '500px', maxHeight: '80vh', aspectRatio: 1 }} responsive>
            <Pie data={data} innerRadius="60%" outerRadius="100%" dataKey="value" isAnimationActive={isAnimationActive} stroke="none"/>
            <Tooltip defaultIndex={defaultIndex} />
            <RechartsDevtools />
        </PieChart>
    );
}