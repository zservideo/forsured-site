# CMiC COI tracking: where contractor insurance lives in CMiC and what it checks

> CMiC COI tracking runs through compliance codes in Accounts Payable and Subcontract Management. The GC defines codes, marks insurance codes Date Sensitive, and records each vendor's carrier, certificate number, amount and coverage dates. When coverage ends, CMiC puts vouchers on compliance hold and stops checks. CMiC's docs describe dates and status, not reading endorsements.

Published Dec 10, 2026 by Forsured. Tech stack. Source: https://forsured.ai/blog/cmic-coi-tracking/

![CMiC COI tracking, mapped: compliance codes set the rules, lower levels override higher ones, Date Sensitive codes track coverage dates, expired coverage holds vouchers, and endorsements are read by a person](https://forsured.ai/blog/cmic-coi-tracking/hero.png)

## The short version

- CMiC COI tracking lives in compliance codes. The GC defines them at the system level, assigns them down to vendor class, vendor, company and job, and marks insurance codes Date Sensitive so CMiC checks the coverage start and end dates.
- When a Date Sensitive code is out of date, CMiC puts vouchers on compliance hold, and CMiC's docs say vouchers can't be created and checks can't be printed for that vendor. CMiC stores one amount per code and doesn't describe reading endorsements, so a person still checks the certificate against the project requirements.

This is the fourth post in our "What's in your stack" series, where we take one tool general contractors run every day and show where contractor insurance and COI data sits in it. So far we've covered [Procore](/blog/procore-coi-tracking/), [Autodesk Construction Cloud](/blog/autodesk-construction-cloud-coi-tracking/) and [Oracle Textura](/blog/oracle-textura-coi-tracking/). This time it's CMiC COI tracking.

CMiC is a construction ERP, so its insurance tracking sits next to the money: Accounts Payable vouchers, subcontracts and checks. Every CMiC detail below comes from CMiC's own Knowledge Base (R12, Patch 22) and website, checked on Dec 10, 2026. Check the linked page before you change a setup.

## Can CMiC track certificates of insurance?

Yes, CMiC COI tracking runs through compliance codes. CMiC's [Vendor Compliance Setup](https://docs.cmicglobal.com/portal/Content/E_Reference_Material/AP_-_Accounts_Payable/Reference/Setup/Vendor_Compliance_Setup.htm) page says the codes are used to "ensure compliance with payment terms before a payment can be made against a Subcontract or a Purchase Order." An insurance certificate is one kind of compliance code, alongside others a GC might require before paying.

The tracking is about payment. CMiC's [Enter Subcontract/Change Order](https://docs.cmicglobal.com/portal/Content/E_Reference_Material/SC_-_Subcontract_Management/Reference/Contracts/Enter_SC_CO.htm) page says compliance codes on a subcontract "have no impact on the Subcontract" itself. They "only affect the ability to make payments against the corresponding Vouchers in the Accounts Payable module."

## How do CMiC compliance codes work?

CMiC compliance codes are defined once and then assigned down a ladder. "Vendor compliance codes are defined at the system level," CMiC says, on the Compliance Codes Maintenance screen. Each code carries flags, including Date Sensitive, Default Compliant and automatic assignment to subcontracts, purchase orders or jobs.

Codes can then be set at five levels: the master code, the vendor class, the vendor at the system level, the vendor by company, and the job. CMiC describes "lower level versions of the compliance codes overriding higher level versions." That lets a GC set a standard and change it for one job, which matters when [project insurance requirements](/blog/project-insurance-requirements/) differ from job to job.

Two details catch teams out. Defaults apply only to new subcontracts and purchase orders unless someone uses Apply Changes or Add to Contracts. And Compliance Security Groups mean "only the users belonging to the group will have access to the compliance code."

Table: CMiC COI tracking, setting by setting: what each one does and where it lives
| Setting | What it does | Where it lives |
| --- | --- | --- |
| Compliance code | Names a requirement, such as general liability insurance | Compliance Codes Maintenance (system level) |
| Date Sensitive flag | Makes CMiC check the coverage start and end dates | On the compliance code |
| Assignment level | Sets the code for a vendor class, vendor, company or job; lower levels override | Vendor and job compliance screens |
| Update Date Sensitive Compliance | Chooses whether the invoice date or the system date is checked | Voucher tab of the AP Control File |
| Nightly update | Rechecks all posted vouchers each night | Job queue and System Options, Financials tab |
| Advance Payment Compliance | Blocks request for payment posting until the code is compliant | SC Control File |
| Joint Check code | Enforces joint checks and holds payments | SC Control File |

## What insurance details does CMiC store, and where is the coverage end date?

CMiC stores insurance details on each vendor's compliance record. The fields CMiC describes are Insurance Company, picked from an insurance and bonding company list; Certificate #, for the "certificate/policy number"; Certificate Location; Amount; and Coverage Start Date and coverage end date, which are required when the code is Date Sensitive. A Compliant box and a system-set Date Compliant sit alongside them.

The coverage end date does two jobs. It drives the hold described below, and CMiC says "The coverage end date will be used to warn the user if this date is approaching." The page doesn't say how that warning appears. CMiC's own [article on insurance certificates](https://cmicglobal.com/resources/article/Everything-You-Want-to-Know-About-Insurance-Certificates-and%20Risk-Transfer-Requirements-for-Subcontractors) says it supports automated reminders for renewals.

Note what's missing: there's one Amount per code, not separate per occurrence and aggregate limits, and no fields for endorsements. Our post on [monitoring contractor insurance expirations](/blog/contractor-insurance-expirations/) explains why each policy line's own coverage end date matters, so set up one code per line you require.

## What happens when a Date Sensitive code expires, and what is a compliance hold?

When a Date Sensitive code expires, CMiC holds payment. A voucher is date compliant if its invoice date, or the system date, falls inside the coverage dates. If not, CMiC says "A voucher is automatically assigned the compliance hold payment status when it is posted." The status is Compliance Hold (C).

The vendor-level effect is stronger. "If the vendor allows the insurance coverage to expire" on a Date Sensitive code, CMiC says "vouchers can't be created for the vendor, and checks to the vendor can't be printed." A nightly backend utility can recheck all posted vouchers, so a compliance hold can land after posting if coverage lapses in the meantime. It needs the SC Daily Compliance update job and the Automatically Update Compliances option turned on.

Subcontract settings add more gates. The [SC Control File](https://docs.cmicglobal.com/portal/Content/E_Reference_Material/SC_-_Subcontract_Management/Reference/Setup/SC_Control.htm) can require an Advance Payment Compliance code, and then "the program validates that the code is fully compliant before posting is allowed." A Hold Final Payment Only flag applies a code only to the final payment.

## Where do prequalification and contractor uploads fit in CMiC COI tracking?

Prequalification and contractor uploads sit in a separate module from the compliance codes. CMiC's [Subcontractor Prequalification](https://docs.cmicglobal.com/portal/Content/E_Reference_Material/PRQ_-_Subcontractor_Prequalification/Reference/Subcontract_Preq/Subcontractor_Prequal_Screen.htm) screen has an Insurance tab where "Users may record the insurance broker's name, GL expiration date, and other insurance related information." Its Attachments tab says "A subcontractor may attach an unlimited number of documents through subcontractor self-service."

That prequalification record doesn't feed the compliance hold on its own. The hold reads the compliance code records on the vendor and subcontract. In [CMiC Field](https://docs.cmicglobal.com/portal/Content/E_Reference_Material/CMiC_Field/Reference/Budget___Cost_Management/Subcontracts.htm), the subcontract shows the compliance grid and a read-only Compliant box. CMiC says document reference details there "are for reference purposes only and do not impact whether the codes" are compliant.

## What doesn't CMiC check on a contractor COI?

CMiC doesn't describe checking what the certificate says. Every page we read has a person, or a spreadsheet import, putting dates and an amount into CMiC. None mentions reading additional insured forms, primary and noncontributory wording, waiver of subrogation or completed operations, and none describes reading a certificate file. A code marked compliant means someone entered dates that cover today and the box is checked.

That makes CMiC COI tracking a strong payment gate and a weak coverage check. Before marking a code compliant, read the certificate and endorsements against the project requirements, line by line, as our [guide to checking a contractor COI](/blog/how-to-check-a-contractor-coi/) shows. Record what you checked in the code's notes.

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

### Does CMiC read the limits or endorsements on a COI?

CMiC's docs don't describe it. Each compliance record holds an insurance company, a certificate number, a certificate location, one amount, and coverage start and end dates, entered by a user or imported from a spreadsheet. Nothing in the pages we read covers additional insured forms, waiver of subrogation or completed operations, so a person still reads those.

### Can CMiC warn before a certificate expires?

CMiC's vendor compliance page says the coverage end date will be used to warn the user if this date is approaching. It doesn't describe how the warning appears. CMiC's own article on insurance certificates says it supports automated reminders for renewals. Ask CMiC how that's set up in your version before you rely on it.

### Can CMiC compliance codes differ by job?

Yes. Codes can be assigned at the master, vendor class, vendor, vendor by company and job levels, and CMiC says lower level versions override higher ones. Defaults apply to new subcontracts and purchase orders, so use Apply Changes or Add to Contracts when you need a change to reach contracts that already exist.

### Can I import insurance records into CMiC?

Yes. CMiC's Enter Subcontract page describes an import that brings insurance compliance records into subcontracts from a CSV template, or by copying and pasting from Excel. That moves data your team already has into CMiC. It doesn't read the certificate itself, so someone still has to pull the dates and amounts from each document.

### Can someone override a compliance hold in CMiC?

CMiC lets users change a code's status between compliant and non-compliant on the subcontract's compliance screen, with notes and a history of updates. Compliance Security Groups limit which users can work with a given code. Decide who on your team may mark insurance compliant, and have them record why.

### How much does CMiC cost?

CMiC's pricing page doesn't list prices. It offers a quote form and says a CMiC expert will contact you within two business days. Ask whether compliance features in Accounts Payable and Subcontract Management are part of your license and what setup they need.

## Sources

1. [Accounts Payable - Vendor Compliance Setup](https://docs.cmicglobal.com/portal/Content/E_Reference_Material/AP_-_Accounts_Payable/Reference/Setup/Vendor_Compliance_Setup.htm), CMiC Knowledge Base, R12 Patch 22; checked Dec 10, 2026
2. [Subcontract Management - Control (SC Control File)](https://docs.cmicglobal.com/portal/Content/E_Reference_Material/SC_-_Subcontract_Management/Reference/Setup/SC_Control.htm), CMiC Knowledge Base, R12 Patch 22; checked Dec 10, 2026
3. [Subcontract Management - Enter Subcontract/Change Order](https://docs.cmicglobal.com/portal/Content/E_Reference_Material/SC_-_Subcontract_Management/Reference/Contracts/Enter_SC_CO.htm), CMiC Knowledge Base, R12 Patch 22; checked Dec 10, 2026
4. [Subcontractor Prequalification - Subcontractors](https://docs.cmicglobal.com/portal/Content/E_Reference_Material/PRQ_-_Subcontractor_Prequalification/Reference/Subcontract_Preq/Subcontractor_Prequal_Screen.htm), CMiC Knowledge Base, R12 Patch 22; checked Dec 10, 2026
5. [CMiC Field - Subcontracts](https://docs.cmicglobal.com/portal/Content/E_Reference_Material/CMiC_Field/Reference/Budget___Cost_Management/Subcontracts.htm), CMiC Knowledge Base, R12 Patch 22; checked Dec 10, 2026
6. [Everything You Want to Know About Insurance Certificates and Risk Transfer Requirements for Subcontractors](https://cmicglobal.com/resources/article/Everything-You-Want-to-Know-About-Insurance-Certificates-and%20Risk-Transfer-Requirements-for-Subcontractors), CMiC, updated Dec 16, 2025; checked Dec 10, 2026
7. [Get a Quote](https://cmicglobal.com/pricing), CMiC, checked Dec 10, 2026

General information, not legal or insurance advice. Forsured is a software company, not a law firm or a licensed insurance agency. Confirm anything you'll rely on with your broker or attorney.

---
Forsured: construction insurance compliance software. https://forsured.ai · hello@forsured.ai
