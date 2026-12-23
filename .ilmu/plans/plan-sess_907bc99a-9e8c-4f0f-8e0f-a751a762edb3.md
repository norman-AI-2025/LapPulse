Add a one-sentence design-deviation note to the WIA2006 report Google Doc so the Weekly Progress 8 activity diagrams (which describe an automated 60-second scheduler) and the as-built officer-confirmed no-show workflow are explicitly reconciled.

**Steps:**

1. Open the report doc (already open in the browser tab) and navigate to the Design section (Section 7) — specifically the part referencing the activity diagrams — or the Implementation section (Section 8), whichever offers the most natural insertion point; Design is preferred since it's where the UML models are referenced.

2. Insert this sentence (adapted to surrounding style) after the activity-diagram reference:
   "The automated scheduler depicted in Activity Diagram 3 was implemented in the prototype as an officer-confirmed no-show workflow within the same 15-minute grace window, preserving the waitlist reallocation behaviour while simplifying deployment."

3. Insertion method: click into the document at the chosen location, type the sentence, and save. Since precise cursor positioning in Google Docs via automation is fiddly, a more reliable alternative is: find the exact sentence introducing the activity diagrams in Section 7 (or the implementation overview in Section 8) and use Find & replace to append the deviation sentence to it.

4. Verify the insert by re-exporting the doc text and quoting the modified paragraph; confirm "Saved to Drive".

No diagram images are modified, and the weekly progress doc is left as-is (design language is allowed there).