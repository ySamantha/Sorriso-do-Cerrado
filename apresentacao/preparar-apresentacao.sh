#!/usr/bin/env bash
#
# COMO RODAR
#   1. Na raiz do projeto, suba o Docker:   docker compose up -d
#   2. Rode este script:                     bash apresentacao/preparar-apresentacao.sh
#
# O script pode ser rodado quantas vezes quiser: a cada execução ele apaga os
# banners, artesãos e produtos que ele mesmo criou antes e cria tudo de novo.
# Nada cadastrado manualmente no site é apagado.
#
# O que ele faz:
#   - Cria um banner para cada imagem de apresentacao/banners, menos o reservado.
#   - Cria 8 artesãos e os produtos de apresentacao/imagens-produtos-renomeadas,
#     usando nome, categoria e preço do mapeamento.csv, menos os reservados.
#   - Copia o banner e os produtos reservados para apresentacao/cadastrar-no-dia,
#     junto com um dados.txt com o que preencher no cadastro ao vivo.
#
# Login dos artesãos criados: <nome>@apresentacao.example.com / Apresentacao@123
#   (a lista aparece no fim da execução)

set -euo pipefail

BANNER_RESERVADO="colecao-de-outono.png"
PRODUTOS_RESERVADOS=(
    "urso-de-croche-com-cachecol_98-reais.png"
    "vela-artesanal-com-flores-secas_75-reais.png"
)

CONTAINER_BACKEND="sorriso_backend"
CONTAINER_BANCO="sorriso_mysql"

PASTA_APRESENTACAO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RAIZ="$(dirname "$PASTA_APRESENTACAO")"
ORIGEM_BANNERS="$PASTA_APRESENTACAO/banners"
ORIGEM_PRODUTOS="$PASTA_APRESENTACAO/imagens-produtos-renomeadas"
CSV="$ORIGEM_PRODUTOS/mapeamento.csv"
PASTA_RESERVA="$PASTA_APRESENTACAO/cadastrar-no-dia"
DESTINO="$RAIZ/Back-End/uploads/apresentacao"

reservado() {
    local arquivo="$1" item
    for item in "${PRODUTOS_RESERVADOS[@]}"; do
        [[ "$item" == "$arquivo" ]] && return 0
    done
    return 1
}

for container in "$CONTAINER_BACKEND" "$CONTAINER_BANCO"; do
    if ! docker ps --format '{{.Names}}' | grep -qx "$container"; then
        echo "O container $container não está rodando. Na raiz do projeto, rode: docker compose up -d"
        exit 1
    fi
done

for caminho in "$ORIGEM_BANNERS/$BANNER_RESERVADO" "$CSV"; do
    [[ -f "$caminho" ]] || { echo "Arquivo não encontrado: $caminho"; exit 1; }
done
for produto in "${PRODUTOS_RESERVADOS[@]}"; do
    [[ -f "$ORIGEM_PRODUTOS/$produto" ]] || { echo "Arquivo não encontrado: $ORIGEM_PRODUTOS/$produto"; exit 1; }
done

echo "Copiando imagens para o back-end..."
rm -rf "$DESTINO"
mkdir -p "$DESTINO/banners" "$DESTINO/produtos"

for imagem in "$ORIGEM_BANNERS"/*; do
    nome="$(basename "$imagem")"
    [[ "$nome" == "$BANNER_RESERVADO" ]] && continue
    cp "$imagem" "$DESTINO/banners/$nome"
done

if command -v sips >/dev/null 2>&1; then
    REDUZIR=1
    echo "  Reduzindo as fotos dos produtos para 900px (JPEG)..."
else
    REDUZIR=0
    echo "  sips não encontrado: as fotos dos produtos serão copiadas no tamanho original."
fi

for imagem in "$ORIGEM_PRODUTOS"/*.png; do
    nome="$(basename "$imagem")"
    reservado "$nome" && continue
    if [[ "$REDUZIR" == 1 ]]; then
        sips -s format jpeg -s formatOptions 82 -Z 900 "$imagem" \
            --out "$DESTINO/produtos/${nome%.*}.jpg" >/dev/null
    else
        cp "$imagem" "$DESTINO/produtos/$nome"
    fi
done

echo "Separando o que será cadastrado no dia em $PASTA_RESERVA..."
rm -rf "$PASTA_RESERVA"
mkdir -p "$PASTA_RESERVA"
cp "$ORIGEM_BANNERS/$BANNER_RESERVADO" "$PASTA_RESERVA/banner-$BANNER_RESERVADO"
{
    echo "BANNER"
    echo "  Imagem: banner-$BANNER_RESERVADO"
    echo
    echo "PRODUTOS"
} > "$PASTA_RESERVA/dados.txt"
for produto in "${PRODUTOS_RESERVADOS[@]}"; do
    cp "$ORIGEM_PRODUTOS/$produto" "$PASTA_RESERVA/$produto"
    IFS=',' read -r _ _ descricao categoria preco < <(grep -F ",$produto," "$CSV" | head -1 | tr -d '\r')
    nome="${descricao//-/ }"
    {
        echo
        echo "  Imagem:    $produto"
        echo "  Nome:      $(tr '[:lower:]' '[:upper:]' <<< "${nome:0:1}")${nome:1}  (confira os acentos)"
        echo "  Preço:     $preco"
        echo "  Categoria: $categoria (no site: escolha a mais próxima)"
    } >> "$PASTA_RESERVA/dados.txt"
done

echo "Populando o banco de dados..."
docker cp "$CSV" "$CONTAINER_BACKEND:/tmp/apresentacao-mapeamento.csv" >/dev/null
docker cp "$PASTA_APRESENTACAO/popular-banco.mts" "$CONTAINER_BACKEND:/tmp/popular-banco.mts" >/dev/null
status=0
docker exec -w /app "$CONTAINER_BACKEND" npx tsx /tmp/popular-banco.mts || status=$?
docker exec "$CONTAINER_BACKEND" rm -f /tmp/popular-banco.mts /tmp/apresentacao-mapeamento.csv

if [[ "$status" != 0 ]]; then
    echo "Erro ao popular o banco (veja a mensagem acima)."
    exit "$status"
fi

echo
echo "Logins dos artesãos (senha: Apresentacao@123):"
docker exec "$CONTAINER_BANCO" mysql -uroot -proot sorrisodb --default-character-set=utf8mb4 -N \
    -e "select concat('  ', email) from user where email like '%@apresentacao.example.com' order by email" 2>/dev/null

echo
echo "Pronto! Reservado para cadastrar no dia: $PASTA_RESERVA"
