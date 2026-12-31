# Oracle Textura COI tracking: where contractor insurance lives in Textura Payment Management and what it checks

> Oracle Textura COI tracking runs through document requirements in Textura Payment Management. The GC sets a requirement, such as an insurance certificate, chooses whether it withholds payment and how expiration is tracked, and Textura holds the invoice when it's out of compliance. Oracle's docs describe tracking the document and its dates, not reading the coverage inside it.

Published Dec 3, 2026 by Forsured. Tech stack. Source: https://forsured.ai/blog/oracle-textura-coi-tracking/

![Oracle Textura COI tracking, mapped: the GC sets document requirements, Withhold Payments or Advise Only, three ways to track expiration, holds that apply when an invoice is approved, and coverage read by a person](https://forsured.ai/blog/oracle-textura-coi-tracking/hero.png)

## The short version

- Oracle Textura COI tracking lives in document requirements in Textura Payment Management. The GC sets a requirement such as an insurance certificate, picks Withhold Payments or Advise Only, and picks how expiration is tracked. With Withhold Payments, Textura holds payment when the GC approves an invoice from a contractor that's out of compliance.
- Oracle's help pages describe document status, document dates and expiration dates. They don't describe reading limits, additional insured forms or other endorsements, so someone still checks what the certificate says against the project requirements.

This is the third post in our "What's in your stack" series, where we take one tool general contractors run every day and show where contractor insurance and COI data sits in it. So far we've covered [Procore](/blog/procore-coi-tracking/) and [Autodesk Construction Cloud](/blog/autodesk-construction-cloud-coi-tracking/). This time it's Oracle Textura COI tracking.

[Oracle Textura Payment Management](https://www.oracle.com/applications/primavera/products/textura-payment-management/) is a payment tool first. Oracle's product page says it can "automate payment holds for lien waiver or compliance deficiencies." That makes it one of the few tools in a GC's stack where a missing certificate of insurance can stop money from moving on its own.

Every Oracle detail below comes from Oracle's product page and North America help pages, checked on Dec 3, 2026. Check the linked page before you change a setup.

## Can Oracle Textura track certificates of insurance?

Yes, Oracle Textura COI tracking runs through document requirements in Textura Payment Management. Oracle's [Compliance Management](https://docs.oracle.com/cd/E97085_01/TPMhelp/en/North_America/10304791.htm) page says "General Contractors set up document requirements on the system for three reasons": so contractors can see what's required, to apply payment holds automatically, and to send messages automatically. A Compliance Manager tracks compliance on each project.

Document requirements come in three kinds. Standard requirements apply once for the contract and may expire, and Oracle's [Customer Hub](https://www.oracle.com/ce-help/textura-na/textura-subcontractor-onboarding/textura_sub_compliance/) names insurance as the example. Periodic requirements recur, weekly, monthly or per draw. Conditional requirements start when something happens, such as a percent complete or a contract value change. An insurance certificate is usually a standard requirement.

## How do Textura document requirements handle insurance expiration?

Textura document requirements handle insurance expiration with one of three settings, chosen when the requirement is set up. Oracle's [Standard Tab Fields Overview](https://docs.oracle.com/cd/E97085_01/TPMhelp/en/North_America/10309979.htm) lists them:

- **Do Not Track Expiration.** For documents that don't expire.
- **Track Expiration Against Period To Date.** Holds a draw only if the document expired before the end of that draw's period.
- **Track Expiration Against Current Date.** Holds payment once the document expires, whatever period the draw covers.

Oracle's example: a document expires Sept 15 and the draw period ends Aug 31. Against Period To Date, the payment isn't held, because the certificate was in force for the whole period billed. Against Current Date, it is. For insurance, that choice decides whether a GC can pay for August work after the policy has lapsed in September.

The same page sets two more things that matter for insurance. Enforcement is either Withhold Payments, "Hold payment if the document is not in compliance," or Advise Only, which sends a notice without a hold. And the Applies to Sub-Tiers setting "requires Subcontractors and Sub-Tiers (all levels) to submit the document." Oracle also notes the default status, Not Received or Not Tracking, can't be changed once the requirement is saved.

## When do Textura payment holds apply, and how are they released?

Textura payment holds apply when the GC approves an invoice. Oracle's [payment holds overview](https://docs.oracle.com/cd/E97085_01/TPMhelp/en/North_America/10303145.htm) says that if a required document uses Withhold Payments, "the application automatically holds payments from non-compliant Subcontractors," and that "the application applies holds when you approve an invoice."

Payment holds come off in two ways:

1. **Update the document status.** When the certificate arrives, the GC marks it on the Edit Document Status page, which releases the hold.
2. **Override.** On the Manage Payments page, a GC can override the hold. After that, Oracle says the application "will no longer automatically place holds for that draw."

If an organization requires it, only users with the Disburser role see the Release button. That's worth turning on if you want payment holds for missing insurance to stick, so a project manager under schedule pressure can't release them alone.

## What does a contractor see in Textura Payment Management?

A contractor in Textura Payment Management sees each document requirement with its name, status, expiration date and instructions, color coded. The Customer Hub page says red means non-compliant or missing, yellow means "compliant but expiring soon," green means compliant and gray means not applicable. Missing items in red "result in a hold," the contractor gets an email when a hold is placed, and the draw shows as Held.

Contractors can submit documents in Textura only if the GC allows electronic submission. Oracle's [assistant for Textura](https://docs.oracle.com/cd/E97085_01/TPMhelp/en/North_America/10329511.htm) can help them: a contractor can ask "What compliance document am I missing to release the payment hold?" and upload the file from the chat. Oracle says the GC still has to review and approve the document before the status changes.

Table: Where contractor insurance lives in Oracle Textura Payment Management
| Where | Who sets or sees it | What it holds | Can it hold payment? |
| --- | --- | --- | --- |
| Standard document requirement | The GC sets it per requirement | Name, enforcement, expiration tracking, sub-tier setting, default status | Yes, with Withhold Payments |
| Edit Document Status page | The GC's compliance team | Status, document date and expiration date | Releases a hold when updated |
| Manage Payments page | The GC | Holds on each draw | Override stops automatic holds for that draw |
| Contractor compliance view | The contractor | Status, expiration date, color code, instructions | Shows the draw as Held |

## What doesn't Oracle Textura COI tracking check?

Oracle Textura COI tracking checks that a document is received and current. The [Edit Document Status page](https://docs.oracle.com/cd/E97085_01/TPMhelp/en/North_America/10310038.htm) lists the status values, Not Received, Received, Not Tracking, Not Applicable and Final, and says the document date is separate from the expiration date, "which Textura uses to determine whether a requirement is current, aging, or expired." Those dates are entered by the GC's team.

None of the Oracle pages we read describe reading the certificate, pulling limits from it, or checking the endorsements behind it. They don't mention additional insured forms, waiver of subrogation, primary and noncontributory wording or completed operations. Those are where the [most common contractor COI gaps](/blog/common-contractor-coi-gaps/) sit. A certificate can be Received and current in Textura while the umbrella limit is below the project requirements, or the additional insured endorsement covers ongoing operations only.

So the expiration date Textura tracks is the date someone typed in from the certificate, and the Received status means someone accepted the document. Our guide to [endorsement review](/blog/coi-tracking-software-endorsement-review/) explains why the form decides coverage, and [how to check a contractor COI](/blog/how-to-check-a-contractor-coi/) walks through each line a person still has to read before marking it Received.

## Where does contractor insurance and COI data sit in Oracle Textura?

Contractor insurance and COI data in Oracle Textura sits in document requirements in Textura Payment Management: a status, a document date and an expiration date for each contractor, tied to payment holds that apply when an invoice is approved. The certificate is a document. The dates are fields. The coverage inside it isn't checked by anything in Oracle's docs.

That makes Oracle Textura COI tracking a strong place to enforce that a current certificate is on file before money moves, with payment holds a project manager can't quietly skip if you limit release to the Disburser role. It isn't, by itself, a reviewer of what the certificate and endorsements say. Teams fill that gap with a person on the risk or compliance team, or with a separate tool. If you're weighing tools, use our [COI tracking software checklist](/blog/coi-tracking-software-checklist/). Oracle's product page doesn't list prices and says organizations "pay as they deploy the solution across active projects," so ask your Oracle rep.

Forsured checks every contractor COI and endorsement against your project requirements, flags coverage gaps, brings the broker into the fix and keeps watching after approval.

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

### Can Oracle Textura track certificates of insurance?

Yes. Oracle's Customer Hub says contractors can view the status of compliance documents in Textura, such as insurance certificates, and that requirements like insurance apply once for the contract and may expire. The GC sets these up as document requirements in Textura Payment Management, with a Compliance Manager tracking compliance on each project.

### Can Textura hold a payment for an expired certificate of insurance?

Yes, if the requirement is set to Withhold Payments and expiration is tracked. Oracle says Textura applies holds when the GC approves an invoice. Track Expiration Against Current Date holds payment once the document expires. Track Expiration Against Period To Date holds only draws whose period ends after the expiration date. Advise Only sends a notice without a hold.

### Does Textura read the limits or endorsements on a COI?

Oracle's help pages don't describe it. They cover document status, a document date and an expiration date, entered and updated on the Edit Document Status page. Nothing in the pages we read mentions limits, additional insured forms, waiver of subrogation or completed operations, so a person still reads the certificate and endorsements against the project requirements.

### Can Textura require insurance from lower-tier contractors?

Yes. A standard document requirement has an Applies to Sub-Tiers setting, which Oracle says requires contractors and their sub-tiers, at all levels, to submit the document. Oracle also warns that a payment hold may be applied to the prime contractor when a sub-tier's due-on-site date is missing, so set up lower-tier requirements with care.

### What does the Oracle assistant for Textura do with compliance documents?

It helps contractors find and upload them. Oracle's example prompt is "What compliance document am I missing to release the payment hold?" The assistant lists the documents the contractor can submit and offers an upload button. Oracle says the general contractor still has to review and approve the document before the compliance status changes.

### How much does Oracle Textura Payment Management cost?

Oracle's product page doesn't list prices. It says organizations pay as they deploy the solution across active projects, that integrations come at no extra charge, and that Payment Accelerator is an optional feature. Ask your Oracle rep how pricing works for your project volume and whether compliance features need extra setup.

## Sources

1. [Oracle Textura Payment Management](https://www.oracle.com/applications/primavera/products/textura-payment-management/), Oracle, updated Aug 11, 2026; checked Dec 3, 2026
2. [Compliance Management](https://docs.oracle.com/cd/E97085_01/TPMhelp/en/North_America/10304791.htm), Oracle Help Center, Nov 30, 2026; checked Dec 3, 2026
3. [Standard Tab Fields Overview](https://docs.oracle.com/cd/E97085_01/TPMhelp/en/North_America/10309979.htm), Oracle Help Center, Nov 30, 2026; checked Dec 3, 2026
4. [Document Compliance Payment Holds Overview](https://docs.oracle.com/cd/E97085_01/TPMhelp/en/North_America/10303145.htm), Oracle Help Center, Nov 30, 2026; checked Dec 3, 2026
5. [Updating Document Compliance Status from the Edit Document Status Page](https://docs.oracle.com/cd/E97085_01/TPMhelp/en/North_America/10310038.htm), Oracle Help Center, Aug 31, 2026; checked Dec 3, 2026
6. [Managing compliance](https://www.oracle.com/ce-help/textura-na/textura-subcontractor-onboarding/textura_sub_compliance/), Oracle Customer Hub, checked Dec 3, 2026
7. [Tracking Compliance Documents with the Oracle assistant for Textura](https://docs.oracle.com/cd/E97085_01/TPMhelp/en/North_America/10329511.htm), Oracle Help Center, Oct 24, 2026; checked Dec 3, 2026

General information, not legal or insurance advice. Forsured is a software company, not a law firm or a licensed insurance agency. Confirm anything you'll rely on with your broker or attorney.

---
Forsured: construction insurance compliance software. https://forsured.ai · hello@forsured.ai
