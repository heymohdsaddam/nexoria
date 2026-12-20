package com.nexoria.backend.services.ai;


import com.nexoria.backend.dto.CitationDto;

import java.util.List;

public record RetrievedContext(
    List<CitationDto> citations,
    String contextText) {
}
