import type { FieldValue } from 'firebase/firestore';
import { PAYROLL_ICONS } from '../constants';

interface PaysheetCategoryBase {
    name: string;
    percentage: number;
    createdAt: FieldValue;
}

export interface CreatePaysheetSection extends PaysheetCategoryBase {
    userId: string;
    icon: keyof typeof PAYROLL_ICONS;
    color: string;
}

export interface CreatePaysheetSubsection extends PaysheetCategoryBase {}