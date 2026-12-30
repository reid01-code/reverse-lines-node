# reverse-lines-node

Reverses the line order of a UTF-8 text file, byte-for-byte per line
(including any `\r`), with a trailing newline; empty input stays empty.
Node 22, standard library only, sized for 1,000,000 lines / 64 MiB.

Run: `node main.ts <input-file>` — result on stdout (stdin if no argument).
