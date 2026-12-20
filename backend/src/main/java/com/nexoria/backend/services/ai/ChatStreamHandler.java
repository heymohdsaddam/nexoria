package com.nexoria.backend.services.ai;

import com.nexoria.backend.dto.ChatMessageResponse;
import com.nexoria.backend.dto.CitationDto;
import com.nexoria.backend.entity.ChatMessage;
import com.nexoria.backend.services.ChatMessagePersistenceService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import reactor.core.Disposable;
import reactor.core.Disposables;
import reactor.core.scheduler.Schedulers;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

/**
 * Streams AI-generated responses over SSE and persists
 * successfully completed assistant messages.
 */
@Component
@Slf4j
public class ChatStreamHandler {

  private static final String EVENT_USER_MESSAGE = "user_message";
  private static final String EVENT_TOKEN = "token";
  private static final String EVENT_ASSISTANT_MESSAGE = "assistant_message";
  private static final String EVENT_DONE = "done";

  private static final int STREAM_PREFETCH = 16;

  private final ChatClient chatClient;
  private final ChatMessagePersistenceService persistenceService;
  private final CitationMapper citationMapper;

  public ChatStreamHandler(
      ChatModel chatModel,
      ChatMessagePersistenceService persistenceService,
      CitationMapper citationMapper) {

    this.chatClient = ChatClient.builder(chatModel).build();
    this.persistenceService = persistenceService;
    this.citationMapper = citationMapper;
  }

  public SseEmitter stream(
      UUID userId,
      UUID sessionId,
      ChatMessageResponse savedUserMessage,
      List<CitationDto> citations,
      String systemPrompt,
      String userPrompt) {

    SseEmitter emitter =
        new SseEmitter(RagSettings.STREAM_TIMEOUT_MS);

    StringBuilder fullReply = new StringBuilder(1024);

    Disposable.Swap subscription = Disposables.swap();

    long startedAt = System.nanoTime();

    // Release resources when the connection closes.
    emitter.onCompletion(subscription::dispose);

    emitter.onTimeout(() -> {
      log.warn("Chat stream timed out: sessionId={}", sessionId);

      subscription.dispose();
      emitter.complete();
    });

    emitter.onError(error -> {
      subscription.dispose();

      log.debug(
          "SSE connection failed: sessionId={}",
          sessionId,
          error);
    });

    try {
      sendEvent(emitter, EVENT_USER_MESSAGE, savedUserMessage);

      subscription.update(
          chatClient
              .prompt()
              .system(systemPrompt)
              .user(userPrompt)
              .stream()
              .content()
              .filter(token -> !token.isEmpty())
              .publishOn(
                  Schedulers.boundedElastic(),
                  STREAM_PREFETCH)
              .doOnNext(token -> {
                if (!subscription.isDisposed()) {
                  appendToken(emitter, fullReply, token);
                }
              })
              .doOnComplete(() -> {
                if (!subscription.isDisposed()) {
                  completeStream(
                      emitter,
                      userId,
                      sessionId,
                      fullReply,
                      citations,
                      startedAt);
                }
              })
              .subscribe(
                  ignored -> {
                  },
                  error -> handleError(
                      emitter,
                      subscription,
                      sessionId,
                      error))
      );

    } catch (Exception error) {
      handleError(
          emitter,
          subscription,
          sessionId,
          error);
    }

    return emitter;
  }

  private void appendToken(
      SseEmitter emitter,
      StringBuilder fullReply,
      String token) {

    sendEvent(emitter, EVENT_TOKEN, token);

    fullReply.append(token);
  }

  private void completeStream(
      SseEmitter emitter,
      UUID userId,
      UUID sessionId,
      StringBuilder fullReply,
      List<CitationDto> citations,
      long startedAt) {

    String content = fullReply.toString();

    if (content.isBlank()) {
      throw new IllegalStateException(
          "AI returned an empty response");
    }

    ChatMessage assistant;
    try {
      assistant = persistenceService.persistAssistantMessage(
          userId,
          sessionId,
          content,
          citationMapper.toJson(citations));
    } catch (Exception error) {
      log.debug(
          "Discarding assistant response because session is unavailable: "
              + "sessionId={}",
          sessionId);
      emitter.complete();
      return;
    }

    sendEvent(
        emitter,
        EVENT_ASSISTANT_MESSAGE,
        toMessageResponse(assistant));

    sendEvent(emitter, EVENT_DONE, "[DONE]");

    long durationMs = TimeUnit.NANOSECONDS.toMillis(
        System.nanoTime() - startedAt);

    log.info(
        "Chat completed: sessionId={}, messageId={}, "
            + "durationMs={}, responseChars={}, citations={}",
        sessionId,
        assistant.getId(),
        durationMs,
        content.length(),
        citations.size());

    emitter.complete();
  }

  private void sendEvent(
      SseEmitter emitter,
      String event,
      Object data) {

    try {
      if (EVENT_TOKEN.equals(event)) {
        emitter.send(
            SseEmitter.event()
                .name(event)
                .data(data, MediaType.APPLICATION_JSON));
      } else {
        emitter.send(
            SseEmitter.event()
                .name(event)
                .data(data));
      }

    } catch (IOException error) {
      throw new UncheckedIOException(error);
    }
  }

  private void handleError(
      SseEmitter emitter,
      Disposable.Swap subscription,
      UUID sessionId,
      Throwable error) {

    if (subscription.isDisposed()) {
      return;
    }

    subscription.dispose();

    if (error instanceof UncheckedIOException) {
      log.debug(
          "SSE write failed: sessionId={}",
          sessionId);

      // Spring MVC handles servlet write failures.
      return;
    }

    log.error(
        "Chat generation failed: sessionId={}",
        sessionId,
        error);

    emitter.completeWithError(error);
  }

  private ChatMessageResponse toMessageResponse(
      ChatMessage message) {

    return new ChatMessageResponse(
        message.getId(),
        message.getRole(),
        message.getContent(),
        citationMapper.fromJson(message.getCitations()),
        message.getCreatedAt());
  }
}