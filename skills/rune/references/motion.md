# Motion and play

## Stable ink

Bind texture to the part. Draw a wing inside its shoulder transform so the pigment turns with it. Give a moving part the same seed every frame. Give separately animated or conditional details their own seeds so blinking an eye cannot change the outline of a coat. Keep layout randomness separate from gameplay, especially when a resize redraws the ground.

Choose an anchor for every pose. Feet land on a ground mark. An axle crosses the hub. A fist grips a tool throughout the stroke. Use multiple connected shapes, front and back layers and occlusion to sell a turn. If the prop changes hands, move the grip point and solve the elbow toward it before drawing the sleeve.

## Animate an illustration

The [moon moth](../assets/illustration/moth.js) exposes a wing fold from 0 to 1. In an animation loop, pass `0.5 - 0.5 * Math.cos(seconds * Math.PI)` as the second argument to `moth` for one gentle fold every two seconds. The two wings pivot at the body. Keep the moon and abdomen fixed. Set the fold to zero for a reduced-motion still. When exporting a loop, omit the duplicated end frame.

## Design the action

| Action   | Driving signal         | Visible result                                                                   |
| -------- | ---------------------- | -------------------------------------------------------------------------------- |
| Walk     | Distance traveled      | Opposite feet swing, boots plant, bag follows hip                                |
| Hop      | Fraction of the move   | Ease between centers. Lift the feet on a half sine and narrow the ground shadow. |
| Swim     | Velocity and phase     | A rotating shaft drives the blades. Bubbles peel away from the propeller.        |
| Windup   | Time until contact     | Show a directional pose and a ground mark that matches the simulated reach.      |
| Impact   | Actual collision       | Interrupt the gesture. Burst a few tapered ink marks in the impulse direction.   |
| Recovery | Time to regain control | Clear the warning promptly. Let cloth and ornaments settle last.                 |

In [Bellpath](../assets/bellpath/scene.js), a hop takes 0.21 seconds and peaks 23 local units above its path. A spent stone leaves a ripple so the player can still read the route. In [Reef Post](../assets/reef-post/scene.js), the protective ring is driven by the same timer that suppresses collisions. Use these as examples of cues tied to state.

## Playability at speed

- Give each reward, obstacle and threat a distinct silhouette, direction or pattern. Tiny hazards need both a dark edge on paper and a pale interior break on dark scenery.
- Use one position and one simulation clock for artwork and contact. Reserve any forgiving margin for the player. Test a hit, a near miss and a recovery on both sides of the sprite.
- A discrete board can rotate on phones. Rotate the directions and hit map with it. On a continuous field retain positions in world units and invert the camera for pointer hits.
- Keep pause, undo, restart and selection available to the relevant input modes. Clear held input on blur, cancellation and restart. Avoid starting timed danger before the player acts.
- Honor reduced motion by dropping idle sway, decorative particles and camera jolts. Retain the shape or mark that carries timing information. Announce meaningful changes in plain language, without a stream of per-frame updates.
