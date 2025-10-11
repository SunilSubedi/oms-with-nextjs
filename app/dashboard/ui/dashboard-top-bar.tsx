"use client"

import React, { useEffect } from 'react'
import { useState } from 'react'
import { signOut } from '@/lib/auth-client'



export default function DasboardHeader({ session }: { session: any }) {
   
    const  [isOpen, setIsOpen] = useState<boolean>(false);

    const handleSignOut = async () => {
        await signOut();
        window.location.href = '/sign-in';
    }
  
    

  return (
     <nav className="flex justify-between items-center px-4 py-4 border-b bg-white shadow-sm" >
         <h1 className="text-2xl font-bold">OMS Dashboard</h1>
         {/* Profile Section */}
         
         <div className="flex items-center gap-3">

            <span>Admin <p>{ session.user?.name }</p></span>
            <div className="relative">

            <button onClick={() => setIsOpen(!isOpen)} className="flex items-center focus:outline-none">

            <img src="" alt="Profile" className="w-8 h-8 rounded-full" />
            </button>

            { isOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white border rounded-lg shadow-md py-2 z-50">
                    <button className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100" onClick={handleSignOut}>Sign Out</button>

                </div>

            )}
            </div>

         </div>
     </nav>
   )
}
