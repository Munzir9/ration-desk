# Spec: Keep track of stock

- Feature: 02 Stock
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The desk keeps five items in a store, but nobody knows how much is left, so stock
runs out without warning. This feature shows the quantity of each item, lets a
volunteer add what arrives, and warns when an item is below one Large package.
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
- R14: An item is low when its stock is below one Large package of that item: flour below 20 kg, rice below 10 kg, sugar below 4 kg, oil below 4 litres, daal below 4 kg. Exactly the Large package amount is not low. A stock of 0 is low. The warning names every low item and only the low items; when no item is low, no warning is shown.
- R15: Stock can never go below 0. It starts at 0 and only goes up when a valid quantity is added; nothing can make an item's stock negative.

## 4. Acceptance criteria
The five items and their Large package amounts: flour 20 kg, rice 10 kg, sugar
4 kg, oil 4 litres, daal 4 kg.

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

- R14-a: Given flour is 19 kg (just below 20), when the warning is checked, then flour is low.
- R14-b: Given flour is 20 kg (exactly one Large package), when the warning is checked, then flour is not low.
- R14-c: Given flour is 21 kg (just above 20), when the warning is checked, then flour is not low.
- R14-d: Given rice is 9 kg, sugar is 3 kg, oil is 3 litres and daal is 3 kg (each just below its Large amount), when the warning is checked, then all four are low.
- R14-e: Given rice is 10 kg, sugar is 4 kg, oil is 4 litres and daal is 4 kg (each exactly one Large package), when the warning is checked, then none of the four is low.
- R14-f: Given rice is 11 kg, sugar is 5 kg, oil is 5 litres and daal is 5 kg (each just above its Large amount), when the warning is checked, then none of the four is low.
- R14-g: Given flour is 0 kg, when the warning is checked, then flour is low (a stock of 0 is low).
- R14-h: Given a desk that has just started, when the warning is checked, then all five items are low and the warning names flour, rice, sugar, oil and daal.
- R14-i: Given flour is 19 kg, rice is 10 kg, sugar is 4 kg, oil is 4 litres and daal is 4 kg, when the warning is shown, then it names flour and no other item.
- R14-j: Given flour is 19 kg and rice is 9 kg, when the warning is shown, then it names both flour and rice.
- R14-k: Given flour is 20 kg, rice is 10 kg, sugar is 4 kg, oil is 4 litres and daal is 4 kg, when the stock is shown, then no warning is shown.

- R15-a: Given a desk that has just started, when the stock is shown, then every item is 0 and no item is below 0.
- R15-b: Given flour is 3 kg, when 0 kg of flour is added and refused, then flour is still 3 kg.
- R15-c: Given flour is 0 kg, when -5 kg of flour is added and refused, then flour is still 0 kg and not below 0.
- R15-d: Given flour is 2 kg and rice is 0 kg, when 8 kg of flour is added, then flour is 10 kg and rice is still 0 kg; no item is below 0.

## 5. Edge cases
- At the start all five items are 0, so all five are low and the warning names all five.
- Exactly the Large amount is not low: 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, 4 kg daal.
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
| When is an item low, and is exactly the Large package amount low? | An item is low when its stock is below one Large package of that item: flour below 20 kg, rice below 10 kg, sugar below 4 kg, oil below 4 litres, daal below 4 kg. Exactly at that number is not low. A stock of 0 is low. The warning names every low item. |
| Which five items are kept, and in which units? | From the brief (R11). |
| What stock do the items start with? | From the brief (R11). |
| What quantity may a volunteer add? | From the brief (R12). |
| What does a family get in a Small or Large package? | From the brief (R13). |
| Can stock ever be below 0? | From the brief (R15). |

## 8. Change log
- v1 (2026-12-15): first version
