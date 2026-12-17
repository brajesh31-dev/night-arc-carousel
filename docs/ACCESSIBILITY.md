# Accessibility

The components are browser custom elements with standard buttons, inputs, figures, captions and links. Each interactive preview is labeled. The exact control model is described in the full example and component README.

- Keyboard controls do not depend on pointer hover.
- Reduced motion disables continuous motion and CSS transitions where appropriate. Manual navigation remains available.
- Media stays muted by default. Only the selected clip plays in stacked video examples.
- Motion pauses for offscreen or hidden work. Horizontal gestures avoid taking over regular browser scrolling where possible.
- The camera-move examples contain no speech. Supply captions when using clips with dialogue.

Check text contrast, focus, touch targets and destination labels in the consuming site. Make sure any replacement artwork has an accessible description that reflects its purpose.
