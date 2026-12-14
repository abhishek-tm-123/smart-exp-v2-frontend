import { getCalendarDateRange, type CalendarPeriod } from '@/utils/dateRanges';
import { apiFetch, readApiError } from '@/services/apiClient';

export interface CategorySummary{
    category:string;
    total:number|string;
}

export interface SpendingSummary{
    from_date:string;
    to_date:string;
    total_expenses:number|string;
    total_income:number|string;
    net:number|string;
    by_category:CategorySummary[];
}


export async function getSpendingSummaryApi(
    period:CalendarPeriod,
):Promise<SpendingSummary>{
    const { from_date, to_date } = getCalendarDateRange(period);

    const response = await apiFetch(`/transactions/summary?from_date=${from_date}&to_date=${to_date}`);

    if (!response.ok) throw await readApiError(response, 'Failed to load analytics.');
    
    return response.json();
}

