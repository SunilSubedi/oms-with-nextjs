
import React from 'react'

import { auth } from  "@/lib/auth";
import { headers } from 'next/headers';
import { getUserData } from  "@/lib/user/data";






export default  async function Profile() {
    
    const session = await auth.api.getSession({
        headers: await headers()
    });

    const userData = await getUserData(session?.user?.email || "");
    
    async function updateUser(formData: FormData) {
        "use server"

        console.log(formData);
    }
 

    

   
    


    
   

  return (
    <div className="p-8 max-w-2xl mx-full">
        <h2 className="text-2xl font-semibold mb-6">Your Profile</h2>
        <form action={updateUser} className="space-y-6 bg-white shadow-md rounded-lg p-6 border">
            <div>
                <label className="block  font-medium text-gray-700 mb-2" htmlFor="name">Name</label>
                <input
                    type="text"
                    name="name"
                    value={userData?.name || ''}
                    className="w-full border px-3 py-2 rounded-md focus:ring focus:ring-blue-200"
                    
                    />

            </div>
             <div>
                <label className="block  font-medium text-gray-700 mb-2" htmlFor="name">Email</label>
                <input
                    type="text"
                    name="email"
                    value={userData?.email || ''}
                    className="w-full border px-3 py-2 rounded-md focus:ring focus:ring-blue-200"
                    
                    />

            </div>
            <div>
                <label className="block  font-medium text-gray-700 mb-2" htmlFor="name">Image</label>
                <input
                    type="file"
                    name="image"
                />

                {userData?.image && (
                    <img src={userData.image} alt="Profile" className="w-16 h-16 rounded-full mt-2"/>
                )}

            </div>
            

            <button 
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
                >
                    Update Profile
            </button>
            
        </form>


    </div>
  )
}
