/**
 * Crawlable guide text and FAQs for each recruiter tool page.
 *
 * Rendered as plain HTML on the server under each tool, and the FAQs are also
 * emitted as FAQPage JSON-LD, so both must say exactly the same thing.
 */

export type GuideSection = { title: string; paragraphs: string[] };
export type FaqItem = { question: string; answer: string };
export type ToolContent = {
  heading: string;
  summary: string;
  sections: GuideSection[];
  faq: FaqItem[];
};

export const BOOLEAN_SEARCH_CONTENT: ToolContent = {
  heading: "How to write a Boolean search string for recruiting",
  summary:
    "Boolean search is how sourcers find exactly the right people on LinkedIn, Google, Naukri and inside an ATS. This guide covers the operators, the platform differences, and the mistakes that quietly return zero results.",
  sections: [
    {
      title: "The five operators you need",
      paragraphs: [
        "AND narrows a search: every term joined by AND must appear on the profile. Use it for must-have skills, such as React AND TypeScript.",
        "OR widens a search: any one of the terms may appear. Use it for job titles and skills that mean the same thing, such as (\"Software Engineer\" OR Developer OR SDE). Always put OR groups in brackets, or the search engine will read them in the wrong order.",
        "NOT (or a minus sign on Google) removes profiles that contain a word. It is the quickest way to drop interns, freshers or people from your own company.",
        "Quotation marks keep a phrase together. Without them, Software Engineer matches every profile with the word software anywhere and the word engineer anywhere. With them, only the exact title matches.",
        "Brackets group terms so the engine reads them in the order you mean. (Java OR Kotlin) AND Android is not the same as Java OR Kotlin AND Android.",
      ],
    },
    {
      title: "LinkedIn search vs Google X-ray",
      paragraphs: [
        "LinkedIn's own people search understands AND, OR, NOT, quotes and brackets. Operators must be written in capital letters. The free LinkedIn search limits how many results you can page through, which is why many sourcers also use Google.",
        "A Google X-ray search uses Google to search inside one website. site:linkedin.com/in limits results to public LinkedIn profiles, and site:github.com finds developers through their GitHub pages. Google joins words with an implicit AND, uses a minus sign instead of NOT, and stops reading after about 32 words, so keep X-ray strings short.",
        "Job boards such as Naukri and Indeed, and most applicant tracking systems, accept the classic AND, OR, NOT format. This builder's job board option gives you that format to paste into their keyword box.",
      ],
    },
    {
      title: "A sourcing workflow that works",
      paragraphs: [
        "Start wide. Add two or three job titles and one or two must-have skills, run the search and look at the first page. If the results are wrong, add a must-have skill. If there are too few, move a must-have skill into the nice-to-have group, which only needs one match.",
        "Add locations last, as an OR group of the cities you hire in, including other spellings such as Bengaluru and Bangalore. Then add exclusions for the noise you keep seeing.",
        "Save searches that work. Use this tool's share link to keep a search, or send it to a hiring manager so they can see exactly what you searched for.",
      ],
    },
    {
      title: "Common mistakes",
      paragraphs: [
        "Lower-case operators: and, or and not are read as plain words on LinkedIn. This builder always writes them in capitals.",
        "Missing quotes around job titles with more than one word, which turns a precise search into a very loose one.",
        "Too many ANDs. Every must-have skill removes people who wrote the skill differently or not at all. Three or four must-haves is usually enough.",
        "Curly quotes copied from Word or email. Search engines only understand straight quotes, and this builder removes curly ones for you.",
      ],
    },
  ],
  faq: [
    {
      question: "What is a Boolean search string in recruitment?",
      answer:
        "It is a search query that combines keywords with the operators AND, OR and NOT, plus quotes and brackets, so a recruiter can find profiles that match several conditions at once, for example a job title, two required skills and a city, while leaving out interns.",
    },
    {
      question: "Does LinkedIn still support Boolean search?",
      answer:
        "Yes. LinkedIn people search, LinkedIn Recruiter and Sales Navigator accept AND, OR, NOT, quotation marks and brackets. Write the operators in capital letters. The free account limits how many results you can see, which is why Google X-ray is a common addition.",
    },
    {
      question: "What is a Google X-ray search?",
      answer:
        "It is a Google search limited to one website with the site: operator, such as site:linkedin.com/in for public LinkedIn profiles or site:github.com for developers. It lets you search a site's public pages with Google's search engine instead of the site's own search.",
    },
    {
      question: "Why does my Boolean search return no results?",
      answer:
        "Usually because of too many AND terms, a job title without quotes being read differently than you expect, lower-case operators, or curly quotes pasted from another app. Remove one must-have skill at a time until results appear.",
    },
    {
      question: "Is this Boolean search builder free?",
      answer:
        "Yes. It is free, needs no sign-up, and runs entirely in your browser. Nothing you type is sent to a server; the share link only stores your search terms in the link itself.",
    },
  ],
};

export const RESUME_MATCHER_CONTENT: ToolContent = {
  heading: "How resume keyword matching works, and how to use it well",
  summary:
    "Applicant tracking systems and busy recruiters both scan a resume for the words in the job description. This guide explains what this matcher measures, how to read the score, and how to close the gaps honestly.",
  sections: [
    {
      title: "What the match score measures",
      paragraphs: [
        "The tool reads the job description and picks out the keywords that matter: every recognised skill, tool or qualification, plus any other word the description repeats. Skills count for more than ordinary words, and words the description mentions several times count for more than words it mentions once.",
        "It then checks which of those keywords appear in the resume. The score is the share of that weighted list the resume covers. A score of 70 means the resume mentions the keywords that make up 70 percent of what the job description stresses.",
        "Different spellings are treated as the same keyword: ReactJS, React.js and React all count as React, JS as JavaScript, k8s as Kubernetes, and Postgres as PostgreSQL. Multi-word skills such as machine learning, stakeholder management or talent acquisition are matched as one phrase.",
      ],
    },
    {
      title: "How recruiters use it",
      paragraphs: [
        "Screening at volume: paste the job description once, then paste each resume to get a quick first read before you open the full document. A low score is a prompt to look closer, not a reason to reject.",
        "Writing better job descriptions: if every strong candidate is missing the same keyword, the job description may be asking for something the market describes differently, or does not need.",
        "Briefing candidates: share the missing keywords with a candidate you are representing so they can update their resume with experience they really have.",
      ],
    },
    {
      title: "How job seekers use it",
      paragraphs: [
        "Paste the job you are applying for and your resume. Read the missing list from the top: those are the keywords the employer stresses most.",
        "Only add skills you have. Where you have done the work but described it differently, use the employer's words, for example \"talent acquisition\" where you wrote \"hiring\", or \"CI/CD\" where you wrote \"release automation\".",
        "Put key skills in context, not just in a list. A line such as \"Built a React and TypeScript dashboard used by 2,000 field staff\" matches the keywords and shows the result.",
      ],
    },
    {
      title: "Limits to keep in mind",
      paragraphs: [
        "Keyword matching cannot judge quality, seniority or results. A resume can match every keyword and still be a poor fit, and a great candidate can describe their work in words no list predicts.",
        "Every ATS scores differently, and many recruiters search the ATS with their own Boolean strings rather than relying on a score. Treat this score as a guide to wording, not as a prediction of any one system's ranking.",
      ],
    },
  ],
  faq: [
    {
      question: "Is my resume uploaded anywhere?",
      answer:
        "No. The matching runs in your browser with JavaScript. The resume and job description you paste are never sent to a server and are not saved after you leave the page.",
    },
    {
      question: "What is a good resume match score?",
      answer:
        "Above 75 is a strong match on keywords, 50 to 75 is a partial match, and below 50 means most of the job's keywords are missing. Use the missing list to see why, rather than aiming for 100.",
    },
    {
      question: "How is this different from an ATS score?",
      answer:
        "Each applicant tracking system uses its own rules, and many do not score resumes at all; recruiters search them instead. This tool shows the keyword overlap that both ATS searches and human scanning depend on, in a way you can see and act on.",
    },
    {
      question: "Does it understand synonyms like ReactJS and React?",
      answer:
        "Yes, for common tech and HR terms: ReactJS, React.js and React count as one keyword, as do JS and JavaScript, k8s and Kubernetes, and recruiting and recruitment. Less common synonyms are not merged, so check the missing list for words you wrote differently.",
    },
    {
      question: "Can I use it for non-tech roles?",
      answer:
        "Yes. It recognises HR, sales, marketing, finance and operations keywords such as payroll, talent acquisition, stakeholder management and financial modeling, and it also picks up any word the job description repeats.",
    },
  ],
};

export const NOTICE_PERIOD_CONTENT: ToolContent = {
  heading: "How to calculate a notice period and last working day",
  summary:
    "Notice periods in India are commonly 30, 60 or 90 days, and the way they are counted changes the last working day by a day or more. This guide explains the counting rules this calculator uses, and how notice buyout is worked out.",
  sections: [
    {
      title: "When does the notice period start?",
      paragraphs: [
        "Most companies start the notice period on the day after the resignation is submitted or accepted. With a 90-day notice period and a resignation on 15 January, the notice runs from 16 January and the last working day is 15 April.",
        "Some companies count the resignation day itself as day 1, which makes the last working day one day earlier. The calculator has a switch for this. Check your appointment letter or HR policy, and use the date the company records as the resignation date.",
      ],
    },
    {
      title: "Days, weeks and months",
      paragraphs: [
        "A notice period in days or weeks counts calendar days, including weekends and holidays, unless the contract says working days. Two weeks is fourteen calendar days.",
        "A notice period in months ends the day before the same date in the final month. One month from 16 January ends on 15 February. When the final month has no matching date, the notice ends on that month's last day, so one month from 31 January ends on 28 February, or 29 February in a leap year.",
        "A few contracts count working days only. Switch the calculator to working days to skip Saturdays and Sundays, choose a six-day week if Saturday is a working day, and add public holidays so they are skipped too.",
      ],
    },
    {
      title: "Notice period buyout",
      paragraphs: [
        "If an employee wants to leave before the last working day, many employers allow them to buy out the unserved days. The amount is usually the salary for those days, often the basic salary but sometimes the gross, depending on the contract.",
        "The common method divides the monthly salary by 30 to get a daily rate and multiplies it by the number of unserved calendar days. Some employers use the actual number of days in each month instead. The calculator supports both, so you can match your employer's policy.",
        "A new employer sometimes pays the buyout to hire a candidate sooner. Recruiters can use the buyout figure to plan the joining date and the offer.",
      ],
    },
    {
      title: "For recruiters planning a joining date",
      paragraphs: [
        "Ask the candidate for their resignation date and the notice period in their contract, not the one they hope to negotiate. Calculate the last working day, then plan the joining date for the next working day or the Monday after.",
        "If the joining date matters, use the buyout section to see what an earlier release would cost, and whether it makes sense for your company to cover it.",
      ],
    },
  ],
  faq: [
    {
      question: "How do I calculate my last working day with a 90-day notice period?",
      answer:
        "Add 90 days to the day after your resignation date. If you resign on 15 January, the notice starts on 16 January and the last working day is 15 April. If your company counts the resignation day as day 1, it is 14 April.",
    },
    {
      question: "Are weekends and holidays included in the notice period?",
      answer:
        "Usually yes: most notice periods count calendar days, so weekends and public holidays are included. Only contracts that say working days skip them, and the calculator has a working-days mode for those.",
    },
    {
      question: "How is notice period buyout calculated?",
      answer:
        "Most employers divide the monthly salary named in the contract, usually basic or gross, by 30 and multiply it by the unserved calendar days. For example, with a monthly basic of ₹60,000 and 30 unserved days, the buyout is ₹60,000.",
    },
    {
      question: "Can my employer refuse to let me buy out the notice period?",
      answer:
        "It depends on your contract and company policy. Buyout is usually at the employer's discretion. Check your appointment letter and speak to HR; this calculator only works out the amount.",
    },
    {
      question: "Does this calculator store my dates?",
      answer:
        "Your inputs are saved only in your own browser so they are still there when you come back. Nothing is sent to a server.",
    },
  ],
};
