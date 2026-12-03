import { Link } from 'react-router-dom';
import styles from './cartaoArtesao.module.css';

export interface Artesao {
    id: string | number;
    nome: string;
    iniciais: string;
    avatar: string | null;
    bannerImage: string | null;
    localizacao: string;
    categoria: string;
    avaliacao: string;
    descricao?: string;
}

interface CartaoArtesaoProps {
    artesao: Artesao;
    compacto?: boolean;
}

function CartaoArtesao({ artesao, compacto = false }: CartaoArtesaoProps) {
    const localizacaoCategoria = `${artesao.localizacao} • ${artesao.categoria}`;

    return (
        <Link
            to={`/loja-artesao/${artesao.id}`}
            className={`${styles.cartaoArtesao} ${compacto ? styles.compacto : ''}`}
        >
            <div className={styles.bannerArtesao}>
                {artesao.bannerImage && <img src={artesao.bannerImage} alt="" />}
            </div>

            <div className={styles.conteudoArtesao}>
                <div className={styles.avatarArtesao}>
                    {artesao.avatar ? (
                        <img src={artesao.avatar} alt="" />
                    ) : (
                        <span aria-hidden="true">{artesao.iniciais}</span>
                    )}
                </div>

                <h3 className={styles.nome} title={artesao.nome}>
                    {artesao.nome}
                </h3>

                <p
                    className={styles.localizacaoCategoria}
                    title={localizacaoCategoria}
                >
                    {localizacaoCategoria}
                </p>

                {!compacto && (
                    <p className={styles.descricao} title={artesao.descricao}>
                        {artesao.descricao}
                    </p>
                )}

                <div className={styles.rodapeCartao}>
                    <div className={styles.avaliacao}>
                        <span aria-hidden="true">★</span>
                        <p>{artesao.avaliacao} de avaliação</p>
                    </div>

                    {!compacto && (
                        <span className={styles.verLoja}>Visitar loja →</span>
                    )}
                </div>
            </div>
        </Link>
    );
}

export default CartaoArtesao;
