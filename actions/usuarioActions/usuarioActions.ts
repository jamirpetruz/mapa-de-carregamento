'use server'

import { requireAdmin } from "@/lib/auth";
import { createUsuario, findAllUsuarios, updateUsuario } from "@/services/Usuario";
import { IUsuario } from "@/types/Usuario";

export async function createUsuarioAction(user: IUsuario){
    await requireAdmin()
    const savedUser = await createUsuario(user)
    return savedUser
}

export async function findAllUsuariosAction(): Promise<Omit<IUsuario, "password">[]>{
    await requireAdmin()
    const users = await findAllUsuarios()
    return users
}

export async function updateUsuarioAction(user: IUsuario): Promise<boolean>{
    await requireAdmin()
    const result = await updateUsuario(user)
    return result
}