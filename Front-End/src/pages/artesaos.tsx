import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

import BarraNavegacao from '../componentes/barraNavegacao';
import Rodape from '../componentes/rodape';
import CartaoArtesao, { type Artesao } from '../componentes/cartaoArtesao';
import Paginacao from '../componentes/paginacao';
import { usePaginacao } from '../hooks/usePaginacao';

import styles from './artesaos.module.css';
import { API_URL } from '../api';

const categorias = [
    'Todas',
    'Moda e acessórios',
    'Joias e bijuterias',
    'Crochê e peças artesanais',
    'Decoração',
    'Organização e armazenamento',
    'Mesa e cozinha',
    'Aromas e cuidados pessoais',
    'Jardim e plantas',
    'Presentes e lembranças',
];

const ARTESAOS_POR_PAGINA = 20;

function Artesaos() {
    const [termoBusca, setTermoBusca] = useState('');
    const [categoriaSelecionada, setCategoriaSelecionada] = useState('Todas');
    const [artesaos, setArtesaos] = useState<Artesao[]>([]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    useEffect(() => {
        const carregarArtesaos = async () => {
            try {
                const { data } = await axios.get<Artesao[]>(
                    `${API_URL}/usuarios/artesaos`
                );
                setArtesaos(data);
            } catch (error) {
                console.error('Erro ao buscar artesãos:', error);
            }
        };

        void carregarArtesaos();
    }, []);

    const artesaosFiltrados = artesaos.filter((artesao) => {
        const correspondeCategoria =
            categoriaSelecionada === 'Todas' ||
            artesao.categoria === categoriaSelecionada;

        const termo = termoBusca.toLowerCase();
        const correspondeBusca =
            artesao.nome.toLowerCase().includes(termo) ||
            artesao.localizacao.toLowerCase().includes(termo) ||
            artesao.categoria.toLowerCase().includes(termo);

        return correspondeCategoria && correspondeBusca;
    });

    const refInicioLista = useRef<HTMLElement>(null);
    const { pagina, totalPaginas, itensDaPagina, irParaPagina } = usePaginacao(
        artesaosFiltrados,
        ARTESAOS_POR_PAGINA,
        `${termoBusca}|${categoriaSelecionada}`
    );

    function handleBuscar(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
    }

    return (
        <div className={styles.paginaArtesaos}>
            <BarraNavegacao />

            <main className={styles.conteudo}>
                <section className={styles.cabecalhoPagina}>
                    <Link to="/explorar" className={styles.linkVoltar}>
                        ← Voltar para Explorar
                    </Link>

                    <h1>Nossos Artesãos</h1>
                    <p>
                        Conheça os ateliês e artistas que preservam a cultura e os saberes do Cerrado em cada peça feita à mão.
                    </p>
                </section>

                {/* Busca e Filtro por Categoria */}
                <section className={styles.buscaSecao}>
                    <form className={styles.campoBusca} onSubmit={handleBuscar}>
                        <input
                            type="text"
                            placeholder="Buscar artesão por nome, cidade ou especialidade..."
                            value={termoBusca}
                            onChange={(event) => setTermoBusca(event.target.value)}
                        />
                        <button type="submit">Buscar</button>
                    </form>

                    <div className={styles.categorias}>
                        {categorias.map((categoria) => (
                            <button
                                key={categoria}
                                type="button"
                                className={
                                    categoriaSelecionada === categoria
                                        ? styles.categoriaAtiva
                                        : styles.categoria
                                }
                                onClick={() => setCategoriaSelecionada(categoria)}
                            >
                                {categoria}
                            </button>
                        ))}
                    </div>
                </section>

                {/* Grade de todos os artesãos */}
                <section className={styles.secaoListagem} ref={refInicioLista}>
                    {artesaosFiltrados.length === 0 ? (
                        <div className={styles.mensagemVazia}>
                            <p>Nenhum artesão encontrado para os filtros selecionados.</p>
                        </div>
                    ) : (
                        <>
                            <div className={styles.gradeArtesaos}>
                                {itensDaPagina.map((artesao) => (
                                    <CartaoArtesao key={artesao.id} artesao={artesao} />
                                ))}
                            </div>

                            <Paginacao
                                pagina={pagina}
                                totalPaginas={totalPaginas}
                                onMudarPagina={irParaPagina}
                                refInicioLista={refInicioLista}
                            />
                        </>
                    )}
                </section>
            </main>

            <Rodape />
        </div>
    );
}

export default Artesaos;
