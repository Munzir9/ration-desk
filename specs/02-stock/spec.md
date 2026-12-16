# Spec: Keep track of stock

- Feature: 02 Stock
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The desk keeps five items in a store, but nobody knows how much is left, so stock
runs out without warning. This feature shows the quantity of each item, lets a
volunteer add what arrives, and warns when an item is below two Large packages.
It is the base for giving ration on distribution day.

## 2. User stories
- As a volunteer, I want to see how much of each of the five items the desk has, so that I know what we can give out.
- As a volunteer, I want to add stock when a delivery arrives, so that the count on the screen matches what is really in the store.
- As a volunteer, I want a warning when an item is running low, so that we can buy or collect more before it runs out.
- As a volunteer, I want a wrong quantity refused, so that a typing mistake never makes the count wrong.
- As a volunteer, I want to know the package for a family's size, so that I know how much one family takes from the store.

## 3. Rules
- R11: The desk keeps exactly five items, each with its own unit: flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg). No other items are kept. All five start at 0 when the desk starts.
- R12: A volunteer adds stock when a delivery arrives. The quantity must be a whole number greater than 0 (1 is allowed; 0, negative numbers and decimals are not). The quantity is added to the stock already there for that item. An invalid quantity is refused, nothing is added, and the stock stays exactly as it was.
- R13: The package a family gets depends only on its size:
  - Small, for 1 to 4 members: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.
  - Large, for 5 or more members: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg.
- R14: An item is low when its stock is below two Large packages of that item: flour below 40 kg, rice below 20 kg, sugar below 8 kg, oil below 8 litres, daal below 8 kg. Exactly at that number is not low. A stock of 0 is low. The warning names every low item and only the low items; when no item is low, no warning is shown. The package amounts in R13 do not change.
- R15: Stock can never go below 0. It starts at 0 and only goes up when a valid quantity is added; nothing can make an item's stock negative.

## 4. Acceptance criteria
The five items and their Large package amounts: flour 20 kg, rice 10 kg, sugar
4 kg, oil 4 litres, daal 4 kg. The low line is two Large packages: flour 40 kg,
rice 20 kg, sugar 8 kg, oil 8 litres, daal 8 kg.

- R11-a: Given a desk that has just started, when the stock is shown, then there are exactly five items: flour, rice, sugar, oil and daal, and no other item.
- R11-b: Given a desk that has just started, when the stock is shown, then flour is 0 kg, rice is 0 kg, sugar is 0 kg, oil is 0 litres and daal is 0 kg.
- R11-c: Given flour is 20 kg, rice is 10 kg, sugar is 4 kg, oil is 4 litres and daal is 4 kg, when the stock is shown, then the units are shown as kg, kg, kg, litres and kg in that order, and oil is not shown in kg.

- R12-a: Given flour is 0 kg, when 1 kg of flour is added, then it is accepted and flour is 1 kg (the smallest allowed quantity).
- R12-b: Given flour is 0 kg, when 0 kg of flour is added, then it is refused and flour is still 0 kg.
- R12-c: Given flour is 5 kg, when -1 kg of flour is added, then it is refused and flour is still 5 kg.
- R12-d: Given flour is 5 kg, when 2.5 kg of flour is added, then it is refused and flour is still 5 kg.
- R12-e: Given rice is 3 kg, when 7 kg of rice is added, then it is accepted and rice is 10 kg.
- R12-f: Given flour is 19 kg, when 1 kg of flour is added, then flour is 20 kg.
- R12-g: Given oil is 4 litres, when 6 litres of oil are added, then oil is 10 litres and flour, rice, sugar and daal are unchanged.
- R12-h: Given flour is 0 kg, when 500 kg of flour is added, then it is accepted and flour is 500 kg (no upper limit is stated).

- R13-a: Given a family with 4 members, when its package is looked up, then it is Small: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.
- R13-b: Given a family with 1 member, when its package is looked up, then it is Small with the same amounts.
- R13-c: Given a family with 5 members, when its package is looked up, then it is Large: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg.
- R13-d: Given a family with 20 members, when its package is looked up, then it is Large with the same amounts.

- R14-a: Given flour is 39 kg (just below 40), when the warning is checked, then flour is low.
- R14-b: Given flour is 40 kg (exactly two Large packages), when the warning is checked, then flour is not low.
- R14-c: Given flour is 41 kg (just above 40), when the warning is checked, then flour is not low.
- R14-d: Given rice is 19 kg, sugar is 7 kg, oil is 7 litres and daal is 7 kg (each just below two Large packages), when the warning is checked, then all four are low.
- R14-e: Given rice is 20 kg, sugar is 8 kg, oil is 8 litres and daal is 8 kg (each exactly two Large packages), when the warning is checked, then none of the four is low.
- R14-f: Given rice is 21 kg, sugar is 9 kg, oil is 9 litres and daal is 9 kg (each just above two Large packages), when the warning is checked, then none of the four is low.
- R14-g: Given flour is 0 kg, when the warning is checked, then flour is low (a stock of 0 is low).
- R14-h: Given a desk that has just started, when the warning is checked, then all five items are low and the warning names flour, rice, sugar, oil and daal.
- R14-i: Given flour is 39 kg, rice is 20 kg, sugar is 8 kg, oil is 8 litres and daal is 8 kg, when the warning is shown, then it names flour and no other item.
- R14-j: Given flour is 39 kg and rice is 19 kg, when the warning is shown, then it names both flour and rice.
- R14-k: Given flour is 40 kg, rice is 20 kg, sugar is 8 kg, oil is 8 litres and daal is 8 kg, when the stock is shown, then no warning is shown.
- R14-l: Given flour is 39 kg, rice is 19 kg, sugar is 7 kg, oil is 7 litres and daal is 7 kg (all five just below two Large packages), when the warning is checked, then all five items are low and the warning names all five.
- R14-m: Given flour is 40 kg, rice is 19 kg, sugar is 8 kg, oil is 7 litres and daal is 8 kg (exactly at or just below two Large packages), when the warning is checked, then only rice and oil are low.
- R14-n: Given flour is 30 kg, rice is 15 kg, sugar is 6 kg, oil is 6 litres and daal is 6 kg (each above one Large package but below two Large packages), when the warning is checked, then all five items are low and the warning names all five.

- R15-a: Given a desk that has just started, when the stock is shown, then every item is 0 and no item is below 0.
- R15-b: Given flour is 3 kg, when 0 kg of flour is added and refused, then flour is still 3 kg.
- R15-c: Given flour is 0 kg, when -5 kg of flour is added and refused, then flour is still 0 kg and not below 0.
- R15-d: Given flour is 2 kg and rice is 0 kg, when 8 kg of flour is added, then flour is 10 kg and rice is still 0 kg; no item is below 0.

## 5. Edge cases
- At the start all five items are 0, so all five are low and the warning names all five.
- Exactly two Large packages is not low: 40 kg flour, 20 kg rice, 8 kg sugar, 8 litres oil, 8 kg daal.
- Just below two Large packages is low: 39 kg flour, 19 kg rice, 7 kg sugar, 7 litres oil, 7 kg daal.
- The low line is two Large packages, while the package amounts (R13) stay at one Large package.
- 0 is low even though it is a real count, not a missing value.
- Adding 0, a negative number or a decimal is refused, and the stock of every item stays exactly as it was.
- Adding stock to one item never changes the stock of the other four.
- Only the five named items exist; there is no stock for anything else.
- Oil is counted in litres and the other four in kg; the units are never mixed or converted.
- No upper limit is stated for a quantity added; a large whole number is accepted.
- A quantity is never rounded; 2.5 kg is refused, not changed to 2 kg or 3 kg.

## 6. Not included
- Giving ration and reducing stock (that is distribution day, Feature 3)
- Editing or deleting stock, or correcting a count after a mistake
- A history of deliveries
- Low-stock warnings by SMS or WhatsApp
- Deleting or editing families
- SMS or WhatsApp messages
- Printing
- Login or user accounts

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| When is an item low, and is exactly the two-Large-package amount low? | An item is low when its stock is below two Large packages of that item: flour below 40 kg, rice below 20 kg, sugar below 8 kg, oil below 8 litres, daal below 8 kg. Exactly at that number is not low. A stock of 0 is low. The warning names every low item. |
| Which five items are kept, and in which units? | From the brief (R11). |
| What stock do the items start with? | From the brief (R11). |
| What quantity may a volunteer add? | From the brief (R12). |
| What does a family get in a Small or Large package? | From the brief (R13). |
| Can stock ever be below 0? | From the brief (R15). |

## 8. Change log
- v1 (2026-12-15): first version
- v2 (2026-12-17): Change 1, Low stock level.
