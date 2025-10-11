
import  prisma  from  "@/lib/prisma";

export async function getUserData(email: string) {

    const user = await prisma.user.findUnique({
        where: {
            email: email
        }
    });

    return user;    
}