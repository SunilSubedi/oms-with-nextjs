import React from 'react'
import { auth } from  "@/lib/auth";
import { headers } from 'next/headers';
import { redirect } from 'next/navigation'
import DashboardTopBar from './ui/dashboard-top-bar'
import DashboardSidebar from './ui/dashboard-sidebar'
import  SessionProvider  from './SessionContext';

export default  async function DashboardLayout({ children } : { children: React.ReactNode }) {

    const session = await auth.api.getSession({
        headers: await headers()      
    });
    if(!session){
        // redirect to login page
        
        redirect('/sign-in')
    }
    return (
        <div className=' flex h-screen bg-gray-50 text-gray-900'>
        
            <DashboardSidebar />
            <main className='flex-1 flex flex-col'>
            <DashboardTopBar session={session} />

            <SessionProvider session={session}>
            { children }
            </SessionProvider>
            </main>
        </div>
    )
}