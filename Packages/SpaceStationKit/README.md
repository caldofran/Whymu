# SpaceStationKit

SpaceStationKit calculates Earth positions for the International Space Station on iOS 18 and macOS 15 or later. Each `StationOrbit` is a reusable snapshot. `fix(at:)` calculates coordinates at the time selected in the app and returns no fix before the station's launch on November 20, 1998.

An estimate uses SGP4 with WGS-72 propagation and WGS-84 geodetic coordinates. The estimate window runs from 24 hours before the reference time through 72 hours after it. The snapshot can use the bundled CelesTrak elements or a downloaded record, based on the reference time closest to the requested instant. A circular demonstration orbit applies outside those windows.

Call `StationFeed.shared.snapshot()` to use cached elements immediately. Call `StationFeed.shared.refresh()` while viewing the station to check the feeds using real time. The actor shares an in-flight refresh between callers. It checks [CelesTrak](https://celestrak.org/NORAD/elements/) first and [Where the ISS at?](https://wheretheiss.at/w/developer) when a backup is needed. It caches orbital elements in the calling app or extension's local preferences. A successful refresh uses a four-hour interval. An unavailable or stale feed can retry the backup after 15 minutes. CelesTrak has a two-hour minimum interval, with a 24-hour pause after HTTP 403 or 404. `refresh(reconnected: true)` can retry the backup when connectivity returns.

The vendored C implementation is [aholinch/sgp4 at commit 552cb1489a52c3023ae70cb6c7e239e84c5950fe](https://github.com/aholinch/sgp4/tree/552cb1489a52c3023ae70cb6c7e239e84c5950fe/src/c) under the [Unlicense](LICENSE-SGP4). The bundled data and update rules mirror [the web tracker](../../src/iss.ts).

Run the macOS tests from the repository root. They compare fixes with web samples and exercise caching and refresh with simulated provider responses.

```sh
swift test --package-path Packages/SpaceStationKit
```
