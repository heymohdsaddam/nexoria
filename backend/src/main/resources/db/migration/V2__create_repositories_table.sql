
CREATE TABLE repositories
(
    id              UUID                        NOT NULL,
    user_id         UUID                        NOT NULL,
    github_repo_id  BIGINT                      NOT NULL,
    owner           VARCHAR(100)                NOT NULL,
    name            VARCHAR(200)                NOT NULL,
    full_name       VARCHAR(300)                NOT NULL,
    is_private      BOOLEAN                     NOT NULL,
    default_branch  VARCHAR(100)                NOT NULL,
    language        VARCHAR(100),
    html_url        VARCHAR(500),
    description     TEXT,
    index_status    VARCHAR(20)                 NOT NULL,
    indexed_at      TIMESTAMP(6) WITH TIME ZONE,
    chunk_count     INTEGER                     NOT NULL,
    files_total     INTEGER                     NOT NULL,
    files_processed INTEGER                     NOT NULL,
    error_message   TEXT,
    created_at      TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_repositories PRIMARY KEY (id)
);

ALTER TABLE repositories
    ADD CONSTRAINT uc_7ac7a6bba1c8d4a97c8495286 UNIQUE (user_id, github_repo_id);