import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL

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
    period:'Daily'|'Weekly'|'Monthly'|'Yearly',
    token:string
):Promise<SpendingSummary>{
    const to = new Date();
    const from = new Date();
    const daysMap = { Daily:1 ,Weekly:7,Monthly:30,Yearly:365};

    from.setDate(to.getDate()-daysMap[period]);

    const fromStr = from.toISOString().split('T')[0];
    const toStr = to.toISOString().split('T')[0];

    const response = await fetch(`${API_URL}/transactions/summary?from_date=${fromStr}&to_date=${toStr}`,
        {
            headers:{Authorization : `Bearer ${token}`},
        }
    );

    if (!response.ok) throw new Error('failed to load analytics');
    
    return response.json();
}

