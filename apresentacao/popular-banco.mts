// Chamado pelo preparar-apresentacao.sh dentro do container do back-end.
// Não rode este arquivo diretamente.
// @ts-nocheck: os caminhos /app/... só existem dentro do container.

import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { inArray, like } from '/app/node_modules/drizzle-orm/index.js';
import { auth } from '/app/src/auth/better-auth.ts';
import { db } from '/app/src/database/db.ts';
import { banners, produtos, user } from '/app/src/database/schema.ts';
import ArtesaoPerfilModel from '/app/src/models/artesaoPerfilModel.ts';

const URL_BASE = process.env.BETTER_AUTH_URL || 'http://localhost:3000';
const PASTA_UPLOADS = '/app/uploads/apresentacao';
const CAMINHO_CSV = '/tmp/apresentacao-mapeamento.csv';
const DOMINIO_EMAIL = 'apresentacao.example.com';
const SENHA = 'Apresentacao@123';

const CATEGORIA_SITE: Record<string, string> = {
    abajures: 'Decoração',
    almofadas: 'Decoração',
    'paineis-de-parede': 'Decoração',
    vasos: 'Decoração',
    amigurumis: 'Crochê e peças artesanais',
    aneis: 'Joias e bijuterias',
    brincos: 'Joias e bijuterias',
    'colares-e-gargantilhas': 'Joias e bijuterias',
    pulseiras: 'Joias e bijuterias',
    tornozeleiras: 'Joias e bijuterias',
    bolsas: 'Moda e acessórios',
    cachecois: 'Moda e acessórios',
    'gorros-e-chapeus': 'Moda e acessórios',
    sueteres: 'Moda e acessórios',
    bowls: 'Mesa e cozinha',
    canecas: 'Mesa e cozinha',
    pratos: 'Mesa e cozinha',
    caixas: 'Organização e armazenamento',
    'organizadores-de-mesa': 'Organização e armazenamento',
    'porta-chaves': 'Organização e armazenamento',
    'porta-joias': 'Organização e armazenamento',
    chaveiros: 'Presentes e lembranças',
    'porta-plantas': 'Jardim e plantas',
    sabonetes: 'Aromas e cuidados pessoais',
    velas: 'Aromas e cuidados pessoais',
};

interface ArtesaoDemo {
    login: string;
    nomeCompleto: string;
    nomePublico: string;
    cidade: string;
    estado: string;
    categoriaPrincipal: string;
    artesanato: string;
    apresentacao: string;
    tecnicas: string;
    materiais: string;
    categoriasCsv: string[];
}

const ARTESAOS: ArtesaoDemo[] = [
    {
        login: 'barro.brasa',
        nomeCompleto: 'Helena Prado',
        nomePublico: 'Barro & Brasa Cerâmica',
        cidade: 'Pirenópolis',
        estado: 'GO',
        categoriaPrincipal: 'Mesa e cozinha',
        artesanato: 'Cerâmica',
        apresentacao: 'Peças de cerâmica feitas no torno e queimadas em forno a lenha, para deixar a mesa do dia a dia mais bonita.',
        tecnicas: 'Torno, modelagem manual, esmaltação',
        materiais: 'Argila, esmaltes atóxicos',
        categoriasCsv: ['bowls', 'canecas', 'pratos'],
    },
    {
        login: 'fio.de.ouro',
        nomeCompleto: 'Marina Duarte',
        nomePublico: 'Fio de Ouro Bijuterias',
        cidade: 'Brasília',
        estado: 'DF',
        categoriaPrincipal: 'Joias e bijuterias',
        artesanato: 'Bijuterias',
        apresentacao: 'Anéis, brincos e colares montados à mão com pedras naturais, contas e metais.',
        tecnicas: 'Montagem, cravação, macramê',
        materiais: 'Pedras naturais, contas, metais',
        categoriasCsv: ['aneis', 'brincos', 'colares-e-gargantilhas'],
    },
    {
        login: 'contas.do.cerrado',
        nomeCompleto: 'Rafael Moura',
        nomePublico: 'Contas do Cerrado',
        cidade: 'Alto Paraíso de Goiás',
        estado: 'GO',
        categoriaPrincipal: 'Joias e bijuterias',
        artesanato: 'Pulseiras e tornozeleiras',
        apresentacao: 'Pulseiras e tornozeleiras trançadas à mão, inspiradas nas cores da Chapada dos Veadeiros.',
        tecnicas: 'Trançado, macramê',
        materiais: 'Fios encerados, contas, pedras',
        categoriasCsv: ['pulseiras', 'tornozeleiras'],
    },
    {
        login: 'ponto.cerrado',
        nomeCompleto: 'Lúcia Fernandes',
        nomePublico: 'Ponto Cerrado Crochê',
        cidade: 'Goiânia',
        estado: 'GO',
        categoriaPrincipal: 'Crochê e peças artesanais',
        artesanato: 'Crochê',
        apresentacao: 'Amigurumis, almofadas e peças de decoração em crochê, feitas ponto a ponto.',
        tecnicas: 'Crochê, amigurumi, bordado',
        materiais: 'Linha de algodão, fibra siliconada',
        categoriasCsv: ['amigurumis', 'almofadas', 'abajures'],
    },
    {
        login: 'tear.do.planalto',
        nomeCompleto: 'Beatriz Lima',
        nomePublico: 'Tear do Planalto',
        cidade: 'Planaltina',
        estado: 'DF',
        categoriaPrincipal: 'Moda e acessórios',
        artesanato: 'Tricô e tecelagem',
        apresentacao: 'Bolsas, cachecóis, gorros e suéteres tecidos à mão para os dias frios do Planalto.',
        tecnicas: 'Tricô, crochê, tecelagem',
        materiais: 'Lã, algodão, palha',
        categoriasCsv: ['bolsas', 'cachecois', 'gorros-e-chapeus', 'sueteres'],
    },
    {
        login: 'raiz.madeira',
        nomeCompleto: 'Joaquim Batista',
        nomePublico: 'Raiz Madeira Viva',
        cidade: 'Cidade de Goiás',
        estado: 'GO',
        categoriaPrincipal: 'Organização e armazenamento',
        artesanato: 'Marcenaria artesanal',
        apresentacao: 'Organizadores, porta-joias, caixas e chaveiros de madeira reaproveitada.',
        tecnicas: 'Entalhe, marchetaria, pintura',
        materiais: 'Madeira de reaproveitamento',
        categoriasCsv: ['caixas', 'organizadores-de-mesa', 'porta-chaves', 'porta-joias', 'chaveiros'],
    },
    {
        login: 'jardim.suspenso',
        nomeCompleto: 'Clara Nogueira',
        nomePublico: 'Ateliê Jardim Suspenso',
        cidade: 'Cavalcante',
        estado: 'GO',
        categoriaPrincipal: 'Decoração',
        artesanato: 'Decoração',
        apresentacao: 'Vasos, esculturas, painéis e suportes para plantas que trazem o Cerrado para dentro de casa.',
        tecnicas: 'Macramê, bordado, modelagem',
        materiais: 'Cerâmica, madeira, fibras naturais',
        categoriasCsv: ['vasos', 'paineis-de-parede', 'porta-plantas'],
    },
    {
        login: 'essencia.cerrado',
        nomeCompleto: 'Sofia Teixeira',
        nomePublico: 'Essência do Cerrado',
        cidade: 'Formosa',
        estado: 'GO',
        categoriaPrincipal: 'Aromas e cuidados pessoais',
        artesanato: 'Saboaria e velas',
        apresentacao: 'Sabonetes e velas artesanais com óleos e aromas de plantas do Cerrado.',
        tecnicas: 'Saboaria a frio, velas de cera vegetal',
        materiais: 'Óleos vegetais, cera de soja, essências',
        categoriasCsv: ['sabonetes', 'velas'],
    },
];

const ACENTOS: Record<string, string> = {
    alca: 'alça', ambar: 'âmbar', aromatica: 'aromática', arvore: 'árvore',
    cafe: 'café', colecao: 'coleção', decoracoes: 'decorações', ceramica: 'cerâmica', ceramicos: 'cerâmicos', coracao: 'coração',
    coracoes: 'corações', cordao: 'cordão', croche: 'crochê', cupula: 'cúpula',
    divisorias: 'divisórias', geometrica: 'geométrica', geometricos: 'geométricos',
    graos: 'grãos', lapis: 'lápis', macrame: 'macramê', metalicas: 'metálicas',
    metalico: 'metálico', organicas: 'orgânicas', perolas: 'pérolas', pinceis: 'pincéis',
    poas: 'poás', rustica: 'rústica', sueter: 'suéter', translucida: 'translúcida',
    trico: 'tricô', varias: 'várias',
};

function nomeDoProduto(slug: string) {
    const texto = slug
        .split('-')
        .map((palavra) => ACENTOS[palavra] ?? palavra)
        .join(' ');
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function lerCsv(conteudo: string) {
    const linhas: string[][] = [];
    let campo = '';
    let linha: string[] = [];
    let entreAspas = false;

    for (const caractere of conteudo.replace(/^﻿/, '')) {
        if (entreAspas) {
            if (caractere === '"') entreAspas = false;
            else campo += caractere;
        } else if (caractere === '"') {
            entreAspas = true;
        } else if (caractere === ',') {
            linha.push(campo);
            campo = '';
        } else if (caractere === '\n') {
            linha.push(campo.replace(/\r$/, ''));
            linhas.push(linha);
            linha = [];
            campo = '';
        } else {
            campo += caractere;
        }
    }

    if (campo || linha.length) linhas.push([...linha, campo]);
    return linhas;
}

function semExtensao(arquivo: string) {
    return arquivo.replace(/\.[^.]+$/, '');
}

function urlUpload(subpasta: string, arquivo: string) {
    return `${URL_BASE}/uploads/apresentacao/${subpasta}/${encodeURIComponent(arquivo)}`;
}

async function limparDadosAnteriores() {
    const usuariosAntigos = await db
        .select({ id: user.id })
        .from(user)
        .where(like(user.email, `%@${DOMINIO_EMAIL}`));
    const ids = usuariosAntigos.map((item) => item.id);

    if (ids.length > 0) {
        await db.delete(produtos).where(inArray(produtos.usuarioId, ids));
        await db.delete(user).where(inArray(user.id, ids));
    }

    await db.delete(banners).where(like(banners.imagemURL, '%/uploads/apresentacao/%'));

    console.log(`Dados de uma execução anterior removidos (${ids.length} artesãos).`);
}

async function criarBanners() {
    const arquivos = readdirSync(path.join(PASTA_UPLOADS, 'banners')).sort();

    for (const [ordem, arquivo] of arquivos.entries()) {
        const titulo = nomeDoProduto(semExtensao(arquivo));
        await db.insert(banners).values({
            titulo,
            imagemURL: urlUpload('banners', arquivo),
            ativo: true,
            ordem,
        });
    }

    console.log(`${arquivos.length} banners criados.`);
}

async function criarArtesaosEProdutos() {
    const imagensDisponiveis = new Map(
        readdirSync(path.join(PASTA_UPLOADS, 'produtos')).map((arquivo) => [
            semExtensao(arquivo),
            arquivo,
        ])
    );

    const [cabecalho, ...linhas] = lerCsv(readFileSync(CAMINHO_CSV, 'utf8'));
    const coluna = (nome: string) => cabecalho.indexOf(nome);

    const itens = linhas
        .filter((linha) => linha.length >= cabecalho.length)
        .map((linha) => ({
            imagem: imagensDisponiveis.get(semExtensao(linha[coluna('arquivo_renomeado')])),
            slug: linha[coluna('descricao')],
            categoriaCsv: linha[coluna('categoria')],
            preco: Number(linha[coluna('preco')].replace(/[^\d,]/g, '').replace(',', '.')),
        }))
        .filter((item) => item.imagem);

    let totalProdutos = 0;

    for (const artesao of ARTESAOS) {
        const produtosDoArtesao = itens.filter((item) =>
            artesao.categoriasCsv.includes(item.categoriaCsv)
        );

        const { user: conta } = await auth.api.signUpEmail({
            body: {
                name: artesao.nomeCompleto,
                email: `${artesao.login}@${DOMINIO_EMAIL}`,
                password: SENHA,
            },
        });

        await ArtesaoPerfilModel.concluirCadastro(conta.id, {
            dadosPessoais: {
                nomeCompleto: artesao.nomeCompleto,
                tipoPessoa: 'fisica',
                documento: '00000000000',
                telefone: '61900000000',
                emailProfissional: `${artesao.login}@${DOMINIO_EMAIL}`,
                endereco: {
                    cep: '70000000',
                    logradouro: 'Endereço de demonstração',
                    numero: '1',
                    complemento: '',
                    bairro: 'Centro',
                    cidade: artesao.cidade,
                    estado: artesao.estado,
                },
            },
            trabalho: {
                nomePublico: artesao.nomePublico,
                apresentacao: artesao.apresentacao,
                artesanato: artesao.artesanato,
                tecnicas: artesao.tecnicas,
                materiais: artesao.materiais,
                categoriaPrincipal: artesao.categoriaPrincipal,
                capaURL: produtosDoArtesao[0]
                    ? urlUpload('produtos', produtosDoArtesao[0].imagem!)
                    : undefined,
            },
            dadosFinanceiros: {},
            termosVersao: 'apresentacao',
        });

        for (const [indice, item] of produtosDoArtesao.entries()) {
            const nome = nomeDoProduto(item.slug);
            await db.insert(produtos).values({
                usuarioId: conta.id,
                nome,
                descricao: `${nome}, feito à mão por ${artesao.nomePublico}.`,
                preco: item.preco.toFixed(2),
                estoque: 3 + (indice % 8),
                imagemURL: urlUpload('produtos', item.imagem!),
                categoria: CATEGORIA_SITE[item.categoriaCsv] ?? artesao.categoriaPrincipal,
            });
        }

        totalProdutos += produtosDoArtesao.length;
        console.log(`  ${artesao.nomePublico}: ${produtosDoArtesao.length} produtos`);
    }

    const semArtesao = itens.filter(
        (item) => !ARTESAOS.some((artesao) => artesao.categoriasCsv.includes(item.categoriaCsv))
    );
    if (semArtesao.length > 0) {
        console.warn(
            `Aviso: ${semArtesao.length} imagens com categoria sem artesão: ` +
                [...new Set(semArtesao.map((item) => item.categoriaCsv))].join(', ')
        );
    }

    console.log(`${ARTESAOS.length} artesãos e ${totalProdutos} produtos criados.`);
}

await limparDadosAnteriores();
await criarBanners();
await criarArtesaosEProdutos();
process.exit(0);
