ALTER TABLE repositories
    ADD CONSTRAINT fk_repositories_user
        FOREIGN KEY (user_id)
            REFERENCES app_user(id);

ALTER TABLE repositories
    ADD CONSTRAINT chk_repository_chunk_count
        CHECK (chunk_count >= 0);

ALTER TABLE repositories
    ADD CONSTRAINT chk_repository_files_total
        CHECK (files_total >= 0);

ALTER TABLE repositories
    ADD CONSTRAINT chk_repository_files_processed
        CHECK (
            files_processed >= 0
                AND files_processed <= files_total
            );