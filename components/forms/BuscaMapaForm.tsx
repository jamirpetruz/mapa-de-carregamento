'use client'

import { findMapasByCampoAction } from "@/actions/mapaDeCarregamentoActions/mapaDeCarregamentoActions"
import type { CampoBuscaMapa, IMapaBusca } from "@/services/MapaDeCarregamento"
import { FormEvent, useEffect, useState } from "react"
import { FaSearch } from "react-icons/fa"

interface BuscaMapaFormProps {
    onSelectMapa: (code: string) => void
    codeInicial?: string
}

const CAMPOS: { value: CampoBuscaMapa, label: string, placeholder: string }[] = [
    { value: 'code', label: 'Code', placeholder: 'Código do mapa' },
    { value: 'pedido', label: 'Número do Pedido', placeholder: 'Número exato do pedido' },
    { value: 'datalog', label: 'DataLog', placeholder: 'Todo ou parte do DataLog' },
    { value: 'lacre', label: 'Lacre', placeholder: 'Todo ou parte do lacre' },
]

function formatarData(data: string) {
    if (!data) return ''
    const d = new Date(data)
    return isNaN(d.getTime()) ? data : d.toLocaleDateString('pt-BR')
}

export default function BuscaMapaForm(props: BuscaMapaFormProps) {

    const [campo, setCampo] = useState<CampoBuscaMapa>('code')
    const [valor, setValor] = useState(props.codeInicial?.trim() ?? '')
    const [mapas, setMapas] = useState<IMapaBusca[]>([])
    const [loading, setLoading] = useState(false)
    const [buscou, setBuscou] = useState(false)
    const [erro, setErro] = useState<string | null>(null)

    const campoAtual = CAMPOS.find(c => c.value === campo)!

    async function buscar(event?: FormEvent<HTMLFormElement>) {
        event?.preventDefault()
        const texto = valor.trim()

        if (!texto) {
            setErro('Digite um valor para buscar.')
            return
        }
        if ((campo === 'pedido' || campo === 'code') && !/^\d+$/.test(texto)) {
            setErro(`O ${campoAtual.label.toLowerCase()} deve conter apenas dígitos.`)
            return
        }

        setLoading(true)
        setErro(null)
        try {
            setMapas(await findMapasByCampoAction(campo, texto))
        } catch (err) {
            console.error(err)
            setMapas([])
            setErro('Erro ao buscar mapas de carregamento.')
        } finally {
            setBuscou(true)
            setLoading(false)
        }
    }

    // Abriu com o Code do cabeçalho preenchido: já pesquisa
    useEffect(() => {
        if (valor) buscar()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <div className="mt-4 w-[800px] max-w-full">

            <form onSubmit={buscar} className="mb-4 flex gap-2">
                <select
                    value={campo}
                    onChange={(e) => {
                        setCampo(e.target.value as CampoBuscaMapa)
                        setMapas([])
                        setBuscou(false)
                        setErro(null)
                    }}
                    className="border border-gray-300 rounded-md px-2 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-petruz-400"
                >
                    {CAMPOS.map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                </select>

                <input
                    type="text"
                    inputMode={campo === 'pedido' || campo === 'code' ? 'numeric' : 'text'}
                    maxLength={campo === 'pedido' ? 11 : 20}
                    autoFocus
                    placeholder={campoAtual.placeholder}
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-petruz-400"
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-petruz-700 hover:bg-petruz-800 disabled:opacity-60 text-white text-sm rounded-md cursor-pointer"
                >
                    <FaSearch size={12} />
                    Buscar
                </button>
            </form>

            {erro && (
                <div className="mb-3 text-sm text-red-600">
                    {erro}
                </div>
            )}

            <div className="max-h-[420px] overflow-y-auto border border-gray-200 rounded-md">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-100 sticky top-0">
                        <tr>
                            <th className="px-3 py-2">Code</th>
                            <th className="px-3 py-2">Data</th>
                            <th className="px-3 py-2">N° Pedido</th>
                            <th className="px-3 py-2">DataLog</th>
                            <th className="px-3 py-2">Lacre</th>
                            <th className="px-3 py-2">Placa</th>
                            <th className="px-3 py-2">Motorista</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && (
                            <tr>
                                <td colSpan={7} className="px-3 py-4 text-center text-gray-500">
                                    Carregando...
                                </td>
                            </tr>
                        )}

                        {!loading && mapas.length === 0 && (
                            <tr>
                                <td colSpan={7} className="px-3 py-4 text-center text-gray-500">
                                    {buscou ? 'Nenhum mapa encontrado.' : 'Escolha o campo, digite o valor e clique em Buscar.'}
                                </td>
                            </tr>
                        )}

                        {!loading && mapas.map((mapa) => (
                            <tr
                                key={mapa.Code}
                                onClick={() => props.onSelectMapa(mapa.Code)}
                                className="border-t border-gray-100 hover:bg-petruz-50 cursor-pointer"
                            >
                                <td className="px-3 py-2">{mapa.Code}</td>
                                <td className="px-3 py-2">{formatarData(mapa.U_Data)}</td>
                                <td className="px-3 py-2">{mapa.U_NPedido}</td>
                                <td className="px-3 py-2">{mapa.U_DataLog}</td>
                                <td className="px-3 py-2">{mapa.U_Lacre}</td>
                                <td className="px-3 py-2">{mapa.U_Placa}</td>
                                <td className="px-3 py-2">{mapa.U_Motorista}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {mapas.length === 100 && (
                <p className="mt-2 text-xs text-gray-500">
                    Mostrando os 100 mapas mais recentes. Refine a busca para ver outros.
                </p>
            )}
        </div>
    )
}
