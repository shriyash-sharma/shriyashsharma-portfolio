# RAG ranking plan

Goal: rank for plain-language questions about RAG, and send every RAG page to one main page, the **RAG Explorer** (`/ai-lab/rag-explorer`).

Note: search volumes and current rankings were not checked. Confirm them in Google Search Console before relying on this plan.

## Main page

- **RAG Explorer** (`/ai-lab/rag-explorer`) is the hub. Every RAG page links to it, and it links back to the articles below.

## Target phrases

| Target phrase | Page | Why it is winnable |
| --- | --- | --- |
| how does RAG work step by step | RAG Explorer | The tool walks through each step with a one-line explanation, which matches the question directly. |
| RAG chunk size and overlap | What is chunking in RAG? | Few plain pages pair the idea with sliders you can move, and the RAG Explorer has the same controls. |
| how many chunks should RAG retrieve | How many chunks should RAG retrieve? | The article gives a direct starting number (about 4) and a simple way to test it. |
| why does RAG reduce hallucinations | RAG Explorer (FAQ) | The question is common, but a short, honest answer that points to the sources the AI used can stand out. |
| RAG vs fine-tuning | Context window vs RAG (to be expanded) | Many answers are written for engineers; a short plain comparison with a clear "when to use which" can fit beginners. |

## Next steps

1. Check search results for each phrase in Search Console after the pages are indexed.
2. Add a dedicated "RAG vs fine-tuning" explainer if the current comparison page does not rank.
3. Keep every new RAG page linking to the RAG Explorer, and check those links after each change.
