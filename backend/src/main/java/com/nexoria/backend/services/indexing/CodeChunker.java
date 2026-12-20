package com.nexoria.backend.services.indexing;

import com.nexoria.backend.config.IndexingProperties;
import com.nexoria.backend.services.ai.RagSettings;
import org.springframework.ai.document.Document;
import org.springframework.ai.tokenizer.JTokkitTokenCountEstimator;
import org.springframework.ai.tokenizer.TokenCountEstimator;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Splits repository source code into token-bounded chunks
 * while preserving source formatting, line numbers,
 * and contextual overlap.
 */
@Component
public class CodeChunker {

  private final TokenCountEstimator tokenEstimator;
  private final CodeFileFilter fileFilter;

  private final int chunkTokens;
  private final int overlapTokens;

  public CodeChunker(
      IndexingProperties properties,
      CodeFileFilter fileFilter) {

    this.chunkTokens = properties.chunkSizeTokens();
    this.overlapTokens = properties.chunkOverlapTokens();
    this.fileFilter = fileFilter;
    this.tokenEstimator = new JTokkitTokenCountEstimator();
  }

  /**
   * Converts an eligible source file into documents
   * suitable for embedding and vector storage.
   */
  public List<Document> chunkFile(
      String repoId,
      String filePath,
      String content) {

    if (content == null || content.isBlank()) {
      return List.of();
    }

    String language = fileFilter.detectLanguage(filePath);

    List<SourcePart> parts = splitSource(content);
    List<Document> documents = new ArrayList<>();

    int start = 0;

    while (start < parts.size()) {

      StringBuilder chunk = new StringBuilder();
      int end = start;

      while (end < parts.size()) {

        SourcePart part = parts.get(end);

        String candidate = chunk.toString() + part.text();

        if (countTokens(candidate) > chunkTokens) {
          break;
        }

        chunk.append(part.text());
        end++;
      }

      // Defensive check to prevent an infinite loop.
      if (end == start) {
        throw new IllegalStateException(
            "Source part exceeds chunk token limit: " + filePath);
      }

      String text = chunk.toString();

      if (!text.isBlank()) {

        Map<String, Object> metadata = createMetadata(
            repoId,
            filePath,
            language,
            documents.size(),
            parts.get(start).lineNumber(),
            parts.get(end - 1).lineNumber(),
            countTokens(text)
        );

        documents.add(new Document(text, metadata));
      }

      // Stop when the entire file has been processed.
      if (end == parts.size()) {
        break;
      }

      start = findOverlapStart(parts, start, end);
    }

    return List.copyOf(documents);
  }

  /**
   * Splits source code into lines while preserving
   * original line endings and line numbers.
   * <p>
   * Supports LF, CRLF, and CR line endings.
   */
  private List<SourcePart> splitSource(String content) {

    String[] lines = content.split(
        "(?<=\\n)|(?<=\\r)(?!\\n)", -1);

    List<SourcePart> parts = new ArrayList<>();

    for (int i = 0; i < lines.length; i++) {

      if (!lines[i].isEmpty()) {
        splitLongLine(lines[i], i + 1, parts);
      }
    }

    return parts;
  }

  /**
   * Splits oversized source lines into smaller parts
   * without breaking Unicode code points or losing
   * their original source line numbers.
   */
  private void splitLongLine(
      String text,
      int lineNumber,
      List<SourcePart> parts) {

    if (countTokens(text) <= chunkTokens) {

      parts.add(new SourcePart(text, lineNumber));
      return;
    }

    int codePoints = text.codePointCount(0, text.length());

    if (codePoints <= 1) {
      throw new IllegalStateException(
          "Unable to split oversized source part at line "
              + lineNumber);
    }

    int midpoint = text.offsetByCodePoints(
        0, codePoints / 2);

    splitLongLine(
        text.substring(0, midpoint),
        lineNumber,
        parts);

    splitLongLine(
        text.substring(midpoint),
        lineNumber,
        parts);
  }

  /**
   * Retains a bounded portion of the previous chunk
   * while ensuring the next chunk contains new content.
   */
  private int findOverlapStart(
      List<SourcePart> parts,
      int start,
      int end) {

    if (overlapTokens == 0) {
      return end;
    }

    int nextStart = end;

    String suffix = "";
    String nextPart = parts.get(end).text();

    for (int i = end - 1; i > start; i--) {

      String candidate = parts.get(i).text() + suffix;

      if (countTokens(candidate) > overlapTokens
          || countTokens(candidate + nextPart) > chunkTokens) {

        break;
      }

      suffix = candidate;
      nextStart = i;
    }

    return nextStart;
  }

  /**
   * Estimates token consumption locally without
   * making external AI API requests.
   */
  private int countTokens(String text) {
    return tokenEstimator.estimate(text);
  }

  /**
   * Creates metadata required for repository filtering,
   * retrieval, token budgeting, and source citations.
   */
  private static Map<String, Object> createMetadata(
      String repoId,
      String filePath,
      String language,
      int chunkIndex,
      int startLine,
      int endLine,
      int tokenCount) {

    Map<String, Object> metadata = new HashMap<>();

    metadata.put(RagSettings.METADATA_REPO_ID, repoId);
    metadata.put("filePath", filePath);
    metadata.put("language", language);
    metadata.put("chunkIndex", chunkIndex);
    metadata.put("startLine", startLine);
    metadata.put("endLine", endLine);
    metadata.put("tokenCount", tokenCount);

    return metadata;
  }

  /**
   * Represents a complete source line or a fragment
   * of an oversized source line.
   */
  private record SourcePart(
      String text,
      int lineNumber) {
  }
}