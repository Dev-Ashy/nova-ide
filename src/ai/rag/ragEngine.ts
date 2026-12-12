interface IndexedFile {
  path: string;
  content: string;
  chunks: TextChunk[];
  lastIndexed: number;
}

interface TextChunk {
  text: string;
  startPos: number;
  endPos: number;
  embedding?: number[];
}

export class RAGEngine {
  private files: Map<string, IndexedFile> = new Map();
  private maxFileSize = 1024 * 1024; // 1MB
  private chunkSize = 1000;
  private chunkOverlap = 200;

  async indexFile(filePath: string, content: string): Promise<void> {
    if (content.length > this.maxFileSize) {
      content = content.slice(0, this.maxFileSize);
    }

    const chunks = this.chunkText(content);
    const indexed: IndexedFile = {
      path: filePath,
      content,
      chunks,
      lastIndexed: Date.now(),
    };
    this.files.set(filePath, indexed);
  }

  async removeFile(filePath: string): Promise<void> {
    this.files.delete(filePath);
  }

  async search(query: string, maxResults = 10): Promise<{ file: string; chunk: TextChunk; score: number }[]> {
    const results: { file: string; chunk: TextChunk; score: number }[] = [];
    const queryLower = query.toLowerCase();
    const queryTerms = queryLower.split(/\s+/).filter((t) => t.length > 2);

    for (const [filePath, file] of this.files) {
      for (const chunk of file.chunks) {
        const chunkLower = chunk.text.toLowerCase();
        let score = 0;

        for (const term of queryTerms) {
          const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
          const matches = chunkLower.match(regex);
          if (matches) {
            score += matches.length * 2;
          }
        }

        if (score > 0) {
          results.push({ file: filePath, chunk, score });
        }
      }
    }

    results.sort((a, b) => b.score - a.score);
    return results.slice(0, maxResults);
  }

  async getContext(query: string, maxChars = 4000): Promise<string> {
    const results = await this.search(query, 5);
    if (results.length === 0) return '';

    let context = '';
    const usedFiles = new Set<string>();

    for (const result of results) {
      if (context.length >= maxChars) break;
      if (!usedFiles.has(result.file)) {
        usedFiles.add(result.file);
        context += `\n--- ${result.file} ---\n`;
      }
      context += `${result.chunk.text}\n`;
    }

    return context.slice(0, maxChars);
  }

  getStats(): { files: number; chunks: number; totalSize: number } {
    let chunks = 0;
    let totalSize = 0;
    for (const file of this.files.values()) {
      chunks += file.chunks.length;
      totalSize += file.content.length;
    }
    return { files: this.files.size, chunks, totalSize };
  }

  private chunkText(text: string): TextChunk[] {
    const chunks: TextChunk[] = [];
    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + this.chunkSize, text.length);
      const chunk: TextChunk = {
        text: text.slice(start, end),
        startPos: start,
        endPos: end,
      };
      chunks.push(chunk);
      start += this.chunkSize - this.chunkOverlap;
    }

    return chunks;
  }
}

export const ragEngine = new RAGEngine();
