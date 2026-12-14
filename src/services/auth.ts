import * as SecureStore from 'expo-secure-store';
import { apiFetch, readApiError, resetAuthExpiryHandler } from '@/services/apiClient';

export async function signupApi(name:string,email:string,password:string){
    const response = await apiFetch('/auth/signup',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({name,email,password}),
    }, false);

    if (!response.ok) throw await readApiError(response, 'Account is not created');
    const data = await response.json().catch(() => null);

    if (data.access_token) {
      await SecureStore.setItemAsync('access_token',data.access_token);
      resetAuthExpiryHandler();
    }

    return data
}


export async function loginApi(email:string,password:string) {
    const response = await apiFetch('/auth/login',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email,password})
    }, false);

    if (!response.ok) throw await readApiError(response, 'Incorrect Email or Password');
    const data = await response.json().catch(() => null);

    if (data.access_token) {
      await SecureStore.setItemAsync('access_token',data.access_token);
      resetAuthExpiryHandler();
    }

    return data
}

export async function getMyProfile(){
    const response = await apiFetch('/auth/me');

    if (!response.ok) throw await readApiError(response, "profile didn't get");
    const data = await response.json().catch(() => null);

    return data;
}
