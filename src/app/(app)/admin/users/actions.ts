'use server';

import { revalidatePath } from 'next/cache';
import { isRole } from '@/domain/auth/roles';
import { authorizeAction } from '@/server/auth/guard';
import { setUserRole } from '@/server/users';

export async function updateRole(formData: FormData): Promise<void> {
    const auth = await authorizeAction('user:manage');
    if (!auth.ok) throw new Error(auth.error);

    const userId = formData.get('userId');
    const role = formData.get('role');
    if (typeof userId !== 'string' || !isRole(role)) throw new Error('Datos inválidos');
    // Quien cambia roles es administrador y no puede tocar el suyo, así que siempre queda al menos uno.
    if (userId === auth.user.id) throw new Error('No puedes cambiar tu propio rol');

    await setUserRole(userId, role);
    revalidatePath('/admin/users');
}