'use server'
import { requireAuth } from "@/lib/auth";
import { deleteMapaHana, saveMapaDeCarregamento, saveMapaHana, updateMapaHana } from "@/services/MapaDeCarregamento";
import { proximoCode } from "@/services/ProximoCode";
import { IMapaCab } from "@/types/MapaCab";
import { IMapaLine } from "@/types/MapaLine";
import { IMapaLinePayload } from "@/types/MapaLinePayload";

export async function saveMapa(cab: IMapaCab, lines: IMapaLinePayload[], usuario_id: string) {
    const session = await requireAuth()
    const result = await saveMapaHana(cab, lines, usuario_id);
    
    if (result.success) {
        return {
            success: true,
            msg: 'Mapa cadastrado com sucesso !'
        }
    }
    return {
        success: false,
        msg: 'Falha ao cadastrar mapa de carregamento'
    }
}

export async function updateMapaAction(cab: IMapaCab, lines: IMapaLinePayload[], usuario_id: string) {
    const session = await requireAuth()
    const result = await updateMapaHana(cab, lines, usuario_id);
    if (result.success) {
        return {
            success: true,
            msg: 'Mapa atualizado com sucesso !'
        }
    }
    return {
        success: false,
        msg: 'Falha ao atualizar mapa de carregamento'
    }
}

export async function proximoCodeAction(){
    const result = await proximoCode()
    return result
}

export async function deleteMapaAction(code: string) {
    const session = await requireAuth()
    // Autor do log vem da sessão, não do navegador
    return deleteMapaHana(String(code ?? '').trim(), session.user.id)
}
