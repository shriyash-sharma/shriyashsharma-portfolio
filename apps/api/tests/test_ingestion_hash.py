"""A document is re-indexed when its text or the index settings change."""

import pytest

from app.ai.ingestion import pipeline
from app.core.config import Settings

TEXT = "# Title\n\nSome portfolio content."


def make_settings(**overrides: object) -> Settings:
    return Settings().model_copy(update=overrides)


def test_same_text_and_settings_give_the_same_hash() -> None:
    first = pipeline._content_hash(TEXT, make_settings())
    second = pipeline._content_hash(TEXT, make_settings())

    assert first == second
    assert len(first) == 64  # knowledge_documents.content_hash is String(64)


def test_changed_text_changes_the_hash() -> None:
    settings = make_settings()

    assert pipeline._content_hash(TEXT, settings) != pipeline._content_hash(
        TEXT + " More.", settings
    )


@pytest.mark.parametrize(
    "override",
    [
        {"rag_chunk_size": 500},
        {"rag_chunk_overlap": 50},
        {"embedding_model": "another-model"},
        {"embedding_dimensions": 256},
    ],
)
def test_changed_index_settings_change_the_hash(override: dict[str, object]) -> None:
    assert pipeline._content_hash(TEXT, make_settings()) != pipeline._content_hash(
        TEXT, make_settings(**override)
    )


def test_new_chunker_version_changes_the_hash(monkeypatch: pytest.MonkeyPatch) -> None:
    before = pipeline._content_hash(TEXT, make_settings())
    monkeypatch.setattr(pipeline, "CHUNKER_VERSION", "next")

    assert pipeline._content_hash(TEXT, make_settings()) != before
