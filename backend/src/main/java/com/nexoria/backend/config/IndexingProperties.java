package com.nexoria.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.indexing")
public record IndexingProperties(
    int maxFileBytes,
    int chunkSize,
    int chunkOverlap
) {
}