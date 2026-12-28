import json
from pathlib import Path

import pytest

from app.ai.retrieval.evaluation import (
    EvalCase,
    RetrievedDocument,
    parse_cases,
    score_case,
    summarize,
)

QUESTIONS_FILE = (
    Path(__file__).resolve().parents[1] / "evals" / "retrieval_questions.json"
)


def doc(title: str, url: str | None = None) -> RetrievedDocument:
    return RetrievedDocument(title=title, url=url)


def test_question_file_is_valid() -> None:
    cases = parse_cases(json.loads(QUESTIONS_FILE.read_text(encoding="utf-8")))

    assert len(cases) >= 10
    assert len({case.question for case in cases}) == len(cases)


def test_parse_cases_rejects_missing_sources() -> None:
    with pytest.raises(ValueError, match="expected_sources"):
        parse_cases([{"question": "Why?", "expected_sources": []}])


def test_score_matches_title_or_url_case_insensitively() -> None:
    case = EvalCase("q", ("adr 0010", "teamshastra"))

    result = score_case(
        case,
        [
            doc("Auth Architecture"),
            doc("ADR 0010: Manual RAG"),
            doc("x", "/case-studies/teamshastra"),
        ],
    )

    assert result.found == ("adr 0010", "teamshastra")
    assert result.missing == ()
    assert result.first_hit_rank == 2
    assert result.recall == 1.0


def test_score_ranks_documents_not_chunks() -> None:
    case = EvalCase("q", ("Deployment",))

    result = score_case(
        case,
        [doc("Auth"), doc("Auth"), doc("Deployment Architecture")],
    )

    assert result.first_hit_rank == 2
    assert result.retrieved_titles == ("Auth", "Deployment Architecture")


def test_miss_has_no_rank_and_zero_recall() -> None:
    result = score_case(EvalCase("q", ("ADR 0001",)), [doc("Auth")])

    assert not result.hit
    assert result.recall == 0.0
    assert result.missing == ("ADR 0001",)


def test_summary() -> None:
    results = [
        score_case(EvalCase("a", ("A",)), [doc("A")]),
        score_case(EvalCase("b", ("B", "C")), [doc("x"), doc("B")]),
        score_case(EvalCase("c", ("D",)), [doc("x")]),
    ]

    summary = summarize(results)

    assert summary.cases == 3
    assert summary.hit_rate == pytest.approx(2 / 3)
    assert summary.mean_recall == pytest.approx((1 + 0.5 + 0) / 3)
    assert summary.mrr == pytest.approx((1 + 0.5 + 0) / 3)
