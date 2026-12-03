export function embaralhar<T>(lista: readonly T[]): T[] {
    const copia = [...lista];

    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    return copia;
}

export function sortear<T>(lista: readonly T[], quantidade: number): T[] {
    const indices = embaralhar(lista.map((_, indice) => indice))
        .slice(0, quantidade)
        .sort((a, b) => a - b);

    return indices.map((indice) => lista[indice]);
}
