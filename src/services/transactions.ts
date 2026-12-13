
const API_URL = process.env.EXPO_PUBLIC_API_URL

export async function listTransactionsApi(token:string) {
    
    const response = await fetch(`${API_URL}/transactions/`,{
        method:'GET',
        headers:{'Accept':'application/json','Authorization':`Bearer ${token}`},
    });

    const data = await response.json();

    if (!response.ok){
        throw new Error(data.detail ?? "Failed to list transaction")
    }

    return data
    
}