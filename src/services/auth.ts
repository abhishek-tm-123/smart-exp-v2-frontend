import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function signupApi(name:string,email:string,password:string){
    const response = await fetch(`${API_URL}/auth/signup`,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({name,email,password}),
    });

    const data = await response.json();


    if (!response.ok){
        throw new Error(data.datail ?? "Account is not created")
    }

    if (data.access_token) {
      await SecureStore.setItemAsync('access_token',data.access_token)
    }

    return data
}


export async function loginApi(email:string,password:string) {
    const response = await fetch(`${API_URL}/auth/login`,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email,password})
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail ?? "Incorrect Email or Password")
    }

    if (data.access_token) {
      await SecureStore.setItemAsync('access_token',data.access_token)
    }

    return data
}

export async function getMyProfile(){
    const token = await SecureStore.getItemAsync("access_token")

    const response = await fetch(`${API_URL}/auth/me`,{
        headers:{
            Authorization:`Bearer ${token}`
        },
    });

    const data = await response.json();

    if (!response.ok){
        throw new Error(data.detail ?? "profile didn't get")
    }

    return data;
}