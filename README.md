# Nexoria

### RAG-Based Codebase Intelligence Platform

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-Backend-6DB33F)
![Spring AI](https://img.shields.io/badge/Spring%20AI-RAG-6DB33F)
![Gemini](https://img.shields.io/badge/Google-Gemini-4285F4)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pgvector-4169E1)
![Docker](https://img.shields.io/badge/Docker-2496ED)
![License](https://img.shields.io/badge/License-MIT-green)
![Status](https://img.shields.io/badge/Status-In%20Development-yellow)

> Understand any codebase through intelligent, context-aware conversations.

## Overview

Nexoria is an AI-powered codebase intelligence platform designed to help developers understand, explore and interact with software repositories using natural language.

Built using Java, Spring Boot, Spring AI and Retrieval-Augmented Generation (RAG), Nexoria aims to transform GitHub repositories into searchable knowledge bases, enabling developers to ask questions about source code, architecture, business logic and implementation details.

Unlike conventional AI chatbots, Nexoria retrieves relevant source code before generating responses, enabling context-aware explanations backed by verifiable source citations.

## Problem Statement

Understanding an unfamiliar codebase can be a time-consuming process, especially when working with large repositories, complex architectures or insufficient documentation.

Nexoria aims to address these challenges by providing:

- Faster developer onboarding.
- Intelligent source code exploration.
- Context-aware technical explanations.
- Semantic code search.
- Repository-specific AI assistance.
- Reduced dependency on manual code navigation.

## Planned Features

### Codebase Intelligence

- GitHub repository ingestion using JGit.
- Automated source code extraction.
- Code-aware chunking using JavaParser.
- Semantic code search using vector embeddings.
- Repository architecture analysis.
- File-level and line-level source citations.
- Incremental repository indexing.

### AI and RAG

- Google Gemini API integration.
- Spring AI-powered RAG pipeline.
- Vector similarity search using pgvector.
- Hybrid keyword and semantic search.
- Metadata-based retrieval.
- Context-aware response generation.
- Conversational memory.
- AI-assisted JUnit test generation.
- Retrieval and response quality evaluation.

### Backend Engineering

- RESTful API architecture.
- JWT-based authentication.
- GitHub OAuth2 integration.
- Role-based access control.
- Workspace-level data isolation.
- Redis caching and rate limiting.
- Global exception handling.
- Input validation.
- Asynchronous repository indexing.
- API documentation using Swagger/OpenAPI.

### DevOps and Testing

- Docker containerization.
- Docker Compose for local development.
- Unit testing using JUnit and Mockito.
- Integration testing using Testcontainers.
- CI/CD using GitHub Actions.
- Structured application logging.

## Technology Stack

| Category | Technologies |
|---|---|
| Programming Language | Java 21 |
| Backend | Spring Boot |
| AI Framework | Spring AI |
| LLM | Google Gemini |
| Embeddings | Gemini / Ollama |
| Database | PostgreSQL |
| Vector Database | pgvector |
| ORM | Hibernate, Spring Data JPA |
| Security | Spring Security, JWT, OAuth2 |
| Repository Processing | JGit |
| Code Parsing | JavaParser |
| Caching | Redis |
| Frontend | React, Tailwind CSS |
| Build Tool | Maven |
| Testing | JUnit, Mockito, Testcontainers |
| API Documentation | Swagger / OpenAPI |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Version Control | Git, GitHub |

## System Architecture

Nexoria is designed around two primary processing pipelines.

### Repository Ingestion Pipeline

1. User submits a GitHub repository URL.
2. JGit clones the repository.
3. Relevant source files and documentation are extracted.
4. Source code is divided into meaningful chunks.
5. An embedding model generates vector representations.
6. Embeddings and source metadata are stored in PostgreSQL using pgvector.

### RAG Retrieval Pipeline

1. User submits a natural language question.
2. The question is converted into a vector embedding.
3. Relevant source code chunks are retrieved from the vector database.
4. Retrieved context is combined with the user's question.
5. Gemini generates a context-aware response.
6. The response is returned with source code references.

## Example Use Cases

Developers will be able to ask questions such as:

- How does authentication work in this repository?
- Where is the user registration logic implemented?
- Explain the relationship between the controller and service layers.
- Which methods interact with the database?
- How are exceptions handled in this application?
- Generate JUnit test suggestions for this service class.
- Explain the overall architecture of this project.

## Development Roadmap

### Phase 1: Backend Foundation

- [ ] Spring Boot project initialization
- [ ] PostgreSQL database configuration
- [ ] User management
- [ ] JWT authentication
- [ ] REST API development
- [ ] Exception handling and validation

### Phase 2: Repository Intelligence

- [ ] GitHub repository ingestion
- [ ] Source code extraction
- [ ] JavaParser integration
- [ ] Code-aware chunking
- [ ] Repository metadata management

### Phase 3: RAG Implementation

- [ ] Spring AI integration
- [ ] Gemini API integration
- [ ] Embedding generation
- [ ] pgvector integration
- [ ] Semantic similarity search
- [ ] Context-aware response generation
- [ ] Source code citations

### Phase 4: Advanced Features

- [ ] Hybrid search
- [ ] Incremental repository indexing
- [ ] Conversational memory
- [ ] GitHub OAuth2
- [ ] Redis caching
- [ ] Rate limiting
- [ ] Workspace-level authorization
- [ ] RAG evaluation

### Phase 5: Frontend and Deployment

- [ ] React-based user interface
- [ ] Interactive AI chat interface
- [ ] Repository management dashboard
- [ ] Unit and integration testing
- [ ] Docker containerization
- [ ] GitHub Actions CI/CD
- [ ] Performance optimization
- [ ] Project documentation

## Getting Started

### Prerequisites

- Java 21 or later
- Maven
- Git
- PostgreSQL with pgvector
- Google Gemini API key
- Docker (optional for initial development)
- Node.js (for frontend development)

Detailed installation instructions and environment configuration will be added as the application develops.

### Environment Variables

API keys, database credentials and authentication secrets will be configured through environment variables.

Never commit API keys, passwords or other sensitive credentials to the repository.

## Cost and Accessibility

Nexoria is designed to be developed using open-source technologies, locally hosted infrastructure and available free AI API quotas.

The project does not require paid cloud infrastructure or a credit card for its intended local development workflow. External API usage is subject to provider availability and rate limits.

## Security Considerations

- Secure API authentication and authorization.
- Repository-level access control.
- Protection against prompt injection.
- Secure handling of API credentials.
- Exclusion of sensitive configuration files from indexing.
- Validation of repository URLs.
- AI-generated responses treated as suggestions rather than guaranteed facts.

## Project Status

Nexoria is currently under active development. Features, architecture and documentation will evolve throughout the development process.

## Future Enhancements

- Multi-language source code analysis.
- Private GitHub repository integration.
- Pull request analysis.
- AI-powered code review assistance.
- Knowledge graph-based code exploration.
- Local LLM support using Ollama.
- Distributed repository indexing.
- IDE extensions.
- Microservices architecture where appropriate.

## Contributing

Suggestions, feature requests and technical feedback are welcome. Feel free to open an issue or submit a pull request.

## License

This project is intended to be licensed under the MIT License.

---

**Nexoria — Bridging the gap between developers and complex codebases through AI-powered intelligence.**
