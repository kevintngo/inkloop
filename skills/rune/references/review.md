# Reviewing a frame

## Still work

Open the final export at the requested size and at thumbnail scale. Check that the subject stays recognizable without a caption. Inspect the light gaps inside letters, the corners of a frame and every extremity near the crop. Test transparent work against both light and dark backgrounds. For an interface, check real text and focus indicators at narrow widths.

## Repeat a pose

For an animated stage or game starter, open `index.html?still` over HTTP. The animation clock waits for input. Use the browser console or a browser test to call `window.rune.step(30)` for a quarter second. To repeat a run, reload, send the same inputs and advance the same tick counts. Wait for fonts and the first resize before capturing. Open the page without the query for a normal play test.

Capture the opening, a decision in motion, a crowded moment and an outcome. Include a phone-sized viewport. At playing size, find the player, the goal and the hazard at a glance. At 3×, inspect the edges and where the ink attaches to the parts.

## Optional measurement

Run `python3 "<skill>/scripts/measure.py" "<skill>/references/plates/battle.webp" frame.png` with Pillow installed. The script reads local screenshots, samples opaque pixels and leaves files untouched. Use equal size and encoding for direct comparisons. These readings come from the bundled plates.

| Plate                            | Pale paper | Dark ink | Chroma |
| -------------------------------- | ---------: | -------: | -----: |
| [Battle](plates/battle.webp)     |      84.5% |     7.7% |   2.0% |
| [Village](plates/village.webp)   |      70.0% |    12.8% |   6.4% |
| [Rulers](plates/rulers.webp)     |      66.0% |    22.3% |   6.3% |
| [Wardrobe](plates/wardrobe.webp) |      52.1% |    36.5% |   3.8% |

Paper estimates light, low-chroma areas including light fills. Ink counts pixels at or below 76 on an 8-bit luma scale. Chroma counts pixels with channel spread of at least 80 and luma above 35. Shares may overlap. Grain is the mean absolute luma difference between neighboring paper samples. Flat white gives zero. Compression and display scale change the reading. Use these measurements to compare compositions. Judge monochrome work by shape and value.

## Troubleshooting

| Symptom                                | First correction                                                                                         |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| An object reads like a sticker         | Split the interior into materials. Let one seam meet the silhouette and break up a shadow with hatching. |
| Ink crawls or flashes                  | Reset each part’s grain. Remove wall time and per-frame random calls from path generation.               |
| The page looks dirty                   | Thin the ground marks. Reduce their contrast before reducing the contrast of the figures.                |
| A moving part floats                   | Compare the pivot at both extremes. Reuse a single anchor for both sides of the joint.                   |
| The player disappears during an effect | Reorder the layers. Give the hazard a small ivory cut and simplify the scenery behind it.                |
| Art is sharp but controls miss         | Test after resize. Use the field rectangle and logical units for pointer conversion.                     |

For a game, finish by playing without capture controls. Check a complete round, loss or a blocked move, restart, input release and focus recovery. Confirm the result still works when served from a different folder.
