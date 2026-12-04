export type LocalBoard = {
  id: string;
  name: string;
  scene: string;
  updatedAt: number;
  snapshots?: { scene: string; updatedAt: number }[];
  snapshotAt?: number;
};

type WorkspaceDatabase = {
  boards: LocalBoard[];
  activeBoardId: string;
};

const DB_NAME = "forgeboard-workspace";
const DB_VERSION = 1;
const STORE_NAME = "boards";
const ACTIVE_KEY = "forgeboard-active-board";
const LEGACY_KEY = "draw-excalidraw-scene";
const DEFAULT_BOARD_ID = "board-default";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getAllBoards(database: IDBDatabase): Promise<LocalBoard[]> {
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve((request.result as LocalBoard[]).sort((a, b) => b.updatedAt - a.updatedAt));
    request.onerror = () => reject(request.error);
  });
}

async function writeBoards(database: IDBDatabase, boards: LocalBoard[]): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    boards.forEach((board) => store.put(board));
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

async function writeOneBoard(database: IDBDatabase, board: LocalBoard): Promise<LocalBoard> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    let savedBoard: LocalBoard = board;
    const request = store.get(board.id);
    request.onsuccess = () => {
      const previous = request.result as LocalBoard | undefined;
      const snapshots = [...(previous?.snapshots ?? [])];
      const lastSnapshotAt = previous?.snapshotAt ?? previous?.updatedAt ?? board.updatedAt;
      if (previous?.scene && board.scene !== previous.scene && board.updatedAt - lastSnapshotAt >= 5 * 60 * 1000) {
        snapshots.push({ scene: previous.scene, updatedAt: previous.updatedAt });
      }
      savedBoard = {
        ...board,
        snapshots: snapshots.slice(-10),
        snapshotAt: previous?.scene && board.scene !== previous.scene && board.updatedAt - lastSnapshotAt >= 5 * 60 * 1000
          ? board.updatedAt
          : lastSnapshotAt,
      };
      store.put(savedBoard);
    };
    request.onerror = () => reject(request.error);
    transaction.oncomplete = () => resolve(savedBoard);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

export async function loadLocalWorkspace(): Promise<WorkspaceDatabase> {
  const database = await openDatabase();
  let boards = await getAllBoards(database);
  let activeBoardId = localStorage.getItem(ACTIVE_KEY) ?? boards[0]?.id ?? DEFAULT_BOARD_ID;

  if (!boards.length) {
    const legacyScene = localStorage.getItem(LEGACY_KEY) ?? "";
    const initialBoard = {
      id: DEFAULT_BOARD_ID,
      name: "My first board",
      scene: legacyScene,
      updatedAt: Date.now(),
    };
    await writeBoards(database, [initialBoard]);
    boards = [initialBoard];
    activeBoardId = initialBoard.id;
  }

  if (!boards.some((board) => board.id === activeBoardId)) activeBoardId = boards[0].id;
  localStorage.setItem(ACTIVE_KEY, activeBoardId);
  database.close();
  return { boards, activeBoardId };
}

export async function saveLocalBoard(board: LocalBoard): Promise<LocalBoard> {
  const database = await openDatabase();
  const savedBoard = await writeOneBoard(database, board);
  database.close();
  return savedBoard;
}

export async function removeLocalBoard(id: string): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const request = database.transaction(STORE_NAME, "readwrite").objectStore(STORE_NAME).delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
  database.close();
  localStorage.removeItem(`forgeboard-backup-${id}`);
}

export async function listLocalBoards(): Promise<LocalBoard[]> {
  const database = await openDatabase();
  const boards = await getAllBoards(database);
  database.close();
  return boards;
}

export function setActiveLocalBoard(id: string): void {
  localStorage.setItem(ACTIVE_KEY, id);
}

export function createBoardId(): string {
  return `board-${crypto.randomUUID()}`;
}
