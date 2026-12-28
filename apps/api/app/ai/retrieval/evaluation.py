"""Scoring for the retrieval evaluation set.

Each question lists the sources a good answer needs. A source matches a
retrieved document when its text appears, case-insensitively, in the
document's title or URL. Scoring works on documents, not chunks, because the
assistant cites documents.
"""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass


@dataclass(frozen=True)
class EvalCase:
    question: str
    expected_sources: tuple[str, ...]


@dataclass(frozen=True)
class RetrievedDocument:
    title: str
    url: str | None


@dataclass(frozen=True)
class CaseResult:
    case: EvalCase
    found: tuple[str, ...]
    missing: tuple[str, ...]
    first_hit_rank: int | None
    retrieved_titles: tuple[str, ...]

    @property
    def hit(self) -> bool:
        return self.first_hit_rank is not None

    @property
    def recall(self) -> float:
        return len(self.found) / len(self.case.expected_sources)


@dataclass(frozen=True)
class EvalSummary:
    cases: int
    hit_rate: float
    mean_recall: float
    mrr: float


def parse_cases(raw: object) -> list[EvalCase]:
    if not isinstance(raw, list):
        raise ValueError("the evaluation file must hold a JSON list")
    cases: list[EvalCase] = []
    for index, item in enumerate(raw):
        if not isinstance(item, dict):
            raise ValueError(f"case {index} must be an object")
        question = item.get("question")
        expected = item.get("expected_sources")
        if not isinstance(question, str) or not question.strip():
            raise ValueError(f"case {index} needs a question")
        if (
            not isinstance(expected, list)
            or not expected
            or not all(isinstance(source, str) and source for source in expected)
        ):
            raise ValueError(f"case {index} needs a non-empty expected_sources list")
        cases.append(EvalCase(question=question, expected_sources=tuple(expected)))
    return cases


def unique_documents(
    documents: Sequence[RetrievedDocument],
) -> list[RetrievedDocument]:
    seen: set[tuple[str, str | None]] = set()
    unique: list[RetrievedDocument] = []
    for document in documents:
        key = (document.title, document.url)
        if key not in seen:
            seen.add(key)
            unique.append(document)
    return unique


def _matches(source: str, document: RetrievedDocument) -> bool:
    needle = source.lower()
    return needle in document.title.lower() or needle in (document.url or "").lower()


def score_case(case: EvalCase, documents: Sequence[RetrievedDocument]) -> CaseResult:
    ranked = unique_documents(documents)
    found = tuple(
        source
        for source in case.expected_sources
        if any(_matches(source, document) for document in ranked)
    )
    missing = tuple(source for source in case.expected_sources if source not in found)
    first_hit_rank = next(
        (
            rank
            for rank, document in enumerate(ranked, start=1)
            if any(_matches(source, document) for source in case.expected_sources)
        ),
        None,
    )
    return CaseResult(
        case=case,
        found=found,
        missing=missing,
        first_hit_rank=first_hit_rank,
        retrieved_titles=tuple(document.title for document in ranked),
    )


def summarize(results: Sequence[CaseResult]) -> EvalSummary:
    if not results:
        return EvalSummary(cases=0, hit_rate=0.0, mean_recall=0.0, mrr=0.0)
    count = len(results)
    return EvalSummary(
        cases=count,
        hit_rate=sum(result.hit for result in results) / count,
        mean_recall=sum(result.recall for result in results) / count,
        mrr=sum(
            1 / result.first_hit_rank
            for result in results
            if result.first_hit_rank is not None
        )
        / count,
    )
