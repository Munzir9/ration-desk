# Spec: Give monthly ration

- Feature: 03 Distribution day
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
On distribution day the volunteer hands ration to a family. The desk must decide
who may get it, give the package for the family size, take it out of the stock
and put a slip number on every ration. This stops a family collecting twice and
it is the base for the monthly report.

## 2. User stories
- As a volunteer, I want to give a family its ration and see exactly what is in the package, so that the family gets the right amount.
- As a volunteer, I want a family that is not registered, is not eligible or already got ration this month to be refused with a clear message, so that nobody gets ration wrongly or twice.
- As a volunteer, I want the stock to go down by itself when I give ration, so that the count in the store stays right without extra work.
- As a volunteer, I want a slip number on every ration, so that we can show a family was served and count the rations.
- As a volunteer, I want the slip to show who collected the ration, so that we know when a neighbour or relative collected it for a family.

## 3. Rules
One family gets ration at a time, and the volunteer gives the date of the ration.
A date is written like 2026-12-14 (year, month, day) and a month like 2026-12.

- R16: Ration is given only to a family whose status is eligible. A family whose status is review is refused, and a family whose status is not eligible is refused, both with the message "This family is not eligible for ration". This version has no way to approve or change a review family, so a review family can never get ration.
- R17: A CNIC that is not registered is refused with the message "This CNIC is not registered". Nothing is given and nothing is saved.
- R18: A family gets ration only once in a calendar month. A month is the year and the month together: 31 December and 1 January are two different months, and the same month in another year is a different month. A second try in the same month is refused with the message "This family already received ration this month".
- R19: A family gets the package for its size, from R13: Small for 1 to 4 members (flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg) and Large for 5 or more members (flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg). All five items are checked before anything is given. If any one of the five is not enough for the package, the whole ration is refused with the message "Not enough stock for this ration" and nothing changes: no stock is taken, no slip number is used, and the family is not recorded as served.
- R20: Giving ration takes the package amounts out of the stock, one for one, for each of the five items. The new stock is the old stock minus the package. Stock never goes below 0, and only a ration that passes every check changes it.
- R21: Every ration given gets a slip number. It is a plain number: the first ration of the desk is 1, and every ration after that is one more than the last. A refused try does not use a slip number, and a slip number is never used twice. The slip shows the slip number, the family's name, the CNIC masked as in R9 (like 42101-*******-1), the area, the date, the package size (Small or Large), the five amounts and the collector line from R27 ("Collected by: <name>").
- R27: Giving ration takes one more optional input, collectedBy, the name of the person who collects the ration. The old two-input call (without collectedBy) still works. If collectedBy is not given, the collector is the name of the head of the family. If collectedBy is given, it must not be empty or only spaces; if it is empty or only spaces, the ration is refused with the message "Collector name cannot be empty" and nothing changes: stock, slip numbers, saved rations and the family's record stay the same. This check runs first, before every other check, including "the CNIC is not registered". The slip shows one more line: "Collected by: <name>", where <name> is collectedBy when it is given, or the name of the head of the family when it is not given. The package, the monthly limit, the stock rules, the report and the CSV do not change.

When more than one check fails, the checks run in this order and only the first
failure is shown: (1) the collector name is not empty when collectedBy is given,
(2) the CNIC is not registered, (3) the family is not eligible,
(4) the family already got ration this month, (5) there is not enough stock.

None of the refusal messages contains the full CNIC (R9).

## 4. Acceptance criteria
Stock is always written in the order flour, rice, sugar, oil, daal. The families
used below: Fatima Bibi (CNIC 42101-1234567-1, phone 03001234567, Orangi, 4
members, income 16000, status eligible, Small package), Ayesha Khan (CNIC
42101-1234567-2, phone 03001234568, Naya Nazimabad, 5 members, income 20000,
status eligible, Large package), Bilal Ahmed (CNIC 42101-1234567-3, phone
03001234569, Korangi, 4 members, income 32004, status review), Sana Malik (CNIC
42101-1234567-4, phone 03001234570, Lyari, 4 members, income 48004, status not
eligible) and Imran Shah (CNIC 42101-1234567-5, phone 03001234571, Malir, 4
members, income 32000, exactly Rs 8,000 per person, status eligible). Full stock
means flour 100 kg, rice 50 kg, sugar 20 kg, oil 20 litres, daal 20 kg.

- R16-a: Given Bilal Ahmed (status review) is registered and the stock is full, when a ration is given to 42101-1234567-3 on 2026-12-14, then it is refused with "This family is not eligible for ration", and nothing changes: the stock stays flour 100 kg, rice 50 kg, sugar 20 kg, oil 20 litres, daal 20 kg, no slip number is used, and the family's record stays unchanged.
- R16-b: Given Sana Malik (status not eligible) is registered and the stock is full, when a ration is given to 42101-1234567-4 on 2026-12-14, then it is refused with "This family is not eligible for ration", and nothing changes: the stock stays flour 100 kg, rice 50 kg, sugar 20 kg, oil 20 litres, daal 20 kg, no slip number is used, and the family's record stays unchanged.
- R16-c: Given Bilal Ahmed (status review) is registered and every item's stock is 0, when a ration is given to 42101-1234567-3 on 2026-12-14, then it is refused with "This family is not eligible for ration" (second check) and not "Not enough stock for this ration" (fourth check), and nothing changes: the stock stays flour 0 kg, rice 0 kg, sugar 0 kg, oil 0 litres, daal 0 kg, no slip number is used, and the family's record stays unchanged.
- R16-d: Given Imran Shah (status eligible, exactly Rs 8,000 per person) is registered and the stock is full, when a ration is given to 42101-1234567-5 on 2026-12-10, then it is accepted with slip number 1 and the Small package (flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg), and the stock becomes flour 90 kg, rice 45 kg, sugar 18 kg, oil 18 litres, daal 18 kg.

- R17-a: Given no family with CNIC 42101-1234567-9 is registered and the stock is full, when a ration is given to 42101-1234567-9 on 2026-12-14, then it is refused with "This CNIC is not registered", and nothing changes: the stock stays flour 100 kg, rice 50 kg, sugar 20 kg, oil 20 litres, daal 20 kg, no slip number is used, and no family record is added or changed.
- R17-b: Given no family with CNIC 42101-1234567-9 is registered and every item's stock is 0, when a ration is given to 42101-1234567-9 on 2026-12-14, then it is refused with "This CNIC is not registered" (first check) and not "Not enough stock for this ration", and nothing changes: the stock stays flour 0 kg, rice 0 kg, sugar 0 kg, oil 0 litres, daal 0 kg, no slip number is used, and no family record is added or changed.

- R18-a: Given Fatima Bibi got ration on 2026-12-05 (slip 1) and the stock is now flour 90 kg, rice 45 kg, sugar 18 kg, oil 18 litres, daal 18 kg, when a ration is given to her on 2026-12-20, then it is refused with "This family already received ration this month", and nothing changes: the stock stays flour 90 kg, rice 45 kg, sugar 18 kg, oil 18 litres, daal 18 kg, no slip number is used, and the family's record stays unchanged.
- R18-b: Given Fatima Bibi got ration on 2026-12-31 (slip 1) and the stock is now flour 90 kg, rice 45 kg, sugar 18 kg, oil 18 litres, daal 18 kg, when a ration is given to her on 2027-01-01, then it is accepted with slip number 2 and the stock becomes flour 80 kg, rice 40 kg, sugar 16 kg, oil 16 litres, daal 16 kg.
- R18-c: Given Fatima Bibi got ration on 2026-11-30 (slip 1) and the stock is now flour 90 kg, rice 45 kg, sugar 18 kg, oil 18 litres, daal 18 kg, when a ration is given to her on 2026-12-01, then it is accepted with slip number 2 and the stock becomes flour 80 kg, rice 40 kg, sugar 16 kg, oil 16 litres, daal 16 kg.
- R18-d: Given Fatima Bibi got ration on 2026-12-05 (slip 1) and the stock is now flour 90 kg, rice 45 kg, sugar 18 kg, oil 18 litres, daal 18 kg, when a ration is given to her on 2027-12-05, then it is accepted with slip number 2 and the stock becomes flour 80 kg, rice 40 kg, sugar 16 kg, oil 16 litres, daal 16 kg.
- R18-e: Given the stock is exactly the Small package (flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg) and Fatima Bibi got ration on 2026-12-05 (slip 1), so every item is now 0, when a ration is given to her on 2026-12-20, then it is refused with "This family already received ration this month" (third check) and not "Not enough stock for this ration" (fourth check), and nothing changes: the stock stays flour 0 kg, rice 0 kg, sugar 0 kg, oil 0 litres, daal 0 kg, no slip number is used, and the family's record stays unchanged.

- R19-a: Given Fatima Bibi (4 members) is registered and the stock is full, when a ration is given to her on 2026-12-05, then it is accepted with the Small package: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.
- R19-b: Given Ayesha Khan (5 members) is registered and the stock is full, when a ration is given to her on 2026-12-05, then it is accepted with the Large package: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg.
- R19-c: Given the stock is exactly the Large package (flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg) and Ayesha Khan (5 members) is registered, when a ration is given to her on 2026-12-05, then it is accepted with slip number 1 and the stock becomes flour 0 kg, rice 0 kg, sugar 0 kg, oil 0 litres, daal 0 kg, and no item is below 0.
- R19-d: Given the stock is flour 9 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg (flour one short for a Small package) and Fatima Bibi is registered, when a ration is given to her on 2026-12-05, then it is refused with "Not enough stock for this ration", and nothing changes: the stock stays flour 9 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg, no slip number is used, and the family's record stays unchanged.
- R19-e: Given the stock is flour 19 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg (flour one short for a Large package, but enough for a Small one) and Ayesha Khan (5 members) is registered, when a ration is given to her on 2026-12-05, then it is refused with "Not enough stock for this ration", and nothing changes: the stock stays flour 19 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg, no slip number is used, and the family's record stays unchanged.
- R19-f: Given the stock is flour 10 kg, rice 5 kg, sugar 1 kg, oil 2 litres, daal 2 kg (sugar one short for a Small package) and Fatima Bibi is registered, when a ration is given to her on 2026-12-05, then it is refused with "Not enough stock for this ration", and nothing changes: the stock stays flour 10 kg, rice 5 kg, sugar 1 kg, oil 2 litres, daal 2 kg, no slip number is used, and the family's record stays unchanged.
- R19-g: Given the stock is flour 9 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg and Fatima Bibi is registered, when a ration is given to her on 2026-12-05 and refused with "Not enough stock for this ration", then nothing changes: the stock stays flour 9 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg, no slip number is used and the family's record stays unchanged, so the family is not counted as served; and when 10 kg of flour is added (the stock is then flour 19 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg) and a ration is given to her on 2026-12-10, then it is accepted with slip number 1, and the stock becomes flour 9 kg, rice 0 kg, sugar 0 kg, oil 0 litres, daal 0 kg.

- R20-a: Given the stock is full, Fatima Bibi (4 members) and Ayesha Khan (5 members) are registered, when Fatima gets ration on 2026-12-05 and Ayesha gets ration on 2026-12-06, then the stock becomes flour 70 kg, rice 35 kg, sugar 14 kg, oil 14 litres, daal 14 kg, and the slips are 1 and 2.
- R20-b: Given the stock is flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg and Fatima Bibi (4 members) is registered, when a ration is given to her on 2026-12-05, then each item goes down by exactly the Small amount and the stock becomes flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.

- R21-a: Given Fatima Bibi (Orangi, 4 members) is registered and the stock is full, when a ration is given to her on 2026-12-05, then the slip shows slip number 1, the name "Fatima Bibi", the CNIC "42101-*******-1", the area "Orangi", the date "2026-12-05", the package "Small", flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg.
- R21-b: Given the stock is full, when Fatima Bibi gets ration on 2026-12-05 and Ayesha Khan gets ration on 2026-12-06, then Fatima's slip number is 1 and Ayesha's slip number is 2.
- R21-c: Given Fatima Bibi got ration on 2026-12-05 (slip 1) and the stock is now flour 90 kg, rice 45 kg, sugar 18 kg, oil 18 litres, daal 18 kg, when a ration is refused for the unregistered CNIC 42101-1234567-9 on 2026-12-06 and Ayesha Khan then gets ration on 2026-12-07, then Ayesha's slip number is 2, not 3.
- R21-d: Given Fatima Bibi (slip 1, 2026-12-05) and Ayesha Khan (slip 2, 2026-12-06) both got ration, when Fatima gets ration again on 2027-01-05, then her slip number is 3, and the stock becomes flour 60 kg, rice 30 kg, sugar 12 kg, oil 12 litres, daal 12 kg.

- R27-a: Given Fatima Bibi (Orangi, 4 members) is registered and the stock is full, when ration is given to her on 2026-12-05 without collectedBy (the old two-input call), then it is accepted with slip number 1, the collector is "Fatima Bibi" (the head of the family), the slip shows "Collected by: Fatima Bibi", and the stock becomes flour 90 kg, rice 45 kg, sugar 18 kg, oil 18 litres, daal 18 kg.
- R27-b: Given Fatima Bibi is registered and the stock is full, when ration is given to her on 2026-12-05 with collectedBy "Ahmed Ali", then it is accepted with slip number 1, the collector is "Ahmed Ali", the slip shows "Collected by: Ahmed Ali" and not "Collected by: Fatima Bibi", the saved ration records collector "Ahmed Ali", and the stock becomes flour 90 kg, rice 45 kg, sugar 18 kg, oil 18 litres, daal 18 kg.
- R27-c: Given Fatima Bibi is registered and the stock is full, when ration is given to her on 2026-12-05 with collectedBy "A" (one non-space character, the shortest valid name), then it is accepted with slip number 1, the collector is "A", the slip shows "Collected by: A", and the stock becomes flour 90 kg, rice 45 kg, sugar 18 kg, oil 18 litres, daal 18 kg.
- R27-d: Given Fatima Bibi is registered and the stock is full, when ration is given to her on 2026-12-05 with collectedBy "" (empty), then it is refused with "Collector name cannot be empty" and nothing changes: the stock stays flour 100 kg, rice 50 kg, sugar 20 kg, oil 20 litres, daal 20 kg, no slip number is used, no ration is saved and her record stays unchanged; when she is then given ration on 2026-12-06 with collectedBy "Ahmed Ali", then it is accepted with slip number 1 (not 2) and the stock becomes flour 90 kg, rice 45 kg, sugar 18 kg, oil 18 litres, daal 18 kg.
- R27-e: Given Fatima Bibi is registered and the stock is full, when ration is given to her on 2026-12-05 with collectedBy "   " (spaces only), then it is refused with "Collector name cannot be empty" and nothing changes: the stock stays flour 100 kg, rice 50 kg, sugar 20 kg, oil 20 litres, daal 20 kg, no slip number is used, no ration is saved and her record stays unchanged.
- R27-f: Given no family with CNIC 42101-1234567-9 is registered and the stock is full, when a ration is given to 42101-1234567-9 on 2026-12-14 with collectedBy "", then it is refused with "Collector name cannot be empty" (the collector check runs first, not "This CNIC is not registered") and nothing changes: the stock stays flour 100 kg, rice 50 kg, sugar 20 kg, oil 20 litres, daal 20 kg, no slip number is used, and no family record is added or changed.
- R27-g: Given Bilal Ahmed (status review) is registered and every item's stock is 0, when a ration is given to him on 2026-12-14 with collectedBy "   ", then it is refused with "Collector name cannot be empty" (the collector check runs first, not "This family is not eligible for ration" or "Not enough stock for this ration") and nothing changes: the stock stays flour 0 kg, rice 0 kg, sugar 0 kg, oil 0 litres, daal 0 kg, no slip number is used, and his record stays unchanged.
- R27-h: Given Fatima Bibi got ration on 2026-12-05 with collectedBy "Ahmed Ali" (slip 1), when she gets ration again on 2027-01-05 with collectedBy "Sara Noor", then it is accepted with slip number 2, the second slip shows "Collected by: Sara Noor", the first saved ration still has collector "Ahmed Ali", and the stock becomes flour 80 kg, rice 40 kg, sugar 16 kg, oil 16 litres, daal 16 kg.

## 5. Edge cases
- Stock exactly the package: the ration is accepted and the item goes to 0. 0 is not below 0.
- One item one short: the whole ration is refused even when the other four are enough, and the other four are not touched.
- For a family of 5 or more the stock check uses the Large amounts: 19 kg of flour is enough for a Small family and not enough for a Large one.
- A refusal for not enough stock does not count as served, so when the stock arrives the same family can still get ration in the same month (R19-g).
- Refusals never use a slip number, so the numbers run 1, 2, 3 with no gaps for refused tries.
- Slip numbers are never reset: a new month carries on after the last number.
- 31 December and 1 January are two different months, and the same month in a later year is a new month.
- A review family can never get ration in this version, because there is no way to approve it.
- When more than one check fails, only the first failure is shown, in the client's order 1 to 4.
- Two different families on the same day each get their own ration, their own slip number and their own package.
- The slip never shows the full CNIC (R9).
- Giving ration does not change the family's details or status.
- If collectedBy is not given, the head of the family's name is the collector, so the old two-input call still works.
- A collectedBy value that is empty or only spaces is refused; a single non-space character is a valid collector name.
- The collector check runs before every other check, so "Collector name cannot be empty" is shown even when the CNIC is not registered, the family is not eligible, the family already got ration this month or the stock is low.
- A refused collector check uses no slip number and changes no stock or ration, so the next accepted ration gets the next slip number.
- Each ration keeps its own collector; a ration in another month can have a different collector.
- The collector name does not change the package, the monthly limit, stock, the report or the CSV.

## 6. Not included
- Approving, changing or overriding a review or not-eligible family
- Cancelling a ration that was already given
- Taking ration back or returning it to stock
- Editing or reprinting a slip
- Giving ration to a family that is not registered
- Giving a family more than one ration in the same month, by any route
- Deleting or editing families
- Editing or deleting stock
- SMS or WhatsApp messages
- Printing
- Login or user accounts

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Can a review family be approved in this version? | No. A family with status review is refused, and a family with status not eligible is refused. This version has no way to approve a review family. |
| What does "once a month" mean? | A calendar month: the same month and the same year. A ration on 31 December and another on 1 January is allowed. The same month in a different year is a different month. |
| How is the slip number worked out? | It is a plain number that starts at 1 and goes up by one for every ration given. A refused try does not use a slip number, and a slip number is never used twice. |
| When more than one check fails, which message is shown? | The checks run in this order and the first failure is shown: (1) the CNIC is not registered, (2) the family is not eligible, (3) the family already got ration this month, (4) there is not enough stock. |
| Where does the package come from, and what if one item is short? | The package comes from the family size: Small for 1 to 4 members, Large for 5 or more (R13). If any of the 5 items is not enough, the whole ration is refused and nothing changes. |
| Who may get ration? | From the brief (R16). |
| What happens to the stock when ration is given? | From the brief (R20). |
| Is the full CNIC shown on the slip? | From the brief (R9). |
| Which package does a family of 4 or a family of 5 get? | From the brief (R13). |

## 8. Change log
- v1 (2026-12-15): first version
- v2 (2026-12-17): Change 1, Collector name.
