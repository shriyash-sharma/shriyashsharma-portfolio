/**
 * RAG Explorer FAQ entries. Used both for the `FAQPage` JSON-LD (rich-result
 * eligibility) and the on-page FAQ section, so the structured data always
 * matches the visible content, as Google's FAQ guidelines require.
 */
export type FaqItem = {
  question: string;
  answer: string;
};

export const RAG_EXPLORER_FAQ: FaqItem[] = [
  {
    question: "What is Retrieval-Augmented Generation (RAG)?",
    answer:
      "RAG is a way to make an AI answer from documents you choose. First the system searches those documents for the parts that match the question. Then it gives only those parts to the AI and asks it to answer from them. The answer stays up to date, and you can see which part of which document each fact came from.",
  },
  {
    question: "How do embeddings work?",
    answer:
      "An embedding turns a piece of text into a list of numbers that stands for its meaning. Texts with similar meanings get similar numbers. That lets a search find the right passage even when it uses different words from your question.",
  },
  {
    question: "What is vector search?",
    answer:
      "Vector search compares the numbers for your question with the numbers for every stored piece of text, and returns the closest ones. Closeness is usually measured with a score called cosine similarity: near 1 is a strong match, near 0 means unrelated. It is the search step inside RAG.",
  },
  {
    question: "Why do chunking and overlap matter in RAG?",
    answer:
      "Long documents are cut into smaller pieces called chunks, so search can return just the part that answers the question. Pieces that are too big are vague. Pieces that are too small lose their meaning. Overlap repeats a few words between neighbouring pieces, so a sentence that sits on a cut still shows up whole in one of them.",
  },
  {
    question: "Does RAG reduce hallucinations?",
    answer:
      "It helps a lot. An AI makes things up, which people call hallucinating, when it answers from memory it doesn't really have. RAG gives it real text to work from and asks it to stick to that text. It also lets the AI point to the passage behind each part of its answer, so you can check it.",
  },
];
