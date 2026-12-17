# Night Arc Carousel v1.0.0

Thirteen browser-native carousel and gallery components. Every component has a live compact demo, a standalone full view, source files, and a tested individual archive.

| Component | GitHub package |
| --- | --- |
| Curved Carousel | `@brajesh31-dev/curved-carousel` |
| Logo 3D Carousel | `@brajesh31-dev/logo-3d-carousel` |
| Modern Carousel | `@brajesh31-dev/modern-carousel` |
| Product Selection | `@brajesh31-dev/product-selection` |
| Flowstack Gallery | `@brajesh31-dev/flowstack-gallery` |
| Video Slide Show | `@brajesh31-dev/video-slide-show` |
| CMS Editorial Video | `@brajesh31-dev/cms-editorial-video` |
| MultiImage Carousel | `@brajesh31-dev/multiimage-carousel` |
| Video Flow Carousel | `@brajesh31-dev/video-flow-carousel` |
| Twine Gallery | `@brajesh31-dev/twine-gallery` |
| Arc Carousel Gallery | `@brajesh31-dev/arc-carousel-gallery` |
| Scroll 3D Slider | `@brajesh31-dev/scroll-3d-slider` |
| Infinite Image Spin | `@brajesh31-dev/infinite-image-spin` |
| All thirteen | `@brajesh31-dev/night-arc-carousel` |

## Install from GitHub Packages

Add `@brajesh31-dev:registry=https://npm.pkg.github.com` to the project’s `.npmrc`. Authenticate to GitHub Packages using a credential that can read the relevant packages. Never commit a token.

```sh
npm i @brajesh31-dev/curved-carousel
# Or install the entire collection:
npm i @brajesh31-dev/night-arc-carousel
```

The individual package exposes its module, stylesheet, and bundled assets. The collection exposes the same files through each component's subpath. Import the desired component in a browser environment with custom elements available. The source's full demo shows the necessary markup; do not add an always-on autoplay setting for production unless it serves the experience.

## Standalone downloads

Download the matching tarball or the starter ZIP from the release. Verify `SHA256SUMS` with `sha256sum -c` after downloading the artifacts. `PACKAGES.json` records each scoped identity and exact checksum. The starter requires only an HTTP server. Its gallery and full demo pages use the same implementation files.

The original gallery artwork is bundled. Demo clips are camera moves over newly created stills, not republished footage. See [artwork and demo media](MEDIA.md) for details.
