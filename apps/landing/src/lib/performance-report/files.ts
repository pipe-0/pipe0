/**
 * Reads what a visitor hands over: CSV files, a zip of them, or a dropped
 * folder. All of it happens in the browser and nothing is sent anywhere.
 * The zip is opened with the browser's own DecompressionStream.
 */

export type Table = { name: string; rows: string[][] };

export type Upload = {
  tables: Table[];
  /** The name of the zip or the folder the files came in. Exports name the
   *  account there. */
  container?: string;
};

/** Larger than any export; keeps a wrong or hostile file from hanging the tab. */
const MAX_BYTES = 20 * 1024 * 1024;

const isZip = (bytes: Uint8Array) =>
  bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;

/** Exports are UTF-8; some spreadsheet exports are UTF-16 and say so in
 *  their first two bytes. */
function decode(bytes: Uint8Array) {
  const encoding =
    bytes[0] === 0xff && bytes[1] === 0xfe
      ? "utf-16le"
      : bytes[0] === 0xfe && bytes[1] === 0xff
        ? "utf-16be"
        : "utf-8";
  return new TextDecoder(encoding).decode(bytes);
}

/** Rows of cells. The separator is whichever of comma, semicolon and tab the
 *  first line uses most; quoted cells may hold separators and line breaks. */
export function parseCsv(text: string): string[][] {
  const head = text.slice(0, text.search(/\r?\n|$/));
  const count = (char: string) => head.split(char).length - 1;
  const separator = [",", ";", "\t"].reduce((a, b) => (count(b) > count(a) ? b : a));

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (char === '"') {
      quoted = true;
    } else if (char === separator) {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows.filter((r) => r.some((c) => c.trim()));
}

async function inflate(bytes: Uint8Array) {
  const stream = new Blob([bytes as BlobPart])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** The CSV files in a zip, read from its central directory. */
async function unzip(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // The directory's own record sits at the end, before an optional comment.
  let end = bytes.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) return [];

  const files: { name: string; bytes: Uint8Array }[] = [];
  const entries = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  for (let i = 0; i < entries && view.getUint32(at, true) === 0x02014b50; i++) {
    const method = view.getUint16(at + 10, true);
    const packed = view.getUint32(at + 20, true);
    const size = view.getUint32(at + 24, true);
    const nameLength = view.getUint16(at + 28, true);
    const local = view.getUint32(at + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength));
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);

    const wanted = /\.csv$/i.test(name) && !name.startsWith("__MACOSX/");
    if (!wanted || size > MAX_BYTES || (method !== 0 && method !== 8)) continue;
    const start =
      local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    const data = bytes.subarray(start, start + packed);
    files.push({
      name: name.split("/").pop()!,
      bytes: method === 8 ? await inflate(data) : data,
    });
  }
  return files;
}

const bare = (name: string) => name.replace(/\.[a-z0-9]+$/i, "");

/** Every table in the files: a CSV is one, a zip is all the CSVs in it. */
export async function readUpload(files: File[], container?: string): Promise<Upload> {
  const upload: Upload = { tables: [], container };
  for (const file of files) {
    if (file.size > MAX_BYTES) continue;
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (isZip(bytes)) {
      upload.container ??= bare(file.name);
      for (const inner of await unzip(bytes)) {
        upload.tables.push({ name: inner.name, rows: parseCsv(decode(inner.bytes)) });
      }
    } else if (/\.(csv|tsv|txt)$/i.test(file.name)) {
      upload.tables.push({ name: file.name, rows: parseCsv(decode(bytes)) });
    }
  }
  return upload;
}

/**
 * What was dropped: files, or the files in a dropped folder, which is what
 * Safari leaves behind when it unpacks a downloaded zip. Call it while the
 * drop is still being handled; the browser forgets the items afterwards.
 */
export function droppedFiles(data: DataTransfer) {
  const entries = Array.from(data.items, (item) => item.webkitGetAsEntry?.()).filter(
    (entry): entry is FileSystemEntry => Boolean(entry),
  );
  const loose = Array.from(data.files);
  const folder = entries.find((entry) => entry.isDirectory);
  if (!folder) return Promise.resolve({ files: loose, container: undefined });

  const reader = (folder as FileSystemDirectoryEntry).createReader();
  const file = (entry: FileSystemEntry) =>
    new Promise<File>((resolve, reject) =>
      (entry as FileSystemFileEntry).file(resolve, reject),
    );
  // A folder is read in batches; an empty batch ends it.
  const batch = () =>
    new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
  return (async () => {
    const files: File[] = [];
    for (let found = await batch(); found.length; found = await batch()) {
      files.push(...(await Promise.all(found.filter((e) => e.isFile).map(file))));
    }
    return { files, container: folder.name };
  })();
}
