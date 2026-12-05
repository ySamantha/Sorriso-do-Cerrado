import { useState } from 'react';

export function usePaginacao<T>(itens: T[], itensPorPagina: number, chaveFiltros: string) {
    const [estado, setEstado] = useState({ chave: chaveFiltros, pagina: 1 });

    const totalPaginas = Math.max(1, Math.ceil(itens.length / itensPorPagina));
    const paginaPedida = estado.chave === chaveFiltros ? estado.pagina : 1;
    const pagina = Math.min(paginaPedida, totalPaginas);
    const inicio = (pagina - 1) * itensPorPagina;

    return {
        pagina,
        totalPaginas,
        itensDaPagina: itens.slice(inicio, inicio + itensPorPagina),
        irParaPagina: (novaPagina: number) =>
            setEstado({ chave: chaveFiltros, pagina: novaPagina }),
    };
}
