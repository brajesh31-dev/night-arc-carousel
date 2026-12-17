# Night Arc Carousel

Browser-native image components with original editorial artwork. The light collection presents a compact playable demo for each component and a separate full-screen view.

| Component | Interaction |
| --- | --- |
| [Curved Carousel](curved-carousel/) | Circular image track with momentum, optional autoplay, keyboard controls, and a reduced-motion setting. |
| [Logo 3D Carousel](logo-3d-carousel/) | Infinite wordmark strip with progressive edge blur and scale. |
| [Modern Carousel](modern-carousel/) | Minimal three-slide film-photo carousel with crossfading images. |
| [Product Selection](product-selection/) | Editorial object cards with portrait photos, hover captions and native scrolling. |
| [Flowstack Gallery](flowstack-gallery/) | Angled editorial photos that move between overlapping stacks. |
| [Video Slide Show](video-slide-show/) | Layered vertical clips with muted autoplay and opt-in sound. |
| [CMS Editorial Video](cms-editorial-video/) | Data-driven video stories with a white stage and editorial captions. |
| [MultiImage Carousel](multiimage-carousel/) | Wide landscape carousel with dots, arrows and configurable transitions. |
| [Video Flow Carousel](video-flow-carousel/) | Portrait reels in a touch-friendly strip with individual play controls. |
| [Twine Gallery](twine-gallery/) | Swinging image and video cards attached to a curved twine. |
| [Arc Carousel Gallery](arc-carousel-gallery/) | Original sneaker photographs on a convex, flat, or concave track. |
| [Scroll 3D Slider](scroll-3d-slider/) | Six warm editorial portraits and selectable transition effects. |

## Run locally
Serve the repository root with `python -m http.server 8765` and open the index. For browser checks, install the requirements and Playwright Chromium, then run `python curved-carousel/test/browser.py` against the local server. The GitHub Pages workflow tests before deploying.

## Source
Each component stores its own markup, styles, custom-element module, and characterful artwork. The eight flagship pictures are original generated artwork; the thumbnails are not linked to outside assets.
