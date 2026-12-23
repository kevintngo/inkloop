# From moving frames to drawing rules

## Find the evidence

Study the full sequence before choosing a pose. Record the display ratio, relevant time span and any changes of camera, paper, tool or character. Pick a long clean view, an extreme pose, a contact and a quiet hold. Reserve another view of the same subject for a check. A wash of color at a cut can look like a permanent shadow in a single image.

For a video covering these times, a second pass could look like this.

```sh
python3 "<skill>/scripts/study.py" reference.mp4 details --start 7 --length 12 --motion 8.12 --motion 15.83 --size 1440
```

- All times are relative to the beginning of the video. Each pass covers at most five minutes. Work in overlapping windows for a long film. Choose up to four bursts per pass. Start just before contact. Run an adjoining burst if the recovery is longer.
- The overview samples presentation timestamps. Motion strips keep adjacent decoded frames. Inspect the PNGs for strokes. The default longest edge is 1080 pixels. Increase `--size` up to 2160 if necessary and account for downsampling when measuring widths. Sheets are reduced JPEGs. Swatches are approximate areas by color. Small accents can disappear during quantization.
- Large changes in `cut_candidates` can be flashes, camera moves or fast redraws. Open the adjacent drawings. Quiet cuts can be missing. Use `mean_rgb_change_0_255` as a clue about repeated exposures. Compare the eye, wrist, camera and background separately. Grain, compression and a moving camera can all change a held pose.
- If sampling is unavailable, use an available local player with frame stepping. If you have only stills, record the motion as a design choice. If the clip is inaccessible, request the actual video or frame sequence before claiming a match.

## Turn findings into decisions

Use one row per claim in the working notes. Record a timestamp or source function, the observation, how to construct it, and the pose that could prove it wrong. Mark each claim as **visible**, **verified in code**, or **inferred**.

| Look for           | Record                                                                                                      | Turn it into                                                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Composition        | Ground and eye height as fractions of the frame. Identify the largest empty area.                           | A world coordinate system, camera and safe area.                                              |
| Silhouette         | Ratios of head, body and appendages. Compare a profile, a turn and a compressed pose.                       | Named anchors, joints, bend limits and the order in which parts hide one another.             |
| Edges              | Compare a slow curve, a fast taper and a corner. Measure thickness against body length at two scales.       | Pen width, pressure, broken ends and a rule for changing detail with scale.                   |
| Interior and light | Is tone built from dots, hatch, broken wax, material response or a filled plane? Does paper remain visible? | A material routine with an explicit blending order, density and direction.                    |
| Color              | Name the roles of ground, line, local color, shadow and the smallest accent.                                | Swatches with rules for overlap and areas that stay uncolored.                                |
| Stability          | Follow a speck through a turn and a camera move.                                                            | A fixed page texture, body-local texture, or a small set of alternate drawings.               |
| Motion             | Track one point across successive frames. Count the hold, windup, contact, overshoot and settle.            | Pose keys, a cadence in frames and an attachment function shared by the two touching objects. |
| Editing            | Follow position, size, heading, value and sound through a cut.                                              | A pair of end and start conditions for the next shot.                                         |

For live action, 3D or stop motion, also reason about lens angle, depth, material scale, lighting and real joints. Choose a representation that can make the requested new action. If the portable Canvas study approximates a dimensional scene, say what it approximates.

## When source exists

Read the build entry and the active timeline. Identify which scene and model revision produced the chosen frames. Trace a frame through exposure rounding, camera, pose, local-to-world transforms, occlusion, marks, paper and export. Check who moves the limbs and where any grain or lighting is evaluated. Compare values against the reference media. Dead sketches, final crops and postproduction can disagree with the code.

Reuse only reviewed, authorized drawing routines. Remove old player state, absolute paths, project credentials, unused act playback and sound. Preserve any required license or attribution. Separate the reusable drawing method from the story's old timings.

## When source is absent

Measure two or more views of a repeated feature and choose the simplest joint or material construction consistent with both. Record alternatives that remain ambiguous. A filmed pair of knees can support an inference about planted feet. It cannot establish the author's solver or exact coordinates.

In the Watermelon study, the sun's diagonal rays, dark three-part ant bodies and cut flesh are visible. To draw a worker carrying fruit, attach the crumb between the jaws, divide six walking feet into alternating groups and solve each knee from two segment lengths. Freeze the fruit cells in slice coordinates. Try different ant sizes. Check whether their planted feet stay still as the camera passes. The chosen solver and cell pattern are inventions you can test.

## Compare two proofs

Make a new diagnostic pose at the reference scale on the same value of ground. Compare the silhouette first, then line weight, color coverage and cadence. For the second proof, change the action or object while keeping those decisions. A convincing tool can put a character into a pose unseen in the film. Render the pose twice, seek backwards, and check that anchors, texture and far parts agree. Keep reference captures in the private study directory. Publish only authorized, newly rendered illustrations.
