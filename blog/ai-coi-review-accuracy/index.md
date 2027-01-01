# Can AI COI review accurately check endorsements against project requirements?

> AI COI review can read certificates and endorsements and match them to project requirements faster than a person, and it's good at dates, limits and form numbers. It's less reliable on unfamiliar endorsement wording and exclusions, and published research finds AI tools still get documents wrong. The safe setup: AI finds and explains each gap, and a person decides.

Published Dec 7, 2026 by Forsured. COI basics. Source: https://forsured.ai/blog/ai-coi-review-accuracy/

![AI COI review: it reads dates, limits and form numbers well and matches endorsements to project requirements, but struggles with unfamiliar wording and can't see what isn't on the page, so a person makes the final call](https://forsured.ai/blog/ai-coi-review-accuracy/hero.png)

## The short version

- AI COI review is accurate enough to read certificates and endorsements and flag likely gaps against project requirements, especially dates, limits and standard form numbers. It's least reliable on carrier-specific endorsement wording, exclusions and anything the documents don't include.
- Published research on AI tools that read legal documents found errors on more than 1 in 6 queries, and insurance regulators expect humans in final decisions. Use AI to find and explain each gap, with the page and wording, and keep human review on the call.

## Can AI COI review accurately check endorsements against project requirements?

AI COI review can check certificates and endorsements against project requirements accurately for some tasks and unreliably for others. It's strong at reading what's printed: policy dates, limits, named insureds and endorsement form numbers. It's weaker at judging what endorsement wording means when the form is a carrier's own, and it can't judge what isn't in the file at all.

That split matters because the expensive gaps live in the hard part. A [certificate of insurance](/blog/what-is-a-certificate-of-insurance/) is a summary, and an [audit published by IRMI](https://www.irmi.com/articles/expert-commentary/avoiding-common-insurance-certificate-errors-in-contracting-services) found 9 of 10 certificates materially misrepresented the coverage in place. AI that reads only the certificate reads the same misrepresentation faster. AI COI review earns its keep when it reads the endorsements behind the certificate and compares them to the project requirements for that job.

So the honest answer is yes, with a person in the loop. AI does the reading and flags each likely gap with the page and wording behind it. Human review makes the call.

## What does AI COI review do well?

AI COI review does well on the parts of a contractor COI that are fields, not judgment. It reads every document the same way at 2 a.m. as at 2 p.m., and it doesn't skip page 14 of an endorsement packet.

Table: AI COI review, task by task: what AI handles and where a person still decides
| Task | How well AI handles it | Who should decide |
| --- | --- | --- |
| Policy dates and expirations | Well; the dates are printed | AI flags, human review confirms renewals |
| Limits against project requirements | Well, including umbrella and aggregate | AI flags, a person approves |
| Named insured and certificate holder | Well, but misspellings need a rule | A person on near-matches |
| Endorsement form numbers, such as CG 20 10 and CG 20 37 | Well on standard forms | AI flags, a person approves |
| Carrier-specific endorsement wording | Mixed; the meaning isn't in a form number | A person, with the wording shown |
| Exclusions and limiting endorsements | Mixed; only if the schedule is in the file | A person |
| Documents that weren't sent | Not at all; AI can't read what's missing | A person asks the broker |
| Waiving a gap on a small scope | Not a reading task | Human review, with the reason recorded |

The wins are speed and consistency. A risk team that used to read a few pages per certificate can review every endorsement on every contractor COI, on every project, and see each result tied to the requirement it was checked against.

## Where does AI COI review get endorsements wrong?

AI COI review gets endorsements wrong in three predictable places.

**Wording that doesn't match a known form.** Many carriers write their own additional insured endorsements. Two forms can do the same job with different words, or look alike and differ on one phrase, such as covering "your work" only while it's ongoing. Whether a form gives [completed operations additional insured](/blog/completed-operations-additional-insured/) coverage depends on that wording, not the form number.

**Conditions that point outside the document.** Many blanket endorsements apply only where a written contract requires the coverage. AI can read the condition. It can't confirm your contract with that contractor says the right thing unless the contract is in front of it, too.

**What isn't in the file.** If the broker sends the certificate and one endorsement, AI reviews two documents. Exclusions in the policy's endorsement schedule, a missing waiver of subrogation or a lapse after the certificate date are invisible to it. Our list of the [most common contractor COI gaps](/blog/common-contractor-coi-gaps/) shows how many of them sit in exactly those places.

## What does published research say about AI accuracy on documents like these?

Published research says AI accuracy on dense professional documents is useful but well short of perfect. There's no independent benchmark for COI review yet, so the closest evidence comes from legal research, which has the same mix of defined terms, cross-references and exceptions.

[Stanford HAI](https://hai.stanford.edu/news/ai-trial-legal-models-hallucinate-1-out-6-or-more-benchmarking-queries) reported in May 2024 that two leading commercial legal AI tools "produced incorrect information more than 17% of the time," and a third did so more than 34% of the time, on a preregistered set of over 200 queries. The peer-reviewed version, [published by Stanford Law School](https://law.stanford.edu/publications/hallucination-free-assessing-the-reliability-of-leading-ai-legal-research-tools) in 2025, says its findings inform the responsibilities of professionals "in supervising and verifying AI outputs." These were purpose-built tools from established publishers, not general chatbots.

[NIST's AI Risk Management Framework](https://airc.nist.gov/airmf-resources/airmf/3-sec-characteristics/) adds a caution about any accuracy number: "Accuracy measurements should always be paired with clearly defined and realistic test sets." A vendor's accuracy figure tells you little unless you know which documents it was measured on. For AI COI review, the realistic test set is your own contractors' certificates and endorsements.

## Why does human review still make the final call?

Human review still makes the final call because a wrong approval is invisible until there's a claim, and by then the decision can't be undone. If AI marks an additional insured endorsement compliant when it covers ongoing operations only, nobody sees the error until a defect claim lands after the job closes.

Regulators who've written about AI point the same way. The [NAIC model bulletin](https://content.naic.org/sites/default/files/2023-12-4%252520Model%252520Bulletin_Adopted_0.pdf) on insurers' use of AI, adopted Dec 4, 2023, asks insurers to consider "the extent to which humans are involved in the final decision-making process," to validate AI by "measuring performance against expert review," and to keep records of validation and testing. NIST says AI systems may "need to include human intervention in cases where the AI system cannot detect or correct errors." Neither document governs a GC's COI review, but both describe the record you'd want after a claim: what the AI found, what it showed, and who decided.

In practice, human review only works if AI COI review explains every result. For each gap, it should show the requirement, the page and the wording it relied on, so a reviewer can agree or disagree in seconds. Every approval, rejection and waiver should carry the reviewer's name and reason.

## How do you test AI COI review accuracy before you rely on it?

You test AI COI review accuracy by running your own documents through it against your own project requirements, before it touches a live project. One afternoon is enough:

1. Pick five real files: a clean one, one missing completed operations coverage, one with a carrier's own additional insured form, one with an umbrella below the requirement, and one with a misspelled named insured.
2. Run all five against the same project requirements.
3. For every result, ask to see the page, the wording and the requirement behind it.
4. Count the misses and the false alarms, and note which kind of task each one came from.
5. Ask who can change a result and where that change is recorded.

Our [step-by-step guide to checking a contractor COI](/blog/how-to-check-a-contractor-coi/) is the manual baseline to compare against. If you're comparing tools, our guide to [AI COI tracking software](/blog/best-ai-coi-tracking-software/) sorts them by who makes the final call, and [which tools check endorsements](/blog/coi-tracking-software-endorsement-review/) covers how deep each one reads.

Forsured checks every contractor COI against your project requirements, reads endorsements, not just the ACORD 25, flags coverage gaps for your team to approve, brings the broker into the fix and keeps watching after approval.

## About Forsured

Forsured is construction insurance compliance software for general contractors and the brokers who insure their trade contractors. You set each project's insurance requirements once. Forsured reads every contractor COI and endorsement against them, flags each gap with the reason, and keeps checking through renewals until the job is done.

- Each project's own requirements, including additions or alterations to your standard subcontract, not one template for every job
- Endorsement review (additional insured, waiver of subrogation, primary and noncontributory), not just the certificate
- A shared workspace where the contractor's broker sees exactly what's missing
- Your team makes the calls the rules can't (overrides, waivers and acknowledgements), with a full review history

> "What stood out to us is that Forsured doesn't just organize the paperwork. It helps us understand what meets the project requirements, what needs attention, and what needs to happen next. That clarity across the GC, subcontractor, and broker is where we see the real value." -- Stephanie Massei, Milestone Construction

Free COI checker: upload a contractor COI and see what Forsured finds. https://app.forsured.com/check?utm_source=blog&utm_medium=referral&utm_campaign=coi_checker&utm_content=markdown

Free COI risk check: send one project's requirements and a contractor COI or two, and we'll show you every gap we find. https://forsured.ai/#demo

## Common questions

### Can AI read endorsements, not just the ACORD 25?

Yes, if the endorsements are in the file. AI can read an additional insured form, a waiver of subrogation or a primary and noncontributory endorsement and compare its wording to your project requirements. It can't read an endorsement nobody sent, so the first check is whether the forms the certificate refers to are actually attached, and whether they're the right edition.

### How accurate is AI at reviewing insurance documents?

There's no independent benchmark for COI review yet, so treat vendor accuracy claims as claims. The closest published research is on legal documents: Stanford researchers found commercial AI legal research tools gave incorrect information on more than 17% of preregistered queries. Accuracy also depends on the task, and simple fields like dates and limits are far easier than endorsement wording.

### Should AI make the final compliance decision on a contractor COI?

Not on its own. A wrong approval can leave the GC without additional insured coverage on a claim, and nobody notices until the claim. The safer model is AI that finds each gap, shows the page and the wording it relied on, and leaves the approve, reject or waive decision to a named person whose choice is recorded.

### What do regulators say about human review of AI decisions?

The NAIC model bulletin on insurers' use of AI, adopted in December 2023, asks insurers to consider how far humans are involved in final decisions, to validate AI against expert review, and to keep records. It governs insurers, not GCs, but the same habits make an AI COI review defensible after a claim.

### What's the best way to test AI COI review?

Run your own documents through it. Pick a clean certificate, one missing completed operations coverage, one with a carrier's own endorsement form and one with a misspelled named insured. Check every result against the same project requirements, ask to see the page and wording behind each call, and count the misses before you rely on it.

### Does AI COI review replace a broker or risk manager?

No. AI can read faster and flag more consistently, but it can't negotiate a new endorsement, judge whether a gap is worth waiving on a small scope, or get missing documents from a broker. It moves the person's time from reading every page to deciding the gaps it finds, which is where judgment matters.

## Sources

1. [AI on Trial: Legal Models Hallucinate in 1 out of 6 (or More) Benchmarking Queries](https://hai.stanford.edu/news/ai-trial-legal-models-hallucinate-1-out-6-or-more-benchmarking-queries), Stanford HAI, Faiz Surani and Daniel E. Ho, May 23, 2024; checked Dec 7, 2026
2. [Hallucination-Free? Assessing the Reliability of Leading AI Legal Research Tools](https://law.stanford.edu/publications/hallucination-free-assessing-the-reliability-of-leading-ai-legal-research-tools), Stanford Law School, Magesh et al., Journal of Empirical Legal Studies, 2025; checked Dec 7, 2026
3. [Model Bulletin: Use of Artificial Intelligence Systems by Insurers](https://content.naic.org/sites/default/files/2023-12-4%252520Model%252520Bulletin_Adopted_0.pdf), NAIC, Dec 4, 2023; checked Dec 7, 2026
4. [AI RMF 1.0, AI Risks and Trustworthiness](https://airc.nist.gov/airmf-resources/airmf/3-sec-characteristics/), NIST, 2023; checked Dec 7, 2026
5. [Avoiding Common Insurance Certificate Errors in Contracting Services](https://www.irmi.com/articles/expert-commentary/avoiding-common-insurance-certificate-errors-in-contracting-services), IRMI, David Dybdahl, Jul 17, 2015; checked Dec 7, 2026

General information, not legal or insurance advice. Forsured is a software company, not a law firm or a licensed insurance agency. Confirm anything you'll rely on with your broker or attorney.

---
Forsured: construction insurance compliance software. https://forsured.ai · hello@forsured.ai
