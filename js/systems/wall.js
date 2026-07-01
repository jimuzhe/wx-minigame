"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WALL_COLS = exports.WALL_ROWS = void 0;
exports.createInitialWall = createInitialWall;
exports.addTopRow = addTopRow;
exports.resolveWallHit = resolveWallHit;
exports.cellAtWallPoint = cellAtWallPoint;
exports.isWallFrameColumn = isWallFrameColumn;
exports.isWallFrameHit = isWallFrameHit;
exports.countRemainingBlocks = countRemainingBlocks;
const types_1 = require("./types");
exports.WALL_ROWS = 12;
exports.WALL_COLS = 12;
const SPECIAL_RATE = 0.1;
const pick = (items) => items[Math.floor(Math.random() * items.length)];
const keyOf = (row, col) => `${row}:${col}`;
function createInitialWall(rows = exports.WALL_ROWS, cols = exports.WALL_COLS, style = 'default') {
    let wall = buildCandidate(rows, cols);
    let attempts = 0;
    while ((!hasEnoughLargeGroups(wall) || countIsolatedCells(wall) > 0) && attempts < 80) {
        wall = buildCandidate(rows, cols);
        attempts += 1;
    }
    repairIsolatedCells(wall, 0);
    seedSpecialBlocks(wall, false, style);
    return wall;
}
function addTopRow(wall, style = 'default') {
    if (wall.length >= exports.WALL_ROWS) {
        return wall;
    }
    const cols = wall[0]?.length ?? exports.WALL_COLS;
    const newRow = [];
    for (let col = 0; col < cols; col++) {
        if (col >= 3 && col <= 8) {
            const below = wall[0]?.[col];
            const color = below && Math.random() < 0.65 ? below.color : pick(types_1.BLOCK_COLORS);
            newRow[col] = makeCell(0, col, color);
        }
    }
    const newWall = [newRow, ...wall];
    const result = newWall.map((row, rowIndex) => {
        const rowCells = [];
        for (let colIndex = 0; colIndex < cols; colIndex++) {
            const cell = row[colIndex];
            if (cell) {
                rowCells[colIndex] = { ...cell, row: rowIndex, col: colIndex, id: keyOf(rowIndex, colIndex) };
            }
        }
        return rowCells;
    });
    repairIsolatedCellsInRows(result, [0], 0);
    seedSpecialBlocksForRow(result, 0, style);
    return result;
}
function resolveWallHit(wall, row, col, projectileColor, projectileX, projectileY, wallX, wallY, blockSize) {
    const cell = wall[row]?.[col];
    if (!cell)
        return { explosions: [], pastedCell: null };
    if (cell.special === 'stone') {
        return { explosions: [], pastedCell: null };
    }
    const canTrigger = cell.special === 'bomb' || cell.special === 'rainbow' || cell.color === projectileColor;
    if (canTrigger) {
        if (cell.special === 'fortified' && cell.hp > 1) {
            wall[row][col] = { ...cell, hp: cell.hp - 1 };
            return {
                explosions: [{ row, col, delay: 0, special: 'fortified' }],
                pastedCell: null,
            };
        }
        const events = cell.special === 'bomb'
            ? clearBombArea(wall, row, col)
            : clearMatchingCluster(wall, row, col, projectileColor);
        return { explosions: events, pastedCell: null };
    }
    else {
        if (projectileX !== undefined &&
            projectileY !== undefined &&
            wallX !== undefined &&
            wallY !== undefined &&
            blockSize !== undefined) {
            const neighbors = [
                { row: row - 1, col },
                { row: row + 1, col },
                { row, col: col - 1 },
                { row, col: col + 1 },
            ];
            let bestNeighbor = null;
            let minDistanceSq = Infinity;
            for (const n of neighbors) {
                if (n.row < 0 || n.row >= exports.WALL_ROWS || n.col < 0 || n.col >= exports.WALL_COLS) {
                    continue;
                }
                if (wall[n.row]?.[n.col] !== undefined) {
                    continue;
                }
                const cx = wallX + n.col * blockSize + blockSize / 2;
                const cy = wallY + n.row * blockSize + blockSize / 2;
                const dx = projectileX - cx;
                const dy = projectileY - cy;
                const distSq = dx * dx + dy * dy;
                if (distSq < minDistanceSq) {
                    minDistanceSq = distSq;
                    bestNeighbor = n;
                }
            }
            if (bestNeighbor) {
                const newCell = makeCell(bestNeighbor.row, bestNeighbor.col, projectileColor);
                wall[bestNeighbor.row][bestNeighbor.col] = newCell;
                return {
                    explosions: [],
                    pastedCell: newCell,
                };
            }
        }
        return { explosions: [], pastedCell: null };
    }
}
function cellAtWallPoint(wall, pointX, pointY, wallX, wallY, blockSize) {
    const col = Math.floor((pointX - wallX) / blockSize);
    const row = Math.floor((pointY - wallY) / blockSize);
    if (row < 0 || col < 0 || row >= wall.length || col >= (wall[0]?.length ?? 0))
        return null;
    return wall[row]?.[col] ?? null;
}
function isWallFrameColumn(col) {
    return col < 3 || col > 8;
}
function isWallFrameHit(pointX, pointY, wall, wallX, wallY, blockSize) {
    const col = Math.floor((pointX - wallX) / blockSize);
    const row = Math.floor((pointY - wallY) / blockSize);
    if (row < 0 || row >= wall.length || col < 0 || col >= (wall[0]?.length ?? 0))
        return false;
    if (wall[row]?.[col])
        return false;
    return isWallFrameColumn(col);
}
function countRemainingBlocks(wall) {
    return wall.flat().filter(Boolean).length;
}
function buildCandidate(rows, cols) {
    const wall = Array.from({ length: rows }, (_, row) => {
        const rowCells = [];
        for (let col = 0; col < cols; col++) {
            if (col >= 3 && col <= 8) {
                rowCells[col] = makeCell(row, col, pick(types_1.BLOCK_COLORS));
            }
        }
        return rowCells;
    });
    for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
            if (col >= 3 && col <= 8) {
                if (sameColorNeighbors(wall, row, col).length === 0) {
                    const neighbors = orthogonalNeighbors(wall, row, col);
                    if (neighbors.length > 0) {
                        wall[row][col].color = pick(neighbors).color;
                    }
                }
            }
        }
    }
    return wall;
}
function makeCell(row, col, color, special) {
    return {
        id: keyOf(row, col),
        row,
        col,
        color,
        hp: special === 'fortified' ? 2 : 1,
        special,
    };
}
function seedSpecialBlocks(wall, onlyEmptySpecials = false, style = 'default') {
    for (const row of wall) {
        for (let index = 0; index < row.length; index += 1) {
            const cell = row[index];
            if (!cell || (onlyEmptySpecials && cell.special))
                continue;
            let special;
            let rate = SPECIAL_RATE;
            if (style === 'fortified') {
                rate = 0.35;
                if (Math.random() < rate) {
                    special = Math.random() < 0.85 ? 'fortified' : 'heal';
                }
            }
            else if (style === 'explosive') {
                rate = 0.40;
                if (Math.random() < rate) {
                    special = Math.random() < 0.75 ? 'bomb' : 'rainbow';
                }
            }
            else if (style === 'stone-heavy') {
                rate = 0.28;
                if (Math.random() < rate) {
                    special = Math.random() < 0.65 ? 'stone' : pick(['fortified', 'heal', 'rainbow']);
                }
            }
            else if (style === 'chaos') {
                rate = 0.32;
                if (Math.random() < rate) {
                    special = pick(['bomb', 'rainbow', 'fortified', 'heal', 'stone']);
                }
            }
            else {
                if (Math.random() < rate) {
                    special = pick(['bomb', 'rainbow', 'fortified', 'heal', 'stone']);
                }
            }
            if (special) {
                row[index] = { ...cell, special, hp: special === 'fortified' ? 2 : 1 };
            }
        }
    }
}
function seedSpecialBlocksForRow(wall, rowIndex, style = 'default') {
    const row = wall[rowIndex];
    if (!row)
        return;
    for (let index = 0; index < row.length; index += 1) {
        const cell = row[index];
        if (!cell || cell.special)
            continue;
        let special;
        let rate = SPECIAL_RATE;
        if (style === 'fortified') {
            rate = 0.35;
            if (Math.random() < rate) {
                special = Math.random() < 0.85 ? 'fortified' : 'heal';
            }
        }
        else if (style === 'explosive') {
            rate = 0.40;
            if (Math.random() < rate) {
                special = Math.random() < 0.75 ? 'bomb' : 'rainbow';
            }
        }
        else if (style === 'stone-heavy') {
            rate = 0.28;
            if (Math.random() < rate) {
                special = Math.random() < 0.65 ? 'stone' : pick(['fortified', 'heal', 'rainbow']);
            }
        }
        else if (style === 'chaos') {
            rate = 0.32;
            if (Math.random() < rate) {
                special = pick(['bomb', 'rainbow', 'fortified', 'heal', 'stone']);
            }
        }
        else {
            if (Math.random() < rate) {
                special = pick(['bomb', 'rainbow', 'fortified', 'heal', 'stone']);
            }
        }
        if (special) {
            row[index] = { ...cell, special, hp: special === 'fortified' ? 2 : 1 };
        }
    }
}
function clearMatchingCluster(wall, startRow, startCol, projectileColor) {
    const queue = [[startRow, startCol, 0]];
    const visited = new Set();
    const events = [];
    while (queue.length > 0) {
        const [row, col, distance] = queue.shift();
        const key = keyOf(row, col);
        const cell = wall[row]?.[col];
        if (!cell || visited.has(key))
            continue;
        const matches = cell.color === projectileColor || cell.special === 'rainbow' || (row === startRow && col === startCol);
        if (!matches)
            continue;
        visited.add(key);
        events.push({ row, col, delay: distance * 100, special: cell.special });
        deleteCell(wall, row, col);
        for (const neighbor of orthogonalPositions(row, col)) {
            queue.push([neighbor.row, neighbor.col, distance + 1]);
        }
    }
    return events;
}
function clearBombArea(wall, startRow, startCol) {
    const events = [];
    for (let row = startRow - 1; row <= startRow + 1; row += 1) {
        for (let col = startCol - 1; col <= startCol + 1; col += 1) {
            const cell = wall[row]?.[col];
            if (!cell)
                continue;
            const distance = Math.abs(row - startRow) + Math.abs(col - startCol);
            events.push({ row, col, delay: distance * 80, special: cell.special });
            deleteCell(wall, row, col);
        }
    }
    return events;
}
function deleteCell(wall, row, col) {
    delete wall[row][col];
}
function repairIsolatedCells(wall, maxAllowed) {
    repairIsolatedCellsInRows(wall, wall.map((_, row) => row), maxAllowed);
}
function repairIsolatedCellsInRows(wall, rows, maxAllowed) {
    let isolated = isolatedCells(wall).filter((cell) => rows.includes(cell.row));
    let guard = 0;
    while (isolated.length > maxAllowed && guard < 40) {
        for (const cell of isolated) {
            const neighbor = pick(orthogonalNeighbors(wall, cell.row, cell.col));
            if (!neighbor)
                continue;
            wall[cell.row][cell.col] = { ...cell, color: neighbor.color };
        }
        isolated = isolatedCells(wall).filter((cell) => rows.includes(cell.row));
        guard += 1;
    }
}
function hasEnoughLargeGroups(wall) {
    return connectedGroups(wall).filter((group) => group.length >= 3).length >= 3;
}
function countIsolatedCells(wall) {
    return isolatedCells(wall).length;
}
function isolatedCells(wall) {
    return wall.flat().filter((cell) => cell && sameColorNeighbors(wall, cell.row, cell.col).length === 0);
}
function connectedGroups(wall) {
    const groups = [];
    const visited = new Set();
    for (const cell of wall.flat()) {
        if (!cell || visited.has(cell.id))
            continue;
        const group = [];
        const queue = [cell];
        while (queue.length > 0) {
            const current = queue.shift();
            if (!current || visited.has(current.id))
                continue;
            visited.add(current.id);
            group.push(current);
            queue.push(...sameColorNeighbors(wall, current.row, current.col));
        }
        groups.push(group);
    }
    return groups;
}
function sameColorNeighbors(wall, row, col) {
    const cell = wall[row]?.[col];
    if (!cell)
        return [];
    return orthogonalNeighbors(wall, row, col).filter((neighbor) => neighbor.color === cell.color);
}
function orthogonalNeighbors(wall, row, col) {
    return orthogonalPositions(row, col)
        .map((position) => wall[position.row]?.[position.col])
        .filter((cell) => Boolean(cell));
}
function orthogonalPositions(row, col) {
    return [
        { row: row - 1, col },
        { row: row + 1, col },
        { row, col: col - 1 },
        { row, col: col + 1 },
    ];
}
