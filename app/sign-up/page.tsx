"use client"


import React from 'react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

//add-next-lin

import { signUp } from '@/lib/auth-client';



export default function page() {

    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);

        const formData = new FormData(event.currentTarget);
        console.log(formData.get("name"));

        const res = await signUp.email({
            name : formData.get("name") as string,
            email: formData.get("email") as string,
            password: formData.get("password") as string,
        });

        if (res.error) {
            setError(res.error.message || 'An error occurred during sign up.');
            
        }
        else
        {
            router.push('/dashboard');
        }


    }


  return (
    <main className="max-w-md mx-auto p-6 space-y-4 text-white">
      <h1 className="text-2xl font-bold">Sign Up</h1>

       {error && <div className="bg-red-500 text-white p-2 rounded">{error}</div>}

       <form onSubmit={handleSubmit} className='space-y-4'>
        <input 
            type="text"
            name="name"
            placeholder="Full Name"
            required
            className='w-full p-2 border border-gray-300 rounded bg-gray-800 text-white'/>

        <input 
            type="email"
            name="email"
            placeholder="Email"
            required
            className='w-full p-2 border border-gray-300 rounded bg-gray-800 text-white'/>  

        <input 
            type="password"
            name="password"
            placeholder="Password"
            required
            className='w-full p-2 border border-gray-300 rounded bg-gray-800 text-white'/>  



        <button     
            type="submit"
            className='w-full p-2 bg-blue-600 hover:bg-blue-700 rounded text-white font-bold'>
                Create Account
        </button> 

        
        </form>
    </main>
  )
}
