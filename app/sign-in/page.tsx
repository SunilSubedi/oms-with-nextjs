"use client"

import React from 'react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
//add-next-line

import { signIn } from '@/lib/auth-client';
import Link from 'next/link';
export default function page() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);

        const formData = new FormData(event.currentTarget);
        console.log(formData.get("email"));

        const res = await signIn.email({
            email: formData.get("email") as string,
            password: formData.get("password") as string,
        });

        if (res.error) {
            setError(res.error.message || 'An error occurred during sign in.');
            
        }
        else
        {
            router.push('/dashboard');
        }
    }  

  return (
     <main className="max-w-md h-screen flex items-center justify-center flex-col mx-auto p-6 space-y-4 text-white">
      <h1 className="text-2xl font-bold">Sign In</h1>
      <form onSubmit={handleSubmit} className='space-y-4 w-full'>
        <input
             type="email"
             name='email'
                placeholder="Email"
                required
                className='w-full p-2 border border-gray-300 rounded bg-gray-800 text-white'/>
        <input 
            type="password" 
            name='password'
            placeholder="Password" 
            required
            className='w-full p-2 border border-gray-300 rounded bg-gray-800 text-white'/>
        <button 
            type="submit"
            className='w-full bg-blue-600 hover:bg-blue-700 p-2 rounded text-white font-semibold'>
                Sign In
        </button>
      </form>       

      <Link href="/sign-up" className="text-blue-500 hover:underline">
        Don't have an account? Sign Up
      </Link>

      {error && <div className="bg-red-500 text-white p-2 rounded">{error}</div>} 
    </main>
  )
}
