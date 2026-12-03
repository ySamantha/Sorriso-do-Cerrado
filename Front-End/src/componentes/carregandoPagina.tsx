import styles from './carregandoPagina.module.css';

interface CarregandoPaginaProps {
    mensagem?: string;
}

function CarregandoPagina({ mensagem = 'Carregando...' }: CarregandoPaginaProps) {
    return (
        <div className={styles.carregandoPagina} role="status" aria-live="polite">
            <span className={styles.indicador} aria-hidden="true" />
            <p>{mensagem}</p>
        </div>
    );
}

export default CarregandoPagina;
