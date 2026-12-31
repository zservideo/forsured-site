# Viewpoint Vista COI tracking: compliance codes, payment holds and what Vista doesn't check

> Viewpoint Vista COI tracking runs on compliance codes. You set up a code such as Certificate of Insurance, attach it to a vendor, subcontract or PO with an expiration date, and check Verify. Vista then warns, or keeps the invoice out of the payment batch, once the invoice date passes the expiration date. It doesn't read limits or endorsements.

Published Dec 31, 2026 by Forsured. Tech stack. Source: https://forsured.ai/blog/viewpoint-vista-coi-tracking/

![Vista COI tracking, mapped: a compliance code per policy, an expiration date on the code, the Verify checkbox warns or holds, a hold can be overridden, and limits are informational only](https://forsured.ai/blog/viewpoint-vista-coi-tracking/hero.png)

## The short version

- Viewpoint Vista COI tracking uses compliance codes. Trimble's help pages list Certificate of Insurance as an example code. A date-type code carries an expiration date, and with the Verify checkbox on, Vista either warns or keeps the invoice out of the payment batch, depending on AP Company Parameters.
- Vista tracks dates, not coverage. Its limit field is informational only, and its compliance pages name no fields for additional insured status or endorsements. A person still compares each contractor COI to the project's insurance requirements.

Viewpoint Vista, from Trimble, handles subcontracts, purchase orders and accounts payable, so for many general contractors it's where payments get approved. That makes it the natural place to ask whether a contractor's insurance is current before a check goes out. This post maps Viewpoint Vista COI tracking from Trimble's own Vista help pages, checked Dec 31, 2026, and marks what those pages don't say. It's part of our series on where contractor insurance sits in each tool, alongside [Foundation](/blog/foundation-software-coi-tracking/), [Sage Intacct Construction](/blog/sage-intacct-construction-coi-tracking/) and [Procore](/blog/procore-coi-tracking/).

## Can Viewpoint Vista track contractor insurance certificates?

Yes. Viewpoint Vista COI tracking runs through compliance codes, not a separate insurance module. Trimble's [HQ Compliance Codes page](https://help.trimble.com/en/vista/vista/administration/headquarters/compliance-setup/hq-compliance-codes-form) says "compliance codes are used to define the different types of compliance you want to track," and lists Certificate of Insurance as an example. Trimble's subcontract compliance pages add items like lien waivers and certified payroll.

So in Vista, an insurance certificate is a compliance item tied to the vendor, the subcontract or the PO. You can attach the certificate file to the code. What Vista tracks about it is whether it's in compliance, either a yes or no or an expiration date.

## How do compliance codes and compliance groups work for insurance?

Compliance codes work at three levels, and compliance groups bundle them. A code set up on the vendor applies broadly: Trimble's AP vendor compliance pages say "all subcontracts and purchase orders posted to that vendor are affected." A code added to one subcontract applies only to that subcontract. [Compliance groups](https://help.trimble.com/en/vista/vista/administration/headquarters/compliance-setup/about-the-hq-compliance-groups-form) bundle compliance codes by type of work, so "you might require one mix of compliance codes when doing commercial work" and another for federal jobs. Groups attach to a job or project and copy to its subcontracts and POs.

Two details matter for insurance. First, compliance codes come in two types, yes or no, and date. [Tracking Subcontract Compliance](https://help.trimble.com/en/vista/vista/costs-and-contracts/subcontract-ledger/sl-setupmaintenance/sl-setup/tracking-subcontract-compliance) describes a Complied checkbox for the first and an Exp Date for the second. Insurance belongs on date codes. Second, once you post a subcontract, you can't change its assigned compliance groups, so set them up before the subcontract posts.

Table: Viewpoint Vista COI tracking: where insurance sits and what each part does
| Part of Vista | What Trimble's help says | What it means for contractor insurance |
| --- | --- | --- |
| HQ compliance codes | Certificate of Insurance is an example code | Set up one code per policy you track |
| AP vendor compliance | Affects all subcontracts and POs for that vendor | Good for insurance every job needs |
| Subcontract compliance | Codes added to one subcontract | Good for project insurance requirements |
| Compliance groups | Bundle compliance codes by type of work | Attach the right set to every subcontract on a job |
| Verify checkbox | Turns on checking at entry or payment | Without it, insurance is informational only |
| AP Company Parameters | Warning only, or keep out of the payment batch | Your choice decides whether lapses stop payment |
| Limit field | "Informational only" | Vista doesn't compare limits to requirements |

## Does the Verify checkbox hold a payment when insurance expires?

The Verify checkbox can hold a payment, if your company sets it up that way. Trimble's [Compliance Verification page](https://help.trimble.com/en/vista/vista/administration/headquarters/compliance-setup/compliance-verification) says codes with the Verify checkbox on are reviewed when the transaction is entered or considered for payment. Without the Verify checkbox, "compliance will be informational only, and no verification will occur."

What happens next depends on AP Company Parameters. [Initial Setup for Compliance Tracking](https://help.trimble.com/doc/vista/vista/accounting/accounts-payable/vendors/vendor-compliance-tracking/initial-setup-for-compliance-tracking) describes two separate options for subcontracts and POs: "Check compliance on transaction entry, warning only," and "Don't add to Payments batch if 'out of compliance.'" Trimble's [Add Compliance Codes to a Subcontract](https://help.trimble.com/doc/vista/vista/costs-and-contracts/subcontract-ledger/sl-setupmaintenance/sl-setup/add-compliance-codes-to-a-subcontract) page sums it up: the system "either prevents payment to the subcontractor or displays a non-compliance warning."

Even the hold isn't a lock. The setup page says out-of-compliance items "may be added to a batch manually" in AP Payments Posting. Decide who can do that and how they record why.

## How does Vista use the expiration date on an insurance code?

Vista compares the expiration date on a date-type code with the invoice date. The [AP vendor compliance field definitions](https://help.trimble.com/doc/vista/vista/accounting/accounts-payable/vendors/ap-vendor-forms/ap-vendor-compliance-form/field-definitions-ap-vendor-compliance-form) say: "If an invoice date is later than this date, it is considered out of compliance." For subcontracts, Vista reviews compliance codes in the AP Payment Preview with Compliance report and in SL Worksheet, where items out of compliance show a warning in red.

That check is useful, and it's late. It catches a lapse when an invoice arrives dated after the expiration date. The Vista compliance pages we read describe no reminder ahead of the expiration date, so the renewal chase stays with your team. Our post on [contractor insurance expirations](/blog/contractor-insurance-expirations/) covers how far ahead to start.

One more reason to use a code per policy: a single Certificate of Insurance code has one expiration date, while general liability, auto, umbrella and workers' comp often renew on different dates.

## What does Vista record about insurance during prequalification?

Vista records insurance during prequalification as data for evaluating a contractor, not as a check. The [PC Pre-Qualification Info form](https://help.trimble.com/doc/vista/vista/costs-and-contracts/pre-construction/pc-potential-projects/subcontractor-prequalification/about-the-pc-pre-qualification-info-form) has an Insurance tab for the agency or broker, workers' comp and employers liability, and professional liability, and a Liability tab for general liability, excess and auto, with carrier, policy details and current and maximum amounts.

Prequalification ends with the Qualify button, which marks the vendor qualified and activates it in AP Vendors. The prequalification page doesn't describe insurance expiration dates or say that these amounts carry over to compliance codes. Prequalification tells you a contractor can carry the coverage; the compliance codes on the subcontract are what Vista checks at pay time.

## What doesn't Viewpoint Vista COI tracking check?

Viewpoint Vista COI tracking, as Trimble's help pages describe it, checks dates and yes or no flags. It doesn't check what the certificate says. The subcontract compliance limit field is "informational only; the system does not use it elsewhere," and none of the compliance pages name fields for additional insured status, waiver of subrogation, primary and noncontributory wording or endorsements.

That gap matters because a current certificate can still miss the contract. The project requirements may call for $2 million per occurrence or an [additional insured endorsement](/blog/additional-insured-endorsement/) that covers completed operations, and an unexpired COI can fall short of both. Checking that takes the [project's insurance requirements](/blog/project-insurance-requirements/) next to the certificate and endorsements, line by line. Our [guide to checking a contractor COI](/blog/how-to-check-a-contractor-coi/) walks through it.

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

### Does Vista read the limits or endorsements on a COI?

No, not according to Trimble's help pages. The subcontract compliance form has a limit field Trimble suggests for bond and insurance limits, but says it's informational only and the system doesn't use it elsewhere. None of the compliance pages name fields for additional insured status, waiver of subrogation or endorsements, so a person still reads those.

### Can Vista remind a contractor before insurance expires?

Trimble's Vista compliance pages don't describe a reminder. They describe a check: a date-type code is out of compliance when the invoice date is later than the expiration date, and Vista warns or holds the payment then. That's after the policy has lapsed. Plan your own renewal chase 30 to 60 days ahead.

### Should insurance be one compliance code or several?

Several. One Certificate of Insurance code gives you one expiration date, but general liability, auto, umbrella and workers' comp often renew on different dates. A separate code for each policy, with its own expiration date, means Vista flags the first lapse instead of the last. Trimble's help suggests separate codes for PO, subcontract and other invoices too.

### Can someone pay a contractor whose insurance is out of compliance?

Yes. Even with the hold setting on, Trimble's help says out-of-compliance items may be added to a batch manually in the AP Payments Posting form. That's useful for exceptions, but it means the hold is a default, not a lock. Decide who's allowed to add those items and how the reason gets recorded.

### Do vendor compliance codes apply to every job?

Codes set up on the vendor do. Trimble's help says that with vendor compliance, all subcontracts and purchase orders posted to that vendor are affected. Codes added to one subcontract apply only there, and compliance groups attach a set of codes to a job's subcontracts and POs. Project-specific insurance requirements belong at the subcontract or group level.

### What should a Vista user ask Trimble about insurance?

Ask which AP Company Parameters setting your company uses, warn or hold, and who can add held items to a payment batch. Ask how to see every contractor whose insurance codes expire in the next 60 days. And ask whether the PC Pre-Qualification insurance data carries over to the compliance codes on the subcontract.

## Sources

1. [HQ Compliance Codes Form](https://help.trimble.com/en/vista/vista/administration/headquarters/compliance-setup/hq-compliance-codes-form), Trimble (Vista help), checked Dec 31, 2026
2. [Compliance Verification](https://help.trimble.com/en/vista/vista/administration/headquarters/compliance-setup/compliance-verification), Trimble (Vista help), checked Dec 31, 2026
3. [Tracking Subcontract Compliance](https://help.trimble.com/en/vista/vista/costs-and-contracts/subcontract-ledger/sl-setupmaintenance/sl-setup/tracking-subcontract-compliance), Trimble (Vista help), checked Dec 31, 2026
4. [Add Compliance Codes to a Subcontract](https://help.trimble.com/doc/vista/vista/costs-and-contracts/subcontract-ledger/sl-setupmaintenance/sl-setup/add-compliance-codes-to-a-subcontract), Trimble (Vista help), checked Dec 31, 2026
5. [Field Definitions: AP Vendor Compliance Form](https://help.trimble.com/doc/vista/vista/accounting/accounts-payable/vendors/ap-vendor-forms/ap-vendor-compliance-form/field-definitions-ap-vendor-compliance-form), Trimble (Vista help), checked Dec 31, 2026
6. [Initial Setup for Compliance Tracking](https://help.trimble.com/doc/vista/vista/accounting/accounts-payable/vendors/vendor-compliance-tracking/initial-setup-for-compliance-tracking), Trimble (Vista help), checked Dec 31, 2026
7. [About the HQ Compliance Groups Form](https://help.trimble.com/en/vista/vista/administration/headquarters/compliance-setup/about-the-hq-compliance-groups-form), Trimble (Vista help), checked Dec 31, 2026
8. [About the PC Pre-Qualification Info Form](https://help.trimble.com/doc/vista/vista/costs-and-contracts/pre-construction/pc-potential-projects/subcontractor-prequalification/about-the-pc-pre-qualification-info-form), Trimble (Vista help), checked Dec 31, 2026

General information, not legal or insurance advice. Forsured is a software company, not a law firm or a licensed insurance agency. Confirm anything you'll rely on with your broker or attorney.

---
Forsured: construction insurance compliance software. https://forsured.ai · hello@forsured.ai
