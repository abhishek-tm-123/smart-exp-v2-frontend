
import { apiFetch, readApiError } from '@/services/apiClient';

export async function listTransactionsApi() {
    
    const response = await apiFetch('/transactions/',{
        method:'GET',
        headers:{'Accept':'application/json'},
    });

    if (!response.ok){
        throw await readApiError(response, "Failed to list transaction")
    }

    return response.json();
    
}
