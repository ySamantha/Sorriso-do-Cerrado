import { useNavigate } from 'react-router-dom';
import styles from './menuLateral.module.css';

export type AbaPerfil = 'visao-geral' | 'editar-dados' | 'alterar-senha';
export type AbaPainel = 'resumo' | 'produtos' | 'pedidos' | 'configuracoes-loja';

export type OrigemMensagens = 'perfil' | 'painel';

interface ItemMenu<Aba extends string> {
    aba: Aba | 'mensagens';
    rotulo: string;
}

interface MenuLateralProps<Aba extends string> {
    itens: ItemMenu<Aba>[];
    abaAtiva: Aba | 'mensagens';
    rotuloNavegacao: string;
    onSelecionar: (aba: Aba | 'mensagens') => void;
}

function MenuLateral<Aba extends string>({
    itens,
    abaAtiva,
    rotuloNavegacao,
    onSelecionar,
}: MenuLateralProps<Aba>) {
    return (
        <aside className={styles.barraLateral}>
            <nav className={styles.menuLateral} aria-label={rotuloNavegacao}>
                {itens.map(({ aba, rotulo }) => {
                    const ativo = aba === abaAtiva;

                    return (
                        <button
                            key={aba}
                            type="button"
                            className={ativo ? styles.itemMenuAtivo : styles.itemMenu}
                            aria-current={ativo ? 'page' : undefined}
                            onClick={() => !ativo && onSelecionar(aba)}
                        >
                            {rotulo}
                        </button>
                    );
                })}
            </nav>
        </aside>
    );
}

const itensPerfil: ItemMenu<AbaPerfil>[] = [
    { aba: 'visao-geral', rotulo: 'Visão geral' },
    { aba: 'mensagens', rotulo: 'Mensagens' },
    { aba: 'editar-dados', rotulo: 'Editar dados' },
    { aba: 'alterar-senha', rotulo: 'Alterar senha' },
];

const itensPainel: ItemMenu<AbaPainel>[] = [
    { aba: 'resumo', rotulo: 'Resumo' },
    { aba: 'produtos', rotulo: 'Produtos' },
    { aba: 'pedidos', rotulo: 'Pedidos' },
    { aba: 'mensagens', rotulo: 'Mensagens' },
    { aba: 'configuracoes-loja', rotulo: 'Configurações da loja' },
];

interface MenuProps<Aba extends string> {
    abaAtiva: Aba | 'mensagens';
    onSelecionarAba?: (aba: Aba) => void;
}

export function MenuPerfil({ abaAtiva, onSelecionarAba }: MenuProps<AbaPerfil>) {
    const navigate = useNavigate();

    return (
        <MenuLateral
            itens={itensPerfil}
            abaAtiva={abaAtiva}
            rotuloNavegacao="Menu do perfil"
            onSelecionar={(aba) => {
                if (aba === 'mensagens') {
                    navigate('/mensagens?origem=perfil');
                } else if (onSelecionarAba) {
                    onSelecionarAba(aba);
                } else {
                    navigate(`/perfil?aba=${aba}`);
                }
            }}
        />
    );
}

export function MenuPainel({ abaAtiva, onSelecionarAba }: MenuProps<AbaPainel>) {
    const navigate = useNavigate();

    return (
        <MenuLateral
            itens={itensPainel}
            abaAtiva={abaAtiva}
            rotuloNavegacao="Menu do painel"
            onSelecionar={(aba) => {
                if (aba === 'mensagens') {
                    navigate('/mensagens?origem=painel');
                } else if (onSelecionarAba) {
                    onSelecionarAba(aba);
                } else {
                    navigate(`/admin?aba=${aba}`);
                }
            }}
        />
    );
}
