import type { FieldValue } from 'firebase/firestore';
import { PAYROLL_ICONS } from '../constants';

interface PaysheetCategoryBase {
    id: string;
    name: string;
    percentage: number;
    createdAt: FieldValue;
}

export interface PaysheetSection extends PaysheetCategoryBase  {
    userId: string;
    icon: keyof typeof PAYROLL_ICONS;
    color: string;
}

export interface PaysheetSubsection extends PaysheetCategoryBase {}