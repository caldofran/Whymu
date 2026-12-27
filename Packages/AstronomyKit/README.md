# AstronomyKit

Native positions, prime meridians, osculating orbits and Earth sky directions for Órbita. Position and orbit vectors use the J2000 mean ecliptic frame and astronomical units relative to each body's parent. Sky directions use topocentric observation at sea level with standard atmospheric refraction. They cover the Sun, Moon, seven other planets and Pluto, including directions below the horizon.

The C source and header are unchanged from [Astronomy Engine v2.1.19](https://github.com/cosinekitty/astronomy/tree/61dc07020aaa6885d2c7f688a4d82beaf6edb9ef/source/c). See the [MIT license](LICENSE-AstronomyEngine). The package serializes calls that access the engine's shared state. The Swift orbital and Galilean rotation calculations follow [the web implementation](../../src/astro.ts).

Run the parity tests on macOS from the repository root.

```sh
swift test --package-path Packages/AstronomyKit
```

Regenerate the checked-in fixtures after a deliberate astronomy calculation change. The script uses the web code and the version of Astronomy Engine pinned in the npm lockfile.

```sh
npm ci
node --experimental-strip-types Packages/AstronomyKit/Scripts/make-web-fixtures.mjs
```
