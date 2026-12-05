import type { RefObject } from 'react';
import styles from './paginacao.module.css';

interface PaginacaoProps {
    pagina: number;
    totalPaginas: number;
    onMudarPagina: (pagina: number) => void;
    refInicioLista?: RefObject<HTMLElement | null>;
}

type ItemPaginacao = number | 'reticencias-inicio' | 'reticencias-fim';

function montarItens(pagina: number, totalPaginas: number): ItemPaginacao[] {
    if (totalPaginas <= 7) {
        return Array.from({ length: totalPaginas }, (_, indice) => indice + 1);
    }

    const inicio = Math.max(2, pagina - 1);
    const fim = Math.min(totalPaginas - 1, pagina + 1);
    const itens: ItemPaginacao[] = [1];

    if (inicio > 2) itens.push('reticencias-inicio');
    for (let numero = inicio; numero <= fim; numero++) itens.push(numero);
    if (fim < totalPaginas - 1) itens.push('reticencias-fim');
    itens.push(totalPaginas);

    return itens;
}

function Paginacao({ pagina, totalPaginas, onMudarPagina, refInicioLista }: PaginacaoProps) {
    if (totalPaginas <= 1) return null;

    const irPara = (novaPagina: number) => {
        onMudarPagina(novaPagina);
        refInicioLista?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <nav className={styles.paginacao} aria-label="Paginação">
            <button
                type="button"
                className={styles.botao}
                onClick={() => irPara(pagina - 1)}
                disabled={pagina === 1}
            >
                ← Anterior
            </button>

            <div className={styles.numeros}>
                {montarItens(pagina, totalPaginas).map((item) =>
                    typeof item === 'number' ? (
                        <button
                            key={item}
                            type="button"
                            className={item === pagina ? styles.numeroAtivo : styles.numero}
                            aria-current={item === pagina ? 'page' : undefined}
                            aria-label={`Página ${item}`}
                            onClick={() => item !== pagina && irPara(item)}
                        >
                            {item}
                        </button>
                    ) : (
                        <span key={item} className={styles.reticencias} aria-hidden="true">
                            …
                        </span>
                    )
                )}
            </div>

            <button
                type="button"
                className={styles.botao}
                onClick={() => irPara(pagina + 1)}
                disabled={pagina === totalPaginas}
            >
                Próxima →
            </button>
        </nav>
    );
}

export default Paginacao;
