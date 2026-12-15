# Spec: Monthly report

- Feature: 04 Monthly report
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of the month nobody at the desk knows how many families were helped,
where they live or how much stock was used. This feature shows one month at a
time: the families served, the area table, the stock used, the eligible families
who were not served, and a CSV file of the same report.

## 2. User stories
- As a volunteer, I want to see how many families got ration in a month, so that I can tell the supervisor what the desk did.
- As a volunteer, I want to see how many families were served in each area, so that I know where the help went.
- As a volunteer, I want to see how much of each item was used, so that I can compare the stock used with the stock bought.
- As a volunteer, I want to see which eligible families did not get ration, so that we can follow them up next month.
- As a volunteer, I want to download the report as a CSV file, so that I can keep it or give it to the supervisor.

## 3. Rules
A report is for one month in the existing month form, like 2026-12.

- R22: A month is a calendar month: the same month and the same year. A ration counts in the month of its date. A ration dated 2026-12-31 belongs to 2026-12, not 2027-01. Rations from any other month never count. Families served is the number of families who got a ration in that month. A refused try is never counted.
- R23: The area table shows the number of families served in each of the five areas: Naya Nazimabad, Orangi, Korangi, Lyari and Malir. All five areas are always shown, in that order, even when the number is 0.
- R24: The stock used shows the amount of each of the five items used in that month: flour, rice, sugar, oil and daal. All five items are always shown, in that order, even when the amount is 0. The amount is the sum of the package amounts of every ration given in that month. A refused try adds nothing.
- R25: The not-served list shows every registered family whose status is eligible and who has no ration in that month. It shows the family name and the masked CNIC, like 42101-*******-1, and never the full CNIC. Review families and not-eligible families are never listed. The app keeps no registration date, so an eligible family is listed whenever it has no ration in that month, however long ago it was registered.
- R26: The report can be downloaded as one CSV file. It has four parts, in this order, each with a heading line and a blank line between the parts:
  1. the month and the total number of families served;
  2. one row for each of the five areas with the number of families, 0 included;
  3. one row for each of the five items with the amount used, 0 included;
  4. one row for each eligible family who did not get ration, with name, area and masked CNIC.
  The full CNIC is never written in the file.

## 4. Acceptance criteria
The families used below are the same made-up families as Feature 3: Fatima Bibi
(CNIC 42101-1234567-1, Orangi, 4 members, eligible, Small package), Ayesha Khan
(CNIC 42101-1234567-2, Naya Nazimabad, 5 members, eligible, Large package), Bilal
Ahmed (CNIC 42101-1234567-3, Korangi, 4 members, review), Sana Malik (CNIC
42101-1234567-4, Lyari, 4 members, not eligible) and Imran Shah (CNIC
42101-1234567-5, Malir, 4 members, eligible). Full stock means flour 100 kg, rice
50 kg, sugar 20 kg, oil 20 litres, daal 20 kg.

- R22-a: Given Fatima Bibi got ration on 2026-12-05 and Ayesha Khan got ration on 2026-12-06, when the 2026-12 report is shown, then families served is 2.
- R22-b: Given Fatima Bibi got ration on 2026-12-05 and Bilal Ahmed (review) was refused on 2026-12-06, when the 2026-12 report is shown, then families served is 1.
- R22-c: Given Fatima Bibi got ration on 2026-11-30 and no family got ration in 2026-12, when the 2026-12 report is shown, then families served is 0, every area is 0, every item used is 0, and the not-served list shows Fatima Bibi, Ayesha Khan and Imran Shah.
- R22-d: Given Fatima Bibi got ration on 2026-12-31 and Ayesha Khan got ration on 2027-01-01, when the 2026-12 report is shown, then families served is 1 (Fatima Bibi); when the 2027-01 report is shown, then families served is 1 (Ayesha Khan).
- R22-e: Given no family got ration in 2026-12, when the 2026-12 report is shown, then families served is 0.
- R22-f: Given Fatima Bibi got ration on 2026-12-05 and another ration on 2027-12-05, when the 2026-12 report is shown, then families served is 1; when the 2027-12 report is shown, then families served is 1.

- R23-a: Given Fatima Bibi (Orangi) got ration on 2026-12-05 and Ayesha Khan (Naya Nazimabad) got ration on 2026-12-06, when the 2026-12 area table is shown, then Naya Nazimabad is 1, Orangi is 1, Korangi is 0, Lyari is 0 and Malir is 0.
- R23-b: Given Imran Shah (Malir) got ration on 2026-12-05 and no other family got ration in 2026-12, when the 2026-12 area table is shown, then Malir is 1 and Naya Nazimabad, Orangi, Korangi and Lyari are 0.
- R23-c: Given no family got ration in 2026-12, when the 2026-12 area table is shown, then all five areas are 0.

- R24-a: Given Fatima Bibi got the Small package on 2026-12-05 and Ayesha Khan got the Large package on 2026-12-06, when the 2026-12 stock used is shown, then flour is 30, rice is 15, sugar is 6, oil is 6 and daal is 6.
- R24-b: Given no family got ration in 2026-12, when the 2026-12 stock used is shown, then flour, rice, sugar, oil and daal are all 0.
- R24-c: Given Fatima Bibi got the Small package on 2026-12-05 and Bilal Ahmed (review) was refused on 2026-12-06, when the 2026-12 stock used is shown, then flour is 10, rice is 5, sugar is 2, oil is 2 and daal is 2.

- R25-a: Given Fatima Bibi got ration on 2026-12-05, Ayesha Khan and Imran Shah are eligible and got no ration in 2026-12, Bilal Ahmed is review and Sana Malik is not eligible, when the 2026-12 report is shown, then the not-served list shows Ayesha Khan with 42101-*******-2 and Imran Shah with 42101-*******-5, and does not show Fatima Bibi, Bilal Ahmed or Sana Malik.
- R25-b: Given no family got ration in 2026-12, and Fatima Bibi, Ayesha Khan and Imran Shah are eligible while Bilal Ahmed is review and Sana Malik is not eligible, when the 2026-12 report is shown, then the not-served list shows Fatima Bibi, Ayesha Khan and Imran Shah, and does not show Bilal Ahmed or Sana Malik.
- R25-c: Given Imran Shah is eligible and got no ration in 2026-12, when the 2026-12 report is shown, then the not-served list shows his CNIC as 42101-*******-5 and the full CNIC 42101-1234567-5 does not appear.

- R26-a: Given Fatima Bibi (Orangi, 4 members) got ration on 2026-12-05 and Ayesha Khan (Naya Nazimabad, 5 members) got ration on 2026-12-06, and Bilal Ahmed (Korangi, review), Sana Malik (Lyari, not eligible) and Imran Shah (Malir, eligible) are registered but Imran Shah got no ration in 2026-12, when the 2026-12 CSV is downloaded, then the file is exactly:

  ```csv
  Month,Families served
  2026-12,2

  Area,Families served
  Naya Nazimabad,1
  Orangi,1
  Korangi,0
  Lyari,0
  Malir,0

  Item,Amount used
  flour,30
  rice,15
  sugar,6
  oil,6
  daal,6

  Name,Area,CNIC
  Imran Shah,Malir,42101-*******-5
  ```

- R26-b: Given the 2026-12 report in R26-a, when the CSV is downloaded, then it contains 42101-*******-5 for Imran Shah and does not contain the full CNIC 42101-1234567-5.

## 5. Edge cases
- A month with no rations still shows all five areas and all five items, each at 0, and every eligible family in the not-served list.
- A ration on 31 December belongs to December; a ration on 1 January belongs to January.
- The same month in another year is a different month: 2026-12 and 2027-12 are separate reports.
- A refused try changes no report figure: no family, no area count, no stock used and no not-served entry.
- An area with 0 families is still shown with 0.
- An item with 0 used is still shown with 0.
- A family that got ration in another month is still in this month's not-served list when it has no ration in this month.
- Review and not-eligible families never appear in the not-served list.
- When every eligible family got ration in the month, the not-served list is empty.
- The app keeps no registration date; an eligible family registered long ago and never served is listed.
- The CSV has exactly four parts, with one blank line between the parts and no extra part.
- The full CNIC never appears in the report or the CSV; only the masked CNIC is shown.

## 6. Not included
- Reports for more than one month at once
- Printing
- Sending the report by SMS, WhatsApp or email
- Editing or deleting families, stock or rations
- Approving or changing a review or not-eligible family
- A registration date
- Showing the full CNIC
- Charts or graphs
- Login or user accounts

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What is a month? | A calendar month: the same month and the same year. A ration counts in the month of its date. A ration of 31 December belongs to December, not January. Rations of other months never count. |
| What is "families served"? | The number of families who got a ration in that month. A refused try is never counted. |
| Which areas and items does the report show? | The area table always shows all 5 areas, even with 0. The stock used shows all 5 items, even with 0. |
| How is stock used worked out? | It is the sum of the package amounts of every ration given in that month. |
| What does a month with no rations show? | 0 families, 0 in every area, 0 for every item, and every eligible family in the not-served list. |
| Who is in the not-served list? | Every registered family whose status is eligible and who has no ration in that month. The app keeps no registration date. Review and not eligible families are not listed. The list shows the name and the masked CNIC. |
| What is in the CSV? | One file with four parts, each with a heading line, and a blank line between the parts: (1) the month and the total number of families served, (2) one row for each of the 5 areas with the number of families (0 included), (3) one row for each of the 5 items with the amount used (0 included), (4) the eligible families who did not get ration: name, area and the masked CNIC. |
| Is the full CNIC written in the CSV? | Never. The full CNIC is never written in the file (R9). |
| What is the report for? | From the brief. |
| What is not included? | From the brief. |

## 8. Change log
- v1 (2026-12-16): first version
