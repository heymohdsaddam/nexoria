package com.nexoria.backend.exceptions;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.time.Instant;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler
    extends ResponseEntityExceptionHandler {

  @ExceptionHandler(MethodArgumentTypeMismatchException.class)
  public ResponseEntity<ProblemDetail> handleTypeMismatch(
      MethodArgumentTypeMismatchException ex) {

    ProblemDetail problem = ProblemDetail.forStatusAndDetail(
        HttpStatus.BAD_REQUEST,
        "Invalid request parameter");
    problem.setProperty("timestamp", Instant.now());
    return ResponseEntity.badRequest().body(problem);
  }

  @Override
  protected ResponseEntity<Object> handleMethodArgumentNotValid(
      MethodArgumentNotValidException ex,
      HttpHeaders headers,
      HttpStatusCode status,
      WebRequest request) {

    var errors = ex.getBindingResult()
        .getFieldErrors()
        .stream()
        .map(error -> new ValidationError(
            error.getField(),
            error.getDefaultMessage()
        ))
        .toList();

    ProblemDetail problem = ex.getBody();
    problem.setDetail("Request validation failed");
    problem.setProperty("errors", errors);

    return handleExceptionInternal(
        ex, problem, headers, status, request
    );
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<Object> handleUnexpected(
      Exception ex, WebRequest request) throws Exception {

    if (ex instanceof AuthenticationException ||
        ex instanceof AccessDeniedException) {
      throw ex;
    }

    log.error("Unexpected application error", ex);

    ProblemDetail problem = ProblemDetail.forStatusAndDetail(
        HttpStatus.INTERNAL_SERVER_ERROR,
        "An unexpected error occurred"
    );

    return handleExceptionInternal(
        ex,
        problem,
        new HttpHeaders(),
        HttpStatus.INTERNAL_SERVER_ERROR,
        request
    );
  }

  @Override
  protected ResponseEntity<Object> createResponseEntity(
      Object body,
      HttpHeaders headers,
      HttpStatusCode status,
      WebRequest request) {

    if (body instanceof ProblemDetail problem) {
      problem.setProperty("timestamp", Instant.now());
    }

    return super.createResponseEntity(
        body, headers, status, request
    );
  }

  private record ValidationError(String field, String message) {}
}