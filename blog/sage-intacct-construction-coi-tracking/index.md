# Sage Intacct Construction COI tracking: where contractor insurance lives and what it checks

> Sage Intacct Construction COI tracking runs through vendor compliance. You set a compliance definition, create a type for each policy, and keep one compliance record per document with its expiration date. When insurance expires, Sage Intacct blocks or warns on paying the vendor's bills. Its help pages describe dates and attachments, not reading limits or endorsements.

Published Dec 17, 2026 by Forsured. Tech stack. Source: https://forsured.ai/blog/sage-intacct-construction-coi-tracking/

![Sage Intacct Construction COI tracking, mapped: compliance definitions set the rules, types name each policy, records hold the expiration date, Error blocks paying bills, and endorsements are read by a person](https://forsured.ai/blog/sage-intacct-construction-coi-tracking/hero.png)

## The short version

- Sage Intacct Construction COI tracking lives in vendor compliance. A compliance definition sets how a document is validated and whether a problem blocks payment, a type names each policy, and a compliance record holds one document's expiration date for a vendor or a commitment.
- Insurance records are always validated by expiration date. On the Pay bills page, Error means you can't pay the vendor until the record is fixed and Warning lets payment go through. Sage's help pages don't describe fields for limits or endorsements, so a person still reads the certificate against the project requirements.

This is the fifth post in our "What's in your stack" series, where we take one tool general contractors run every day and show where contractor insurance and COI data sits in it. So far we've covered [Procore](/blog/procore-coi-tracking/), [Autodesk Construction Cloud](/blog/autodesk-construction-cloud-coi-tracking/), [Oracle Textura](/blog/oracle-textura-coi-tracking/) and [CMiC](/blog/cmic-coi-tracking/). This time it's Sage Intacct Construction COI tracking.

Sage Intacct Construction is a cloud accounting system, so its insurance tracking sits where bills get paid. Every Sage detail below comes from Sage Intacct's own help pages and release notes, checked on Dec 17, 2026. Sage updates those pages often, so check the linked page before you change a setup.

## Can Sage Intacct Construction track certificates of insurance?

Yes. Sage Intacct Construction COI tracking runs through a feature called vendor compliance. Sage's [Vendor compliance overview](https://www.intacct.com/ia/docs/en_US/help_action/Construction/compliance/vendor-compliance-overview.htm) says it tracks "insurance and miscellaneous compliance items (such as licenses)" and checks them when vendor bills are paid in Accounts Payable.

Vendor compliance comes with the Construction subscription, but it's off until someone turns it on under Company, Admin, Subscriptions. Users then need Purchasing permissions for compliance setup and compliance records. Sage's [Track vendor compliance](https://www.intacct.com/ia/docs/en_US/help_action/Construction/compliance/track-vendor-compliance.htm) page states the goal plainly: "Ensure that your vendors provide the required compliance documents before you pay them."

## How do compliance definitions, types and records fit together?

Vendor compliance has three layers, and each compliance definition sits at the top. Sage's page on [compliance definitions](https://www.intacct.com/ia/docs/en_US/help_action/Construction/compliance/Compliance_definitions/create-vendor-compliance-definitions.htm) says a definition has a category (Insurance, Miscellaneous or Lien waiver), a generation rule, a validation rule and a notification setting. The generation rule is either "Do not generate," where people create records by hand, or "Automatic by type," tracked by vendor or by primary document.

[Compliance types](https://www.intacct.com/ia/docs/en_US/help_action/Construction/compliance/Compliance_types/create-vendor-compliance-types.htm) come next. Sage's examples include general liability insurance, workers' compensation insurance and contractor licenses. Each type points at one compliance definition, which tells Sage Intacct how to validate it. Set up one type per policy line your project requirements call for, since each one carries its own dates.

[Compliance records](https://www.intacct.com/ia/docs/en_US/help_action/Construction/compliance/Compliance_records/create-vendor-compliance-records.htm) hold the actual document. Sage says to "add one compliance record for each document that you need to track." A record names the type, the vendor, an optional related commitment, a record name and the expiration date. An Attachment menu stores an electronic copy of the certificate.

Table: Sage Intacct Construction COI tracking, piece by piece: what each part does and where it lives
| Piece | What it does | Where it lives |
| --- | --- | --- |
| Subscription | Turns on vendor compliance for the company | Company, Admin, Subscriptions |
| Compliance definition | Sets category, how records are generated, and Error, Warning or Ignore | Purchasing setup, vendor compliance |
| Compliance type | Names one document, such as general liability insurance | Purchasing setup, compliance types |
| Compliance record | Holds one document's expiration date and attachment | Purchasing, compliance records |
| Commitment compliance tab | Shows insurance, lien waiver and other records on a purchase order or subcontract | The commitment itself |
| Vendor compliance column | Shows Error or Warning when paying bills | Accounts Payable, Pay bills |

## Does Sage Intacct block payments when a compliance record's expiration date passes?

It can. For insurance, the expiration date is the only test. Sage's compliance record page says insurance records "always validate by Expiration date and can't be changed." The receipt-of-document option is only for the Miscellaneous category.

What happens next depends on the compliance definition's notification setting. Sage says Error blocks anyone from paying the vendor while a document is out of compliance. Warning shows a warning when paying bills, and Sage says it "does not prevent you from paying a bill." Ignore does neither.

The setting lives on the compliance definition, not on the vendor. Because each compliance type points at one definition, every general liability record of that type shares the same Error or Warning behavior. If your contracts say you won't pay a contractor without current insurance, give your insurance types a definition set to Error, and keep Warning for documents where a late copy shouldn't hold a payment.

You see the result on the Pay bills page. Sage's Track vendor compliance page describes a Vendor compliance column that's blank when nothing blocks payment, shows Error when you can't pay until it's resolved, and shows Warning when payment is still allowed. Selecting the link lists the compliance records behind it. The help pages we read don't describe reminders before an expiration date, so our post on [monitoring contractor insurance expirations](/blog/contractor-insurance-expirations/) covers what to watch ahead of time.

## Can vendor compliance follow a subcontract or purchase order?

Yes. Vendor compliance records can belong to a vendor or to a commitment. Sage's [2024 Release 1 note](https://www.intacct.com/ia/docs/en_US/releasenotes/2024/2024_Release_1/Construction/2024-R1-commitment-compliance-primary-doc.htm) added a Commitment compliance tab to Purchase order and Subcontract documents. It shows insurance, lien waiver and miscellaneous compliance records, and users can add, edit and delete them there.

That matters when [project insurance requirements](/blog/project-insurance-requirements/) differ from job to job. A vendor-level compliance record says the contractor had a policy in date. A record tied to the subcontract lets you track what that one project asked for. When a compliance definition is set to generate records automatically, Sage says records are created when a vendor or primary document is created or its type changes.

Two limits from the release note: you can't add records while the commitment is In progress, Submitted, Partially approved or in Exception, and lien waiver records are generated from bills rather than added by hand.

## What doesn't Sage Intacct Construction COI tracking check?

Sage Intacct Construction COI tracking doesn't describe checking what the certificate says. Every help page we read has a person, an import or an automatic rule creating a compliance record, and a person entering the expiration date. None names fields for limits, the insurer, additional insured forms, primary and noncontributory wording, waiver of subrogation or completed operations, and none describes reading the attached file.

So a blank Vendor compliance column means each required record exists and its expiration date hasn't passed. It doesn't mean the coverage matches the contract. That makes vendor compliance a strong payment gate and a thin coverage check. Before entering an expiration date, read the certificate and endorsements against the project requirements, line by line, as our [guide to checking a contractor COI](/blog/how-to-check-a-contractor-coi/) shows, and attach what you checked to the compliance record.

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

### Does Sage Intacct read the limits or endorsements on a COI?

Sage's help pages don't describe it. A compliance record holds the compliance type, the vendor, an optional related commitment, a record name, an expiration date and an attached copy of the document. The pages we read name no fields for limits, additional insured, waiver of subrogation or completed operations, so a person still reads those before entering the date.

### Can Sage Intacct remind me before insurance expires?

The vendor compliance help pages we read don't describe expiration reminders. They describe what happens at payment: Error, Warning or nothing, based on the compliance definition. If you need notice before a policy ends, ask Sage or your partner how that's set up in your account, or run your own expiration report from the compliance records.

### Can I import insurance records into Sage Intacct?

Yes. Sage's help page on compliance records says you can create them by importing from the Compliance records page, and records can also be generated automatically when a vendor or commitment is created. An import moves dates your team already has. It doesn't read the certificate, so someone still pulls each expiration date from the document.

### Is vendor compliance included with Sage Intacct Construction?

Sage's overview says vendor compliance is included with the Construction subscription but has to be turned on under Company, Admin, Subscriptions, and users then need Purchasing compliance permissions. The help pages list the United States, Canada and Australia as supported regions. Ask Sage or your partner about pricing, since we couldn't read a pricing page.

### Should insurance compliance use Error or Warning in Sage Intacct?

That's your call, but the difference matters. Sage says Error blocks anyone from paying the vendor while a document is out of compliance, and Warning shows a warning that does not prevent you from paying a bill. If your contracts say you won't pay a contractor without current insurance, Error matches that rule.

### Who can change a vendor compliance record in Sage Intacct?

Users with the Purchasing compliance records permission can add, edit and delete records, and setup needs the compliance setup permission. Sage's Track vendor compliance page says editing or deleting records requires those permissions. Decide who on your team may update an expiration date, and have them attach the certificate they checked.

## Sources

1. [Vendor compliance overview](https://www.intacct.com/ia/docs/en_US/help_action/Construction/compliance/vendor-compliance-overview.htm), Sage Intacct Help, last modified Nov 5, 2026; checked Dec 17, 2026
2. [Create vendor compliance definitions](https://www.intacct.com/ia/docs/en_US/help_action/Construction/compliance/Compliance_definitions/create-vendor-compliance-definitions.htm), Sage Intacct Help, last modified Oct 23, 2026; checked Dec 17, 2026
3. [Create vendor compliance types](https://www.intacct.com/ia/docs/en_US/help_action/Construction/compliance/Compliance_types/create-vendor-compliance-types.htm), Sage Intacct Help, last modified Oct 23, 2026; checked Dec 17, 2026
4. [Create vendor compliance records](https://www.intacct.com/ia/docs/en_US/help_action/Construction/compliance/Compliance_records/create-vendor-compliance-records.htm), Sage Intacct Help, last modified Oct 8, 2026; checked Dec 17, 2026
5. [Track vendor compliance](https://www.intacct.com/ia/docs/en_US/help_action/Construction/compliance/track-vendor-compliance.htm), Sage Intacct Help, last modified Oct 23, 2026; checked Dec 17, 2026
6. [Better visibility into commitment compliance](https://www.intacct.com/ia/docs/en_US/releasenotes/2024/2024_Release_1/Construction/2024-R1-commitment-compliance-primary-doc.htm), Sage Intacct Release Notes, 2024 Release 1; checked Dec 17, 2026

General information, not legal or insurance advice. Forsured is a software company, not a law firm or a licensed insurance agency. Confirm anything you'll rely on with your broker or attorney.

---
Forsured: construction insurance compliance software. https://forsured.ai · hello@forsured.ai
