"""Measure how well the assistant's search finds the right sources.

Runs every question in ``evals/retrieval_questions.json`` through the same
search call and settings the assistant uses, and reports, per question,
which expected sources were found. It only reads the database, but each
question costs one embedding call.

Usage:

    cd apps/api
    uv run python scripts/eval_retrieval.py
    uv run python scripts/eval_retrieval.py --top-k 8 --verbose
    uv run python scripts/eval_retrieval.py --min-hit-rate 0.9

Run it before and after a retrieval change and compare the summaries.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.ai.embeddings.factory import get_embedding_provider  # noqa: E402
from app.ai.retrieval.evaluation import (  # noqa: E402
    CaseResult,
    EvalCase,
    RetrievedDocument,
    parse_cases,
    score_case,
    summarize,
)
from app.ai.retrieval.intent import detect_intent  # noqa: E402
from app.ai.retrieval.service import RetrievalService  # noqa: E402
from app.core.config import get_settings  # noqa: E402
from app.db.session import AsyncSessionLocal  # noqa: E402

DEFAULT_QUESTIONS = (
    Path(__file__).resolve().parents[1] / "evals" / "retrieval_questions.json"
)


async def run(cases: list[EvalCase], top_k: int | None) -> list[CaseResult]:
    settings = get_settings()
    embeddings = get_embedding_provider()
    results: list[CaseResult] = []
    async with AsyncSessionLocal() as session:
        retrieval = RetrievalService(session, embeddings)
        for case in cases:
            chunks = await retrieval.search(
                case.question,
                top_k=top_k or settings.rag_top_k,
                min_similarity=settings.rag_min_similarity,
                max_per_document=settings.rag_max_chunks_per_document,
                candidate_multiplier=settings.rag_candidate_multiplier,
                ef_search=settings.rag_hnsw_ef_search,
                content_types=detect_intent(case.question).content_types,
            )
            documents = [
                RetrievedDocument(title=chunk.document_title, url=chunk.document_url)
                for chunk in chunks
            ]
            results.append(score_case(case, documents))
        await session.rollback()
    return results


def report(results: list[CaseResult], *, verbose: bool) -> None:
    for result in results:
        mark = "PASS" if not result.missing else ("PART" if result.hit else "MISS")
        rank = f"rank {result.first_hit_rank}" if result.hit else "not found"
        print(f"{mark}  {rank:<9}  {result.case.question}")
        if result.missing:
            print(f"      missing: {', '.join(result.missing)}")
        if verbose or not result.hit:
            for title in result.retrieved_titles:
                print(f"      got: {title}")

    summary = summarize(results)
    print()
    print(f"questions     {summary.cases}")
    print(f"hit rate      {summary.hit_rate:.0%}  (any expected source retrieved)")
    print(f"mean recall   {summary.mean_recall:.0%}  (share of expected sources)")
    print(f"MRR           {summary.mrr:.2f}  (1 = right source always ranked first)")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--questions", type=Path, default=DEFAULT_QUESTIONS)
    parser.add_argument("--top-k", type=int, default=None)
    parser.add_argument("--verbose", action="store_true")
    parser.add_argument(
        "--min-hit-rate",
        type=float,
        default=None,
        help="exit with code 1 when the hit rate falls below this (0 to 1)",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    cases = parse_cases(json.loads(args.questions.read_text(encoding="utf-8")))
    results = asyncio.run(run(cases, args.top_k))
    report(results, verbose=args.verbose)
    if args.min_hit_rate is not None:
        return 0 if summarize(results).hit_rate >= args.min_hit_rate else 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
