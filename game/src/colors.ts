// splits one line of a query into colored pieces for the editor

export type Piece = { kind: string; text: string };

const KEYWORDS = ["query", "mutation", "fragment", "on", "true", "false", "null"];

function isNameStart(c: string) {
  return /[A-Za-z_]/.test(c);
}

function isNamePart(c: string) {
  return /[A-Za-z0-9_]/.test(c);
}

export function colorLine(line: string): Piece[] {
  const pieces: Piece[] = [];
  let i = 0;

  const take = (kind: string, end: number) => {
    pieces.push({ kind, text: line.slice(i, end) });
    i = end;
  };

  while (i < line.length) {
    const c = line[i];
    let end = i + 1;

    if (c === "#") {
      take("comment", line.length);
    } else if (c === '"') {
      while (end < line.length && line[end] !== '"') end += line[end] === "\\" ? 2 : 1;
      take("string", Math.min(end + 1, line.length));
    } else if (c === "$" || isNameStart(c)) {
      while (end < line.length && isNamePart(line[end])) end++;
      const word = line.slice(i, end);
      const rest = line.slice(end).trimStart();
      let kind = "field";
      if (c === "$") kind = "variable";
      else if (KEYWORDS.includes(word)) kind = "keyword";
      else if (rest.startsWith(":")) kind = "argument"; // argument or alias
      else if (/^[A-Z]/.test(word)) kind = "type";
      take(kind, end);
    } else if (/[-0-9]/.test(c)) {
      while (end < line.length && /[0-9.]/.test(line[end])) end++;
      take("number", end);
    } else if ("{}()[]:!=,".includes(c)) {
      take("punct", end);
    } else {
      take("plain", end);
    }
  }
  return pieces;
}
