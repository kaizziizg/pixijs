export function get2dArray(rows: number, cols: number, initialValue: number = 0): number[][] {
    const array: number[][] = [];
    for (let r = 0; r < rows; r++) {
        const row: number[] = [];
        for (let c = 0; c < cols; c++) {
            row.push(initialValue);
        }
        array.push(row);
    }
    return array;
}
